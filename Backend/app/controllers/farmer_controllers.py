from fastapi import APIRouter, Depends, HTTPException, Request, Query
from sqlalchemy.orm import Session
from app.database.db import get_db
from app.services.session_service import get_current_user
from app.services.farmer_service import (
    check_farmer_exists,
    get_unverified_products,
    get_rejected_products,
    get_verified_products,
    get_sold_out_products,
    get_expired_products,
    get_product_by_id,
    check_product_in_verification,
    send_product_for_verification,
    check_product_in_rejected_reverification,
    send_rejected_product_for_reverification,
    check_product_in_expired_reverification,
    send_expired_product_for_reverification,
    check_product_in_sold_out_reverification,
    send_sold_out_product_for_reverification,
    check_category_exists,
    add_product,
    edit_product,
    delete_product,
    get_order_requests,
    check_order_exists,
    accept_order,
    get_shipments,
    get_shipment_by_id,
)

router = APIRouter()

@router.get("/")
async def get_farmer_routes():
    return {"message": "This is Backend API for farmer management"}

# 1. Get only unverified products
@router.get("/unverified_products")
async def fetch_unverified_products(current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "farmer":
        raise HTTPException(status_code=403, detail="Unauthorized")
    
    farmer_id = user.farmer_id

    if not check_farmer_exists(farmer_id, db):
        raise HTTPException(status_code=404, detail="Farmer not found")

    unverified_products = get_unverified_products(farmer_id, db)
    # if not unverified_products:
    #     raise HTTPException(status_code=404, detail="No products found for this farmer")

    return {
        "unverified_products": unverified_products,
    }

# 2. Get verified products
@router.get("/verified_products")
async def fetch_verified_products(current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "farmer":
        raise HTTPException(status_code=403, detail="Unauthorized")
    
    farmer_id = user.farmer_id

    if not check_farmer_exists(farmer_id, db):
        raise HTTPException(status_code=404, detail="Farmer not found")

    verified_products = get_verified_products(farmer_id, db)
    # if not verified_products:
    #     raise HTTPException(status_code=404, detail="No products found for this farmer")

    return {
        "verified_products": verified_products
    }

@router.get("/rejected_products")
async def fetch_rejected_products(current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "farmer":
        raise HTTPException(status_code=403, detail="Unauthorized")
    
    farmer_id = user.farmer_id

    if not check_farmer_exists(farmer_id, db):
        raise HTTPException(status_code=404, detail="Farmer not found")

    rejected_products = get_rejected_products(farmer_id, db)
    # if not rejected_products:
    #     raise HTTPException(status_code=404, detail="No products found for this farmer")

    return {
        "rejected_products": rejected_products
    }

@router.get("/expired_products")
async def fetch_expired_products(current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "farmer":
        raise HTTPException(status_code=403, detail="Unauthorized")
    
    farmer_id = user.farmer_id

    if not check_farmer_exists(farmer_id, db):
        raise HTTPException(status_code=404, detail="Farmer not found")

    # Assuming you have a function to get expired products
    expired_products = get_expired_products(farmer_id, db)
    # if not expired_products:
    #     raise HTTPException(status_code=404, detail="No products found for this farmer")

    return {
        "expired_products": expired_products
    }

# 3. Get sold products
@router.get("/sold_products")
async def fetch_sold_products(current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "farmer":
        raise HTTPException(status_code=403, detail="Unauthorized")
    
    farmer_id = user.farmer_id

    if not check_farmer_exists(farmer_id, db):
        raise HTTPException(status_code=404, detail="Farmer not found")

    sold_products = get_sold_out_products(farmer_id, db)
    # if not sold_products:
    #     raise HTTPException(status_code=404, detail="No products found for this farmer")

    return {
        "sold_products": sold_products
    }

# 3. Add product
@router.post("/products/add")
async def create_product(request: Request, current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "farmer":
        raise HTTPException(status_code=403, detail="Unauthorized")
    
    farmer_id = user.farmer_id

    if not check_farmer_exists(farmer_id, db):
        raise HTTPException(status_code=404, detail="Farmer not found")

    data = await request.json()
    name = data.get("name")
    description = data.get("description")
    price = data.get("price")
    quantity = data.get("quantity")
    category = data.get("category")
    subcategory = data.get("subcategory")
    flag = data.get("flag", "general")

    if not all([name, description, price, quantity, category]):
        raise HTTPException(status_code=400, detail="All fields are required")

    if not check_category_exists(category, db):
        raise HTTPException(status_code=404, detail="Category not found")

    new_product = add_product(
        farmer_id=farmer_id,
        name=name,
        description=description,
        price=float(price),
        quantity=int(quantity),
        category=category,
        subcategory=subcategory,
        flag=flag,
        db=db
    )

    if not new_product:
        raise HTTPException(status_code=500, detail="Product creation failed")

    return {"message": "Product added successfully", "product_id": new_product.product_id}

# 4. Send product for verification
@router.post("/send_for_verification/{product_id}")
async def send_product_verification(product_id: int, current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "farmer":
        raise HTTPException(status_code=403, detail="Unauthorized")
    
    farmer_id = user.farmer_id

    if not check_farmer_exists(farmer_id, db):
        raise HTTPException(status_code=404, detail="Farmer not found")

    product = get_product_by_id(product_id, db)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    status = check_product_in_verification(product_id, db)
    if status == "pending":
        raise HTTPException(status_code=400, detail="Product is already under verification")
    elif status == "accepted":
        raise HTTPException(status_code=400, detail="Product is already approved")
    elif status == "rejected":
        raise HTTPException(status_code=400, detail="Product was rejected and cannot be sent again")
    # elif not status:
    #     raise HTTPException(status_code=400, detail="Product is not in a valid state for verification")

    result = send_product_for_verification(product, db)
    if not result:
        raise HTTPException(status_code=500, detail="Failed to send product for verification")

    return {"message": "Product sent for verification successfully", "product_id": result.product_id}

@router.post("/send_rejected_product_reverification/{product_id}")
async def get_rejected_product_reverification(product_id: int, current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "farmer":
        raise HTTPException(status_code=403, detail="Unauthorized")
    
    farmer_id = user.farmer_id

    if not check_farmer_exists(farmer_id, db):
        raise HTTPException(status_code=404, detail="Farmer not found")

    product = get_product_by_id(product_id, db)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    status = check_product_in_rejected_reverification(product_id, db)
    if status == "rejected":
        raise HTTPException(status_code=400, detail="Product is already rejected and cannot be sent again")
    elif status == "pending":
        raise HTTPException(status_code=400, detail="Product is already under reverification")
    elif status == "accepted":
        raise HTTPException(status_code=400, detail="Product is already approved")

    result = send_rejected_product_for_reverification(product, db)
    if not result:
        raise HTTPException(status_code=500, detail="Failed to send product for reverification")

    return {"message": "Product is rejected and can be sent for reverification", "product_id": product.product_id}

@router.post("/send_expired_product_reverification/{product_id}")
async def get_expired_product_reverification(product_id: int, current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "farmer":
        raise HTTPException(status_code=403, detail="Unauthorized")
    
    farmer_id = user.farmer_id

    if not check_farmer_exists(farmer_id, db):
        raise HTTPException(status_code=404, detail="Farmer not found")

    product = get_product_by_id(product_id, db)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    status = check_product_in_expired_reverification(product_id, db)
    if status == "rejected":
        raise HTTPException(status_code=400, detail="Product is already rejected and cannot be sent again")
    elif status == "pending":
        raise HTTPException(status_code=400, detail="Product is already under reverification")
    elif status == "accepted":
        raise HTTPException(status_code=400, detail="Product is already approved")
    
    result = send_expired_product_for_reverification(product, db)
    if not result:
        raise HTTPException(status_code=500, detail="Failed to send product for reverification")

    return {"message": "Product is expired and can be sent for reverification", "product_id": product.product_id}

@router.post("/send_sold_out_product_reverification/{product_id}")
async def get_sold_product_reverification(product_id: int, request: Request, current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "farmer":
        raise HTTPException(status_code=403, detail="Unauthorized")
    
    farmer_id = user.farmer_id

    body = await request.json()
    quantity = body.get("quantity")
    flag = body.get("flag")    

    if not check_farmer_exists(farmer_id, db):
        raise HTTPException(status_code=404, detail="Farmer not found")

    product = get_product_by_id(product_id, db)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    # Update product with new quantity and flag
    if not quantity or not isinstance(quantity, int) or quantity <= 0:
        raise HTTPException(status_code=400, detail="Invalid quantity")
    
    if not flag or not isinstance(flag, str):
        raise HTTPException(status_code=400, detail="Invalid flag")
    
    product.quantity = quantity
    product.flag = flag

    # Commit changes to the database
    try:
        db.commit()
        db.refresh(product)
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail="Failed to update product")

    # Check if product is already under reverification
    status = check_product_in_sold_out_reverification(product_id, db)
    if status:
        raise HTTPException(status_code=400, detail="Product is already under reverification")

    # Send product for reverification
    result = send_sold_out_product_for_reverification(product, db)
    if not result:
        raise HTTPException(status_code=500, detail="Failed to send product for reverification")

    return {
        "message": "Product updated and sent for reverification successfully",
        "product_id": product.product_id
    }

# 5. Edit product
@router.put("/products/{product_id}/edit")
async def change_product(request: Request, product_id: int, current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "farmer":
        raise HTTPException(status_code=403, detail="Unauthorized")
    
    farmer_id = user.farmer_id

    if not check_farmer_exists(farmer_id, db):
        raise HTTPException(status_code=404, detail="Farmer not found")

    product = get_product_by_id(product_id, db)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    data = await request.json()
    name = data.get("name")
    description = data.get("description")
    price = data.get("price")
    quantity = data.get("quantity")
    category = data.get("category")
    subcategory = data.get("subcategory")
    flag = data.get("flag", "general")

    if not all([name, description, price, quantity, category]):
        raise HTTPException(status_code=400, detail="All fields are required")
    
    if product.quantity < int(quantity):
        raise HTTPException(status_code=400, detail="Cannot increase quantity of existing product")
    
    if int(quantity) <= 0:
        raise HTTPException(status_code=400, detail="Quantity must be greater than 0")

    if not check_category_exists(category, db):
        raise HTTPException(status_code=404, detail="Category not found")

    updated_product = edit_product(
        product=product,
        name=name,
        description=description,
        price=float(price),
        quantity=int(quantity),
        category=category,
        subcategory=subcategory,
        flag=flag,
        db=db
    )
    if not updated_product:
        raise HTTPException(status_code=500, detail="Product update failed")

    return {"message": "Product updated successfully", "product_id": updated_product.product_id}

# 6. Delete product
@router.delete("/products/{product_id}/delete")
async def remove_product(product_id: int, current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "farmer":
        raise HTTPException(status_code=403, detail="Unauthorized")
    
    farmer_id = user.farmer_id

    if not check_farmer_exists(farmer_id, db):
        raise HTTPException(status_code=404, detail="Farmer not found")

    product = get_product_by_id(product_id, db)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    deleted_product = delete_product(product, db)
    if not deleted_product:
        raise HTTPException(status_code=500, detail="Product deletion failed")

    return {"message": "Product deleted successfully", "product_id": deleted_product.product_id}

# 7. Get order requests
@router.get("/order_requests")
async def fetch_order_requests(current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "farmer":
        raise HTTPException(status_code=403, detail="Unauthorized")
    
    farmer_id = user.farmer_id

    if not check_farmer_exists(farmer_id, db):
        raise HTTPException(status_code=404, detail="Farmer not found")

    # Assuming you have a function to get order requests
    order_requests = get_order_requests(farmer_id, db)
    # if not order_requests:
    #     raise HTTPException(status_code=404, detail="No order requests found for this farmer")
    
    return {
        "order_requests": order_requests
    }

@router.post("/order_requests/{purchase_id}/accept")
async def accept_order_request(purchase_id: int, current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "farmer":
        raise HTTPException(status_code=403, detail="Unauthorized")
    farmer_id = user.farmer_id

    if not check_farmer_exists(farmer_id, db):
        raise HTTPException(status_code=404, detail="Farmer not found")

    if not check_order_exists(purchase_id, db):
        raise HTTPException(status_code=404, detail="Order request not found")

    if not accept_order(purchase_id, db):
        raise HTTPException(status_code=500, detail="Failed to accept order request")

    return {"message": "Order request accepted successfully"}

# 9. Get shipments
@router.get("/shipments")
async def fetch_shipments(current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "farmer":
        raise HTTPException(status_code=403, detail="Unauthorized")
    farmer_id = user.farmer_id

    if not check_farmer_exists(farmer_id, db):
        raise HTTPException(status_code=404, detail="Farmer not found")

    shipments = get_shipments(farmer_id, db)
    # if not shipments:
    #     raise HTTPException(status_code=404, detail="No shipments found for this farmer")
    
    return {
        "shipments": shipments
    }

@router.get("/shipments/{purchase_id}")
async def fetch_shipment_by_id(purchase_id: int, customer_id: int = Query(...), current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "farmer":
        raise HTTPException(status_code=403, detail="Unauthorized")
    
    farmer_id = user.farmer_id

    if not check_farmer_exists(farmer_id, db):
        raise HTTPException(status_code=404, detail="Farmer not found")
    
    shipment, product, customer, feedback, delivery_agent = get_shipment_by_id(purchase_id, customer_id, db)
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")
    
    final_shipment = shipment.to_dict()
    final_shipment["customer_name"] = customer.name if customer else None
    final_shipment["delivery_agent_name"] = delivery_agent.name if delivery_agent else None
    final_shipment["delivery_agent_contact"] = delivery_agent.email if delivery_agent else None
    final_shipment = {
        **product.to_dict(),
        **final_shipment
    }

    return {
        "shipment": final_shipment,
        "feedback": feedback.to_dict() if feedback else None
    }


# 8. Get product verification status
@router.get("/product_verification_status/{product_id}")
async def get_product_verification_status(product_id: int, current_user: tuple = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "farmer":
        raise HTTPException(status_code=403, detail="Unauthorized")
    farmer_id = user.farmer_id

    if not check_farmer_exists(farmer_id, db):
        raise HTTPException(status_code=404, detail="Farmer not found")

    product = get_product_by_id(product_id, db)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    status = check_product_in_verification(product_id, db)
    if not status:
        raise HTTPException(status_code=404, detail="Product verification status not found")

    return {"product_id": product.product_id, "verification_status": status}