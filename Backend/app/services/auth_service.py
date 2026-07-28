from sqlalchemy.orm import Session
from app.models.user_model import Customer, Admin, NGO, Farmer, PendingUser, PasswordReset
import random
import string
from datetime import datetime, timedelta
from dotenv import load_dotenv
import os
import smtplib
from email.mime.text import MIMEText
from email.message import EmailMessage
import smtplib
import os
from passlib.context import CryptContext

# Use Argon2. Ensure argon2-cffi is installed in your environment.
pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")

# Load environment variables
load_dotenv()

def is_email_registered(db: Session, email: str, type: str):
    if type == "customer":
        return db.query(Customer).filter(Customer.email == email).first() is not None
    if type == "admin":
        return db.query(Admin).filter(Admin.email == email).first() is not None
    if type == "ngo":
        return db.query(NGO).filter(NGO.email == email).first() is not None
    if type == "farmer":
        return db.query(Farmer).filter(Farmer.email == email).first() is not None
    return False

def get_user_by_email(db: Session, email: str, type: str):
    if type == "customer":
        return db.query(Customer).filter(Customer.email == email).first()
    if type == "admin":
        return db.query(Admin).filter(Admin.email == email).first()
    if type == "ngo":
        return db.query(NGO).filter(NGO.email == email).first()
    if type == "farmer":
        return db.query(Farmer).filter(Farmer.email == email).first()
    return None

def create_pending_user(db: Session, name: str, email: str, password: str, phone: str, address: str, user_type: str):
    code = generate_verification_code()
    expires_at = datetime.now() + timedelta(minutes=10)
    
    # Delete existing pending user with same email and type
    db.query(PendingUser).filter(
        PendingUser.email == email,
        PendingUser.user_type == user_type
    ).delete()
    
    pending_user = PendingUser(
        name=name,
        email=email,
        password_hash=pwd_context.hash(password),
        phone=phone,
        address=address,
        user_type=user_type,
        verification_code=code,
        expires_at=expires_at
    )
    db.add(pending_user)
    db.commit()
    db.refresh(pending_user)
    
    # Send email with code
    send_email(email, code)
    
    return pending_user

def create_customer(db: Session, name: str, email: str, password: str, phone: str, address: str, type: str):
    if isinstance(password, str) and password.startswith("$argon2"):
        hashed = password
    else:
        hashed = pwd_context.hash(password)

    if type == "customer":
        user = Customer(name=name, email=email, password_hash=hashed, phone=phone, address=address, requirement_ids=[])
    elif type == "farmer":
        user = Farmer(name=name, email=email, password_hash=hashed, phone=phone, address=address)
    else:
        return None
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

def authenticate_customer(db: Session, email: str, password: str, type: str):
    if type == "customer":
        user = db.query(Customer).filter(Customer.email == email).first()
    elif type == "admin":
        user = db.query(Admin).filter(Admin.email == email).first()
    elif type == "ngo":
        user = db.query(NGO).filter(NGO.email == email).first()
    elif type == "farmer":
        user = db.query(Farmer).filter(Farmer.email == email).first()
    else:
        return None

    if user and pwd_context.verify(password, user.password_hash):
        return user
    return None

def generate_verification_code(length=6):
    return ''.join(random.choices(string.digits, k=length))

def send_email(user_email, code, subject="FarmConnect | Verification Code"):
    msg = EmailMessage()
    msg.set_content(
        f"""
Dear User,

Your verification code for accessing your FarmConnect account is:

    {code}

Please enter this code in the application to complete your verification process. 
For security reasons, do not share this code with anyone.

If you did not request this verification code, please disregard this email.

Kind regards,
FarmConnect Support Team
""".strip()
    )
    
    msg["Subject"] = subject
    msg["From"] = os.getenv("SMTP_EMAIL")
    msg["To"] = user_email

    with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
        server.login(os.getenv("SMTP_EMAIL"), os.getenv("SMTP_PASSWORD"))
        server.send_message(msg)

# def send_email(to_email: str, code: str, subject: str = "FarmConnect | Verification Code"):
#     try:
#         smtp_host = os.getenv("SMTP_HOST")
#         smtp_port = int(os.getenv("SMTP_PORT"))
#         smtp_email = os.getenv("SMTP_EMAIL")
#         smtp_password = os.getenv("SMTP_PASSWORD")

#         if not all([smtp_host, smtp_port, smtp_email, smtp_password]):
#             raise Exception("SMTP configuration is missing in environment variables")

#         msg = MIMEText(f"Your verification code is: {code}")
#         msg["Subject"] = subject
#         msg["From"] = smtp_email
#         msg["To"] = to_email

#         with smtplib.SMTP(smtp_host, smtp_port) as server:
#             server.starttls()
#             server.login(smtp_email, smtp_password)
#             server.sendmail(smtp_email, to_email, msg.as_string())
#     except Exception as e:
#         raise Exception(f"Failed to send email: {str(e)}")

def create_password_reset(db: Session, email: str, user_type: str):
    code = generate_verification_code()
    expires_at = datetime.now() + timedelta(minutes=10)
    
    # Delete existing reset for this email and type
    db.query(PasswordReset).filter(
        PasswordReset.email == email,
        PasswordReset.user_type == user_type
    ).delete()
    
    reset = PasswordReset(
        email=email,
        user_type=user_type,
        verification_code=code,
        expires_at=expires_at
    )
    db.add(reset)
    db.commit()
    db.refresh(reset)
    
    # Send email with code
    send_email(email, code, subject="FarmConnect | Password Reset Code")
    
    return reset

def verify_code(db: Session, email: str, user_type: str, code: str):
    pending_user = db.query(PendingUser).filter(
        PendingUser.email == email,
        PendingUser.user_type == user_type,
        PendingUser.verification_code == code
    ).first()
    
    if not pending_user:
        return None
    
    if pending_user.expires_at < datetime.now():
        db.delete(pending_user)
        db.commit()
        return None
    
    return pending_user

def verify_reset_code(db: Session, email: str, user_type: str, code: str):
    reset = db.query(PasswordReset).filter(
        PasswordReset.email == email,
        PasswordReset.user_type == user_type,
        PasswordReset.verification_code == code
    ).first()
    
    if not reset:
        return False
    
    if reset.expires_at < datetime.now():
        db.delete(reset)
        db.commit()
        return False
    
    return True

def update_password(db: Session, email: str, user_type: str, new_password: str):
    user = get_user_by_email(db, email, user_type)
    if not user:
        return False
    
    user.password_hash = pwd_context.hash(new_password)
    db.commit()
    
    # Delete the reset record
    db.query(PasswordReset).filter(
        PasswordReset.email == email,
        PasswordReset.user_type == user_type
    ).delete()
    db.commit()
    
    return True

def change_password(db: Session, email: str, user_type: str, old_password: str, new_password: str):
    user = get_user_by_email(db, email, user_type)
    if not user:
        return False
    
    if not pwd_context.verify(old_password, user.password_hash):
        return False
    
    user.password_hash = pwd_context.hash(new_password)
    db.commit()
    return True

def can_resend_code(db: Session, email: str, user_type: str, table=PendingUser):
    record = db.query(table).filter(
        table.email == email,
        table.user_type == user_type
    ).first()
    
    if not record:
        return True
    
    time_since_creation = datetime.now() - record.expires_at + timedelta(minutes=10)
    return time_since_creation >= timedelta(minutes=2)