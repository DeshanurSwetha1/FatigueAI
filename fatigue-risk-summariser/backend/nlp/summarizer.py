"""
Fatigue Narrative Summarizer
Uses extractive summarization (TextRank-like) + HuggingFace BART/T5 if available.
Falls back to extractive method when transformers are unavailable.
"""

import re
from collections import Counter
from typing import List

class FatigueSummarizer:
    def __init__(self):
        self.hf_available = False
        self.pipeline = None
        self._try_load_hf()

    def _try_load_hf(self):
        """Try to load HuggingFace summarization pipeline."""
        try:
            from transformers import pipeline as hf_pipeline
            self.pipeline = hf_pipeline(
                "summarization",
                model="facebook/bart-large-cnn",
                max_length=80,
                min_length=20
            )
            self.hf_available = True
            print("✅ HuggingFace BART summarizer loaded")
        except Exception as e:
            print(f"⚠️ HuggingFace not available: {e}. Using extractive summarizer.")

    def _extractive_summarize(self, text: str) -> str:
        """TextRank-inspired extractive summarization."""
        # Clean
        text = re.sub(r'\s+', ' ', text.strip())
        sentences = re.split(r'(?<=[.!?])\s+', text)

        if len(sentences) <= 2:
            return text[:300]

        # Score sentences by fatigue keyword frequency
        fatigue_terms = {
            "fatigue", "tired", "exhausted", "sleepy", "drowsy", "dizzy",
            "rest", "sleep", "shift", "hours", "stress", "risk", "alert",
            "microsleep", "dozing", "unable", "difficult", "severe", "extreme"
        }

        def score_sentence(sent):
            words = sent.lower().split()
            return sum(1 for w in words if w in fatigue_terms)

        scored = [(score_sentence(s), s) for s in sentences if len(s.split()) > 5]
        scored.sort(key=lambda x: -x[0])

        # Pick top 2 sentences
        top = [s for _, s in scored[:2]]
        summary = " ".join(top)

        # Trim to ~120 words
        words = summary.split()
        if len(words) > 120:
            summary = " ".join(words[:120]) + "..."

        return summary if summary else text[:200]

    def _abstractive_template(self, text: str, risk_level: str = None) -> str:
        """
        Template-based abstractive summary when HF is not available.
        Extracts key numbers and generates a structured sentence.
        """
        # Extract hours/numbers
        hours_match = re.search(r'(\d+)\s*hour', text, re.IGNORECASE)
        sleep_match = re.search(r'(\d+)\s*hour[s]?\s*of\s*sleep', text, re.IGNORECASE)
        shift_match = re.search(r'(night|day|rotating)\s*shift', text, re.IGNORECASE)

        parts = []
        if shift_match:
            parts.append(f"the employee worked a {shift_match.group(1)} shift")
        if hours_match and not sleep_match:
            parts.append(f"lasting approximately {hours_match.group(1)} hours")
        if sleep_match:
            parts.append(f"with only {sleep_match.group(1)} hours of sleep")

        # Detect severity words
        if any(w in text.lower() for w in ["extreme", "severe", "critical", "unable", "cannot"]):
            severity = "severe fatigue indicators were noted"
        elif any(w in text.lower() for w in ["mild", "slight", "manageable"]):
            severity = "mild fatigue indicators were reported"
        else:
            severity = "moderate fatigue signs were identified"

        base = "The fatigue report indicates " + severity
        if parts:
            base += ": " + ", ".join(parts) + "."
        else:
            base += "."

        return base

    def summarize(self, narrative: str, risk_level: str = None) -> str:
        """Main summarization method — tries HF first, falls back to extractive."""
        if len(narrative.split()) < 10:
            return narrative

        if self.hf_available and self.pipeline:
            try:
                result = self.pipeline(narrative[:1024], truncation=True)
                return result[0]["summary_text"]
            except Exception as e:
                print(f"HF summarization failed: {e}")

        # Extractive + template hybrid
        extractive = self._extractive_summarize(narrative)
        abstract = self._abstractive_template(narrative, risk_level)
        return f"{abstract} {extractive}".strip()
