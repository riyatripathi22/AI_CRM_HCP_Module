from datetime import date as date_cls, timedelta
from sqlalchemy.orm import Session
from app.models.interaction import HCPInteraction


def _clean(value):
    """Groq sometimes returns the literal string "null"/"none"/"" instead of
    a real JSON null. Postgres will reject those as invalid date/time values,
    so normalize anything meaningless down to a real None."""
    if value is None:
        return None
    if isinstance(value, str) and value.strip().lower() in ("null", "none", "n/a", ""):
        return None
    return value


def _parse_date(value):
    """Groq sometimes writes relative words like 'today'/'yesterday'/'tomorrow'
    instead of an actual YYYY-MM-DD date. Convert those; anything else that
    doesn't look like a real date is dropped to None rather than crashing the insert."""
    value = _clean(value)
    if value is None:
        return date_cls.today()

    lowered = str(value).strip().lower()
    if lowered == "today":
        return date_cls.today()
    if lowered == "yesterday":
        return date_cls.today() - timedelta(days=1)
    if lowered == "tomorrow":
        return date_cls.today() + timedelta(days=1)

    # Looks like a real ISO date (YYYY-MM-DD) -> let SQLAlchemy/Postgres parse it
    if len(lowered) == 10 and lowered[4] == "-" and lowered[7] == "-":
        return value

    # Anything else unparseable -> fall back to today rather than erroring out
    return date_cls.today()


def _parse_time(value):
    """Only accept a real HH:MM-looking value; anything else (including
    the literal string "null") becomes a real None so Postgres accepts it."""
    value = _clean(value)
    if value is None:
        return None
    lowered = str(value).strip()
    if len(lowered) >= 4 and ":" in lowered:
        return lowered
    return None


def _engagement_score(sentiment: str) -> dict:
    """Simple deterministic scoring based on sentiment — no extra LLM call needed,
    keeps this fast and free of additional API cost."""
    mapping = {
        "Positive": {"score": 90, "label": "High", "color": "green"},
        "Neutral": {"score": 55, "label": "Medium", "color": "yellow"},
        "Negative": {"score": 20, "label": "Low", "color": "red"},
    }
    return mapping.get(sentiment, mapping["Neutral"])


def log_interaction(db: Session, params: dict) -> dict:
    """Creates a new interaction record from fields extracted out of chat/voice note text."""
    interaction = HCPInteraction(
        hcp_name=_clean(params.get("hcp_name")) or "Unknown HCP",
        interaction_type=_clean(params.get("interaction_type")),
        interaction_date=_parse_date(params.get("interaction_date")),
        interaction_time=_parse_time(params.get("interaction_time")),
        attendees=_clean(params.get("attendees")),
        topics_discussed=_clean(params.get("topics_discussed")),
        materials_shared=_clean(params.get("materials_shared")),
        samples_distributed=_clean(params.get("samples_distributed")),
        sentiment=_clean(params.get("sentiment")) or "Neutral",
        outcomes=_clean(params.get("outcomes")),
        follow_up_actions=_clean(params.get("follow_up_actions")),
    )
    db.add(interaction)
    db.commit()
    db.refresh(interaction)

    engagement = _engagement_score(interaction.sentiment)

    return {
        "id": interaction.id,
        "hcp_name": interaction.hcp_name,
        "interaction_type": interaction.interaction_type,
        "interaction_date": str(interaction.interaction_date) if interaction.interaction_date else None,
        "interaction_time": str(interaction.interaction_time) if interaction.interaction_time else None,
        "attendees": interaction.attendees,
        "topics_discussed": interaction.topics_discussed,
        "materials_shared": interaction.materials_shared,
        "samples_distributed": interaction.samples_distributed,
        "sentiment": interaction.sentiment,
        "outcomes": interaction.outcomes,
        "follow_up_actions": interaction.follow_up_actions,
        "engagement_score": engagement,
    }