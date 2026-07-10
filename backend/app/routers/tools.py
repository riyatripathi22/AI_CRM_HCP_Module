import os
from fastapi import APIRouter, UploadFile, File
from pydantic import BaseModel
from groq import Groq

from app.tools.summarize_interaction_tool import summarize_text
from app.tools.followup_tool import suggest_followup

router = APIRouter(prefix="/tools", tags=["tools"])


class SummarizeRequest(BaseModel):
    raw_text: str


class FollowupRequest(BaseModel):
    context: str


@router.post("/summarize")
def summarize(payload: SummarizeRequest):
    return summarize_text({"raw_text": payload.raw_text})


@router.post("/followup")
def followup(payload: FollowupRequest):
    return suggest_followup({"context": payload.context})


@router.post("/transcribe")
async def transcribe_audio(file: UploadFile = File(...)):
    """Upload Audio -> Groq Whisper -> transcript -> Summarize tool -> summary.
    Powers the 'Upload Voice Note' button on the form."""
    client = Groq(api_key=os.getenv("GROQ_API_KEY"))
    audio_bytes = await file.read()

    transcription = client.audio.transcriptions.create(
        file=(file.filename, audio_bytes),
        model="whisper-large-v3",
    )
    transcript = transcription.text

    summary_result = summarize_text({"raw_text": transcript})

    return {
        "transcript": transcript,
        "summary": summary_result.get("summary", ""),
    }