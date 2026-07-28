from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from app.database.db import get_db
from app.services.session_service import get_current_user
from app.services.cart_service import (
    get_cart,
    check_product_in_cart,
    add_product_to_cart,
    remove_product_from_cart,
    update_cart_quantity,
    process_checkout,
)
from app.services.product_service import fetch_product_by_id

router = APIRouter()

@router.get("/")
async def get_product_routes():
    return {"message": "This is Backend API for cart management"}

@router.get("/get_cart")
async def fetch_cart(current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "customer":
        raise HTTPException(status_code=403, detail="Unauthorized")

    cart = get_cart(db, user)
    if not cart:
        raise HTTPException(status_code=404, detail="Cart is empty")
    
    return {"cart": cart}

@router.post("/add")
async def add_to_cart(request: Request, current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "customer":
        raise HTTPException(status_code=403, detail="Unauthorized")

    data = await request.json()
    product_id = data.get("product_id")
    quantity = data.get("quantity", 1)

    if not product_id:
        raise HTTPException(status_code=400, detail="Product ID is required")

    is_valid_product = fetch_product_by_id(db, product_id)
    if not is_valid_product:
        raise HTTPException(status_code=404, detail="Product not found")

    exists = check_product_in_cart(db, user.customer_id, product_id)
    if exists:
        raise HTTPException(status_code=400, detail="Product already in cart")

    success = add_product_to_cart(db, user.customer_id, product_id, quantity)
    if not success:
        raise HTTPException(status_code=500, detail="Failed to add product to cart")

    return {"message": "Product added to cart"}

@router.delete("/delete")
async def delete_from_cart(request: Request, current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "customer":
        raise HTTPException(status_code=403, detail="Unauthorized")

    data = await request.json()
    product_id = data.get("product_id")

    if not product_id:
        raise HTTPException(status_code=400, detail="Product ID is required")
    
    exists = check_product_in_cart(db, user.customer_id, product_id)
    if not exists:
        raise HTTPException(status_code=404, detail="Product not found in cart")

    success = remove_product_from_cart(db, user.customer_id, product_id)
    if not success:
        raise HTTPException(status_code=404, detail="Failed to remove product from cart")

    return {"message": "Product removed from cart"}

@router.put("/quantity/add")
async def increase_quantity(request: Request, current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "customer":
        raise HTTPException(status_code=403, detail="Unauthorized")

    data = await request.json()
    product_id = data.get("product_id")
    if not product_id:
        raise HTTPException(status_code=400, detail="Product ID is required")

    is_valid_product = fetch_product_by_id(db, product_id)
    if not is_valid_product:
        raise HTTPException(status_code=404, detail="Product not found")

    exists = check_product_in_cart(db, user.customer_id, product_id)
    if not exists:
        raise HTTPException(status_code=404, detail="Product not found in cart")

    updated = update_cart_quantity(db, user.customer_id, product_id, 1)
    if not updated:
        raise HTTPException(status_code=400, detail="Failed to increase quantity")

    return {"message": "Quantity increased"}

@router.put("/quantity/subtract")
async def decrease_quantity(request: Request, current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "customer":
        raise HTTPException(status_code=403, detail="Unauthorized")

    data = await request.json()
    product_id = data.get("product_id")
    if not product_id:
        raise HTTPException(status_code=400, detail="Product ID is required")

    is_valid_product = fetch_product_by_id(db, product_id)
    if not is_valid_product:
        raise HTTPException(status_code=404, detail="Product not found")

    exists = check_product_in_cart(db, user.customer_id, product_id)
    if not exists:
        raise HTTPException(status_code=404, detail="Product not found in cart")

    updated = update_cart_quantity(db, user.customer_id, product_id, -1)
    if not updated:
        raise HTTPException(status_code=400, detail="Failed to decrease quantity")

    return {"message": "Quantity decreased"}


@router.delete("/checkout")
async def checkout_cart(current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "customer":
        raise HTTPException(status_code=403, detail="Unauthorized")

    success, message = process_checkout(db, user.customer_id)
    if not success:
        raise HTTPException(status_code=400, detail=message)
    
    return {"message": "Checkout successful"}