import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.controllers import (
    auth_controllers,
    user_controllers,
    farmer_controllers,
    foodverification_controllers,
    product_controllers,
    cart_controllers,
    logistic_controllers,
)
from app.database.db import Base, engine
from app.database.seed import seed_data
from app.schedulers.scheduler import init_scheduler
from app.services import notification_service
import uvicorn
from fastapi import Request
from pywebpush import webpush, WebPushException
import json

# IMPORTANT: Import all models so SQLAlchemy registers them
from app.models import (
    user_model,
    product_model,
    session_model,
)

# Logging setup
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI()

# CORS
origins = [
    "http://localhost:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------
# CREATE ALL DATABASE TABLES AUTOMATICALLY
# ---------------------------------------------------
logger.info("Creating database tables...")
Base.metadata.create_all(bind=engine)
logger.info("Tables created successfully.")

# Seed default data
seed_data()

# Start scheduler
scheduler = init_scheduler()

@app.on_event("startup")
async def startup_event():
    scheduler.start()
    logger.info("Scheduler started")

@app.on_event("shutdown")
async def shutdown_event():
    scheduler.shutdown()
    logger.info("Scheduler shut down")

# Routers
app.include_router(auth_controllers.router, prefix="/auth")
app.include_router(user_controllers.router, prefix="/user")
app.include_router(farmer_controllers.router, prefix="/farmer")
app.include_router(foodverification_controllers.router, prefix="/verification")
app.include_router(product_controllers.router, prefix="/product")
app.include_router(cart_controllers.router, prefix="/cart")
app.include_router(logistic_controllers.router, prefix="/logistics")
app.include_router(notification_service.router, prefix="/notification")

@app.get("/health/scheduler")
async def check_scheduler():
    return {"scheduler_running": scheduler.running}

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="127.0.0.1", port=8030, reload=True)
