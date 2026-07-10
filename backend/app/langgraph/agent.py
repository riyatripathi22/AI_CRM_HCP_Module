from typing import TypedDict, Optional, Any
from langgraph.graph import StateGraph, END
from sqlalchemy.orm import Session

from app.services.groq_service import call_llm_json
from app.tools.log_interaction_tool import log_interaction
from app.tools.edit_interaction_tool import edit_interaction
from app.tools.search_interaction_tool import search_interactions
from app.tools.summarize_interaction_tool import summarize_text
from app.tools.followup_tool import suggest_followup


class AgentState(TypedDict):
    user_input: str
    db: Any
    tool_name: Optional[str]
    parameters: Optional[dict]
    tool_result: Optional[dict]
    final_response: Optional[dict]


ROUTER_SYSTEM_PROMPT = """You are the routing brain of an AI CRM agent for pharma field reps logging \
interactions with HCPs (doctors). Read the rep's message and decide which ONE tool to call, then \
extract its parameters.

IMPORTANT: If a field's value is unknown, OMIT that key entirely from parameters
rather than writing the string "null" or "None". Only use real JSON null or omit the key.
Dates must be actual YYYY-MM-DD values (resolve words like "today"/"yesterday" to a real
date yourself) — never leave a date as a word.

Available tools:
1. log_interaction - rep is describing a NEW interaction to record.
   parameters: hcp_name, interaction_type, interaction_date (YYYY-MM-DD), interaction_time (HH:MM),
   attendees, topics_discussed, materials_shared, samples_distributed,
   sentiment (Positive/Neutral/Negative), outcomes, follow_up_actions
2. edit_interaction - rep wants to UPDATE an already-logged interaction.
   parameters: interaction_id (int or null), hcp_name (to locate it if id unknown),
   updates (object containing only the fields to change)
3. search_interaction - rep wants to FIND past interactions.
   parameters: hcp_name
4. summarize_interaction - rep pasted a long note/transcript and wants it shortened.
   parameters: raw_text
5. followup_recommendation - rep wants suggested next steps.
   parameters: context (free text describing the interaction)

Respond with ONLY valid JSON, nothing else, in this exact shape:
{"tool": "<one of the 5 tool names above>", "parameters": { ... }}
"""


def router_node(state: AgentState) -> AgentState:
    result = call_llm_json(ROUTER_SYSTEM_PROMPT, state["user_input"])
    state["tool_name"] = result.get("tool")
    state["parameters"] = result.get("parameters", {}) or {}
    return state


def executor_node(state: AgentState) -> AgentState:
    tool = state["tool_name"]
    params = state["parameters"] or {}
    db: Session = state["db"]

    if tool == "log_interaction":
        logged = log_interaction(db, params)

        # Enrich the response by also running the Summarize and Follow-up tools
        # on the same context — this is what lets the chat panel show
        # Summary / Sentiment / Outcomes / Follow-up together, not just raw fields.
        context_text = (
            params.get("topics_discussed")
            or state["user_input"]
        )
        summary_result = summarize_text({"raw_text": context_text}) if context_text else {"summary": ""}
        followup_result = suggest_followup({"context": context_text}) if context_text else {"suggestions": []}

        logged["ai_summary"] = summary_result.get("summary", "")
        logged["ai_follow_up_suggestions"] = followup_result.get("suggestions", [])
        state["tool_result"] = logged

    elif tool == "edit_interaction":
        state["tool_result"] = edit_interaction(db, params)
    elif tool == "search_interaction":
        state["tool_result"] = search_interactions(db, params)
    elif tool == "summarize_interaction":
        state["tool_result"] = summarize_text(params)
    elif tool == "followup_recommendation":
        state["tool_result"] = suggest_followup(params)
    else:
        state["tool_result"] = {"error": "Could not understand the request. Try rephrasing."}

    return state


def responder_node(state: AgentState) -> AgentState:
    state["final_response"] = {
        "tool_used": state["tool_name"],
        "result": state["tool_result"],
    }
    return state


def build_agent_graph():
    graph = StateGraph(AgentState)
    graph.add_node("router", router_node)
    graph.add_node("executor", executor_node)
    graph.add_node("responder", responder_node)

    graph.set_entry_point("router")
    graph.add_edge("router", "executor")
    graph.add_edge("executor", "responder")
    graph.add_edge("responder", END)

    return graph.compile()


_agent = None


def get_agent():
    global _agent
    if _agent is None:
        _agent = build_agent_graph()
    return _agent


def run_agent(user_input: str, db: Session) -> dict:
    agent = get_agent()
    initial_state: AgentState = {
        "user_input": user_input,
        "db": db,
        "tool_name": None,
        "parameters": None,
        "tool_result": None,
        "final_response": None,
    }
    final_state = agent.invoke(initial_state)
    return final_state["final_response"]