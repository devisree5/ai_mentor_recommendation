from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from app.core.database import get_db
from app.api.auth import get_current_user
from app.models.models import User, Profile, Assessment, Career, Recommendation, Bookmark
from app.schemas.schemas import CareerOut, CareerBriefOut
from app.services.ai_service import ai_service

router = APIRouter(prefix="/career", tags=["career"])

@router.get("/recommend", response_model=List[CareerOut])
def get_career_recommendations(
    refresh: bool = False, 
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    """Retrieve or trigger AI recommendations for the authenticated user."""
    # Check if recommendation already exists
    existing_rec = db.query(Recommendation).filter(Recommendation.user_id == current_user.id).order_by(Recommendation.created_at.desc()).first()
    
    if existing_rec and not refresh:
        # Fetch careers in the recommendation
        career_ids = existing_rec.career_ids
        careers = db.query(Career).filter(Career.id.in_(career_ids)).all()
        return careers
        
    # Generate new recommendations
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    if not profile or not profile.onboarding_completed:
        raise HTTPException(
            status_code=400,
            detail="Onboarding must be completed before triggering career recommendations."
        )
        
    assessments = db.query(Assessment).filter(Assessment.user_id == current_user.id).all()
    
    # Format inputs for AI
    profile_data = {
        "name": profile.name,
        "age": profile.age,
        "current_class": profile.current_class,
        "interests": profile.interests,
        "skills": profile.skills,
        "favorite_subjects": profile.favorite_subjects,
        "weak_subjects": profile.weak_subjects,
        "learning_style": profile.learning_style,
        "career_goals": profile.career_goals,
        "abroad_plans": profile.abroad_plans,
        "government_job_interest": profile.government_job_interest,
        "entrepreneurship_interest": profile.entrepreneurship_interest
    }
    
    assessments_data = [
        {"type": a.type, "result": a.result} for a in assessments
    ]
    
    ai_result = ai_service.generate_career_recommendations(profile_data, assessments_data)
    
    recommended_careers = ai_result.get("careers", [])
    reasoning = ai_result.get("reasoning", "Recommended based on academic stage and personality.")
    
    career_ids = []
    for c in recommended_careers:
        # Check if career title already exists
        existing_career = db.query(Career).filter(Career.title == c["title"]).first()
        if existing_career:
            # Update fields
            for key, val in c.items():
                setattr(existing_career, key, val)
            db.add(existing_career)
            career_ids.append(existing_career.id)
        else:
            # Create new career
            new_career = Career(**c)
            db.add(new_career)
            db.commit()
            db.refresh(new_career)
            career_ids.append(new_career.id)
            
    db.commit()
    
    # Save the recommendation connection
    new_rec = Recommendation(
        user_id=current_user.id,
        career_ids=career_ids,
        reasoning=reasoning
    )
    db.add(new_rec)
    db.commit()
    
    # Fetch and return the actual DB Career models
    careers = db.query(Career).filter(Career.id.in_(career_ids)).all()
    return careers


@router.get("/list", response_model=List[CareerBriefOut])
def get_all_careers(db: Session = Depends(get_db)):
    careers = db.query(Career).all()
    return careers


@router.get("/{career_id}", response_model=CareerOut)
def get_career_details(career_id: str, db: Session = Depends(get_db)):
    career = db.query(Career).filter(Career.id == career_id).first()
    if not career:
        raise HTTPException(status_code=404, detail="Career not found")
    return career


@router.post("/{career_id}/bookmark")
def bookmark_career(
    career_id: str, 
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    # Check if bookmarked
    existing = db.query(Bookmark).filter(
        Bookmark.user_id == current_user.id,
        Bookmark.item_type == "career",
        Bookmark.item_id == career_id
    ).first()
    
    if existing:
        db.delete(existing)
        db.commit()
        return {"status": "unbookmarked"}
        
    new_bookmark = Bookmark(
        user_id=current_user.id,
        item_type="career",
        item_id=career_id
    )
    db.add(new_bookmark)
    db.commit()
    return {"status": "bookmarked"}


@router.get("/bookmarked/list")
def get_bookmarked_careers(
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    bookmarks = db.query(Bookmark).filter(
        Bookmark.user_id == current_user.id,
        Bookmark.item_type == "career"
    ).all()
    career_ids = [b.item_id for b in bookmarks]
    careers = db.query(Career).filter(Career.id.in_(career_ids)).all()
    return careers


from pydantic import BaseModel

class MindMapExpandRequest(BaseModel):
    node_id: str
    label: str
    path_history: List[str]

@router.post("/mindmap/expand")
def expand_mindmap_node(
    payload: MindMapExpandRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Dynamically generates child nodes for the Mind Map using AI, tailored to the user profile."""
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
        
    profile_data = {
        "name": profile.name,
        "current_class": profile.current_class,
        "interests": profile.interests,
        "skills": profile.skills,
        "favorite_subjects": profile.favorite_subjects,
        "weak_subjects": profile.weak_subjects,
        "learning_style": profile.learning_style,
        "career_goals": profile.career_goals
    }
    
    branches = ai_service.generate_mindmap_branches(
        profile=profile_data,
        path_history=payload.path_history,
        node_id=payload.node_id,
        label=payload.label
    )
    return branches

