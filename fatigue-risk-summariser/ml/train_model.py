"""
Fatigue Risk ML Model Training Script
Trains Random Forest and Logistic Regression models on synthetic dataset.
Run: python train_model.py

Outputs:
  - models/fatigue_model.pkl
  - models/tfidf_vectorizer.pkl
  - models/evaluation_report.txt
"""

import pandas as pd
import numpy as np
import pickle
import os
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.metrics import (
    classification_report, accuracy_score,
    confusion_matrix, f1_score
)
from sklearn.feature_extraction.text import TfidfVectorizer
from scipy.sparse import hstack, csr_matrix

# ──────────────────────────────────────────────
# 1. Generate Synthetic Training Data
# ──────────────────────────────────────────────

np.random.seed(42)
N = 1000

def generate_dataset(n):
    shift_options = ["day", "night", "rotating"]
    env_options = ["normal", "moderate", "extreme"]
    narratives_high = [
        "I couldn't keep my eyes open during the shift. Felt completely exhausted after 14 hours.",
        "Dozed off twice at my station. Extremely fatigued after back-to-back night shifts.",
        "Can't focus at all. Sleep deprivation is severe. Microsleeps during the drive home.",
        "Working 16 hours straight with only 3 hours of sleep the night before.",
    ]
    narratives_medium = [
        "Feeling somewhat tired today due to deadline pressure and late night work.",
        "Mild fatigue after a long week. Managing but need rest soon.",
        "Slight drowsiness in the afternoon. Overall manageable fatigue level.",
    ]
    narratives_low = [
        "Feeling well-rested and alert. No signs of fatigue after a good night's sleep.",
        "Normal working day. Energy levels are good. Sleep was adequate.",
        "No fatigue concerns today. Shift was manageable and environment was comfortable.",
    ]

    data = []
    for _ in range(n):
        shift = np.random.choice(shift_options, p=[0.5, 0.3, 0.2])
        env = np.random.choice(env_options, p=[0.6, 0.25, 0.15])
        sleep = np.random.uniform(3, 9)
        hours = np.random.uniform(6, 16)
        stress = np.random.randint(1, 11)

        # Compute risk
        score = 0
        score += max(0, (6 - sleep) / 6 * 0.35)
        score += max(0, (hours - 8) / 8 * 0.25)
        score += stress / 10 * 0.20
        score += {"night": 0.12, "rotating": 0.08, "day": 0.0}[shift]
        score += {"extreme": 0.10, "moderate": 0.05, "normal": 0.0}[env]
        score += np.random.uniform(-0.05, 0.05)  # noise

        if score >= 0.65:
            label = "High"
            narr = np.random.choice(narratives_high)
        elif score >= 0.35:
            label = "Medium"
            narr = np.random.choice(narratives_medium)
        else:
            label = "Low"
            narr = np.random.choice(narratives_low)

        data.append({
            "employee_id": f"EMP{np.random.randint(100, 999)}",
            "work_hours": round(hours, 1),
            "sleep_duration": round(sleep, 1),
            "shift_type": shift,
            "stress_level": stress,
            "environmental_conditions": env,
            "narrative": narr,
            "risk_level": label
        })
    return pd.DataFrame(data)

print("📊 Generating training dataset...")
df = generate_dataset(N)
df.to_csv("data/fatigue_dataset.csv", index=False)
print(f"✅ Dataset saved: {len(df)} samples")
print(df["risk_level"].value_counts())

# ──────────────────────────────────────────────
# 2. Feature Engineering
# ──────────────────────────────────────────────

le_shift = LabelEncoder()
le_env = LabelEncoder()
le_label = LabelEncoder()

df["shift_enc"] = le_shift.fit_transform(df["shift_type"])
df["env_enc"] = le_env.fit_transform(df["environmental_conditions"])
df["label_enc"] = le_label.fit_transform(df["risk_level"])

# TF-IDF on narrative
tfidf = TfidfVectorizer(max_features=200, ngram_range=(1, 2), stop_words="english")
X_text = tfidf.fit_transform(df["narrative"])

# Structured features
struct_cols = ["work_hours", "sleep_duration", "shift_enc", "stress_level", "env_enc"]
X_struct = csr_matrix(df[struct_cols].values)

X = hstack([X_struct, X_text])
y = df["label_enc"]

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

# ──────────────────────────────────────────────
# 3. Train Models
# ──────────────────────────────────────────────

models = {
    "Random Forest": RandomForestClassifier(n_estimators=200, max_depth=12, random_state=42, n_jobs=-1),
    "Logistic Regression": LogisticRegression(max_iter=1000, random_state=42),
    "Gradient Boosting": GradientBoostingClassifier(n_estimators=150, learning_rate=0.1, random_state=42),
}

best_model = None
best_f1 = 0
report_lines = []

for name, clf in models.items():
    print(f"\n🔧 Training {name}...")
    clf.fit(X_train, y_train)
    y_pred = clf.predict(X_test)
    f1 = f1_score(y_test, y_pred, average="weighted")
    acc = accuracy_score(y_test, y_pred)
    print(f"  Accuracy: {acc:.4f} | F1: {f1:.4f}")
    report_lines.append(f"\n{'='*40}\n{name}\n{'='*40}")
    report_lines.append(f"Accuracy: {acc:.4f}")
    report_lines.append(classification_report(y_test, y_pred, target_names=le_label.classes_))
    if f1 > best_f1:
        best_f1 = f1
        best_model = clf
        best_name = name

print(f"\n🏆 Best model: {best_name} (F1: {best_f1:.4f})")

# ──────────────────────────────────────────────
# 4. Save Artifacts
# ──────────────────────────────────────────────

os.makedirs("models", exist_ok=True)
with open("models/fatigue_model.pkl", "wb") as f:
    pickle.dump(best_model, f)
with open("models/tfidf_vectorizer.pkl", "wb") as f:
    pickle.dump(tfidf, f)
with open("models/label_encoder.pkl", "wb") as f:
    pickle.dump(le_label, f)

with open("models/evaluation_report.txt", "w") as f:
    f.write("\n".join(report_lines))

print("\n✅ Models saved to models/")
print("📄 Evaluation report: models/evaluation_report.txt")
