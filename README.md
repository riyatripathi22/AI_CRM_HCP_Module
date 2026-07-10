# AI CRM HCP Module

An AI-first Customer Relationship Management module for logging Healthcare Professional (HCP) interactions — built with a structured form **and** a conversational AI assistant powered by Groq LLMs and a LangGraph multi-tool agent.

---

## 📋 Project Overview

Pharmaceutical field representatives spend significant time manually logging every doctor interaction — meeting notes, sentiment, materials shared, and follow-up actions — into rigid CRM forms. This project reimagines that workflow as an **AI-first CRM screen** where a rep can either fill a structured form directly, or simply *describe* the interaction in plain language (typed or via a voice note) and let an AI agent extract, structure, and log the data automatically.

The goal is to demonstrate how LLM-powered agents (via LangGraph tool orchestration) can be embedded directly into a real CRUD business application — not as a chatbot bolted on the side, but as a first-class way to interact with the system.

**Problem it solves:** reduces manual data-entry friction for field reps, standardizes interaction records automatically, and surfaces AI-generated insights (summary, sentiment, engagement score, next best action) that would otherwise require manual review.

---

## ✨ Features

- 🤖 AI-powered interaction logging via natural language
- 💬 Chat-based form filling — describe an interaction, AI extracts structured fields
- 🗂️ Interaction history with search, and record-level edit/delete
- 🔍 Search interactions by HCP name
- ✏️ Edit existing interactions (via UI or AI chat)
- 🗑️ Delete interactions
- 📊 Dashboard analytics (today's meetings, totals, sentiment %, pending follow-ups, recent activity)
- 🟢🟡🔴 Sentiment analysis (Positive / Neutral / Negative)
- 📋 AI-generated follow-up / next-best-action suggestions
- ✨ Typed note summarization (condenses long notes into a clean summary)
- 🎤 Voice note upload with Groq Whisper transcription → auto-summarization
- 📎 File attachments (UI-level)
- 💊 Materials shared tracking (chip-based, searchable)
- 🧪 Samples distributed tracking (chip-based, searchable)
- 📈 AI engagement scoring per interaction

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Redux Toolkit, Material UI (MUI), React Router |
| Backend | FastAPI, Python, Uvicorn |
| Database | PostgreSQL, SQLAlchemy (ORM) |
| AI Agent | LangGraph, LangChain Core |
| LLM Provider | Groq API (`llama-3.3-70b-versatile` / `gemma2-9b-it`, Whisper for transcription) |
| HTTP Client | Axios |

---

## 🏗️ Architecture

```
┌──────────────┐        ┌──────────────┐        ┌──────────────┐        ┌──────────────┐
│   Frontend   │  HTTP  │   Backend    │  SQL   │  PostgreSQL  │        │   Groq API   │
│ React+Redux  │ ─────► │   FastAPI    │ ─────► │  (Database)  │        │  (LLM/Whisper)│
│   (MUI UI)   │ ◄───── │  + LangGraph │        └──────────────┘        └──────┬───────┘
└──────────────┘  JSON  │    Agent     │ ─────────────────────────────────────┘
                         └──────────────┘
```

- **Frontend** — React SPA with Redux Toolkit for state management; Material UI for a consistent, professional design system; Axios for all API calls.
- **Backend** — FastAPI exposes REST endpoints for CRUD operations and a dedicated `/chat/` endpoint that routes into the LangGraph agent.
- **Database** — PostgreSQL stores all interaction records via SQLAlchemy ORM models.
- **AI Agent** — A LangGraph `StateGraph` with three nodes (router → executor → responder) that classifies user intent, executes the correct tool, and returns a structured response.
- **API Communication** — All frontend-backend communication is JSON over REST; CORS is configured for local development between `localhost:3000` and `localhost:8000`.

---

## 🔄 LangGraph Workflow

```
User Input (chat message)
        │
        ▼
  Router Node ──► Groq LLM classifies intent → selects ONE of 5 tools + extracts parameters
        │
        ▼
 Executor Node ──► Runs the selected tool (touches PostgreSQL where relevant)
        │
        ▼
Responder Node ──► Formats structured JSON response
        │
        ▼
  Structured Output ──► Sent to React frontend
        │
        ▼
   Form Population ──► User reviews AI-extracted fields, clicks "Fill Form" / "Save"
```

---

## 🧰 AI Tools (LangGraph — 5 Required Tools)

| Tool | Purpose |
|---|---|
| **Log Interaction Tool** | Extracts structured fields (HCP name, date, topics, sentiment, materials, samples, etc.) from free text and inserts a new record into PostgreSQL. Also runs Summarize + Follow-up tools internally to enrich the response. |
| **Edit Interaction Tool** | Updates an existing interaction — located by ID or by most recent match on HCP name. |
| **Search Interaction Tool** | Finds past interactions filtered by HCP name. |
| **Summarize Interaction Tool** | Condenses a long note or voice-note transcript into a 2–3 sentence summary using Groq. |
| **Follow-up Recommendation Tool** | Generates 2–3 concrete next-best-action suggestions based on interaction context. |

---

## 📁 Project Folder Structure

```
AI_CRM_Project/
│
├── backend/
│   ├── app/
│   │   ├── database/          # SQLAlchemy engine, session, Base
│   │   ├── models/             # ORM models (HCPInteraction)
│   │   ├── schemas/            # Pydantic request/response schemas
│   │   ├── services/           # Groq API wrapper (LLM calls)
│   │   ├── tools/               # 5 LangGraph tools
│   │   ├── langgraph/          # Agent graph (router/executor/responder nodes)
│   │   ├── routers/             # FastAPI route handlers (interactions, chat, tools)
│   │   └── main.py              # FastAPI app entrypoint
│   ├── database.sql             # Manual schema reference
│   ├── requirements.txt
│   └── .env                     # Environment variables (not committed)
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/          # InteractionForm, AIChatPanel, dialogs
│   │   ├── pages/                # LogInteractionPage, HistoryPage, DashboardPage
│   │   ├── redux/                # store.js, interactionSlice.js
│   │   ├── services/             # Axios instance (api.js)
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
│
└── README.md
```

---

## 🗄️ Database Schema

**Table: `hcp_interactions`**

| Column | Type | Description |
|---|---|---|
| `id` | SERIAL (PK) | Unique interaction ID |
| `hcp_name` | VARCHAR(150) | Doctor / HCP name |
| `interaction_type` | VARCHAR(50) | Meeting / Call / Email / Conference |
| `interaction_date` | DATE | Date of interaction |
| `interaction_time` | TIME | Time of interaction |
| `attendees` | TEXT | Other people present |
| `topics_discussed` | TEXT | Discussion notes / summary |
| `materials_shared` | TEXT | Comma-separated materials |
| `samples_distributed` | TEXT | Comma-separated samples |
| `sentiment` | VARCHAR(20) | Positive / Neutral / Negative |
| `outcomes` | TEXT | Key outcomes or agreements |
| `follow_up_actions` | TEXT | Next steps |
| `created_at` | TIMESTAMP | Auto-set on insert |
| `updated_at` | TIMESTAMP | Auto-updated on edit |

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/interactions/` | Create a new interaction |
| `GET` | `/interactions/` | List all interactions (supports `?hcp_name=` filter) |
| `GET` | `/interactions/{id}` | Get a single interaction |
| `PUT` | `/interactions/{id}` | Update an interaction |
| `DELETE` | `/interactions/{id}` | Delete an interaction |
| `POST` | `/chat/` | Send a message to the LangGraph AI agent |
| `POST` | `/tools/summarize` | Direct call to the Summarize tool |
| `POST` | `/tools/followup` | Direct call to the Follow-up Recommendation tool |
| `POST` | `/tools/transcribe` | Upload audio → Groq Whisper transcription → summary |

Interactive API docs auto-generated by FastAPI: **http://localhost:8000/docs**

---

## ⚙️ Installation

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd AI_CRM_Project
```

### 2. Backend setup
```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux

pip install --upgrade pip
pip install -r requirements.txt
```

### 3. Frontend setup
```bash
cd ../frontend
npm install
```

### 4. Configure environment variables
Copy `.env.example` to `.env` inside `backend/` and fill in real values (see below).

### 5. Start PostgreSQL
Ensure PostgreSQL is running locally, then create the database:
```sql
CREATE DATABASE hcp_crm;
```
Tables are auto-created on first backend startup (or run `database.sql` manually).

### 6. Run the backend
```bash
cd backend
uvicorn app.main:app --reload
```
Runs on **http://localhost:8000**

### 7. Run the frontend
```bash
cd frontend
npm start
```
Runs on **http://localhost:3000**

---

## 🔐 Environment Variables

Create `backend/.env`:
```
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/hcp_crm
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.3-70b-versatile
```

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `GROQ_API_KEY` | API key from [console.groq.com](https://console.groq.com/keys) |
| `GROQ_MODEL` | Groq model used for chat/agent routing |

---

## ▶️ How to Use

1. Start the backend (`uvicorn app.main:app --reload`)
2. Start the frontend (`npm start`)
3. Open **http://localhost:3000**
4. **Log an interaction** — fill the structured form on the left and click "Log Interaction," *or*
5. **Use the AI Assistant** — type a natural-language description (e.g. *"Met Dr. Sharma today, discussed Product X, positive sentiment, shared brochure"*) in the right-hand chat panel and click **Fill Form**
6. Navigate to **History** to search, edit, or delete past interactions
7. Navigate to **Dashboard** to view aggregated analytics

---

## 🔁 Project Workflow

```
1. User enters interaction (form or chat)
2. LangGraph agent processes the request (router node → Groq classifies intent)
3. Appropriate tool executes (Log / Edit / Search / Summarize / Follow-up)
4. Database updates (PostgreSQL via SQLAlchemy)
5. Structured response returns to frontend
6. Dashboard & History refresh with the latest data
```

---

## 📸 Screenshots

> ## 📸 Screenshots

### Log Interaction Page
![Log Interaction Page](screenshots/log-interaction.png)

### AI Assistant Conversation
![AI Assistant](screenshots/ai-chat.png)

### History Page
![History Page](screenshots/history-page.png)

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Project Folder Structure
![Folder Structure](screenshots/folder-structure.png)

---

## 🧩 Challenges Faced

- **LangGraph integration** — structuring a router → executor → responder graph that reliably classifies intent across 5 distinct tools.
- **React–FastAPI communication** — configuring CORS correctly and keeping Redux async thunks in sync with backend response shapes.
- **State management** — coordinating shared state between the structured form and the AI chat panel (e.g., "Fill Form" pattern instead of silent auto-fill).
- **PostgreSQL CRUD** — resolving local authentication/password issues and ensuring clean SQLAlchemy session handling.
- **AI tool routing** — prompting Groq reliably enough that it always returns valid JSON tool selections.
- **Error handling** — sanitizing LLM output (e.g., literal `"null"` strings, relative dates like "yesterday") before it reaches PostgreSQL, to prevent insert failures.

---

## 🚀 Future Improvements

- User authentication & role-based access control
- Multi-user support with per-rep data isolation
- Advanced analytics (charts, sentiment trends, top HCPs, product mentions)
- Email notifications / reminders for follow-ups
- Calendar integration for scheduling follow-ups
- Full voice transcription pipeline with waveform playback
- PDF export of interaction reports
- AI-generated follow-up email drafts
- Docker containerization for one-command setup
- Cloud deployment (Render / Railway / AWS)
- Persisted AI chat conversation history

---

## 🎓 Learning Outcomes

- Building production-style React applications with Redux Toolkit
- Designing REST APIs with FastAPI
- Working with PostgreSQL and SQLAlchemy ORM
- Orchestrating multi-tool AI agents with LangGraph
- Implementing LLM tool-calling patterns with Groq
- Full CRUD operation design and implementation
- Frontend-backend state synchronization
- Prompt engineering for structured JSON outputs from LLMs

---

## 👩‍💻 Author

**Riya**
MCA (Master of Computer Applications), Banasthali Vidyapith

- 📧 Email: riya.tripathi030@gmail.com
- 🔗 LinkedIn: linkedin.com/in/riya-tripathi03
- 💻 GitHub: https://github.com/riyatripathi22
     Github Username: riyatripathi22

---

## 📄 License

This project is licensed under the **MIT License**.