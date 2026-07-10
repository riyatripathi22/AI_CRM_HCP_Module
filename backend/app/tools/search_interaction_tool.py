from sqlalchemy.orm import Session
from app.models.interaction import HCPInteraction


def search_interactions(db: Session, params: dict) -> dict:
    """Finds past interactions, filtered by HCP name."""
    query = db.query(HCPInteraction)
    hcp_name = params.get("hcp_name")
    if hcp_name:
        query = query.filter(HCPInteraction.hcp_name.ilike(f"%{hcp_name}%"))

    results = query.order_by(HCPInteraction.id.desc()).limit(10).all()

    return {
        "count": len(results),
        "results": [
            {
                "id": r.id,
                "hcp_name": r.hcp_name,
                "interaction_date": str(r.interaction_date) if r.interaction_date else None,
                "sentiment": r.sentiment,
                "outcomes": r.outcomes,
            }
            for r in results
        ],
    }