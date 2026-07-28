# Updated farmer_service.py
from app.models.user_model import Farmer, Customer
from app.models.product_model import Product, ProductVerification, Category, AvailableProduct, Shipment, SoldOutProduct, ExpiredProduct, RejectedProductReverification, ExpiredProductReverification, DeliveryAgent
from sqlalchemy.orm import Session
from datetime import datetime
from app.services.user_service import get_feedback_by_id

def check_farmer_exists(farmer_id: int, db: Session) -> bool:
    return db.query(Farmer).filter(Farmer.farmer_id == farmer_id).first() is not None

def get_unverified_products(farmer_id: int, db: Session):
    all_products = db.query(Product).filter(Product.farmer_id == farmer_id).all()
    if not all_products:
        return None

    unverified = []

    for product in all_products:
        verification = db.query(ProductVerification).filter(
            ProductVerification.product_id == product.product_id
        ).order_by(ProductVerification.verification_id.desc()).first()  # in case there are multiple entries

        # Add if no verification entry exists OR if the latest status is 'pending'
        if not verification or verification.status == 'pending':
            unverified.append(product.to_dict())

    return unverified

def get_verified_products(farmer_id: int, db: Session):
    all_products = db.query(Product).filter(Product.farmer_id == farmer_id).all()
    if not all_products:
        return None

    verified = []

    for product in all_products:
        verification = db.query(AvailableProduct).filter(
            AvailableProduct.product_id == product.product_id,
        ).first()

        if verification:
            verified.append({
                **product.to_dict(),
                "shelf_life": verification.shelf_life
            })

    return verified

def get_rejected_products(farmer_id: int, db: Session):
    all_products = db.query(Product).filter(Product.farmer_id == farmer_id).all()
    if not all_products:
        return None

    rejected = []

    for product in all_products:
        verification = db.query(ProductVerification).filter(
            ProductVerification.product_id == product.product_id,
            ProductVerification.status == 'rejected',  # Only rejected count as unverified
        ).first()

        rejection = db.query(RejectedProductReverification).filter(
            RejectedProductReverification.product_id == product.product_id
        ).first()

        if verification:
            if not rejection or rejection.status != 'accepted':
                rejected.append({
                    **product.to_dict(),
                    "rejection_reason": verification.comment,
                    "rejected_date": verification.requested_date.isoformat() if verification.requested_date else None
                })

    return rejected

def get_expired_products(farmer_id: int, db: Session):
    all_products = db.query(Product).filter(Product.farmer_id == farmer_id).all()
    if not all_products:
        return None

    expired_products = []
    for product in all_products:
        expired_product = db.query(ExpiredProduct).filter(
            ExpiredProduct.product_id == product.product_id,
        ).first()

        if expired_product:
            expired_products.append({
                **product.to_dict(),
                "expired_date": expired_product.expired_on.isoformat() if expired_product.expired_on else None
            })
    return expired_products

def get_sold_out_products(farmer_id: int, db: Session):
    all_products = db.query(Product).filter(Product.farmer_id == farmer_id).all()
    if not all_products:
        return None
    
    sold_products = []
    for product in all_products:
        sold_product = db.query(SoldOutProduct).filter(
            SoldOutProduct.product_id == product.product_id,
        ).first()

        if sold_product:
            sold_products.append({
                **product.to_dict(),
                "sold_out_date": sold_product.sold_out_date.isoformat() if sold_product.sold_out_date else None
            })
    return sold_products

def check_category_exists(category_id: int, db: Session) -> bool:
    return db.query(Category).filter(Category.category_id == category_id).first() is not None

def add_product(farmer_id: int, name: str, description: str, price: float, quantity: int, category: str, subcategory: str, flag: str, db: Session):
    new_product = Product(
        farmer_id=farmer_id,
        name=name,
        description=description,
        category=category,
        subcategory=subcategory,
        price=price,
        quantity=quantity,
        flag=flag,
        image_url=None,
    )
    db.add(new_product)
    db.commit()
    db.refresh(new_product)
    return new_product

def get_product_by_id(product_id: int, db: Session):
    return db.query(Product).filter(Product.product_id == product_id).first()

def check_product_in_verification(product_id: int, db: Session):
    latest_verification = (
        db.query(ProductVerification)
        .filter(ProductVerification.product_id == product_id)
        .order_by(ProductVerification.requested_date.desc())
        .first()
    )
    
    if latest_verification:
        return latest_verification.status

    return None

def send_product_for_verification(product: Product, db: Session):
    product_verification = ProductVerification(
        product_id=product.product_id,
        status="pending"
    )
    db.add(product_verification)
    db.commit()
    db.refresh(product_verification)
    return product_verification

def check_product_in_rejected_reverification(product_id: int, db: Session):
    product = db.query(RejectedProductReverification).filter(RejectedProductReverification.product_id == product_id).first()
    return product.status if product else None

def send_rejected_product_for_reverification(product: Product, db: Session):
    product_reverification = RejectedProductReverification(
        product_id=product.product_id,
        status="pending"
    )
    db.add(product_reverification)
    db.commit()
    db.refresh(product_reverification)
    return product_reverification

def check_product_in_expired_reverification(product_id: int, db: Session):
    product = db.query(ExpiredProductReverification).filter(ExpiredProductReverification.product_id == product_id).first()
    return product.status if product else None

def send_expired_product_for_reverification(product: Product, db: Session):
    product_reverification = ExpiredProductReverification(
        product_id=product.product_id,
        status="pending"
    )
    db.add(product_reverification)
    db.commit()
    db.refresh(product_reverification)
    return product_reverification

def check_product_in_sold_out_reverification(product_id: int, db: Session):
    products = db.query(ProductVerification).filter(ProductVerification.product_id == product_id).all()

    for product in products:
        if product.status == "pending":
            return True
    return False

def send_sold_out_product_for_reverification(product: Product, db: Session):
    product_reverification = ProductVerification(
        product_id=product.product_id,
        status="pending"
    )

    db.add(product_reverification)
    db.commit()
    db.refresh(product_reverification)

    remove_sold_out_product = db.query(SoldOutProduct).filter(SoldOutProduct.product_id == product.product_id).first()
    if remove_sold_out_product:
        db.delete(remove_sold_out_product)
        db.commit()

    return product_reverification

def edit_product(product: Product, name: str, description: str, price: float, quantity: int, category: str, subcategory: str, flag: str, db: Session):
    product.name = name
    product.description = description
    product.price = price
    product.quantity = quantity
    product.category = category
    product.subcategory = subcategory
    product.flag = flag

    db.commit()
    db.refresh(product)
    return product

def delete_product(product: Product, db: Session):
    db.delete(product)
    db.commit()
    return product

def check_order_exists(shipment_id: int, db: Session) -> bool:
    return db.query(Shipment).filter(Shipment.purchase_id == shipment_id).first() is not None

def get_order_requests(farmer_id: int, db: Session):
    results = (
        db.query(Shipment, Product)
        .join(Product, Shipment.product_id == Product.product_id)
        .filter(Product.farmer_id == farmer_id)
        .filter(Shipment.delivery_status == "pending")
        .all()
    )

    if not results:
        return []

    merged_orders = []
    for shipment, product in results:
        customer_data = db.query(Customer).filter(Customer.customer_id == shipment.customer_id).first()
        merged_order = {
            **shipment.to_dict(),
            **{
                "product_name": product.name,
                "product_flag": product.flag,
            },
            **{
                "customer_name": customer_data.name if customer_data else None,
            }
        }
        merged_orders.append(merged_order)

    return merged_orders

def accept_order(shipment_id: int, db: Session):
    order = db.query(Shipment).filter(Shipment.purchase_id == shipment_id).first()

    if not order:
        return None

    order.delivery_status = "accepted"

    order.current_location.append(
        {
            "status": order.delivery_status,
            "location": "Warehouse",
            "timestamp": datetime.now().isoformat()
        }
    )

    db.commit()
    db.refresh(order)
    return order

def get_shipment_by_id(shipment_id: int, customer_id: int, db: Session):
    shipment = db.query(Shipment).filter(Shipment.purchase_id == shipment_id).first()
    if not shipment:
        return None
    
    feedback = get_feedback_by_id(db, shipment.purchase_id, customer_id)
    customer = None
    if feedback:
        customer = db.query(Customer).filter(Customer.customer_id == feedback.customer_id).first()

    product = db.query(Product).filter(Product.product_id == shipment.product_id).first()
    delivery_agent = db.query(DeliveryAgent).filter(DeliveryAgent.agent_id == shipment.delivery_agent_id).first()

    return shipment, product, customer, feedback, delivery_agent

def get_shipments(farmer_id: int, db: Session):
    results = (
        db.query(Shipment, Product)
        .join(Product, Shipment.product_id == Product.product_id)
        .filter(Product.farmer_id == farmer_id)
        .filter(Shipment.delivery_status != "pending")
        .all()
    )

    if not results:
        return []

    merged_orders = []
    for shipment, product in results:
        customer_data = db.query(Customer).filter(Customer.customer_id == shipment.customer_id).first()
        delivery_agent = db.query(DeliveryAgent).filter(DeliveryAgent.agent_id == shipment.delivery_agent_id).first()
        merged_order = {
            **shipment.to_dict(),
            **{
                "product_name": product.name,
                "product_flag": product.flag,
            },
            **{
                "customer_name": customer_data.name if customer_data else None,
            },
            **{
                "delivery_agent_name": delivery_agent.name if delivery_agent else None,
            }
        }
        merged_orders.append(merged_order)

    return merged_orders