from sqlalchemy.orm import Session
from app.models.product_model import Category, AvailableProduct, Product, ProductFeedback, ProductAverageRating, Shipment
from app.models.user_model import Customer, Farmer, Location
from sqlalchemy import or_, func
from sqlalchemy.sql import desc, asc

def fetch_all_categories(db: Session):
    categories = db.query(Category).all()
    return categories

def fetch_all_farmers(db: Session):
    farmers = db.query(Farmer).all()
    return [{"farmer_id": farmer.farmer_id, "name": farmer.name, "location": farmer.address, "email": farmer.email, "phone": farmer.phone} for farmer in farmers]

def get_locations(db: Session):
    locations = db.query(Location).all()
    return [{"location_id": location.id, "name": location.name} for location in locations]

def fetch_all_products(db: Session):
    products = db.query(AvailableProduct).all()

    if not products:
        return None

    all_products = []

    for product in products:
        product_data = db.query(Product).filter(Product.product_id == product.product_id).first()

        farmer_data = db.query(Farmer).filter(Farmer.farmer_id == product_data.farmer_id).first()
        
        feedback = db.query(ProductAverageRating).filter(ProductAverageRating.product_id == product.product_id).first()
        
        all_products.append({
            **product_data.to_dict(),
            "shelf_life": product.shelf_life,
            "farmer_name": farmer_data.name if farmer_data else None,
            "average_rating": feedback.average_rating if feedback else None,
        })

    return all_products

def fetch_product_by_id(db: Session, product_id: int):
    product = db.query(AvailableProduct).filter(AvailableProduct.product_id == product_id).first()

    if not product:
        return None
    
    product_data = db.query(Product).filter(Product.product_id == product.product_id).first()

    farmer_data = db.query(Farmer).filter(Farmer.farmer_id == product_data.farmer_id).first()

    feedback = db.query(ProductAverageRating).filter(ProductAverageRating.product_id == product.product_id).first()

    product = {
        **product_data.to_dict(),
        "farmer_name": farmer_data.name if farmer_data else None,
        "farmer_email": farmer_data.email if farmer_data else None,
        "farmer_address": farmer_data.address if farmer_data else None,
        "farmer_phone": farmer_data.phone if farmer_data else None,
        "shelf_life": product.shelf_life,
        "average_rating": feedback.average_rating if feedback else None,
    }
    return product

def search_products(
    db: Session,
    query: str = None,
    farmer_id: int = None,
    farmer_ids: list = None,
    category_id: int = None,
    subcategory: str = None,
    min_price: float = None,
    max_price: float = None,
    flag: str = None,
    sort_by: str = None,
    sort_order: str = "asc",
    location: str = None
):
    query = query.lower().strip() if query else ""
    base_query = db.query(AvailableProduct).join(Product, AvailableProduct.product_id == Product.product_id).join(Category, Product.category == Category.category_id)
    if farmer_id:
        base_query = base_query.filter(Product.farmer_id == farmer_id)
    if farmer_ids:
        base_query = base_query.filter(Product.farmer_id.in_(farmer_ids))
    if category_id:
        base_query = base_query.filter(Product.category == category_id)
    if subcategory:
        base_query = base_query.filter(func.lower(Product.subcategory) == subcategory.lower())
    if min_price is not None:
        base_query = base_query.filter(Product.price >= min_price)
    if max_price is not None:
        base_query = base_query.filter(Product.price <= max_price)
    if flag:
        base_query = base_query.filter(Product.flag == flag)
    # if location:
    #     base_query = base_query.join(Farmer, Product.farmer_id == Farmer.farmer_id).filter((Farmer.address) == location)
    if query:
        base_query = base_query.filter(
            or_(
                func.lower(Product.name).like(f"%{query}%"),
                func.lower(Product.subcategory).like(f"%{query}%"),
                func.lower(Category.name).like(f"%{query}%"),
            )
        )
    if sort_by:
        if sort_by == "created_at":
            base_query = base_query.order_by(asc(Product.created_at) if sort_order == "asc" else desc(Product.created_at))
        elif sort_by == "price":
            base_query = base_query.order_by(asc(Product.price) if sort_order == "asc" else desc(Product.price))
        elif sort_by == "shelf_life":
            base_query = base_query.order_by(asc(AvailableProduct.shelf_life) if sort_order == "asc" else desc(AvailableProduct.shelf_life))

    products = base_query.all()
    
    matched_products = []
    for product in products:
        product_data = db.query(Product).filter(Product.product_id == product.product_id).first()
        matched_products.append({
            **product_data.to_dict(),
            "shelf_life": product.shelf_life,
        })

    return matched_products

def get_feedback(db: Session, product_id: int):
    feedbacks = db.query(ProductFeedback).filter(ProductFeedback.product_id == product_id).all()

    if not feedbacks:
        return None
    
    feedbacks = [feedback.to_dict() for feedback in feedbacks]
    for feedback in feedbacks:
        customer = db.query(Customer).filter(Customer.customer_id == feedback["customer_id"]).first()
        feedback["customer_name"] = customer.name if customer else None

    return feedbacks

def get_selected_farmers(db: Session, user_id: int):
    from app.models.user_model import UserFarmerList
    farmers = db.query(UserFarmerList, Farmer).join(Farmer, UserFarmerList.farmer_id == Farmer.farmer_id).filter(UserFarmerList.user_id == user_id).all()
    return [{"farmer_id": farmer.farmer_id, "name": farmer.name, "location": farmer.address} for _, farmer in farmers]

def add_selected_farmer(db: Session, user_id: int, farmer_id: int):
    from app.models.user_model import UserFarmerList
    existing = db.query(UserFarmerList).filter(UserFarmerList.user_id == user_id, UserFarmerList.farmer_id == farmer_id).first()
    if existing:
        return False
    new_entry = UserFarmerList(user_id=user_id, farmer_id=farmer_id)
    db.add(new_entry)
    db.commit()
    return True

def remove_selected_farmer(db: Session, user_id: int, farmer_id: int):
    from app.models.user_model import UserFarmerList
    entry = db.query(UserFarmerList).filter(UserFarmerList.user_id == user_id, UserFarmerList.farmer_id == farmer_id).first()
    if not entry:
        return False
    db.delete(entry)
    db.commit()
    return True

def get_purchased_farmers(db: Session, user_id: int):
    farmers = (
        db.query(Farmer)
        .join(Product, Product.farmer_id == Farmer.farmer_id)
        .join(Shipment, Shipment.product_id == Product.product_id)
        .filter(Shipment.customer_id == user_id)
        .distinct()
        .all()
    )
    return [{"farmer_id": farmer.farmer_id, "name": farmer.name, "location": farmer.address} for farmer in farmers]