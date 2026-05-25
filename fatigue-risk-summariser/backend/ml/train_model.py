"""
Model Training Script
Trains Logistic Regression + Random Forest on synthetic fatigue dataset
Run: python ml/train_model.py
"""
import numpy as np
import pandas as pd
import pickle
import os
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score

SEED = 42
np.random.seed(SEED)
N = 2000  # samples

def generate_dataset(n=N):
    sleep     = np.random.uniform(2, 10, n)
    work      = np.random.uniform(4, 18, n)
    stress    = np.random.randint(1, 11, n).astype(float)
    shift     = np.random.choice([0, 1, 2, 3], n)  # day,night,rotating,extended
    night     = (shift >= 1).astype(float)
    
    # Derived features
    sleep_deficit = np.maximum(0, 8 - sleep)
    work_excess   = np.maximum(0, work - 8)
    ratio         = sleep / np.maximum(work, 1)
    text_score    = np.random.uniform(0, 1, n)
    
    # Risk score for labeling
    score = (
        (sleep_deficit / 6) * 35 +
        (work_excess / 10) * 25 +
        (stress / 10) * 20 +
        night * 10 +
        text_score * 10
    )
    score += np.random.normal(0, 5, n)  # noise
    
    labels = np.where(score >= 60, "High", np.where(score >= 35, "Medium", "Low"))
    
    X = np.column_stack([sleep, work, stress, shift, sleep_deficit, work_excess, ratio, text_score, night])
    return X, labels

def train():
    print("Generating synthetic dataset...")
    X, y = generate_dataset()
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=SEED, stratify=y)
    
    models = {
        "Logistic Regression": Pipeline([
            ("scaler", StandardScaler()),
            ("clf", LogisticRegression(max_iter=500, random_state=SEED, multi_class="multinomial")),
        ]),
        "Random Forest": RandomForestClassifier(n_estimators=150, max_depth=10, random_state=SEED),
        "Gradient Boosting": GradientBoostingClassifier(n_estimators=100, learning_rate=0.1, random_state=SEED),
    }
    
    best_model = None
    best_acc = 0
    
    for name, model in models.items():
        model.fit(X_train, y_train)
        y_pred = model.predict(X_test)
        acc = accuracy_score(y_test, y_pred)
        cv = cross_val_score(model, X, y, cv=5, scoring="accuracy").mean()
        print(f"\n{'='*40}")
        print(f"Model: {name}")
        print(f"Test Accuracy : {acc:.4f}")
        print(f"CV Accuracy   : {cv:.4f}")
        print(classification_report(y_test, y_pred))
        if acc > best_acc:
            best_acc = acc
            best_model = model
            best_name = name
    
    # Save best model
    model_path = os.path.join(os.path.dirname(__file__), "model.pkl")
    with open(model_path, "wb") as f:
        pickle.dump(best_model, f)
    print(f"\n✅ Best model: {best_name} (acc={best_acc:.4f}) saved to {model_path}")

if __name__ == "__main__":
    train()
