from app.services.groq_service import call_llm_text

SUMMARY_SYSTEM_PROMPT = (
    "You summarize field rep voice notes about doctor (HCP) interactions into 2-3 crisp "
    "sentences. Keep key facts: topics discussed, materials/samples shared, and sentiment. "
    "No extra commentary, just the summary."
)


def summarize_text(params: dict) -> dict:
    raw_text = params.get("raw_text", "")
    if not raw_text.strip():
        return {"summary": ""}
    summary = call_llm_text(SUMMARY_SYSTEM_PROMPT, raw_text)
    return {"summary": summary}