"""Reports CRUD routes"""
from fastapi import APIRouter, HTTPException, Query
from typing import Optional
from datetime import datetime
from database import get_db
import uuid

from services.ml_service import predict_risk
from services.nlp_service import extract_key_factors, generate_summary, get_recommendations

router = APIRouter()

# In-memory store for demo (when no MongoDB)
_demo_reports = []

def _seed_demo_data():
    """Seed some demo reports"""
    import random, datetime as dt
    samples = [
        {"employee_id":"EMP001","work_hours":14,"sleep_duration":4,"shift_type":"night","stress_level":9,"environmental_conditions":"noisy","narrative_text":"I am extremely exhausted after 3 consecutive night shifts. Unable to focus, making errors constantly."},
        {"employee_id":"EMP002","work_hours":8,"sleep_duration":7,"shift_type":"day","stress_level":4,"environmental_conditions":"normal","narrative_text":"Feeling fine today, had a good rest and manageable workload."},
        {"employee_id":"EMP003","work_hours":12,"sleep_duration":5,"shift_type":"rotating","stress_level":7,"environmental_conditions":"bright lights","narrative_text":"Struggling with the rotating schedule, headaches and difficulty concentrating."},
        {"employee_id":"EMP004","work_hours":10,"sleep_duration":6,"shift_type":"day","stress_level":6,"environmental_conditions":"normal","narrative_text":"A bit tired from the extended shift but managing. Some stress from deadlines."},
        {"employee_id":"EMP005","work_hours":16,"sleep_duration":3,"shift_type":"extended","stress_level":10,"environmental_conditions":"noisy, hot","narrative_text":"Completely burnt out. Cannot keep eyes open. Dangerous to continue working."},
        {"employee_id":"EMP006","work_hours":8,"sleep_duration":8,"shift_type":"day","stress_level":3,"environmental_conditions":"comfortable","narrative_text":"Feeling well rested and focused. No fatigue symptoms noted."},
    ]
    for i, s in enumerate(samples):
        pred = predict_risk(s)
        factors = extract_key_factors(s)
        summary = generate_summary(s, pred["risk_level"], factors)
        recs = get_recommendations(pred["risk_level"], s)
        days_ago = (len(samples) - i) * 3
        _demo_reports.append({
            "_id": str(uuid.uuid4()),
            **s,
            "risk_level": pred["risk_level"],
            "risk_probability": pred["risk_probability"],
            "confidence_score": pred["confidence_score"],
            "summary": summary,
            "key_factors": factors,
            "recommendations": recs,
            "created_at": (datetime.utcnow() - dt.timedelta(days=days_ago)).isoformat(),
        })

_seed_demo_data()

@router.get("/")
async def get_reports(
    risk_level: Optional[str] = None,
    employee_id: Optional[str] = None,
    limit: int = Query(50, le=200),
    skip: int = 0,
):
    db = get_db()
    if db is None:
        reports = _demo_reports.copy()
        if risk_level:
            reports = [r for r in reports if r["risk_level"].lower() == risk_level.lower()]
        if employee_id:
            reports = [r for r in reports if r["employee_id"] == employee_id]
        return {"reports": reports[skip:skip+limit], "total": len(reports)}
    
    query = {}
    if risk_level: query["risk_level"] = risk_level
    if employee_id: query["employee_id"] = employee_id
    cursor = db.reports.find(query).sort("created_at", -1).skip(skip).limit(limit)
    reports = []
    async for doc in cursor:
        doc["id"] = doc.pop("_id")
        reports.append(doc)
    total = await db.reports.count_documents(query)
    return {"reports": reports, "total": total}

@router.get("/{report_id}")
async def get_report(report_id: str):
    db = get_db()
    if db is None:
        r = next((r for r in _demo_reports if r["_id"] == report_id), None)
        if not r: raise HTTPException(404, "Report not found")
        return r
    doc = await db.reports.find_one({"_id": report_id})
    if not doc: raise HTTPException(404, "Report not found")
    doc["id"] = doc.pop("_id")
    return doc

@router.delete("/{report_id}")
async def delete_report(report_id: str):
    db = get_db()
    if db is None:
        global _demo_reports
        _demo_reports = [r for r in _demo_reports if r["_id"] != report_id]
        return {"message": "Deleted"}
    result = await db.reports.delete_one({"_id": report_id})
    if result.deleted_count == 0:
        raise HTTPException(404, "Report not found")
    return {"message": "Deleted"}
