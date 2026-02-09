from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db, DBTransaction
from models import Transaction, TransactionCreate, TransactionUpdate
import uuid

router = APIRouter(prefix="/api/transactions", tags=["transactions"])


@router.get("/", response_model=List[Transaction])
def get_transactions(db: Session = Depends(get_db)):
    """獲取所有交易記錄"""
    transactions = db.query(DBTransaction).order_by(
        DBTransaction.date.desc()
    ).all()
    return transactions


@router.get("/by-type/{expense_type}", response_model=List[Transaction])
def get_transactions_by_type(expense_type: str, db: Session = Depends(get_db)):
    """獲取特定類型的支出記錄"""
    transactions = db.query(DBTransaction).filter(
        DBTransaction.expense_type == expense_type
    ).order_by(DBTransaction.date.desc()).all()
    return transactions


@router.post("/", response_model=Transaction, status_code=201)
def create_transaction(transaction: TransactionCreate, db: Session = Depends(get_db)):
    """新增交易記錄"""
    transaction_id = str(uuid.uuid4())
    
    db_transaction = DBTransaction(
        id=transaction_id,
        date=transaction.date,
        amount=transaction.amount,
        expense_type=transaction.expense_type,
        description=transaction.description,
        project_name=transaction.project_name,
        is_personal=1 if transaction.is_personal else 0
    )
    
    db.add(db_transaction)
    db.commit()
    db.refresh(db_transaction)
    
    return db_transaction


@router.put("/{transaction_id}", response_model=Transaction)
def update_transaction(
    transaction_id: str,
    transaction: TransactionUpdate,
    db: Session = Depends(get_db)
):
    """更新交易記錄"""
    db_transaction = db.query(DBTransaction).filter(
        DBTransaction.id == transaction_id
    ).first()
    if not db_transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    
    db_transaction.date = transaction.date
    db_transaction.amount = transaction.amount
    db_transaction.expense_type = transaction.expense_type
    db_transaction.description = transaction.description
    db_transaction.project_name = transaction.project_name
    db_transaction.is_personal = 1 if transaction.is_personal else 0
    
    db.commit()
    db.refresh(db_transaction)
    
    return db_transaction


@router.delete("/{transaction_id}", status_code=204)
def delete_transaction(transaction_id: str, db: Session = Depends(get_db)):
    """刪除交易記錄"""
    db_transaction = db.query(DBTransaction).filter(
        DBTransaction.id == transaction_id
    ).first()
    if not db_transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    
    db.delete(db_transaction)
    db.commit()
    
    return None
