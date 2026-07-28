from sqlalchemy.orm import Session
from app.models.user_model import Customer, CartItem, Farmer
from app.models.product_model import Product, Shipment, SoldOutProduct, AvailableProduct
from app.services.product_service import fetch_product_by_id
from datetime import datetime

def get_cart(db: Session, user: Customer):
    cart_items = db.query(CartItem).filter(CartItem.customer_id == user.customer_id).all()
    result = []
    for item in cart_items:
        product_data = fetch_product_by_id(db, item.product_id)
        if product_data:
            product_data["max_quantity"] = product_data["quantity"]
            product_data["quantity"] = 1
            result.append(product_data)
    return result

def check_product_in_cart(db: Session, user_id: int, product_id: int):
    return db.query(CartItem).filter_by(customer_id=user_id, product_id=product_id).first()

def add_product_to_cart(db: Session, user_id: int, product_id: int, quantity: int = 1):
    item = db.query(CartItem).filter_by(customer_id=user_id, product_id=product_id).first()
    if item:
        return False  # already exists
    new_item = CartItem(customer_id=user_id, product_id=product_id, quantity=quantity)
    db.add(new_item)
    db.commit()
    db.refresh(new_item)
    return True

def remove_product_from_cart(db: Session, user_id: int, product_id: int):
    item = db.query(CartItem).filter_by(customer_id=user_id, product_id=product_id).first()
    if item:
        db.delete(item)
        db.commit()
        return True
    return False

def update_cart_quantity(db: Session, user_id: int, product_id: int, change: int):
    item = db.query(CartItem).filter_by(customer_id=user_id, product_id=product_id).first()
    if item:
        item.quantity += change
        if item.quantity <= 0:
            db.delete(item)
        db.commit()
        return True
    return False

def get_user_location(db: Session, user_id: int):
    user = db.query(Customer).filter_by(customer_id=user_id).first()
    if not user:
        return None
    return {
        "address": user.address
    }

def process_checkout(db: Session, user_id: int):
    cart_items = db.query(CartItem).filter_by(customer_id=user_id).all()
    if not cart_items:
        return False, "Cart is empty"

    for item in cart_items:
        product = db.query(Product).filter_by(product_id=item.product_id).first()

        if not product:
            continue  # Skip invalid items

        # Check if the amount is greater than 0
        if product.quantity < item.quantity:
            return False, "Insufficient product quantity"
        
        product.quantity -= item.quantity
        
        delivery_location = get_user_location(db, user_id)
        if not delivery_location:
            return False, "User location not found"
        
        shipment = Shipment(
            customer_id=user_id,
            product_id=item.product_id,
            price=product.price * item.quantity,
            quantity=item.quantity,
            delivery_status="pending",
            delivery_location=delivery_location["address"],
            current_location=[],
            delivery_agent_id=None
        )
        
        if shipment.current_location is None:
            shipment.current_location = []

        # shipment.current_location = [
        #     {
        #         "status": "pending",
        #         "location": "Farmer location",
        #         "timestamp": datetime.now().isoformat()
        #     }
        # ]

        db.add(shipment)
        db.delete(item)  # clear from cart after creating shipment

        if product.quantity == 0:
            available_product = db.query(AvailableProduct).filter_by(product_id=product.product_id).first()
            if available_product:
                db.delete(available_product)

            sold_out_product = SoldOutProduct(
                product_id=item.product_id,
                sold_out_date=datetime.now()
            )
            db.add(sold_out_product)

    db.commit()
    return True, "Checkout successful"
