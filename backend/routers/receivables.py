from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db, DBReceivable
from models import Receivable, ReceivableCreate, ReceivableUpdate
import uuid

router = APIRouter(prefix="/api/receivables", tags=["receivables"])


@router.get("/", response_model=List[Receivable])
def get_receivables(db: Session = Depends(get_db)):
    """獲取所有應收帳款"""
    receivables = db.query(DBReceivable).order_by(
        DBReceivable.date.desc()
    ).all()
    # Convert SQLite integer to boolean
    return [
        {
            **{k: v for k, v in r.__dict__.items() if not k.startswith('_')},
            'is_settled': bool(r.is_settled)
        }
        for r in receivables
    ]


@router.post("/", response_model=Receivable, status_code=201)
def create_receivable(receivable: ReceivableCreate, db: Session = Depends(get_db)):
    """新增應收帳款"""
    receivable_id = str(uuid.uuid4())
    
    db_receivable = DBReceivable(
        id=receivable_id,
        date=receivable.date,
        amount=receivable.amount,
        description=receivable.description,
        is_settled=1 if receivable.is_settled else 0,
        settled_date=receivable.settled_date
    )
    
    db.add(db_receivable)
    db.commit()
    db.refresh(db_receivable)
    
    return {
        **{k: v for k, v in db_receivable.__dict__.items() if not k.startswith('_')},
        'is_settled': bool(db_receivable.is_settled)
    }


@router.put("/{receivable_id}", response_model=Receivable)
def update_receivable(
    receivable_id: str,
    receivable: ReceivableUpdate,
    db: Session = Depends(get_db)
):
    """更新應收帳款"""
    db_receivable = db.query(DBReceivable).filter(
        DBReceivable.id == receivable_id
    ).first()
    if not db_receivable:
        raise HTTPException(status_code=404, detail="Receivable not found")
    
    db_receivable.date = receivable.date
    db_receivable.amount = receivable.amount
    db_receivable.description = receivable.description
    db_receivable.is_settled = 1 if receivable.is_settled else 0
    db_receivable.settled_date = receivable.settled_date
    
    db.commit()
    db.refresh(db_receivable)
    
    return {
        **{k: v for k, v in db_receivable.__dict__.items() if not k.startswith('_')},
        'is_settled': bool(db_receivable.is_settled)
    }


@router.delete("/{receivable_id}", status_code=204)
def delete_receivable(receivable_id: str, db: Session = Depends(get_db)):
    """刪除應收帳款"""
    db_receivable = db.query(DBReceivable).filter(
        DBReceivable.id == receivable_id
    ).first()
    if not db_receivable:
        raise HTTPException(status_code=404, detail="Receivable not found")
    
    db.delete(db_receivable)
    db.commit()
    
    return None
