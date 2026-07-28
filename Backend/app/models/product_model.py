from sqlalchemy import Column, Integer, String, Text, ForeignKey, Numeric, DateTime, CheckConstraint 
from sqlalchemy import Float
from sqlalchemy.orm import relationship
from sqlalchemy.ext.mutable import MutableList
from sqlalchemy.dialects.postgresql import JSONB, ARRAY
from datetime import datetime
from app.database.db import Base
from app.models.user_model import Farmer

# 1. Category Table
class Category(Base):
    __tablename__ = "category"
    
    category_id = Column(Integer, primary_key=True, index=True)
    name = Column(Text, nullable=False)
    subcategory = Column(
        MutableList.as_mutable(ARRAY(Text)),
        default=list,
        nullable=False
    )

# 2. Products Table
class Product(Base):
    __tablename__ = "products"
    
    product_id = Column(Integer, primary_key=True, index=True)
    farmer_id = Column(Integer, nullable=False)
    name = Column(Text, nullable=False)
    description = Column(Text)
    category = Column(Integer, ForeignKey("category.category_id"), nullable=False)
    subcategory = Column(Text, nullable=False)
    quantity = Column(Integer, CheckConstraint("quantity >= 0"))
    price = Column(Numeric(10, 2))
    flag = Column(Text, CheckConstraint("flag IN ('general', 'bulk', 'ngo')"))
    image_url = Column(Text)
    created_at = Column(DateTime, default=datetime.now)

    def to_dict(self):
        return {
            "product_id": self.product_id,
            "name": self.name,
            "description": self.description,
            "price": float(self.price),
            "quantity": self.quantity,
            "category": self.category,
            "subcategory": self.subcategory,
            "flag": self.flag,
            "image_url": self.image_url,
        }

# 3. Product Verification Table
class ProductVerification(Base):
    __tablename__ = "product_verification"
    __table_args__ = (
        CheckConstraint("status IN ('pending', 'accepted', 'rejected')", name="check_status_valid"),
    )

    verification_id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.product_id", ondelete="CASCADE"))
    status = Column(Text, default="pending")
    comment = Column(Text)
    requested_date = Column(DateTime, default=datetime.now)
    decision_date = Column(DateTime)

class RejectedProductReverification(Base):
    __tablename__ = "reverification"
    __table_args__ = (
        CheckConstraint("status IN ('pending', 'accepted', 'rejected')", name="check_status_valid"),
    )

    reverification_id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.product_id", ondelete="CASCADE"))
    status = Column(Text, default="pending")
    requested_date = Column(DateTime, default=datetime.now)
    decision_date = Column(DateTime)

class ExpiredProductReverification(Base):
    __tablename__ = "expired_product_reverification"
    __table_args__ = (
        CheckConstraint("status IN ('pending', 'accepted', 'rejected')", name="check_status_valid"),
    )

    expired_verification_id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.product_id", ondelete="CASCADE"))
    status = Column(Text, default="pending")
    requested_date = Column(DateTime, default=datetime.now)
    decision_date = Column(DateTime)

# 4. Available Products Table
class AvailableProduct(Base):
    __tablename__ = "available_products"
    
    product_id = Column(Integer, ForeignKey("products.product_id", ondelete="CASCADE"), primary_key=True)
    shelf_life = Column(Integer, CheckConstraint("shelf_life >= 0"))
    created_at = Column(DateTime, default=datetime.now)

# 5. Sold Out Products Table
class SoldOutProduct(Base):
    __tablename__ = "sold_out_products"
    
    product_id = Column(Integer, ForeignKey("products.product_id", ondelete="CASCADE"), primary_key=True)
    sold_out_date = Column(DateTime, default=datetime.now)

# 6. Expired Products Table
class ExpiredProduct(Base):
    __tablename__ = "expired_products"
    
    product_id = Column(Integer, ForeignKey("products.product_id", ondelete="CASCADE"), primary_key=True)
    expired_on = Column(DateTime, default=datetime.now)

# 7. Delivery Agent Table
class DeliveryAgent(Base):
    __tablename__ = "delivery_agents"

    agent_id = Column(Integer, primary_key=True, index=True)
    name = Column(Text, nullable=False)
    email = Column(String(255), nullable=False, unique=True)
    phone_number = Column(String(15), nullable=False, unique=True)

# 8. Shipment Table
class Shipment(Base):
    __tablename__ = "shipments"
    
    purchase_id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, nullable=False)
    product_id = Column(Integer, ForeignKey("products.product_id", ondelete="CASCADE"))
    price = Column(Numeric(10, 2))
    quantity = Column(Integer)
    purchase_date = Column(DateTime, default=datetime.now)
    delivery_status = Column(
        Text, 
        CheckConstraint("delivery_status IN ('pending', 'accepted' ,'shipped', 'in_transit', 'delivered')")
    )
    delivery_agent_id = Column(Integer)
    delivery_location = Column(Text)

    current_location = Column(
        MutableList.as_mutable(JSONB),
        default=list
    )

    delivery_date = Column(DateTime)
    created_at = Column(DateTime, default=datetime.now)

    def to_dict(self):
        return {
            "purchase_id": self.purchase_id,
            "customer_id": self.customer_id,
            "product_id": self.product_id,
            "price": float(self.price),
            "quantity": self.quantity,
            "purchase_date": self.purchase_date.isoformat() if self.purchase_date else None,
            "delivery_status": self.delivery_status,
            "delivery_agent_id": self.delivery_agent_id,
            "delivery_location": self.delivery_location,
            "delivery_date": self.delivery_date.isoformat() if self.delivery_date else None,
            "current_location": self.current_location,
            "created_at": self.created_at.isoformat() if self.created_at else None
        }

# 9. Feedback Table
class ProductFeedback(Base):
    __tablename__ = "product_feedback"

    feedback_id = Column(Integer, primary_key=True, index=True)
    purchase_id = Column(Integer, ForeignKey("shipments.purchase_id", ondelete="CASCADE"))
    customer_id = Column(Integer, nullable=False)
    product_id = Column(Integer, ForeignKey("products.product_id", ondelete="CASCADE"))
    review = Column(Text)
    rating = Column(Integer, CheckConstraint("rating >= 1 AND rating <= 5"))
    created_at = Column(DateTime, default=datetime.now)

    def to_dict(self):
        return {
            "feedback_id": self.feedback_id,
            "purchase_id": self.purchase_id,
            "customer_id": self.customer_id,
            "product_id": self.product_id,
            "review": self.review,
            "rating": self.rating,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }

class ProductAverageRating(Base):
    __tablename__ = "product_average_rating"

    product_id = Column(Integer, ForeignKey("products.product_id"), primary_key=True)
    farmer_id = Column(Integer, nullable=False)
    average_rating = Column(Float, default=0.0)
    total_reviews = Column(Integer, default=0)

class FarmerFeedback(Base):
    __tablename__ = "farmer_feedback"
    
    farmer_feedback_id = Column(Integer, primary_key=True, index=True)
    rating = Column(Integer, CheckConstraint("rating >= 1 AND rating <= 5"))

# 10. Product Requirement Table
class ProductRequirement(Base):
    __tablename__ = "product_requirements"
    
    requirement_id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("customers.customer_id"), nullable=False)
    product_name = Column(Text, nullable=False)
    category_id = Column(Integer, ForeignKey("category.category_id"), nullable=False)
    subcategory = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.now)

    customer = relationship("Customer", back_populates="requirements")
    category = relationship("Category")

    def to_dict(self):
        return {
            "requirement_id": self.requirement_id,
            "customer_id": self.customer_id,
            "product_name": self.product_name,
            "category_name": self.category.name if self.category else None,
            "subcategory": self.subcategory,
            "created_at": self.created_at.isoformat(),
        }
