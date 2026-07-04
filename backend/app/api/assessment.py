from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from app.core.database import get_db
from app.api.auth import get_current_user
from app.models.models import User, Assessment, Profile
from app.schemas.schemas import AssessmentSubmit, AssessmentOut
from app.services.ai_service import ai_service

router = APIRouter(prefix="/assessment", tags=["assessment"])

@router.get("/questions/{type}")
def get_assessment_questions(type: str, current_user: User = Depends(get_current_user)):
    """Fetch structured questions for personality, interest, or skill assessment."""
    if type == "personality":
        return [
            {"id": "q1", "question": "I enjoy solving abstract coding problems and logical puzzles.", "options": ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]},
            {"id": "q2", "question": "I feel comfortable coordinating groups and planning project tasks.", "options": ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]},
            {"id": "q3", "question": "I prefer creating visual artwork, websites, or writing stories.", "options": ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]},
            {"id": "q4", "question": "I like analyzing financial charts and keeping track of budgets.", "options": ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]}
        ]
    elif type == "interest":
        return [
            {"id": "i1", "question": "Which environment excites you most?", "options": ["Research & Laboratory", "Corporate Office", "Startup Garage", "Creative Design Studio"]},
            {"id": "i2", "question": "Which activity would you choose for a weekend project?", "options": ["Building a mobile app", "Day trading stocks", "Writing an analytical essay", "Designing a room interior"]},
            {"id": "i3", "question": "What is your main driver?", "options": ["Solving intellectual problems", "Creating products that scale", "Helping other people", "Achieving high financial success"]}
        ]
    elif type == "skill":
        return [
            {"id": "s1", "question": "Solve: If a machine produces 5 items in 3 minutes, how many items does it make in an hour?", "options": ["60", "80", "100", "120"]},
            {"id": "s2", "question": "Which data structure operates on a First-In-First-Out (FIFO) principle?", "options": ["Stack", "Queue", "Binary Tree", "Graph"]},
            {"id": "s3", "question": "What is the primary role of a central bank?", "options": ["Lending to corporations", "Managing interest rates and money supply", "Enforcing tax laws", "Underwriting initial public offerings"]}
        ]
    else:
        raise HTTPException(status_code=400, detail="Invalid assessment type. Choose: personality, interest, or skill.")


@router.post("/submit", response_model=AssessmentOut)
def submit_assessment(
    payload: AssessmentSubmit, 
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    # Retrieve user profile
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    profile_dict = {
        "name": profile.name if profile else "Student",
        "current_class": profile.current_class if profile else "Unknown",
        "interests": profile.interests if profile else [],
        "skills": profile.skills if profile else []
    }
    
    # Simple algorithmic processing
    answers = payload.questions_answers
    
    # Process results dynamically or fallback
    result_analysis = {}
    if payload.type == "personality":
        # Check q1, q2, q3, q4 mapping to analytical, leadership, creative, methodical
        agree_map = {"Strongly Agree": 5, "Agree": 4, "Neutral": 3, "Disagree": 2, "Strongly Disagree": 1}
        analytical = agree_map.get(answers.get("q1", "Neutral"), 3)
        leadership = agree_map.get(answers.get("q2", "Neutral"), 3)
        creative = agree_map.get(answers.get("q3", "Neutral"), 3)
        methodical = agree_map.get(answers.get("q4", "Neutral"), 3)
        
        result_analysis = {
            "dominant_traits": [],
            "scores": {"analytical": analytical, "leadership": leadership, "creative": creative, "methodical": methodical},
            "summary": "You show a balanced personality with strong inclinations towards your dominant score."
        }
        if analytical >= 4:
            result_analysis["dominant_traits"].append("Analytical Investigator")
        if leadership >= 4:
            result_analysis["dominant_traits"].append("Strategic Director")
        if creative >= 4:
            result_analysis["dominant_traits"].append("Creative Creator")
        if methodical >= 4:
            result_analysis["dominant_traits"].append("Structured Administrator")
            
        if not result_analysis["dominant_traits"]:
            result_analysis["dominant_traits"].append("Generalist Thinker")
            
    elif payload.type == "interest":
        choice1 = answers.get("i1", "Corporate Office")
        choice2 = answers.get("i2", "Building a mobile app")
        result_analysis = {
            "primary_interest_domain": "Technology" if "app" in choice2 or "Garage" in choice1 else "Business & Research",
            "choices_summary": f"Preferred environment: {choice1}, Preferred activity: {choice2}"
        }
    elif payload.type == "skill":
        score = 0
        if answers.get("s1") == "100": score += 1
        if answers.get("s2") == "Queue": score += 1
        if answers.get("s3") == "Managing interest rates and money supply": score += 1
        
        result_analysis = {
            "score": score,
            "max_score": 3,
            "level": "Beginner" if score <= 1 else "Intermediate" if score == 2 else "Advanced",
            "message": "Excellent analytical abilities!" if score == 3 else "Keep practicing to refine skills."
        }
        
    db_assessment = Assessment(
        user_id=current_user.id,
        type=payload.type,
        questions_answers=payload.questions_answers,
        result=result_analysis
    )
    db.add(db_assessment)
    db.commit()
    db.refresh(db_assessment)
    return db_assessment


@router.get("/results", response_model=List[AssessmentOut])
def get_assessment_results(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    results = db.query(Assessment).filter(Assessment.user_id == current_user.id).all()
    return results
