from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db, DBCreditCard
from models import CreditCard, CreditCardCreate, CreditCardUpdate
import uuid

router = APIRouter(prefix="/api/credit-cards", tags=["credit-cards"])


@router.get("/", response_model=List[CreditCard])
def get_credit_cards(db: Session = Depends(get_db)):
    """獲取所有信用卡帳單"""
    cards = db.query(DBCreditCard).order_by(
        DBCreditCard.date.desc()
    ).all()
    return [
        {
            **{k: v for k, v in c.__dict__.items() if not k.startswith('_')},
            'is_settled': bool(c.is_settled)
        }
        for c in cards
    ]


@router.post("/", response_model=CreditCard, status_code=201)
def create_credit_card(card: CreditCardCreate, db: Session = Depends(get_db)):
    """新增信用卡帳單"""
    card_id = str(uuid.uuid4())
    
    db_card = DBCreditCard(
        id=card_id,
        date=card.date,
        amount=card.amount,
        description=card.description,
        is_settled=1 if card.is_settled else 0,
        settled_date=card.settled_date
    )
    
    db.add(db_card)
    db.commit()
    db.refresh(db_card)
    
    return {
        **{k: v for k, v in db_card.__dict__.items() if not k.startswith('_')},
        'is_settled': bool(db_card.is_settled)
    }


@router.put("/{card_id}", response_model=CreditCard)
def update_credit_card(
    card_id: str,
    card: CreditCardUpdate,
    db: Session = Depends(get_db)
):
    """更新信用卡帳單"""
    db_card = db.query(DBCreditCard).filter(
        DBCreditCard.id == card_id
    ).first()
    if not db_card:
        raise HTTPException(status_code=404, detail="Credit card not found")
    
    db_card.date = card.date
    db_card.amount = card.amount
    db_card.description = card.description
    db_card.is_settled = 1 if card.is_settled else 0
    db_card.settled_date = card.settled_date
    
    db.commit()
    db.refresh(db_card)
    
    return {
        **{k: v for k, v in db_card.__dict__.items() if not k.startswith('_')},
        'is_settled': bool(db_card.is_settled)
    }


@router.delete("/{card_id}", status_code=204)
def delete_credit_card(card_id: str, db: Session = Depends(get_db)):
    """刪除信用卡帳單"""
    db_card = db.query(DBCreditCard).filter(
        DBCreditCard.id == card_id
    ).first()
    if not db_card:
        raise HTTPException(status_code=404, detail="Credit card not found")
    
    db.delete(db_card)
    db.commit()
    
    return None
