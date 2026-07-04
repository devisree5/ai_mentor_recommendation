from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from app.core.database import get_db
from app.api.auth import get_current_user
from app.models.models import User, Profile, Career, Roadmap
from app.schemas.schemas import RoadmapOut
from app.services.ai_service import ai_service

router = APIRouter(prefix="/roadmap", tags=["roadmap"])

@router.post("/generate/{career_id}", response_model=RoadmapOut)
def generate_roadmap(
    career_id: str, 
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    # Check if career exists
    career = db.query(Career).filter(Career.id == career_id).first()
    if not career:
        # Dynamically seed new Career records for dynamically generated nodes
        title = career_id
        if career_id.startswith("dyn-"):
            title = career_id[4:].replace("-", " ").title()
        elif "-" in career_id:
            title = career_id.replace("-", " ").title()
        else:
            title = career_id.title()
            
        if career_id in ["class-10", "pcm-12", "pcb-12", "commerce-12", "humanities-12", "btech"]:
            raise HTTPException(status_code=400, detail="Roadmaps can only be activated for specific career roles or specializations.")
            
        career = Career(
            id=career_id,
            title=title,
            category="Specialized Engineering & Sciences",
            description=f"A personalized career pathway focusing on advanced systems and applications in {title}.",
            required_skills=["Critical Thinking", "Problem Solving", "Domain Frameworks"],
            salary_india={"entry": "8 LPA", "mid": "18 LPA", "senior": "40+ LPA"},
            salary_intl={"entry": "$80,000", "mid": "$135,000", "senior": "$200,000+"},
            hiring_companies=["Google", "SpaceX", "ISRO", "DRDO", "Hiring Labs"]
        )
        db.add(career)
        db.commit()
        db.refresh(career)

        
    # Check if roadmap already exists
    existing = db.query(Roadmap).filter(
        Roadmap.user_id == current_user.id,
        Roadmap.career_id == career_id
    ).first()
    
    if existing:
        return existing
        
    # Get profile
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    profile_data = {
        "current_class": profile.current_class if profile else "Class 10",
        "skills": profile.skills if profile else [],
        "interests": profile.interests if profile else [],
        "learning_style": profile.learning_style if profile else "Visual"
    }
    
    # Generate nodes via AI Service
    path_data = ai_service.generate_career_roadmap(profile_data, career.title)
    
    # Deactivate other roadmaps
    db.query(Roadmap).filter(Roadmap.user_id == current_user.id).update({"is_active": False})
    
    new_roadmap = Roadmap(
        user_id=current_user.id,
        career_id=career_id,
        path_data=path_data,
        is_active=True
    )
    db.add(new_roadmap)
    db.commit()
    db.refresh(new_roadmap)
    return new_roadmap


@router.get("/active", response_model=RoadmapOut)
def get_active_roadmap(
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    roadmap = db.query(Roadmap).filter(
        Roadmap.user_id == current_user.id,
        Roadmap.is_active == True
    ).first()
    if not roadmap:
        # Fallback to the latest roadmap
        roadmap = db.query(Roadmap).filter(
            Roadmap.user_id == current_user.id
        ).order_by(Roadmap.created_at.desc()).first()
        
    if not roadmap:
        raise HTTPException(status_code=404, detail="No active roadmaps found.")
    return roadmap


@router.get("/list", response_model=List[RoadmapOut])
def get_all_my_roadmaps(
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    roadmaps = db.query(Roadmap).filter(Roadmap.user_id == current_user.id).all()
    return roadmaps
