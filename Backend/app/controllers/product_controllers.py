from fastapi import APIRouter, Depends, HTTPException, Request, Query
from sqlalchemy.orm import Session

from app.services.product_service import (
    fetch_all_categories,
    fetch_all_farmers,
    fetch_all_products,
    fetch_product_by_id,
    search_products,
    get_feedback,
    get_locations,
    get_selected_farmers,
    add_selected_farmer,
    remove_selected_farmer,
    get_purchased_farmers
)

from app.services.session_service import get_current_user
from app.database.db import get_db

router = APIRouter()

@router.get("/")
async def get_product_routes():
    return {"message": "This is Backend API for product management"}

@router.get("/categories")
async def get_all_categories(db: Session = Depends(get_db)):
    categories = fetch_all_categories(db)
    if not categories:
        raise HTTPException(status_code=404, detail="No categories found")
    
    return {"categories": categories}

@router.get("/farmers")
async def get_all_farmers(db: Session = Depends(get_db)):
    farmers = fetch_all_farmers(db)
    if not farmers:
        raise HTTPException(status_code=404, detail="No farmers found")
    
    return {"farmers": farmers}

@router.get("/locations")
async def get_all_locations(db: Session = Depends(get_db)):
    locations = get_locations(db)
    if not locations:
        raise HTTPException(status_code=404, detail="No locations found")
    return {"locations": locations}

@router.get("/all_products")
async def get_all_products(db: Session = Depends(get_db)):
    products = fetch_all_products(db)
    return {"products": products}

@router.get("/search")
async def search_products_endpoint(
    query: str = Query(None),
    farmer_id: int = Query(None),
    farmer_ids: list = Query(None),
    category_id: int = Query(None),
    subcategory: str = Query(None),
    min_price: float = Query(None),
    max_price: float = Query(None),
    flag: str = Query(None, enum=["general", "bulk", "ngo"]),
    sort_by: str = Query(None, enum=["created_at", "price", "shelf_life"]),
    sort_order: str = Query("asc", enum=["asc", "desc"]),
    location: str = Query(None),
    db: Session = Depends(get_db)
):
    if min_price is not None and max_price is not None and min_price > max_price:
        raise HTTPException(status_code=400, detail="Minimum price cannot be greater than maximum price")
    
    products = search_products(db, query, farmer_id, farmer_ids, category_id, subcategory, min_price, max_price, flag, sort_by, sort_order, location)
    return {"products": products}

@router.get("/get_product_feedback/{product_id}")
async def fetch_feedback(product_id: int, current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    feedback = get_feedback(db, product_id)
    if not feedback:
        raise HTTPException(status_code=404, detail="No feedback found for this product")
    
    return {
        "message": "Feedback retrieved successfully",
        "feedbacks": feedback
    }

@router.get("/selected-farmers")
async def get_selected_farmers_endpoint(current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "customer":
        raise HTTPException(status_code=403, detail="Access forbidden")
    
    farmers = get_selected_farmers(db, user.customer_id)
    return {"farmers": farmers}

@router.post("/selected-farmers")
async def add_selected_farmer_endpoint(farmer_id: dict, current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "customer":
        raise HTTPException(status_code=403, detail="Access forbidden")

    success = add_selected_farmer(db, user.customer_id, farmer_id["farmer_id"])
    if not success:
        raise HTTPException(status_code=400, detail="Failed to add farmer")
    return {"message": "Farmer added successfully"}

@router.delete("/selected-farmers/{farmer_id}")
async def remove_selected_farmer_endpoint(farmer_id: int, current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "customer":
        raise HTTPException(status_code=403, detail="Access forbidden")
    
    success = remove_selected_farmer(db, user.customer_id, farmer_id)
    if not success:
        raise HTTPException(status_code=400, detail="Failed to remove farmer")
    return {"message": "Farmer removed successfully"}

@router.get("/purchased-farmers")
async def get_purchased_farmers_endpoint(current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "customer":
        raise HTTPException(status_code=403, detail="Access forbidden")
    
    farmers = get_purchased_farmers(db, user.customer_id)
    return {"farmers": farmers}

@router.get("/{product_id}")
async def get_product_by_id(product_id: int, db: Session = Depends(get_db)):
    product = fetch_product_by_id(db, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    return {"product": product}