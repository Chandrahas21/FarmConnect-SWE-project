from fastapi import APIRouter, Depends, Request, HTTPException
from sqlalchemy.orm import Session
from app.services.logistic_service import (
    fetch_active_shipments,
    fetch_delivery_agents,
    assign_delivery_agent,
    update_shipment_status,
)
from app.database.db import get_db
from app.services.session_service import get_current_user

router = APIRouter()

@router.get("/")
async def get_logistic_routes():
    return {"message": "This is Backend API for logistic management"}

@router.get("/active_shipments")
async def get_active_shipments(request: Request, current_user: str = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "admin":
        raise HTTPException(status_code=403, detail="You are not authorized to access this resource.")
    
    return fetch_active_shipments(db)

@router.get("/delivery_agents")
async def get_delivery_agents(request: Request, current_user: str = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "admin":
        raise HTTPException(status_code=403, detail="You are not authorized to access this resource.")
    
    agents = fetch_delivery_agents(db)
    if not agents:
        raise HTTPException(status_code=404, detail="No delivery agents found")
    return agents

@router.put("/assign_agent")
async def assign_agent(req: Request, current_user: str = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "admin":
        raise HTTPException(status_code=403, detail="You are not authorized to access this resource.")

    body = await req.json()
    purchase_id = body.get("purchase_id")
    agent_id = body.get("agent_id")

    if not purchase_id or not agent_id:
        raise HTTPException(status_code=400, detail="All fields are required")

    assign_result = assign_delivery_agent(db, purchase_id, agent_id)

    if not assign_result:
        raise HTTPException(status_code=404, detail="Shipment not found or already assigned")
    
    return {"message": "Agent has been assigned successfully."}

@router.put("/update_shipment")
async def update_shipment(req: Request, current_user: str = Depends(get_current_user), db: Session = Depends(get_db)):
    user, user_type = current_user
    if user_type != "admin":
        raise HTTPException(status_code=403, detail="You are not authorized to access this resource.")

    body = await req.json()
    purchase_id = body.get("purchase_id")
    delivery_status = body.get("delivery_status")
    current_location = body.get("current_location")

    if not purchase_id or not delivery_status or not current_location:
        raise HTTPException(status_code=400, detail="All fields are required")

    updated_status, error_message = update_shipment_status(
        db, purchase_id, delivery_status, current_location
    )

    if not updated_status:
        raise HTTPException(status_code=404, detail=error_message)
    
    return {"message": "Shipment has been updated successfully."}
