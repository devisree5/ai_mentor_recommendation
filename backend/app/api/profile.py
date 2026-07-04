from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.api.auth import get_current_user
from app.models.models import User, Profile
from app.schemas.schemas import ProfileOut, ProfileUpdate

router = APIRouter(prefix="/profile", tags=["profile"])

@router.get("/", response_model=ProfileOut)
def get_my_profile(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile

@router.put("/", response_model=ProfileOut)
def update_my_profile(
    profile_in: ProfileUpdate, 
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
        
    update_data = profile_in.model_dump(exclude_unset=True)
    
    # If onboarding fields are completed, mark onboarding_completed = True
    if "onboarding_completed" not in update_data and profile.onboarding_completed is False:
        # Check a few core onboarding fields to auto-complete onboarding status
        required_fields = ["current_class", "interests", "skills"]
        if all(hasattr(profile, field) and getattr(profile, field) or update_data.get(field) for field in required_fields):
            update_data["onboarding_completed"] = True
            
    for field, value in update_data.items():
        setattr(profile, field, value)
        
    db.add(profile)
    db.commit()
    db.refresh(profile)
    return profile
