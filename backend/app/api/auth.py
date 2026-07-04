from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from jose import jwt, JWTError
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.database import get_db
from app.core.security import verify_password, get_password_hash, create_access_token
from app.models.models import User, Profile
from app.schemas.schemas import UserCreate, UserOut, Token, TokenData

router = APIRouter(prefix="/auth", tags=["auth"])

oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_STR}/auth/token")

def get_current_user(db: Session = Depends(get_db), token: str = Depends(oauth2_scheme)) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
        token_data = TokenData(email=email)
    except JWTError:
        raise credentials_exception
        
    user = db.query(User).filter(User.email == token_data.email).first()
    if user is None:
        raise credentials_exception
    return user

def get_admin_user(current_user: User = Depends(get_current_user)) -> User:
    if not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="The user does not have enough privileges"
        )
    return current_user


@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    # Check if user already exists
    user = db.query(User).filter(User.email == user_in.email).first()
    if user:
        raise HTTPException(
            status_code=400,
            detail="A user with this email already exists."
        )
        
    # Create user
    hashed_password = get_password_hash(user_in.password)
    # Check if this is the first user, make them admin for testing
    is_first = db.query(User).count() == 0
    
    db_user = User(
        email=user_in.email,
        hashed_password=hashed_password,
        is_admin=is_first or user_in.email == settings.ADMIN_EMAIL
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    
    # Create profile
    db_profile = Profile(
        user_id=db_user.id,
        name=user_in.email.split("@")[0].capitalize(),
        onboarding_completed=False
    )
    db.add(db_profile)
    db.commit()
    
    return db_user


@router.post("/token", response_model=Token)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    elif not user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
        
    access_token = create_access_token(subject=user.email)
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "is_admin": user.is_admin
    }


@router.post("/login", response_model=Token)
def login(user_in: UserCreate, db: Session = Depends(get_db)):
    """Standard JSON login endpoint."""
    user = db.query(User).filter(User.email == user_in.email).first()
    if not user or not verify_password(user_in.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Incorrect email or password"
        )
    access_token = create_access_token(subject=user.email)
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "is_admin": user.is_admin
    }


@router.post("/google", response_model=Token)
def google_login_stub(payload: dict, db: Session = Depends(get_db)):
    """Stub handler for Google OAuth login. Authenticates the Google email."""
    email = payload.get("email")
    name = payload.get("name", "Google User")
    
    if not email:
        raise HTTPException(status_code=400, detail="Google authentication failed - email missing.")
        
    # Check if user exists
    user = db.query(User).filter(User.email == email).first()
    if not user:
        # Register new user
        hashed_password = get_password_hash(f"google-oauth-pwd-{email}")
        user = User(email=email, hashed_password=hashed_password)
        db.add(user)
        db.commit()
        db.refresh(user)
        
        # Create profile
        db_profile = Profile(
            user_id=user.id,
            name=name,
            onboarding_completed=False
        )
        db.add(db_profile)
        db.commit()
        
    access_token = create_access_token(subject=user.email)
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "is_admin": user.is_admin
    }


@router.get("/me", response_model=UserOut)
def read_users_me(current_user: User = Depends(get_current_user)):
    return current_user
