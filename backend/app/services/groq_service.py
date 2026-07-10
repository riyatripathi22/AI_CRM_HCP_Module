import os
import json
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

_client = None
MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")


def get_client():
    global _client
    if _client is None:
        _client = Groq(api_key=os.getenv("GROQ_API_KEY"))
    return _client


def call_llm_json(system_prompt: str, user_prompt: str) -> dict:
    """Calls the LLM and expects a JSON object back. Falls back safely if parsing fails."""
    client = get_client()
    response = client.chat.completions.create(
        model=MODEL,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        temperature=0.2,
    )
    raw = response.choices[0].message.content.strip()
    raw = raw.replace("```json", "").replace("```", "").strip()
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        return {"tool": None, "parameters": {}, "raw": raw}


def call_llm_text(system_prompt: str, user_prompt: str) -> str:
    """Calls the LLM and returns plain text (used for summaries and suggestions)."""
    client = get_client()
    response = client.chat.completions.create(
        model=MODEL,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        temperature=0.3,
    )
    return response.choices[0].message.content.strip()