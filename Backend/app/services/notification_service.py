from pywebpush import webpush, WebPushException
from fastapi import APIRouter, Request, Depends
from sqlalchemy.orm import Session
from app.models.user_model import PushSubscription
from app.database.db import get_db
import json

# Replace with your VAPID keys
VAPID_PRIVATE_KEY = "4KthFXpSmArUiKKOw7qBXCvYC3Xrsq2M-Pzk3zxDdEQ="
VAPID_PUBLIC_KEY = "BHZAuvCAeg0S0LSJATdiArH_OKW30w_bkJ8jSIJuMc7in6M5wuo2VyqAprg03A5yqDJpb4AoacXMs2hGW_lom3I="
VAPID_CLAIMS = {
    "sub": "mailto:yagneshreddy1708@gmail.com"
}

router = APIRouter()

@router.post("/save-subscription/{customer_id}")
async def save_subscription(customer_id: int, request: Request, db: Session = Depends(get_db)):
    sub = await request.json()
    existing_sub = db.query(PushSubscription).filter(PushSubscription.endpoint == sub["endpoint"]).first()
    if not existing_sub:
        db_sub = PushSubscription(
            customer_id=customer_id,
            endpoint=sub["endpoint"],
            keys=sub["keys"]
        )
        db.add(db_sub)
        db.commit()
    return {"message": "Subscription saved successfully"}

def notify_all_subscribers(db: Session, payload: dict, customer_ids: list[int] = None) -> int:
    sent = 0
    query = db.query(PushSubscription)
    if customer_ids:
        query = query.filter(PushSubscription.customer_id.in_(customer_ids))
    subs_to_notify = query.all()

    for sub in subs_to_notify:
        try:
            webpush(
                subscription_info={"endpoint": sub.endpoint, "keys": sub.keys},
                data=json.dumps(payload),
                vapid_private_key=VAPID_PRIVATE_KEY,
                vapid_claims=VAPID_CLAIMS
            )
            sent += 1
        except WebPushException as e:
            print(f"Error sending to {sub.endpoint[:40]}...: {repr(e)}")
    return sent