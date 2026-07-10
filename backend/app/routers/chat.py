from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.schemas.interaction import ChatMessage
from app.langgraph.agent import run_agent

router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("/")
def chat(payload: ChatMessage, db: Session = Depends(get_db)):
    """The frontend's AI chat panel calls this endpoint.
    The LangGraph agent decides which tool to run and returns the result."""
    return run_agent(payload.message, db)