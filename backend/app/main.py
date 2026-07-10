from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database.connection import Base, engine
from app.routers import interactions, chat, tools

Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI-First CRM - HCP Interaction Module")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(interactions.router)
app.include_router(chat.router)
app.include_router(tools.router)


@app.get("/")
def health_check():
    return {"status": "ok", "message": "HCP CRM backend running"}