from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import and_
from typing import List, Dict, Any
from app.core.database import get_db
from app.api.auth import get_current_user
from app.models.models import User, Profile, Subject, Chapter, Resource, Progress, Schedule
from app.schemas.schemas import SubjectOut, ProgressUpdate, ScheduleCreate, ScheduleOut
from app.services.ai_service import ai_service

router = APIRouter(prefix="/learning", tags=["learning"])

@router.get("/roadmap", response_model=List[SubjectOut])
def get_learning_roadmap(
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    # 1. Query user-specific subjects
    subjects = db.query(Subject).filter(Subject.user_id == current_user.id).all()
    
    # 2. If no subjects exist, trigger AI Curator
    if not subjects:
        profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
        interests = profile.interests if (profile and profile.interests) else ["Technology", "Software Engineering"]
        grade = profile.current_class if (profile and profile.current_class) else "After Class 10"
        
        # Call Gemini AI to curate interest-specific learning resource nodes
        ai_syllabus = ai_service.generate_learning_roadmap(interests, grade)
        
        # Save to database
        for sub_data in ai_syllabus:
            db_subject = Subject(
                user_id=current_user.id,
                name=sub_data["name"],
                description=sub_data.get("description", ""),
                stream=sub_data.get("stream", "Science"),
                grade_level=sub_data.get("grade_level", grade)
            )
            db.add(db_subject)
            db.commit()
            db.refresh(db_subject)
            
            for ch_data in sub_data.get("chapters", []):
                db_chapter = Chapter(
                    subject_id=db_subject.id,
                    name=ch_data["name"],
                    difficulty=ch_data.get("difficulty", "Medium"),
                    estimated_time=ch_data.get("estimated_time", 120),
                    description=ch_data.get("description", "")
                )
                db.add(db_chapter)
                db.commit()
                db.refresh(db_chapter)
                
                for res_data in ch_data.get("resources", []):
                    db_res = Resource(
                        chapter_id=db_chapter.id,
                        type=res_data["type"],
                        title=res_data["title"],
                        content=res_data.get("content", ""),
                        url=res_data.get("url", ""),
                        difficulty=res_data.get("difficulty", "Medium")
                    )
                    db.add(db_res)
                    
            db.commit()
            
        # Re-fetch populated subjects
        subjects = db.query(Subject).filter(Subject.user_id == current_user.id).all()
        
    # 3. Pull progress trackers to map completion states and study durations
    user_progress = db.query(Progress).filter(Progress.user_id == current_user.id).all()
    completed_map = {p.resource_id: p.completed for p in user_progress}
    time_map = {p.resource_id: p.time_spent for p in user_progress}
    
    result = []
    for sub in subjects:
        chapters_out = []
        for ch in sub.chapters:
            resources_out = []
            for res in ch.resources:
                resources_out.append({
                    "id": res.id,
                    "chapter_id": res.chapter_id,
                    "type": res.type,
                    "title": res.title,
                    "content": res.content,
                    "url": res.url,
                    "difficulty": res.difficulty,
                    "completed": completed_map.get(res.id, False),
                    "time_spent": time_map.get(res.id, 0)
                })
            chapters_out.append({
                "id": ch.id,
                "subject_id": ch.subject_id,
                "name": ch.name,
                "difficulty": ch.difficulty,
                "estimated_time": ch.estimated_time,
                "description": ch.description,
                "resources": resources_out
            })
        result.append({
            "id": sub.id,
            "name": sub.name,
            "description": sub.description,
            "stream": sub.stream,
            "grade_level": sub.grade_level,
            "chapters": chapters_out
        })
    return result


@router.post("/progress")
def update_progress(
    payload: ProgressUpdate, 
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    res = db.query(Resource).filter(Resource.id == payload.resource_id).first()
    if not res:
        raise HTTPException(status_code=404, detail="Resource not found")
        
    progress = db.query(Progress).filter(
        and_(Progress.user_id == current_user.id, Progress.resource_id == payload.resource_id)
    ).first()
    
    time_increment = payload.time_spent or 0
    
    if progress:
        progress.completed = payload.completed
        if payload.score is not None:
            progress.score = payload.score
        # Increment time spent studying this resource
        progress.time_spent += time_increment
    else:
        progress = Progress(
            user_id=current_user.id,
            resource_id=payload.resource_id,
            completed=payload.completed,
            score=payload.score,
            time_spent=time_increment
        )
        db.add(progress)
        
    db.commit()
    db.refresh(progress)
    return {
        "status": "success", 
        "completed": progress.completed, 
        "time_spent": progress.time_spent
    }


# --- Schedule/Timetable Endpoints ---

@router.get("/schedule", response_model=List[ScheduleOut])
def get_study_schedule(
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    schedules = db.query(Schedule).filter(Schedule.user_id == current_user.id).all()
    return schedules


@router.post("/schedule", response_model=ScheduleOut)
def create_study_slot(
    payload: ScheduleCreate, 
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    db_slot = Schedule(
        user_id=current_user.id,
        subject_name=payload.subject_name,
        date=payload.date,
        start_time=payload.start_time,
        duration=payload.duration,
        completed=payload.completed
    )
    db.add(db_slot)
    db.commit()
    db.refresh(db_slot)
    return db_slot


@router.put("/schedule/{slot_id}", response_model=ScheduleOut)
def update_study_slot(
    slot_id: str,
    payload: Dict[str, Any],
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    slot = db.query(Schedule).filter(
        and_(Schedule.id == slot_id, Schedule.user_id == current_user.id)
    ).first()
    if not slot:
        raise HTTPException(status_code=404, detail="Study slot not found")
        
    if "completed" in payload:
        slot.completed = payload["completed"]
    if "subject_name" in payload:
        slot.subject_name = payload["subject_name"]
    if "date" in payload:
        slot.date = payload["date"]
    if "start_time" in payload:
        slot.start_time = payload["start_time"]
    if "duration" in payload:
        slot.duration = payload["duration"]
        
    db.commit()
    db.refresh(slot)
    return slot


@router.delete("/schedule/{slot_id}")
def delete_study_slot(
    slot_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    slot = db.query(Schedule).filter(
        and_(Schedule.id == slot_id, Schedule.user_id == current_user.id)
    ).first()
    if not slot:
        raise HTTPException(status_code=404, detail="Study slot not found")
        
    db.delete(slot)
    db.commit()
    return {"status": "success", "message": "Study slot deleted."}
