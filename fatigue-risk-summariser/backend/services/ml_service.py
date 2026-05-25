"""
ML Prediction Service
Logistic Regression + Random Forest fatigue risk classifier
"""
import numpy as np
import pickle
import os
from typing import Tuple, Dict

MODEL_PATH = os.path.join(os.path.dirname(__file__), "../ml/model.pkl")

# ── Feature engineering ───────────────────────────────────────────────────────

SHIFT_MAP = {"day": 0, "night": 1, "rotating": 2, "extended": 3}

FATIGUE_WORDS = [
    "exhausted","tired","fatigued","drowsy","sleepy","dizzy","headache",
    "confused","forgetful","error","mistake","slow","weak","burnout",
    "unable","struggling","difficult","overwhelmed","depressed","anxious"
]

def text_fatigue_score(text: str) -> float:
    """Count fatigue-indicating words as a 0-1 score"""
    text_lower = text.lower()
    count = sum(1 for w in FATIGUE_WORDS if w in text_lower)
    return min(count / 5.0, 1.0)

def extract_features(data: dict) -> np.ndarray:
    """Convert report dict to ML feature vector"""
    sleep = float(data.get("sleep_duration", 7))
    work = float(data.get("work_hours", 8))
    stress = float(data.get("stress_level", 5))
    shift = SHIFT_MAP.get(data.get("shift_type", "day"), 0)
    narrative = data.get("narrative_text", "")
    
    sleep_deficit = max(0, 8 - sleep)
    work_excess = max(0, work - 8)
    sleep_work_ratio = sleep / max(work, 1)
    fatigue_text_score = text_fatigue_score(narrative)
    night_shift = 1 if shift in [1, 2] else 0
    
    return np.array([
        sleep,            # raw sleep hours
        work,             # raw work hours  
        stress,           # stress 1-10
        shift,            # shift type encoded
        sleep_deficit,    # hours below 8h sleep
        work_excess,      # hours above 8h work
        sleep_work_ratio, # sleep/work balance
        fatigue_text_score, # narrative fatigue signal
        night_shift,      # night/rotating binary
    ], dtype=float)

# ── Rule-based fallback predictor (no scikit-learn needed) ───────────────────

def rule_based_predict(features: np.ndarray) -> Tuple[str, float, float]:
    """
    Deterministic risk scoring when no trained model is present.
    Returns (risk_level, probability, confidence)
    """
    sleep, work, stress, shift, sleep_deficit, work_excess, ratio, text_score, night = features
    
    score = 0.0
    # Sleep scoring (weight: 35%)
    if sleep < 4:   score += 35
    elif sleep < 5: score += 28
    elif sleep < 6: score += 20
    elif sleep < 7: score += 10
    
    # Work hours (weight: 25%)
    if work > 16:   score += 25
    elif work > 12: score += 20
    elif work > 10: score += 12
    elif work > 8:  score += 6
    
    # Stress (weight: 20%)
    score += (stress / 10.0) * 20
    
    # Shift type (weight: 10%)
    if night: score += 10
    
    # Narrative text (weight: 10%)
    score += text_score * 10
    
    probability = min(score / 100.0, 0.99)
    
    if probability >= 0.60:
        risk = "High"
    elif probability >= 0.35:
        risk = "Medium"
    else:
        risk = "Low"
    
    # Confidence is higher when signals are consistent
    signal_variance = abs(sleep_deficit/8 - work_excess/8)
    confidence = max(0.65, 0.95 - signal_variance * 0.2)
    
    return risk, round(probability, 3), round(confidence, 3)

def predict_risk(report_data: dict) -> Dict:
    """Main prediction entry point"""
    features = extract_features(report_data)
    
    # Try loading trained model first
    if os.path.exists(MODEL_PATH):
        try:
            with open(MODEL_PATH, "rb") as f:
                model = pickle.load(f)
            proba = model.predict_proba([features])[0]
            classes = model.classes_
            max_idx = np.argmax(proba)
            risk_level = classes[max_idx]
            probability = float(proba[max_idx])
            confidence = float(max(proba)) + 0.03
            confidence = min(confidence, 0.99)
        except Exception:
            risk_level, probability, confidence = rule_based_predict(features)
    else:
        risk_level, probability, confidence = rule_based_predict(features)
    
    return {
        "risk_level": risk_level,
        "risk_probability": probability,
        "confidence_score": min(confidence, 0.99),
        "features_used": features.tolist(),
    }
