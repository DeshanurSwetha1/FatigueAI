"""
NLP Processing Service
Handles text preprocessing, feature extraction, and summarization
"""
import re
import json
from typing import List, Tuple, Dict
import random

# ── Simple fallback NLP (no heavy deps needed at runtime) ────────────────────

FATIGUE_KEYWORDS = {
    "sleep": ["sleep", "sleepy", "drowsy", "insomnia", "rest", "tired", "exhausted", "fatigue"],
    "stress": ["stress", "anxious", "overwhelmed", "pressure", "burnout", "tense", "worried"],
    "workload": ["overworked", "overtime", "shift", "hours", "workload", "deadline", "busy"],
    "physical": ["pain", "ache", "headache", "dizzy", "nausea", "weak", "shaky"],
    "cognitive": ["focus", "concentrate", "distracted", "forgetful", "confused", "error", "mistake"],
}

STOPWORDS = {"a","an","the","is","it","in","on","at","to","for","of","and","or","but",
             "not","with","this","that","was","are","were","be","been","being","have",
             "has","had","do","does","did","will","would","could","should","may","might"}

def preprocess_text(text: str) -> str:
    """Lowercase, remove punctuation, strip extra whitespace"""
    text = text.lower()
    text = re.sub(r"[^a-z0-9\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text

def tokenize(text: str) -> List[str]:
    return text.split()

def remove_stopwords(tokens: List[str]) -> List[str]:
    return [t for t in tokens if t not in STOPWORDS]

def simple_lemmatize(word: str) -> str:
    """Very lightweight rule-based lemmatization"""
    suffixes = [("ying","y"),("ied","y"),("ies","y"),("ing",""),("ness",""),
                ("tion","t"),("ed",""),("er",""),("ly",""),("es",""),("s","")]
    for suffix, replacement in suffixes:
        if word.endswith(suffix) and len(word) - len(suffix) > 2:
            return word[:-len(suffix)] + replacement
    return word

def extract_keywords(text: str) -> Dict[str, List[str]]:
    """Extract fatigue-related keywords from narrative"""
    processed = preprocess_text(text)
    tokens = remove_stopwords(tokenize(processed))
    lemmas = [simple_lemmatize(t) for t in tokens]
    
    found = {}
    for category, keywords in FATIGUE_KEYWORDS.items():
        hits = [t for t in lemmas if any(kw in t or t in kw for kw in keywords)]
        if hits:
            found[category] = hits
    return found

def extract_key_factors(report_data: dict) -> List[str]:
    """Determine key contributing factors from structured data + narrative"""
    factors = []
    
    if report_data.get("sleep_duration", 8) < 5:
        factors.append("Severe sleep deprivation (< 5 hours)")
    elif report_data.get("sleep_duration", 8) < 6:
        factors.append("Insufficient sleep (< 6 hours)")
    
    if report_data.get("work_hours", 8) > 12:
        factors.append(f"Extended work hours ({report_data['work_hours']}h)")
    elif report_data.get("work_hours", 8) > 10:
        factors.append(f"Long shift duration ({report_data['work_hours']}h)")

    if report_data.get("stress_level", 5) >= 8:
        factors.append("High stress level reported")
    elif report_data.get("stress_level", 5) >= 6:
        factors.append("Elevated stress level")

    if report_data.get("shift_type") in ["night", "rotating"]:
        factors.append(f"{report_data['shift_type'].capitalize()} shift (circadian disruption)")

    kw = extract_keywords(report_data.get("narrative_text", ""))
    for cat, words in kw.items():
        if cat == "physical" and words:
            factors.append("Physical symptoms reported")
        if cat == "cognitive" and words:
            factors.append("Cognitive impairment indicators present")

    env = report_data.get("environmental_conditions", "").lower()
    if any(w in env for w in ["noise", "hot", "cold", "poor", "dim", "bright"]):
        factors.append("Adverse environmental conditions")

    return factors[:6] if factors else ["Standard fatigue indicators"]

def generate_summary(report_data: dict, risk_level: str, key_factors: List[str]) -> str:
    """
    Rule-based narrative summarization 
    (Replace with HuggingFace BART/T5 when transformers are available)
    """
    employee_id = report_data.get("employee_id", "Unknown")
    sleep = report_data.get("sleep_duration", 0)
    work_hrs = report_data.get("work_hours", 0)
    stress = report_data.get("stress_level", 0)
    shift = report_data.get("shift_type", "day")
    narrative = report_data.get("narrative_text", "")[:120]

    factor_str = "; ".join(key_factors[:3]) if key_factors else "multiple fatigue indicators"

    templates = {
        "High": (
            f"CRITICAL FATIGUE ALERT — Employee {employee_id} presents a HIGH risk profile. "
            f"Assessment reveals {sleep}h sleep against {work_hrs}h of work, with stress rated {stress}/10 "
            f"on a {shift} shift. Key contributors: {factor_str}. "
            f"Narrative excerpt: \"{narrative}...\" "
            f"Immediate intervention and mandatory rest period are strongly recommended."
        ),
        "Medium": (
            f"Employee {employee_id} shows MODERATE fatigue risk indicators. "
            f"With {sleep}h of sleep and {work_hrs}h worked during a {shift} shift, "
            f"stress is at {stress}/10. Factors identified: {factor_str}. "
            f"Narrative: \"{narrative}...\" "
            f"Proactive monitoring and schedule review are advised."
        ),
        "Low": (
            f"Employee {employee_id} demonstrates LOW fatigue risk. "
            f"Sleep ({sleep}h) and workload ({work_hrs}h) metrics are within acceptable ranges, "
            f"with manageable stress ({stress}/10) on a {shift} shift. "
            f"Factors noted: {factor_str}. "
            f"Continue current wellness practices; routine check-ins recommended."
        ),
    }
    return templates.get(risk_level, templates["Medium"])

def get_recommendations(risk_level: str, report_data: dict) -> List[str]:
    """Return actionable recommendations based on risk level and data"""
    base = {
        "High": [
            "Immediately schedule a mandatory 8-hour rest period",
            "Remove employee from safety-critical tasks until cleared",
            "Conduct a medical and psychological fitness assessment",
            "Review and reduce upcoming shift workload",
            "Implement sleep hygiene coaching program",
            "Alert supervisor and safety officer",
        ],
        "Medium": [
            "Recommend employee take a 20-30 minute power nap",
            "Reduce overtime and limit shift extension",
            "Encourage stress management techniques (breathing, mindfulness)",
            "Review work schedule for better sleep window alignment",
            "Provide ergonomic and environmental adjustments",
            "Schedule follow-up assessment within 48 hours",
        ],
        "Low": [
            "Maintain current sleep schedule and healthy habits",
            "Continue regular fatigue monitoring check-ins",
            "Ensure regular short breaks during shifts",
            "Promote hydration and nutritional awareness",
            "Encourage open reporting of fatigue symptoms early",
        ],
    }
    recs = base.get(risk_level, base["Medium"])
    
    # Add specific recommendations based on data
    if report_data.get("sleep_duration", 8) < 5:
        recs.insert(0, "Priority: Address severe sleep deficit — minimum 7-8 hours required")
    if report_data.get("stress_level", 5) >= 8:
        recs.append("Refer to occupational health counselor for stress management support")
    
    return recs[:5]
