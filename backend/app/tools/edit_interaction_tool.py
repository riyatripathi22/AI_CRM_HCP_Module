from sqlalchemy.orm import Session
from app.models.interaction import HCPInteraction


def _clean(value):
    if value is None:
        return None
    if isinstance(value, str) and value.strip().lower() in ("null", "none", "n/a", ""):
        return None
    return value


def edit_interaction(db: Session, params: dict) -> dict:
    """Updates an existing interaction — by interaction_id, or by finding the most
    recent record for the given hcp_name if no id is known."""
    interaction_id = params.get("interaction_id")
    updates = params.get("updates", {}) or {}

    interaction = None
    if interaction_id:
        interaction = db.get(HCPInteraction, interaction_id)
    elif params.get("hcp_name"):
        interaction = (
            db.query(HCPInteraction)
            .filter(HCPInteraction.hcp_name.ilike(f"%{params['hcp_name']}%"))
            .order_by(HCPInteraction.id.desc())
            .first()
        )

    if not interaction:
        return {"error": "No matching interaction found to edit"}

    for field, value in updates.items():
        cleaned = _clean(value)
        if hasattr(interaction, field) and cleaned is not None:
            setattr(interaction, field, cleaned)

    db.commit()
    db.refresh(interaction)

    return {
        "id": interaction.id,
        "hcp_name": interaction.hcp_name,
        "updated_fields": list(updates.keys()),
    }