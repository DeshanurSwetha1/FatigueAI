"""Authentication routes - signup, login"""
from fastapi import APIRouter, HTTPException, status, Request
from datetime import datetime
import uuid

from models.schemas import UserSignup, UserLogin, TokenResponse
from services.auth_service import hash_password, verify_password, create_access_token
from database import get_db

router = APIRouter()

@router.post("/signup", response_model=TokenResponse)
async def signup(user: UserSignup):
    db = get_db()
    if db is None:
        # In-memory fallback for demo
        token = create_access_token({"sub": user.email, "name": user.name, "role": user.role})
        return {"access_token": token, "token_type": "bearer",
                "user": {"name": user.name, "email": user.email, "role": user.role}}
    
    existing = await db.users.find_one({"email": user.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_doc = {
        "_id": str(uuid.uuid4()),
        "name": user.name,
        "email": user.email,
        "password": hash_password(user.password),
        "role": user.role,
        "created_at": datetime.utcnow(),
    }
    await db.users.insert_one(user_doc)
    token = create_access_token({"sub": user.email, "name": user.name, "role": user.role})
    return {"access_token": token, "token_type": "bearer",
            "user": {"name": user.name, "email": user.email, "role": user.role}}

@router.post("/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    db = get_db()
    
    # Demo mode: accept demo@example.com / password123
    if credentials.email == "demo@example.com" and credentials.password == "password123":
        token = create_access_token({"sub": "demo@example.com", "name": "Demo User", "role": "admin"})
        return {"access_token": token, "token_type": "bearer",
                "user": {"name": "Demo User", "email": "demo@example.com", "role": "admin"}}
    
    if db is None:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    user = await db.users.find_one({"email": credentials.email})
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    token = create_access_token({"sub": user["email"], "name": user["name"], "role": user.get("role","user")})
    return {"access_token": token, "token_type": "bearer",
            "user": {"name": user["name"], "email": user["email"], "role": user.get("role","user")}}
