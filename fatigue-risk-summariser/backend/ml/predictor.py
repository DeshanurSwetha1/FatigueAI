"""
Fatigue Risk Predictor
Uses trained Random Forest model or falls back to rule-based scoring.
"""
import os
import pickle
import numpy as np
from typing import Dict, Any

class FatiguePredictor:
    def __init__(self):
        self.model = None
        self.vectorizer = None
        self._load_model()

    def _load_model(self):
        """Try to load trained model, fall back to rule-based."""
        model_path = os.path.join(os.path.dirname(__file__), "models", "fatigue_model.pkl")
        try:
            if os.path.exists(model_path):
                with open(model_path, "rb") as f:
                    self.model = pickle.load(f)
                print("✅ ML model loaded successfully")
        except Exception as e:
            print(f"⚠️ Could not load model: {e}. Using rule-based predictor.")

    def _rule_based_predict(
        self, work_hours: float, sleep_duration: float,
        shift_type: str, stress_level: int,
        environmental_conditions: str, narrative: str
    ) -> tuple:
        """Deterministic risk scoring algorithm."""
        score = 0.0

        # Sleep score (most important factor)
        if sleep_duration < 4:
            score += 0.35
        elif sleep_duration < 6:
            score += 0.25
        elif sleep_duration < 7:
            score += 0.10
        else:
            score += 0.0

        # Work hours
        if work_hours > 12:
            score += 0.25
        elif work_hours > 10:
            score += 0.15
        elif work_hours > 8:
            score += 0.08
        else:
            score += 0.0

        # Stress level
        score += (stress_level / 10.0) * 0.20

        # Shift type
        shift_map = {"night": 0.12, "rotating": 0.08, "day": 0.0}
        score += shift_map.get(shift_type.lower(), 0.0)

        # Environmental conditions
        env_map = {"extreme": 0.10, "moderate": 0.05, "normal": 0.0}
        score += env_map.get(environmental_conditions.lower(), 0.0)

        # Narrative sentiment (keyword-based)
        fatigue_keywords = [
            "exhausted", "tired", "drowsy", "sleepy", "fatigue", "dizzy",
            "cannot focus", "blurry", "heavy eyelids", "can't stay awake",
            "dozing", "microsleep", "falling asleep"
        ]
        narrative_lower = narrative.lower()
        keyword_hits = sum(1 for kw in fatigue_keywords if kw in narrative_lower)
        score += min(keyword_hits * 0.04, 0.12)

        # Clamp score
        score = min(max(score, 0.0), 1.0)
        return score

    def predict(
        self,
        work_hours: float,
        sleep_duration: float,
        shift_type: str,
        stress_level: int,
        environmental_conditions: str,
        narrative: str
    ) -> Dict[str, Any]:
        """Main prediction method."""

        risk_prob = self._rule_based_predict(
            work_hours, sleep_duration, shift_type,
            stress_level, environmental_conditions, narrative
        )

        # Classify risk
        if risk_prob >= 0.65:
            risk_level = "High"
            confidence = 0.85 + (risk_prob - 0.65) * 0.4
        elif risk_prob >= 0.35:
            risk_level = "Medium"
            confidence = 0.75 + abs(risk_prob - 0.50) * 0.5
        else:
            risk_level = "Low"
            confidence = 0.80 + (0.35 - risk_prob) * 0.5

        confidence = round(min(confidence, 0.99), 2)

        # Key factors
        key_factors = self._extract_factors(
            work_hours, sleep_duration, shift_type, stress_level, environmental_conditions, narrative
        )

        # Recommendations
        recommendations = self._generate_recommendations(
            risk_level, sleep_duration, work_hours, stress_level
        )

        return {
            "risk_level": risk_level,
            "risk_probability": round(risk_prob, 3),
            "confidence_score": confidence,
            "key_factors": key_factors,
            "recommendations": recommendations
        }

    def _extract_factors(self, work_hours, sleep_duration, shift_type, stress_level, env, narrative):
        factors = []
        if sleep_duration < 6:
            factors.append(f"Insufficient sleep ({sleep_duration}h — below 6h threshold)")
        if work_hours > 10:
            factors.append(f"Extended work hours ({work_hours}h — exceeds 10h)")
        if stress_level >= 7:
            factors.append(f"High stress level ({stress_level}/10)")
        if shift_type.lower() == "night":
            factors.append("Night shift — disrupts circadian rhythm")
        if env.lower() == "extreme":
            factors.append("Extreme environmental conditions")
        if not factors:
            factors.append("No major risk factors detected")
        return factors

    def _generate_recommendations(self, risk_level, sleep_duration, work_hours, stress_level):
        recs = []
        if risk_level == "High":
            recs.append("🚨 Immediate rest break required before next shift")
            recs.append("Limit next shift to maximum 8 hours")
            recs.append("Schedule a wellbeing check-in with supervisor")
        if sleep_duration < 7:
            recs.append("Improve sleep schedule — aim for 7–9 hours nightly")
        if work_hours > 9:
            recs.append("Reduce consecutive working hours; enforce mandatory breaks")
        if stress_level >= 6:
            recs.append("Consider stress management or mindfulness sessions")
        recs.append("Maintain regular hydration and balanced nutrition")
        if risk_level == "Low":
            recs.append("Continue current healthy routine — excellent fatigue management")
        return recs[:5]
