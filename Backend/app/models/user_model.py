from sqlalchemy import Column, Integer, String, Text, ARRAY, TIMESTAMP, func, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.ext.mutable import MutableList
from sqlalchemy.dialects.postgresql import ARRAY
from sqlalchemy import Column, Integer, String, JSON
from app.database.db import Base
from datetime import datetime, timedelta
from sqlalchemy import DateTime

class CartItem(Base):
    __tablename__ = 'cart_items'

    cart_item_id = Column(Integer, primary_key=True)
    product_id = Column(Integer, nullable=False)
    quantity = Column(Integer, default=1)

    customer_id = Column(Integer, ForeignKey('customers.customer_id'))
    customer = relationship("Customer", back_populates="cart_items")

class Customer(Base):
    __tablename__ = 'customers'

    customer_id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False, index=True)
    phone = Column(String(20))
    address = Column(Integer, ForeignKey("locations.id"), nullable=False)
    password_hash = Column(String, nullable=False)

    cart_items = relationship(
        "CartItem",
        back_populates="customer",
        cascade="all, delete-orphan"
    )
    requirement_ids = Column(MutableList.as_mutable(ARRAY(Integer)), default=[])
    requirements = relationship(
        "ProductRequirement",
        back_populates="customer",
        cascade="all, delete-orphan"
    )

    created_at = Column(TIMESTAMP, server_default=func.now())

class Farmer(Base):
    __tablename__ = 'farmers'

    farmer_id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False, index=True)
    phone = Column(String(20))
    address = Column(Integer, ForeignKey("locations.id"), nullable=False)
    password_hash = Column(String, nullable=False)
    created_at = Column(TIMESTAMP, server_default=func.now())

class Admin(Base):
    __tablename__ = 'admin'

    admin_id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False, index=True)
    phone = Column(String(20))
    address = Column(Integer, ForeignKey("locations.id"), nullable=False)
    password_hash = Column(String, nullable=False)
    created_at = Column(TIMESTAMP, server_default=func.now())

class NGO(Base):
    __tablename__ = 'ngo'

    ngo_id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False, index=True)
    phone = Column(String(20))
    address = Column(Integer, ForeignKey("locations.id"), nullable=False)
    password_hash = Column(String, nullable=False)
    created_at = Column(TIMESTAMP, server_default=func.now())

class PendingUser(Base):
    __tablename__ = "pending_users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, nullable=False)
    password_hash = Column(String, nullable=False)
    phone = Column(String, nullable=False)
    address = Column(Integer, ForeignKey("locations.id"), nullable=False)
    user_type = Column(String, nullable=False)
    verification_code = Column(String, nullable=False)
    expires_at = Column(DateTime, nullable=False, default=lambda: datetime.now() + timedelta(minutes=10))

class PasswordReset(Base):
    __tablename__ = "password_resets"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, nullable=False)
    user_type = Column(String, nullable=False)
    verification_code = Column(String, nullable=False)
    expires_at = Column(DateTime, nullable=False, default=lambda: datetime.now() + timedelta(minutes=10))

class PushSubscription(Base):
    __tablename__ = "push_subscriptions"

    id = Column(Integer, primary_key=True)
    customer_id = Column(Integer, nullable=False)
    endpoint = Column(String, unique=True, nullable=False)
    keys = Column(JSON, nullable=False)

    
class UserFarmerList(Base):
    __tablename__ = "user_farmer_list"
    
    user_id = Column(Integer, ForeignKey("customers.customer_id"), primary_key=True)  # Adjust ForeignKey based on your users table
    farmer_id = Column(Integer, ForeignKey("farmers.farmer_id"), primary_key=True)

class Location(Base):
    __tablename__ = "locations"
    
    id = Column(Integer, primary_key=True)
    name = Column(String, nullable=False)