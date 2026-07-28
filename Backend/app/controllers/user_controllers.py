from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.services.session_service import get_current_user, get_db
from app.services.user_service import (
    get_shipments as fetch_shipments, 
    edit_user_profile as update_user_profile,
    get_shipment_by_id,
    get_feedback_by_id,
    give_feedback,
    add_product_requirement,
    get_product_requirements,
    get_categories,
    edit_product_requirement,
    delete_product_requirement,
)
from app.models.product_model import ProductFeedback, Category, Farmer

router = APIRouter()

@router.get("/")
async def get_user_routes():
    return {"message": "This is Backend API for user management"}

@router.get("/get_user")
async def get_user_profile(current_user: tuple = Depends(get_current_user)):
    user, user_type = current_user

    return {
        "user_type": user_type,
        "user": user
    }

@router.post("/edit_profile")
async def edit_user_profile(request: Request, current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    
    user_data = await request.json()

    user_id = None
    if user_type == "customer":
        user_id = user.customer_id
    elif user_type == "farmer":
        user_id = user.farmer_id
    elif user_type == "ngo":
        user_id = user.ngo_id
    elif user_type == "admin":
        user_id = user.admin_id

    edited = update_user_profile(db, user_id, user_type, user_data)
    if not edited:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {"message": "User profile updated successfully"}

@router.get("/get_shipments")
async def get_all_shipments(request: Request, current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "customer":
        raise HTTPException(status_code=403, detail="Not authorized to access this resource")

    shipments = fetch_shipments(db, user.customer_id)
    if not shipments:
        raise HTTPException(status_code=404, detail="No shipments found")

    return {
        "message": "Shipments retrieved successfully",
        "shipments": shipments
    }

@router.get("/get_shipment/{purchase_id}")
async def fetch_shipment_by_id(purchase_id: int, current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "customer":
        raise HTTPException(status_code=403, detail="Not authorized to access this resource")
    
    shipment, product, delivery_agent = get_shipment_by_id(db, purchase_id, user.customer_id)
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")

    feedback = get_feedback_by_id(db, purchase_id, user.customer_id)
    farmer_data = None
    if product:
        farmer_data = db.query(Farmer).filter(Farmer.farmer_id == product.farmer_id).first()

    final_shipment = shipment.to_dict()
    final_shipment["delivery_agent_name"] = delivery_agent.name if delivery_agent else None
    final_shipment["delivery_agent_contact"] = delivery_agent.email if delivery_agent else None
    final_shipment = {
        **product.to_dict(),
        **final_shipment,
        "farmer_name": farmer_data.name if farmer_data else None,
        "farmer_email": farmer_data.email if farmer_data else None,
        "farmer_contact": farmer_data.phone if farmer_data else None,
        "farmer_address": farmer_data.address if farmer_data else None,
    }

    return {
        "shipment": final_shipment,
        "feedback": feedback.to_dict() if feedback else None
    }

@router.post("/submit_feedback")
async def submit_feedback(request: Request, current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "customer":
        raise HTTPException(status_code=403, detail="Not authorized to access this resource")

    data = await request.json()
    purchase_id = data["purchase_id"]
    rating = data["rating"]
    review = data["review"]
    product_id = data["product_id"]

    shipment, _, _ = get_shipment_by_id(db, purchase_id, user.customer_id)
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")

    if shipment.delivery_status != "delivered":
        raise HTTPException(status_code=400, detail="Feedback can only be submitted for delivered shipments")
    
    feedback = give_feedback(db, purchase_id, product_id, rating, review, user)
    if not feedback:
        raise HTTPException(status_code=400, detail="Failed to submit feedback")

    return {"message": "Feedback submitted successfully"}

@router.post("/add_requirement")
async def add_requirement(request: Request, current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "customer":
        raise HTTPException(status_code=403, detail="Not authorized to access this resource")

    data = await request.json()
    product_name = data.get("product_name")
    category_id = data.get("category_id")
    subcategory = data.get("subcategory")

    if not product_name or not category_id or not subcategory:
        raise HTTPException(status_code=400, detail="Product name, category, and subcategory are required")

    category = db.query(Category).filter(Category.category_id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    if subcategory not in category.subcategory:
        raise HTTPException(status_code=400, detail="Invalid subcategory")

    requirement = add_product_requirement(db, user.customer_id, product_name, category_id, subcategory)
    return {"message": "Requirement added successfully", "requirement": requirement.to_dict()}

@router.get("/get_requirements")
async def get_requirements(current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "customer":
        raise HTTPException(status_code=403, detail="Not authorized to access this resource")

    requirements = get_product_requirements(db, user.customer_id)
    return {"message": "Requirements retrieved successfully", "requirements": requirements}

@router.get("/get_categories")
async def fetch_categories(db: Session = Depends(get_db)):
    categories = get_categories(db)
    return {"message": "Categories retrieved successfully", "categories": categories}

@router.put("/edit_requirement/{requirement_id}")
async def edit_requirement(requirement_id: int, request: Request, current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "customer":
        raise HTTPException(status_code=403, detail="Not authorized to access this resource")
    
    data = await request.json()
    product_name = data.get("product_name")
    if not product_name:
        raise HTTPException(status_code=400, detail="Product name is required")
    
    updated_requirement = edit_product_requirement(db, requirement_id, user.customer_id, product_name)

    if not updated_requirement:
        raise HTTPException(status_code=404, detail="Requirement not found or not owned by user")
    
    return {"message": "Requirement updated successfully", "requirement": updated_requirement}

@router.delete("/delete_requirement/{requirement_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_requirement(requirement_id: int, current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "customer":
        raise HTTPException(status_code=403, detail="Not authorized to access this resource")
    
    success = delete_product_requirement(db, requirement_id, user.customer_id)
    if not success:
        raise HTTPException(status_code=404, detail="Requirement not found or not owned by user")
    return None