import uuid
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from app.models.user_model import Customer, Admin, NGO, Farmer
from app.models.session_model import Session as SessionModel
from fastapi import Depends, HTTPException, Request
from app.database.db import SessionLocal, get_db

def create_session(db: Session, user_id: int, user_type: str, expires_in_days: int = 1):
    # Check if a session already exists for the user
    existing_session = db.query(SessionModel).filter(
        SessionModel.user_id == user_id,
        SessionModel.user_type == user_type,
        SessionModel.expires_at > datetime.now()
    ).first()

    if existing_session:
        return existing_session

    # Create a new session if none exists
    session_token = str(uuid.uuid4())
    expires_at = datetime.now() + timedelta(days=expires_in_days)
    
    session = SessionModel(
        user_id=user_id,
        user_type=user_type,
        session_token=session_token,
        expires_at=expires_at
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return session

def delete_session(db: Session, session_token: str):
    session = db.query(SessionModel).filter(SessionModel.session_token == session_token).first()
    if session:
        db.delete(session)
        db.commit()
        return True
    return False

def get_valid_session(db: Session, session_token: str):
    session = db.query(SessionModel).filter(SessionModel.session_token == session_token).first()
    if session and session.expires_at > datetime.now():
        return session
    return None

def get_current_user(request: Request, db: Session = Depends(get_db)):
    session_token = request.cookies.get("session_token")

    if not session_token:
        raise HTTPException(status_code=401, detail="Not authenticated")

    session = get_valid_session(db, session_token)
    if not session:
        raise HTTPException(status_code=401, detail="Invalid or expired session")

    if session.user_type == "customer":
        user = db.query(Customer).filter(Customer.customer_id == session.user_id).first()
    elif session.user_type == "farmer":
        user = db.query(Farmer).filter(Farmer.farmer_id == session.user_id).first()
    elif session.user_type == "admin":
        user = db.query(Admin).filter(Admin.admin_id == session.user_id).first()
    elif session.user_type == "ngo":
        user = db.query(NGO).filter(NGO.ngo_id == session.user_id).first()
    else:
        raise HTTPException(status_code=400, detail="Invalid user type")

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return user, session.user_type