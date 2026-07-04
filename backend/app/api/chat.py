from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from app.core.database import get_db
from app.api.auth import get_current_user
from app.models.models import User, Profile, ChatHistory, Assessment, Roadmap, Career
from app.schemas.schemas import ChatMessageCreate, ChatMessageOut, ChatResponse
from app.services.ai_service import ai_service

router = APIRouter(prefix="/chat", tags=["chat"])

@router.post("/message", response_model=ChatResponse)
def send_chat_message(
    payload: ChatMessageCreate, 
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    # Fetch profile
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    profile_data = {}
    if profile:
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
        
    # Fetch assessments
    assessments = db.query(Assessment).filter(Assessment.user_id == current_user.id).all()
    profile_data["assessments"] = [{"type": a.type, "result": a.result} for a in assessments]
    
    # Fetch active roadmap
    active_roadmap = db.query(Roadmap).filter(
        Roadmap.user_id == current_user.id,
        Roadmap.is_active == True
    ).first()
    if active_roadmap:
        career = db.query(Career).filter(Career.id == active_roadmap.career_id).first()
        profile_data["active_roadmap"] = {
            "career": career.title if career else "Unknown",
            "steps": active_roadmap.path_data
        }
        
    # Fetch conversation history (last 15 messages)
    history = db.query(ChatHistory).filter(ChatHistory.user_id == current_user.id).order_by(ChatHistory.created_at.desc()).limit(15).all()
    history.reverse()
    
    chat_history_data = [
        {"role": h.sender, "content": h.message} for h in history
    ]
    
    # Generate response
    response_data = ai_service.generate_chat_response(profile_data, chat_history_data, payload.message)
    
    # Save conversation in database
    user_msg = ChatHistory(
        user_id=current_user.id,
        sender="user",
        message=payload.message
    )
    assistant_msg = ChatHistory(
        user_id=current_user.id,
        sender="assistant",
        message=response_data["reply"]
    )
    db.add_all([user_msg, assistant_msg])
    db.commit()
    
    return response_data


@router.get("/history", response_model=List[ChatMessageOut])
def get_chat_history(
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    history = db.query(ChatHistory).filter(
        ChatHistory.user_id == current_user.id
    ).order_by(ChatHistory.created_at.asc()).all()
    return history


@router.post("/clear")
def clear_chat_history(
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    db.query(ChatHistory).filter(ChatHistory.user_id == current_user.id).delete()
    db.commit()
    return {"status": "success", "message": "Chat history cleared."}
