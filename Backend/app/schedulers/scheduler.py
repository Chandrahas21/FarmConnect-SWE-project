import logging
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.interval import IntervalTrigger
from apscheduler.triggers.cron import CronTrigger
from sqlalchemy.orm import Session
from datetime import datetime
from app.database.db import SessionLocal
from app.models.user_model import PendingUser, PasswordReset
from app.models.product_model import AvailableProduct, ExpiredProduct

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def cleanup_expired():
    logger.info("Running cleanup_expired job")
    db: Session = SessionLocal()
    try:
        deleted_pending = db.query(PendingUser).filter(PendingUser.expires_at < datetime.now()).delete()
        deleted_resets = db.query(PasswordReset).filter(PasswordReset.expires_at < datetime.now()).delete()
        logger.info(f"Deleted {deleted_pending} PendingUser and {deleted_resets} PasswordReset records")
        db.commit()
        logger.info(f"Cleanup completed: deleted {deleted_pending} PendingUser and {deleted_resets} PasswordReset records")
    except Exception as e:
        logger.error(f"Cleanup failed: {str(e)}")
        db.rollback()
    finally:
        db.close()

def decrease_shelf_life():
    logger.info("Running decrease_shelf_life job")
    db: Session = SessionLocal()
    try:
        products = db.query(AvailableProduct).filter(AvailableProduct.shelf_life > 0).all()
        logger.info(f"Found {len(products)} products to update")

        for product in products:
            product.shelf_life -= 1

            if product.shelf_life == 0:
                expired_product = ExpiredProduct(
                    product_id=product.product_id,
                    expired_on=datetime.now(),
                )
                db.add(expired_product)
                db.delete(product)
                logger.info(f"Deleted product with ID {product.product_id} due to shelf life expiration")

        db.commit()
        logger.info("Decrease shelf_life job completed successfully")

    except Exception as e:
        logger.error(f"Decrease shelf_life job failed: {str(e)}")
        db.rollback()
    finally:
        db.close()

def init_scheduler():
    """Initialize and configure the APScheduler for cleanup and shelf life tasks."""
    logger.info("Initializing scheduler")
    scheduler = AsyncIOScheduler()
    
    # Existing job for cleaning up expired records
    scheduler.add_job(
        cleanup_expired,
        trigger=IntervalTrigger(hours=1),  # Runs every hour
        id="cleanup_expired_records",
        name="Cleanup expired PendingUser and PasswordReset records",
        replace_existing=True
    )
    
    # New job for decreasing shelf_life daily at midnight
    scheduler.add_job(
        decrease_shelf_life,
        # trigger=CronTrigger(hour=0, minute=0),  # Runs daily at midnight
        trigger=IntervalTrigger(hours=1),  # For testing purposes, runs every 120 seconds
        id="decrease_shelf_life",
        name="Decrease shelf_life for all products daily",
        replace_existing=True
    )
    
    return scheduler