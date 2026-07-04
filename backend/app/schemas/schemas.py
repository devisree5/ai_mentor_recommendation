from pydantic import BaseModel, EmailStr, Field
from typing import List, Dict, Any, Optional
from datetime import datetime

# --- Token Schemas ---
class Token(BaseModel):
    access_token: str
    token_type: str
    is_admin: bool = False

class TokenData(BaseModel):
    email: Optional[str] = None


# --- User Schemas ---
class UserCreate(BaseModel):
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: str
    email: EmailStr
    is_active: bool
    is_admin: bool
    created_at: datetime

    class Config:
        from_attributes = True


# --- Profile Schemas ---
class ProfileBase(BaseModel):
    name: str
    age: Optional[int] = None
    country: Optional[str] = None
    state: Optional[str] = None
    board: Optional[str] = None
    current_class: Optional[str] = None
    gpa: Optional[float] = None
    interests: List[str] = []
    favorite_subjects: List[str] = []
    skills: List[str] = []
    weak_subjects: List[str] = []
    learning_style: Optional[str] = None
    budget: Optional[float] = None
    preferred_language: str = "English"
    career_goals: Optional[str] = None
    dream_companies: List[str] = []
    abroad_plans: bool = False
    government_job_interest: bool = False
    entrepreneurship_interest: bool = False

class ProfileCreate(ProfileBase):
    pass

class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    age: Optional[int] = None
    country: Optional[str] = None
    state: Optional[str] = None
    board: Optional[str] = None
    current_class: Optional[str] = None
    gpa: Optional[float] = None
    interests: Optional[List[str]] = None
    favorite_subjects: Optional[List[str]] = None
    skills: Optional[List[str]] = None
    weak_subjects: Optional[List[str]] = None
    learning_style: Optional[str] = None
    budget: Optional[float] = None
    preferred_language: Optional[str] = None
    career_goals: Optional[str] = None
    dream_companies: Optional[List[str]] = None
    abroad_plans: Optional[bool] = None
    government_job_interest: Optional[bool] = None
    entrepreneurship_interest: Optional[bool] = None
    onboarding_completed: Optional[bool] = None

class ProfileOut(ProfileBase):
    id: str
    user_id: str
    onboarding_completed: bool
    updated_at: datetime

    class Config:
        from_attributes = True


# --- Assessment Schemas ---
class AssessmentSubmit(BaseModel):
    type: str  # "personality", "interest", "skill"
    questions_answers: Dict[str, Any]

class AssessmentOut(BaseModel):
    id: str
    user_id: str
    type: str
    questions_answers: Dict[str, Any]
    result: Dict[str, Any]
    created_at: datetime

    class Config:
        from_attributes = True


# --- Career Schemas ---
class CareerBase(BaseModel):
    title: str
    category: str
    description: str
    required_skills: List[str] = []
    salary_india: Dict[str, str] = {}
    salary_intl: Dict[str, str] = {}
    colleges: List[str] = []
    universities: List[str] = []
    exams: List[str] = []
    degrees: List[str] = []
    roadmap: List[Dict[str, Any]] = []
    books: List[Dict[str, str]] = []
    courses: List[Dict[str, str]] = []
    certifications: List[str] = []
    resources: List[Dict[str, str]] = []
    hiring_companies: List[str] = []
    work_life_balance: str = "Medium"
    pros: List[str] = []
    cons: List[str] = []
    trends: List[str] = []
    ai_impact: Optional[str] = None
    alternatives: List[str] = []

class CareerCreate(CareerBase):
    pass

class CareerOut(CareerBase):
    id: str
    created_at: datetime

    class Config:
        from_attributes = True

class CareerBriefOut(BaseModel):
    id: str
    title: str
    category: str
    description: str
    required_skills: List[str]

    class Config:
        from_attributes = True


# --- Roadmap Schemas ---
class RoadmapOut(BaseModel):
    id: str
    user_id: str
    career_id: str
    path_data: List[Dict[str, Any]]
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


# --- Subject/Chapter/Resource Schemas ---
class ResourceOut(BaseModel):
    id: str
    chapter_id: str
    type: str
    title: str
    content: Optional[str] = None
    url: Optional[str] = None
    difficulty: str
    completed: bool = False
    time_spent: int = 0  # study duration in minutes

    class Config:
        from_attributes = True

class ChapterOut(BaseModel):
    id: str
    subject_id: str
    name: str
    difficulty: str
    estimated_time: int
    description: Optional[str] = None
    resources: List[ResourceOut] = []

    class Config:
        from_attributes = True

class SubjectOut(BaseModel):
    id: str
    name: str
    description: Optional[str] = None
    stream: str
    grade_level: str
    chapters: List[ChapterOut] = []

    class Config:
        from_attributes = True


# --- Progress Schemas ---
class ProgressUpdate(BaseModel):
    resource_id: str
    completed: bool
    score: Optional[int] = None
    time_spent: Optional[int] = None  # time increment in minutes


# --- Schedule/Timetable Schemas ---
class ScheduleCreate(BaseModel):
    subject_name: str
    date: str  # YYYY-MM-DD
    start_time: str  # "14:00"
    duration: int  # minutes
    completed: bool = False

class ScheduleOut(BaseModel):
    id: str
    user_id: str
    subject_name: str
    date: str
    start_time: str
    duration: int
    completed: bool
    created_at: datetime

    class Config:
        from_attributes = True


# --- Analytics/Admin Schemas ---
class AdminStats(BaseModel):
    total_users: int
    onboarded_users: int
    total_careers: int
    total_assessments: int
    average_gpa: Optional[float] = None
    popular_careers: List[Dict[str, Any]]


# --- Chat Schemas ---
class ChatMessageCreate(BaseModel):
    message: str

class ChatMessageOut(BaseModel):
    id: str
    sender: str
    message: str
    created_at: datetime

    class Config:
        from_attributes = True

class ChatResponse(BaseModel):
    reply: str
    recommended_tasks: List[str] = []

