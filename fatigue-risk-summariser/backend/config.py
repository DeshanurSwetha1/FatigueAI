"""Configuration settings"""
import os
from datetime import timedelta

SECRET_KEY = os.getenv("SECRET_KEY", "fatigue-risk-secret-key-2024-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours

MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
DATABASE_NAME = "fatigue_risk_db"

ALLOWED_ORIGINS = ["http://localhost:5173", "http://localhost:3000"]
