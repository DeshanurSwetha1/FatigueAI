"""Pydantic schemas for request/response models"""
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum

class ShiftType(str, Enum):
    day = "day"
    night = "night"
    rotating = "rotating"
    extended = "extended"

class RiskLevel(str, Enum):
    low = "Low"
    medium = "Medium"
    high = "High"

class UserSignup(BaseModel):
    name: str = Field(..., min_length=2)
    email: EmailStr
    password: str = Field(..., min_length=6)
    role: Optional[str] = "user"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict

class FatigueReportInput(BaseModel):
    employee_id: str
    work_hours: float = Field(..., ge=0, le=24)
    sleep_duration: float = Field(..., ge=0, le=24)
    shift_type: ShiftType
    stress_level: int = Field(..., ge=1, le=10)
    environmental_conditions: str
    narrative_text: str = Field(..., min_length=10)
    date: Optional[datetime] = None

class PredictionResponse(BaseModel):
    risk_level: RiskLevel
    risk_probability: float
    confidence_score: float
    summary: str
    key_factors: List[str]
    recommendations: List[str]
    report_id: Optional[str] = None

class DashboardMetrics(BaseModel):
    total_reports: int
    high_risk: int
    medium_risk: int
    low_risk: int
    recent_trend: List[dict]
    risk_distribution: List[dict]
