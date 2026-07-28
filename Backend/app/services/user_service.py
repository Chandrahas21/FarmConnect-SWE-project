from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models.product_model import Shipment, ProductFeedback, FarmerFeedback, Product, ProductAverageRating, DeliveryAgent, ProductRequirement, Category
from app.models.user_model import Customer, Farmer, NGO, Admin
from datetime import datetime

def get_shipments(db: Session, user_id: int):
    shipments = db.query(Shipment).filter(Shipment.customer_id == user_id).all()
    if not shipments:
        return None
    
    shipments = [shipment.to_dict() for shipment in shipments]
    for shipment in shipments:
        product = db.query(Product).filter(Product.product_id == shipment["product_id"]).first()
        shipment["product_name"] = product.name if product else None
    
    return shipments

def edit_user_profile(db: Session, user_id: int, user_type: str, user_data: dict):
    if user_type == "customer":
        user = db.query(Customer).filter(Customer.customer_id == user_id).first()
    elif user_type == "farmer":
        user = db.query(Farmer).filter(Farmer.farmer_id == user_id).first()
    elif user_type == "ngo":
        user = db.query(NGO).filter(NGO.ngo_id == user_id).first()
    elif user_type == "admin":
        user = db.query(Admin).filter(Admin.admin_id == user_id).first()
    else:
        return None
    
    if not user:
        return None
    
    for key, value in user_data.items():
        if hasattr(user, key):
            setattr(user, key, value)
    db.commit()
    db.refresh(user)
    return user

def get_shipment_by_id(db: Session, purchase_id: int, user_id: int):
    shipment = db.query(Shipment).filter(
        Shipment.purchase_id == purchase_id,
        Shipment.customer_id == user_id
    ).first()

    if not shipment:
        return None, None, None
    
    product = db.query(Product).filter(Product.product_id == shipment.product_id).first()
    delivery_agent = db.query(DeliveryAgent).filter(DeliveryAgent.agent_id == shipment.delivery_agent_id).first()

    return shipment, product, delivery_agent

def get_feedback_by_id(db: Session, purchase_id: int, user_id: int):
    feedback = db.query(ProductFeedback).filter(
        ProductFeedback.purchase_id == purchase_id,
        ProductFeedback.customer_id == user_id
    ).first()

    return feedback

def update_product_average_rating(db: Session, product_id: int):
    result = db.query(
        func.avg(ProductFeedback.rating).label("average"),
        func.count(ProductFeedback.rating).label("count")
    ).filter(ProductFeedback.product_id == product_id).first()

    if result:
        average = float(result.average or 0)
        count = result.count

        existing = db.query(ProductAverageRating).filter(
            ProductAverageRating.product_id == product_id
        ).first()

        if existing:
            existing.average_rating = average
            existing.total_reviews = count
        else:
            product = db.query(Product).filter(Product.product_id == product_id).first()
            if product:
                new_entry = ProductAverageRating(
                    product_id=product_id,
                    farmer_id=product.farmer_id,
                    average_rating=average,
                    total_reviews=count
                )
                db.add(new_entry)
        db.commit()

def update_farmer_feedback(db: Session, farmer_id: int):
    result = db.query(
        func.avg(ProductAverageRating.average_rating)
    ).filter(ProductAverageRating.farmer_id == farmer_id).scalar()

    if result is not None:
        existing = db.query(FarmerFeedback).filter(
            FarmerFeedback.farmer_feedback_id == farmer_id
        ).first()

        if existing:
            existing.rating = float(result)
        else:
            new_entry = FarmerFeedback(
                farmer_feedback_id=farmer_id,
                rating=float(result)
            )
            db.add(new_entry)
        db.commit()

def give_feedback(db: Session, purchase_id: int, product_id: int, rating: int, review: str, user):
    feedback = ProductFeedback(
        purchase_id=purchase_id,
        customer_id=user.customer_id,
        product_id=product_id,
        rating=rating,
        review=review
    )
    db.add(feedback)
    db.commit()

    update_product_average_rating(db, product_id)

    product = db.query(Product).filter(Product.product_id == product_id).first()
    if product:
        update_farmer_feedback(db, product.farmer_id)

    return feedback

def add_product_requirement(db: Session, customer_id: int, product_name: str, category_id: int, subcategory: str):
    requirement = ProductRequirement(
        customer_id=customer_id,
        product_name=product_name,
        category_id=category_id,
        subcategory=subcategory,
        created_at=datetime.now()
    )
    db.add(requirement)
    db.flush()  # Ensure requirement_id is generated
    customer = db.query(Customer).filter(Customer.customer_id == customer_id).first()
    if customer:
        customer.requirement_ids = customer.requirement_ids + [requirement.requirement_id]
    db.commit()
    db.refresh(requirement)
    return requirement

def get_product_requirements(db: Session, customer_id: int):
    requirements = db.query(ProductRequirement).filter(ProductRequirement.customer_id == customer_id).all()
    result = []
    for req in requirements:
        category = db.query(Category).filter(Category.category_id == req.category_id).first()
        result.append({
            "requirement_id": req.requirement_id,
            "customer_id": req.customer_id,
            "product_name": req.product_name,
            "category_id": req.category_id,
            "category_name": category.name if category else None,
            "subcategory": req.subcategory,
            "created_at": req.created_at,
        })
    return result

def get_categories(db: Session):
    categories = db.query(Category).all()
    return [{"category_id": cat.category_id, "name": cat.name, "subcategories": cat.subcategory or []} for cat in categories]

def edit_product_requirement(db: Session, requirement_id: int, customer_id: int, product_name: str):
    requirement = db.query(ProductRequirement).filter(
        ProductRequirement.requirement_id == requirement_id,
        ProductRequirement.customer_id == customer_id
    ).first()
    if not requirement:
        return None
    requirement.product_name = product_name
    db.commit()
    db.refresh(requirement)
    category = db.query(Category).filter(Category.category_id == requirement.category_id).first()
    return {
        "requirement_id": requirement.requirement_id,
        "customer_id": requirement.customer_id,
        "product_name": requirement.product_name,
        "category_id": requirement.category_id,
        "category_name": category.name if category else None,
        "subcategory": requirement.subcategory,
        "created_at": requirement.created_at,
    }

def delete_product_requirement(db: Session, requirement_id: int, customer_id: int):
    requirement = db.query(ProductRequirement).filter(
        ProductRequirement.requirement_id == requirement_id,
        ProductRequirement.customer_id == customer_id
    ).first()
    if not requirement:
        return False
    customer = db.query(Customer).filter(Customer.customer_id == customer_id).first()
    if customer and requirement.requirement_id in customer.requirement_ids:
        customer.requirement_ids = [id for id in customer.requirement_ids if id != requirement.requirement_id]
    db.delete(requirement)
    db.commit()
    return True