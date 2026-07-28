from sqlalchemy.orm import Session
from app.models.product_model import Category, DeliveryAgent
from app.models.user_model import Admin, Customer, Location, Farmer
from app.database.db import SessionLocal
from passlib.context import CryptContext

# Use Argon2 for hashing in seeds (ensure argon2-cffi is installed in your env)
pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")

def seed_data():
    db = SessionLocal()
    try:
        # Seed categories
        if db.query(Category).count() == 0:
            categories = [
                Category(name='Beverages', subcategory=['Tea', 'Coffee', 'Juice', 'Herbal Tea', 'Lemonade']),
                Category(name='Fruits', subcategory=['Mango', 'Apple', 'Pear', 'Pomegranate']),
                Category(name='Dairy', subcategory=['Milk', 'Curd', 'Paneer', 'Butter']),
                Category(name='Grains', subcategory=['Rice', 'Millets', 'Oats', 'Barley']),
            ]
            db.add_all(categories)

        # Seed locations
        if db.query(Location).count() == 0:
            locations = [
                Location(name='Hyderabad'),
                Location(name='Bangalore'),
                Location(name='Mumbai'),
                Location(name='Delhi'),
                Location(name='Chennai'),
                Location(name='Kolkata'),
                Location(name='Pune'),
                Location(name='Jaipur'),
                Location(name='Ahmedabad'),
                Location(name='Lucknow'),
            ]
            db.add_all(locations)
            db.commit()  # Commit locations first to assign valid IDs to them

        # Seed delivery agents
        if db.query(DeliveryAgent).count() == 0:
            agents = [
                DeliveryAgent(agent_id=1, name='John', email='John@gmail.com', phone_number='1234567890'),
                DeliveryAgent(agent_id=2, name='Doe', email='Doe@gmail.com', phone_number='1254567890'),
            ]
            db.add_all(agents)

        # Seed admin
        if db.query(Admin).count() == 0:

            # Get some location IDs
            location_ids = [location.id for location in db.query(Location).all()]

            raw_password = 'Admin@1234'
            hashed_pw = pwd_context.hash(raw_password)
            admin = Admin(
                name='Admin',
                email='admin@gmail.com',
                phone='9876543210',
                address=location_ids[0],  # Assigning a valid location_id
                password_hash=hashed_pw
            )
            db.add(admin)

        # Seed customers
        if db.query(Customer).count() == 0:

            location_ids = [location.id for location in db.query(Location).all()]

            raw_password = 'Customer@1234'
            hashed_pw1 = pwd_context.hash(raw_password)
            hashed_pw2 = pwd_context.hash(raw_password)
            customer1 = Customer(
                name='Customer1',
                email='customer1@gmail.com',
                phone='9876543210',
                address=location_ids[3],  # Assigning a valid location_id
                password_hash=hashed_pw1
            )
            customer2 = Customer(
                name='Customer2',
                email='customer2@gmail.com',
                phone='9876543210',
                address=location_ids[4],  # Assigning a valid location_id
                password_hash=hashed_pw2
            )
            db.add(customer1)
            db.add(customer2)

        # Seed farmers
        if db.query(Farmer).count() == 0:
            # Get some location IDs
            location_ids = [location.id for location in db.query(Location).all()]

            raw_password = 'Farmer@1234'
            hashed_pw1 = pwd_context.hash(raw_password)
            hashed_pw2 = pwd_context.hash(raw_password)

            farmer1 = Farmer(
                name='Farmer1',
                email='farmer1@gmail.com',
                phone='9876543210',
                address=location_ids[0],  # Assigning a valid location_id
                password_hash=hashed_pw1
            )
            farmer2 = Farmer(
                name='Farmer2',
                email='farmer2@gmail.com',
                phone='9876543210',
                address=location_ids[1],  # Assigning a valid location_id
                password_hash=hashed_pw2
            )
            db.add(farmer1)
            db.add(farmer2)

        db.commit()
    except Exception as e:
        db.rollback()
        print("Error while seeding data:", e)
    finally:
        db.close()
