from datetime import datetime
from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.models.product_model import Product, ProductVerification, AvailableProduct, RejectedProductReverification, ExpiredProductReverification, ExpiredProduct, SoldOutProduct
from app.models.product_model import ProductRequirement
from app.models.user_model import Farmer
from app.services.notification_service import notify_all_subscribers

def get_pending_verifications(db: Session):
    products = db.query(ProductVerification).filter(ProductVerification.status == "pending").all()
    result = []
    for product in products:
        product_data = db.query(Product).filter(Product.product_id == product.product_id).first()
        farmer_data = db.query(Farmer).filter(Farmer.farmer_id == product_data.farmer_id).first()
        if product_data:
            final_data = {
                **product_data.to_dict(),
                "farmer_name": farmer_data.name if farmer_data else None,
            }
            result.append(final_data)
    return result 

def verify_product(db: Session, product_id: int, status: str, shelf_life: int = None, comment: str = None):
    verification = db.query(ProductVerification).filter(
        ProductVerification.product_id == product_id,
        ProductVerification.status == "pending",
    ).first()

    if not verification:
        return False

    verification.status = status
    verification.comment = comment
    verification.decision_date = datetime.now()

    if status == "accepted":
        if not isinstance(shelf_life, int) or shelf_life <= 0:
            raise ValueError("Shelf life must be a positive integer for accepted products.")
        available_product = AvailableProduct(
            product_id=product_id,
            shelf_life=shelf_life
        )
        db.add(available_product)

        if db.query(SoldOutProduct).filter(SoldOutProduct.product_id == product_id).first():
            db.delete(db.query(SoldOutProduct).filter(SoldOutProduct.product_id == product_id).first())

        # Check for matching requirements
        product = db.query(Product).filter(Product.product_id == product_id).first()
        if product:
            matching_requirements = db.query(ProductRequirement).filter(
                or_(
                    ProductRequirement.category_id == product.category,
                    ProductRequirement.subcategory == product.subcategory
                )
            ).all()

            if matching_requirements:
                customer_ids = [req.customer_id for req in matching_requirements]
                if customer_ids:
                    payload = {
                        "title": "🚜 FarmConnect Alert!",
                        "body": f"A product matching your requirement is now available: {product.name}!"
                    }
                    sent = notify_all_subscribers(db, payload, customer_ids=customer_ids)
                    print(f"Sent notifications to {sent} subscribers for product {product.name}")

    db.commit()
    return True

def get_rejected_verifications(db: Session):
    products = db.query(RejectedProductReverification).filter(RejectedProductReverification.status == "pending").all()
    result = []
    for product in products:
        product_data = db.query(Product).filter(Product.product_id == product.product_id).first()
        if product_data:
            result.append(product_data)
    return result

def verify_rejected_product(db: Session, product_id: int, status: str, shelf_life: int = None):
    verification = db.query(RejectedProductReverification).filter(
        RejectedProductReverification.product_id == product_id,
        RejectedProductReverification.status == "pending"
    ).first()

    if not verification:
        return False

    verification.status = status
    verification.decision_date = datetime.now()

    if status == "accepted":
        if not isinstance(shelf_life, int) or shelf_life <= 0:
            raise ValueError("Shelf life must be a positive integer for accepted products.")
        available_product = AvailableProduct(
            product_id=product_id,
            shelf_life=shelf_life
        )
        db.add(available_product)

    db.commit()
    return True

def get_expired_verifications(db: Session):
    products = db.query(ExpiredProductReverification).filter(ExpiredProductReverification.status == "pending").all()
    result = []
    for product in products:
        product_data = db.query(Product).filter(Product.product_id == product.product_id).first()
        if product_data:
            result.append(product_data)
    return result

def verify_expired_product(db: Session, product_id: int, status: str, shelf_life: int = None):
    verification = db.query(ExpiredProductReverification).filter(
        ExpiredProductReverification.product_id == product_id,
        ExpiredProductReverification.status == "pending"
    ).first()

    if not verification:
        return False

    verification.status = status
    verification.decision_date = datetime.now()

    if status == "accepted":
        if not isinstance(shelf_life, int) or shelf_life <= 0:
            raise ValueError("Shelf life must be a positive integer for accepted products.")
        available_product = AvailableProduct(
            product_id=product_id,
            shelf_life=shelf_life
        )
        db.add(available_product)

        remove = db.query(ExpiredProduct).filter(ExpiredProduct.product_id == product_id).first()
        if remove:
            db.delete(remove)

    db.commit()
    return True