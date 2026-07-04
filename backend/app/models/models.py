import uuid
from datetime import datetime
from sqlalchemy import Column, Integer, String, Boolean, Float, DateTime, ForeignKey, JSON, Text
from sqlalchemy.orm import relationship
from app.core.database import Base

def generate_uuid():
    return str(uuid.uuid4())

class User(Base):
    __tablename__ = "users"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    is_active = Column(Boolean, default=True)
    is_admin = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    profile = relationship("Profile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    assessments = relationship("Assessment", back_populates="user", cascade="all, delete-orphan")
    roadmaps = relationship("Roadmap", back_populates="user", cascade="all, delete-orphan")
    recommendations = relationship("Recommendation", back_populates="user", cascade="all, delete-orphan")
    progress_records = relationship("Progress", back_populates="user", cascade="all, delete-orphan")
    bookmarks = relationship("Bookmark", back_populates="user", cascade="all, delete-orphan")
    schedules = relationship("Schedule", back_populates="user", cascade="all, delete-orphan")
    chat_histories = relationship("ChatHistory", back_populates="user", cascade="all, delete-orphan")



class Profile(Base):
    __tablename__ = "profiles"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True)
    name = Column(String(255), nullable=False)
    age = Column(Integer, nullable=True)
    country = Column(String(100), nullable=True)
    state = Column(String(100), nullable=True)
    board = Column(String(100), nullable=True)
    current_class = Column(String(50), nullable=True)  # e.g., "After Class 10", "Graduation"
    gpa = Column(Float, nullable=True)
    
    interests = Column(JSON, default=[])  # list of strings
    favorite_subjects = Column(JSON, default=[])  # list of strings
    skills = Column(JSON, default=[])  # list of strings
    weak_subjects = Column(JSON, default=[])  # list of strings
    learning_style = Column(String(100), nullable=True)  # e.g., "Visual", "Auditory"
    budget = Column(Float, nullable=True)
    preferred_language = Column(String(50), default="English")
    career_goals = Column(String(500), nullable=True)
    dream_companies = Column(JSON, default=[])  # list of strings
    abroad_plans = Column(Boolean, default=False)
    government_job_interest = Column(Boolean, default=False)
    entrepreneurship_interest = Column(Boolean, default=False)
    onboarding_completed = Column(Boolean, default=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    user = relationship("User", back_populates="profile")


class Assessment(Base):
    __tablename__ = "assessments"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    type = Column(String(50), nullable=False)  # "personality", "interest", "skill"
    questions_answers = Column(JSON, nullable=False)  # JSON structure containing quiz Q&A
    result = Column(JSON, nullable=False)  # Result analysis
    created_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="assessments")


class Career(Base):
    __tablename__ = "careers"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    title = Column(String(255), index=True, unique=True, nullable=False)
    category = Column(String(100), index=True, nullable=False)
    description = Column(Text, nullable=False)
    
    # Highly descriptive metadata
    required_skills = Column(JSON, default=[])
    salary_india = Column(JSON, default={})  # e.g., {"entry": "5LPA", "mid": "15LPA", "senior": "35LPA"}
    salary_intl = Column(JSON, default={})   # e.g., {"entry": "$60k", "mid": "$120k", "senior": "$200k"}
    colleges = Column(JSON, default=[])      # Top Indian Colleges
    universities = Column(JSON, default=[])  # Top Intl Universities
    exams = Column(JSON, default=[])         # Entrance Exams
    degrees = Column(JSON, default=[])       # Required degrees
    roadmap = Column(JSON, default=[])       # Array of roadmap steps
    books = Column(JSON, default=[])         # Recommended reading
    courses = Column(JSON, default=[])       # Online courses
    certifications = Column(JSON, default=[])
    resources = Column(JSON, default=[])     # YouTube links or docs
    hiring_companies = Column(JSON, default=[])
    work_life_balance = Column(String(50), default="Medium")
    pros = Column(JSON, default=[])
    cons = Column(JSON, default=[])
    trends = Column(JSON, default=[])
    ai_impact = Column(Text, nullable=True)
    alternatives = Column(JSON, default=[])
    created_at = Column(DateTime, default=datetime.utcnow)
    
    roadmaps = relationship("Roadmap", back_populates="career", cascade="all, delete-orphan")


class Roadmap(Base):
    __tablename__ = "roadmaps"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    career_id = Column(String(36), ForeignKey("careers.id", ondelete="CASCADE"), nullable=False)
    path_data = Column(JSON, nullable=False)  # Custom roadmap nodes generated by AI
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="roadmaps")
    career = relationship("Career", back_populates="roadmaps")


class Subject(Base):
    __tablename__ = "subjects"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=True)  # Link to specific user for personalization
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    stream = Column(String(100), nullable=False)  # e.g., "Science (PCM)", "Commerce", "Humanities"
    grade_level = Column(String(50), nullable=False)  # e.g., "Class 11", "Class 12", "Graduation"
    
    chapters = relationship("Chapter", back_populates="subject", cascade="all, delete-orphan")
    user = relationship("User", backref="subjects")


class Chapter(Base):
    __tablename__ = "chapters"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    subject_id = Column(String(36), ForeignKey("subjects.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(255), nullable=False)
    difficulty = Column(String(50), default="Medium")  # "Easy", "Medium", "Hard"
    estimated_time = Column(Integer, default=120)  # in minutes
    description = Column(Text, nullable=True)
    
    subject = relationship("Subject", back_populates="chapters")
    resources = relationship("Resource", back_populates="chapter", cascade="all, delete-orphan")


class Resource(Base):
    __tablename__ = "resources"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    chapter_id = Column(String(36), ForeignKey("chapters.id", ondelete="CASCADE"), nullable=False)
    type = Column(String(50), nullable=False)  # "video", "note", "question", "assignment", "mock_test"
    title = Column(String(255), nullable=False)
    content = Column(Text, nullable=True)      # notes text, questions list, or assignment descriptions
    url = Column(String(500), nullable=True)          # video link or external doc
    difficulty = Column(String(50), default="Medium")
    
    chapter = relationship("Chapter", back_populates="resources")
    progress_records = relationship("Progress", back_populates="resource", cascade="all, delete-orphan")


class Progress(Base):
    __tablename__ = "progress"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    resource_id = Column(String(36), ForeignKey("resources.id", ondelete="CASCADE"), nullable=False)
    completed = Column(Boolean, default=False)
    score = Column(Integer, nullable=True)  # Quiz score if applicable
    time_spent = Column(Integer, default=0)  # Accumulate study time in minutes
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    user = relationship("User", back_populates="progress_records")
    resource = relationship("Resource", back_populates="progress_records")


class Recommendation(Base):
    __tablename__ = "recommendations"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    career_ids = Column(JSON, nullable=False)  # List of recommended career IDs
    reasoning = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="recommendations")


class Bookmark(Base):
    __tablename__ = "bookmarks"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    item_type = Column(String(50), nullable=False)  # "career", "resource"
    item_id = Column(String(36), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="bookmarks")


class Schedule(Base):
    __tablename__ = "schedules"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    subject_name = Column(String(255), nullable=False)
    date = Column(String(50), nullable=False)  # Store as YYYY-MM-DD
    start_time = Column(String(50), nullable=False)  # e.g., "14:00"
    duration = Column(Integer, default=60)  # in minutes
    completed = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="schedules")


class ChatHistory(Base):
    __tablename__ = "chat_histories"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    sender = Column(String(50), nullable=False) # "user" or "assistant"
    message = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="chat_histories")

