from fastapi import APIRouter, Depends, HTTPException, Request, Response
from sqlalchemy.orm import Session
from app.database.db import get_db
from app.models.user_model import PendingUser, PasswordReset
from app.services.auth_service import (
    is_email_registered,
    create_pending_user,
    create_customer,
    authenticate_customer,
    verify_code,
    can_resend_code,
    create_password_reset,
    verify_reset_code,
    update_password,
    change_password
)
from app.services.session_service import (
    create_session,
    delete_session
)

router = APIRouter()

@router.get("/")
async def get_authentication_routes():
    return {"message": "This is Backend API for authentication"}

@router.post("/user_register")
async def register(request: Request, response: Response, db: Session = Depends(get_db)):
    data = await request.json()
    type = data.get("type")
    name = data.get("name")
    email = data.get("email")
    password = data.get("password")
    phone = data.get("phone")
    address = data.get("location")

    if not all([name, email, password, type, phone, address]):
        raise HTTPException(status_code=400, detail="All fields are required")

    if is_email_registered(db, email, type):
        raise HTTPException(status_code=409, detail="Email already registered")

    try:
        pending_user = create_pending_user(db, name, email, password, phone, address, type)
        return {"message": "Verification code sent to email", "email": email, "user_type": type}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/verify_code")
async def verify_code_endpoint(request: Request, db: Session = Depends(get_db)):
    data = await request.json()
    email = data.get("email")
    user_type = data.get("user_type")
    code = data.get("code")

    if not all([email, user_type, code]):
        raise HTTPException(status_code=400, detail="All fields are required")

    pending_user = verify_code(db, email, user_type, code)
    if not pending_user:
        raise HTTPException(status_code=401, detail="Invalid or expired code")

    # Create actual user
    user = create_customer(
        db,
        pending_user.name,
        pending_user.email,
        pending_user.password_hash,
        pending_user.phone,
        pending_user.address,
        pending_user.user_type
    )

    if not user:
        raise HTTPException(status_code=500, detail="User creation failed")

    # Delete pending user
    db.delete(pending_user)
    db.commit()

    return {"message": "Registration successful"}

@router.post("/resend_code")
async def resend_code(request: Request, db: Session = Depends(get_db)):
    data = await request.json()
    email = data.get("email")
    user_type = data.get("user_type")
    table = data.get("table", "pending_users")

    if not all([email, user_type]):
        raise HTTPException(status_code=400, detail="All fields are required")

    table_class = PasswordReset if table == "password_resets" else PendingUser
    if not can_resend_code(db, email, user_type, table_class):
        raise HTTPException(status_code=429, detail="Please wait 2 minutes before resending")

    if table == "password_resets":
        try:
            create_password_reset(db, email, user_type)
            return {"message": "Verification code resent to email"}
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))
    else:
        # Fetch pending user
        pending_user = db.query(PendingUser).filter(
            PendingUser.email == email,
            PendingUser.user_type == user_type
        ).first()

        if not pending_user:
            raise HTTPException(status_code=404, detail="Pending user not found")

        try:
            # Recreate pending user with new code
            create_pending_user(
                db,
                pending_user.name,
                pending_user.email,
                pending_user.password_hash,
                pending_user.phone,
                pending_user.address,
                pending_user.user_type
            )
            return {"message": "Verification code resent to email"}
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

@router.post("/user_login")
async def login(request: Request, response: Response, db: Session = Depends(get_db)):
    data = await request.json()
    type = data.get("type")
    email = data.get("email")
    password = data.get("password")

    if not all([email, password, type]):
        raise HTTPException(status_code=400, detail="All fields are required")

    user = authenticate_customer(db, email, password, type)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    user_id = None
    if type == "customer":
        user_id = user.customer_id
    elif type == "farmer":
        user_id = user.farmer_id
    elif type == "admin":
        user_id = user.admin_id
    elif type == "ngo":
        user_id = user.ngo_id
    else:
        raise HTTPException(status_code=400, detail="Invalid user type")

    session = create_session(db, user_id, type)
    
    response.set_cookie(
        key="session_token",
        value=session.session_token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=24*60*60
    )

    return {"message": "Login successful"}

@router.post("/user_logout")
async def logout(request: Request, response: Response, db: Session = Depends(get_db)):
    session_token = request.cookies.get("session_token")
    if not session_token:
        raise HTTPException(status_code=401, detail="Not authenticated")

    if delete_session(db, session_token):
        response.delete_cookie("session_token")
        return {"message": "Logout successful"}
    else:
        raise HTTPException(status_code=400, detail="Invalid session")

@router.post("/forgot_password")
async def forgot_password(request: Request, db: Session = Depends(get_db)):
    data = await request.json()
    email = data.get("email")
    user_type = data.get("user_type")

    if not all([email, user_type]):
        raise HTTPException(status_code=400, detail="Email and user type are required")

    if not is_email_registered(db, email, user_type):
        raise HTTPException(status_code=404, detail="Email not registered")

    try:
        create_password_reset(db, email, user_type)
        return {"message": "Verification code sent to email"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/verify_reset_code")
async def verify_reset_code_endpoint(request: Request, db: Session = Depends(get_db)):
    data = await request.json()
    email = data.get("email")
    user_type = data.get("user_type")
    code = data.get("code")

    if not all([email, user_type, code]):
        raise HTTPException(status_code=400, detail="All fields are required")

    if not verify_reset_code(db, email, user_type, code):
        raise HTTPException(status_code=401, detail="Invalid or expired code")

    return {"message": "Code verified successfully"}

@router.post("/reset_password")
async def reset_password(request: Request, db: Session = Depends(get_db)):
    data = await request.json()
    email = data.get("email")
    user_type = data.get("user_type")
    new_password = data.get("new_password")

    if not all([email, user_type, new_password]):
        raise HTTPException(status_code=400, detail="All fields are required")

    if not update_password(db, email, user_type, new_password):
        raise HTTPException(status_code=404, detail="User not found")

    return {"message": "Password reset successful"}

@router.post("/change_password")
async def change_password_endpoint(request: Request, db: Session = Depends(get_db)):
    data = await request.json()
    email = data.get("email")
    user_type = data.get("user_type")
    old_password = data.get("old_password")
    new_password = data.get("new_password")

    if not all([email, user_type, old_password, new_password]):
        raise HTTPException(status_code=400, detail="All fields are required")

    if not change_password(db, email, user_type, old_password, new_password):
        raise HTTPException(status_code=401, detail="Invalid old password or user not found")

    return {"message": "Password changed successfully"}