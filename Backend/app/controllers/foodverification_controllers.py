from fastapi import APIRouter, HTTPException, Depends, Request
from sqlalchemy.orm import Session
from app.services.foodverification_service import (
    get_pending_verifications,
    verify_product,
    get_rejected_verifications,
    verify_rejected_product,       
    get_expired_verifications,
    verify_expired_product
)
from app.database.db import get_db
from app.services.session_service import get_current_user

router = APIRouter()

@router.get("/")
async def get_food_verification_routes():
    return {"message": "This is Backend API for food verification management"}

@router.get("/pending")
def get_pending_products(current_user: str = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "admin":
        raise HTTPException(status_code=403, detail="Unauthorized")

    return get_pending_verifications(db)

@router.post("/{product_id}/verify")
async def decide_verification(product_id: int, request: Request, current_user: str = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "admin":
        raise HTTPException(status_code=403, detail="Unauthorized")

    body = await request.json()
    status = body.get("status")
    shelf_life = body.get("shelf_life")
    comment = body.get("comment")

    if status not in ("accepted", "rejected"):
        raise HTTPException(status_code=400, detail="Invalid status")
    
    if status == "accepted" and (shelf_life is None or not isinstance(shelf_life, int) or shelf_life <= 0):
        raise HTTPException(status_code=400, detail="Shelf life must be a positive integer for accepted products.")
    
    if status == "rejected" and comment is None:
        raise HTTPException(status_code=400, detail="Comment is required for rejected products.")

    try:
        result = verify_product(db, product_id, status, shelf_life, comment)
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))

    if not result:
        raise HTTPException(status_code=404, detail="Product not found or already verified")

    return {"message": f"Product has been {status}."}

@router.get("/rejected")
def get_rejected_products(current_user: str = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "admin":
        raise HTTPException(status_code=403, detail="Unauthorized")


    return get_rejected_verifications(db)

@router.post("/{product_id}/rejected_reverify")
async def decide_rejected_verification(product_id: int, request: Request, current_user: str = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "admin":
        raise HTTPException(status_code=403, detail="Unauthorized")


    body = await request.json()
    status = body.get("status")
    shelf_life = body.get("shelf_life")

    if status not in ("accepted", "rejected"):
        raise HTTPException(status_code=400, detail="Invalid status")

    try:
        result = verify_rejected_product(
            db, product_id, status, shelf_life
        )
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))

    if not result:
        raise HTTPException(status_code=404, detail="Product not found or already verified")

    return {"message": f"Product has been {status}."}

@router.get("/expired")
def get_expired_products(current_user: str = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "admin":
        raise HTTPException(status_code=403, detail="Unauthorized")

    
    return get_expired_verifications(db)

@router.post("/{product_id}/expired_reverify")
async def decide_expired_verification(product_id: int, request: Request, current_user: str = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "admin":
        raise HTTPException(status_code=403, detail="Unauthorized")


    body = await request.json()
    status = body.get("status")
    shelf_life = body.get("shelf_life")

    if status not in ("accepted", "rejected"):
        raise HTTPException(status_code=400, detail="Invalid status")

    try:
        result = verify_expired_product(
            db, product_id, status, shelf_life
        )
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))

    if not result:
        raise HTTPException(status_code=404, detail="Product not found or already verified")

    return {"message": f"Product has been {status}."}

