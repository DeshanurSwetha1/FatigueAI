"""Dashboard metrics routes"""
from fastapi import APIRouter
from datetime import datetime, timedelta
from database import get_db
from routes.reports import _demo_reports

router = APIRouter()

@router.get("/metrics")
async def get_metrics():
    db = get_db()
    if db is None:
        reports = _demo_reports
    else:
        reports = []
        async for doc in db.reports.find({}):
            reports.append(doc)

    total = len(reports)
    high = sum(1 for r in reports if r.get("risk_level") == "High")
    medium = sum(1 for r in reports if r.get("risk_level") == "Medium")
    low = sum(1 for r in reports if r.get("risk_level") == "Low")

    # Trend: last 7 days
    now = datetime.utcnow()
    trend = []
    for i in range(6, -1, -1):
        day = now - timedelta(days=i)
        label = day.strftime("%b %d")
        count = 0
        for r in reports:
            created = r.get("created_at", "")
            if isinstance(created, datetime):
                rd = created
            else:
                try: rd = datetime.fromisoformat(str(created)[:19])
                except: continue
            if rd.date() == day.date():
                count += 1
        trend.append({"date": label, "count": count})

    return {
        "total_reports": total,
        "high_risk": high,
        "medium_risk": medium,
        "low_risk": low,
        "recent_trend": trend,
        "risk_distribution": [
            {"name": "High", "value": high, "color": "#ef4444"},
            {"name": "Medium", "value": medium, "color": "#f59e0b"},
            {"name": "Low", "value": low, "color": "#22c55e"},
        ],
    }
