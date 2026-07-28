from sqlalchemy.orm import Session
from app.models.product_model import Shipment, Product
from app.models.user_model import Farmer, Customer
from app.models.product_model import DeliveryAgent
from datetime import datetime

def fetch_active_shipments(db: Session):
    shipments = db.query(Shipment).filter(
        Shipment.delivery_status.notin_(['delivered', 'pending'])
    ).all()

    products = []
    for shipment in shipments:
        product_data = db.query(Product).filter(
            Product.product_id == shipment.product_id
        ).first()

        farmer_data = db.query(Farmer).filter(
            Farmer.farmer_id == product_data.farmer_id
        ).first()

        customer_data = db.query(Customer).filter(
            Customer.customer_id == shipment.customer_id
        ).first()

        products.append({
            **shipment.to_dict(),
            **{
                "product_name": product_data.name if product_data else None,
                "farmer_name": farmer_data.name if farmer_data else None,
                "customer_name": customer_data.name if customer_data else None,
            }
        })

    return products

def fetch_delivery_agents(db: Session):
    agents = db.query(DeliveryAgent).all()
    if not agents:
        return None
    return agents

def assign_delivery_agent(db: Session, purchase_id: int, agent_id: int) -> bool:
    shipment = db.query(Shipment).filter(Shipment.purchase_id == purchase_id).first()
    if not shipment:
        return False
    shipment.delivery_agent_id = agent_id

    if shipment.current_location is None:
        shipment.current_location = []

    message = f"Shipment assigned to agent {agent_id}"
    shipment.current_location.append(
        {
            "status": "accepted",
            "location": message,
            "timestamp": datetime.now().isoformat()
        }
    )

    db.commit()
    db.refresh(shipment)
    return True

def update_shipment_status(db: Session, purchase_id: int, delivery_status: str, current_location: str):
    shipment = db.query(Shipment).filter(Shipment.purchase_id == purchase_id).first()
    if not shipment:
        return False, "Shipment not found"
    
    if shipment.delivery_agent_id is None:
        return False, "Shipment not assigned to any agent"
    
    if shipment.delivery_status == "accepted" and delivery_status == "shipped":
        shipment.delivery_status = delivery_status
    elif shipment.delivery_status == "shipped" and delivery_status == "in_transit":
        shipment.delivery_status = delivery_status
    elif shipment.delivery_status == "in_transit" and delivery_status == "delivered":
        shipment.delivery_status = delivery_status
    elif shipment.delivery_status == "delivered":
        return False, "Shipment already delivered"
    elif shipment.delivery_status == delivery_status == "shipped":
        return False, "Shipment already shipped"
    elif shipment.delivery_status == delivery_status == "delivered":
        return False, "Shipment already delivered"
    elif shipment.delivery_status == delivery_status == "in_transit":
        shipment.delivery_status = delivery_status
    else:
        return False, "Invalid status transition"

    if shipment.current_location is None:
        shipment.current_location = []

    shipment.current_location.append(
        {
            "status": delivery_status,
            "location": current_location,
            "timestamp": datetime.now().isoformat()
        }
    )
    if delivery_status == "delivered":
        shipment.delivery_date = datetime.now()
        shipment.delivery_status = delivery_status

    db.commit()
    db.refresh(shipment)

    return True, "Shipment status updated successfully"

