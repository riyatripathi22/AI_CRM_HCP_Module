from app.services.groq_service import call_llm_text

FOLLOWUP_SYSTEM_PROMPT = (
    "You are a pharma sales coach. Based on the interaction context, suggest 2-3 concrete, "
    "short follow-up actions for the field rep. Return them as a plain list, one action per "
    "line, no numbering, no extra text."
)


def suggest_followup(params: dict) -> dict:
    context = params.get("context", "")
    if not context.strip():
        return {"suggestions": []}
    raw = call_llm_text(FOLLOWUP_SYSTEM_PROMPT, context)
    suggestions = [line.strip("-• ").strip() for line in raw.split("\n") if line.strip()]
    return {"suggestions": suggestions}