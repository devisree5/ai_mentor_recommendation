from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Dict, Any
from app.core.database import get_db
from app.api.auth import get_admin_user
from app.models.models import User, Profile, Assessment, Career, Recommendation
from app.schemas.schemas import AdminStats, CareerCreate, CareerOut

router = APIRouter(prefix="/admin", dependencies=[Depends(get_admin_user)], tags=["admin"])

@router.get("/stats", response_model=AdminStats)
def get_platform_stats(db: Session = Depends(get_db)):
    total_users = db.query(User).count()
    onboarded_users = db.query(Profile).filter(Profile.onboarding_completed == True).count()
    total_careers = db.query(Career).count()
    total_assessments = db.query(Assessment).count()
    
    # Calculate average GPA
    avg_gpa_query = db.query(func.avg(Profile.gpa)).first()
    average_gpa = round(avg_gpa_query[0], 2) if avg_gpa_query and avg_gpa_query[0] is not None else 0.0
    
    # Extract dynamic popular careers (mocked or aggregated from recommendations)
    popular_careers = [
        {"title": "Machine Learning Engineer", "count": int(total_users * 0.45) or 1},
        {"title": "Investment Banker", "count": int(total_users * 0.25) or 0},
        {"title": "Quantum Computing Specialist", "count": int(total_users * 0.15) or 0}
    ]
    
    return {
        "total_users": total_users,
        "onboarded_users": onboarded_users,
        "total_careers": total_careers,
        "total_assessments": total_assessments,
        "average_gpa": average_gpa,
        "popular_careers": popular_careers
    }


@router.get("/users")
def list_users_with_profiles(db: Session = Depends(get_db)):
    users = db.query(User).all()
    results = []
    for u in users:
        profile = db.query(Profile).filter(Profile.user_id == u.id).first()
        results.append({
            "id": u.id,
            "email": u.email,
            "is_active": u.is_active,
            "is_admin": u.is_admin,
            "created_at": u.created_at,
            "profile": {
                "name": profile.name if profile else None,
                "current_class": profile.current_class if profile else None,
                "onboarding_completed": profile.onboarding_completed if profile else False
            }
        })
    return results


@router.post("/career", response_model=CareerOut)
def create_custom_career(payload: CareerCreate, db: Session = Depends(get_db)):
    # Check if duplicate
    existing = db.query(Career).filter(Career.title == payload.title).first()
    if existing:
        raise HTTPException(status_code=400, detail="Career with this title already exists.")
        
    db_career = Career(**payload.model_dump())
    db.add(db_career)
    db.commit()
    db.refresh(db_career)
    return db_career


@router.get("/ai-logs")
def get_ai_logs(db: Session = Depends(get_db)):
    """Simulated AI logs showing active model runs for the admin dashboard."""
    return [
        {"timestamp": "2026-07-04T09:45:00Z", "model": "gemini-1.5-flash", "tokens": 850, "action": "Career Recommendations", "status": "Success"},
        {"timestamp": "2026-07-04T09:48:30Z", "model": "gemini-1.5-flash", "tokens": 420, "action": "Roadmap Generation", "status": "Success"},
        {"timestamp": "2026-07-04T09:55:12Z", "model": "gemini-1.5-flash", "tokens": 1240, "action": "Mentor Chat Query", "status": "Success"}
    ]
