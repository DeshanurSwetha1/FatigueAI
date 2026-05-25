"""Prediction and analysis routes"""
from fastapi import APIRouter, HTTPException
from datetime import datetime
import uuid

from models.schemas import FatigueReportInput, PredictionResponse
from services.ml_service import predict_risk
from services.nlp_service import extract_key_factors, generate_summary, get_recommendations
from database import get_db

router = APIRouter()

@router.post("/predict-risk", response_model=PredictionResponse)
async def predict_risk_endpoint(report: FatigueReportInput):
    try:
        data = report.dict()
        
        # ML prediction
        prediction = predict_risk(data)
        risk_level = prediction["risk_level"]
        
        # NLP processing
        key_factors = extract_key_factors(data)
        summary = generate_summary(data, risk_level, key_factors)
        recommendations = get_recommendations(risk_level, data)
        
        # Persist to DB if available
        report_id = str(uuid.uuid4())
        db = get_db()
        if db is not None:
            doc = {
                "_id": report_id,
                **data,
                "risk_level": risk_level,
                "risk_probability": prediction["risk_probability"],
                "confidence_score": prediction["confidence_score"],
                "summary": summary,
                "key_factors": key_factors,
                "recommendations": recommendations,
                "created_at": datetime.utcnow(),
            }
            doc["shift_type"] = str(doc["shift_type"])
            if doc.get("date"): doc["date"] = doc["date"].isoformat()
            await db.reports.insert_one(doc)
        
        return PredictionResponse(
            risk_level=risk_level,
            risk_probability=prediction["risk_probability"],
            confidence_score=prediction["confidence_score"],
            summary=summary,
            key_factors=key_factors,
            recommendations=recommendations,
            report_id=report_id,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/analyze")
async def analyze_text(payload: dict):
    """Quick text-only analysis endpoint"""
    text = payload.get("text", "")
    if not text:
        raise HTTPException(status_code=400, detail="text field required")
    
    from services.nlp_service import extract_keywords, preprocess_text
    processed = preprocess_text(text)
    keywords = extract_keywords(text)
    return {"processed_text": processed, "keywords": keywords, "word_count": len(text.split())}

@router.post("/summarize")
async def summarize_text(payload: dict):
    """Standalone summarization endpoint"""
    text = payload.get("text", "")
    risk_level = payload.get("risk_level", "Medium")
    if not text:
        raise HTTPException(status_code=400, detail="text field required")
    
    from services.nlp_service import generate_summary
    data = {"narrative_text": text, "employee_id": "N/A",
            "sleep_duration": 6, "work_hours": 10,
            "stress_level": 6, "shift_type": "day"}
    summary = generate_summary(data, risk_level, ["Narrative analysis"])
    return {"summary": summary, "risk_level": risk_level}
