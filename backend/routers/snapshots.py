from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db, DBSnapshot
from models import Snapshot, SnapshotCreate, SnapshotUpdate
from datetime import date as date_type

router = APIRouter(prefix="/api/snapshots", tags=["snapshots"])


@router.get("/", response_model=List[Snapshot])
def get_snapshots(db: Session = Depends(get_db)):
    """獲取所有資產快照"""
    snapshots = db.query(DBSnapshot).order_by(DBSnapshot.date.desc()).all()
    return snapshots


@router.get("/{snapshot_id}", response_model=Snapshot)
def get_snapshot(snapshot_id: str, db: Session = Depends(get_db)):
    """獲取單一快照"""
    snapshot = db.query(DBSnapshot).filter(DBSnapshot.id == snapshot_id).first()
    if not snapshot:
        raise HTTPException(status_code=404, detail="Snapshot not found")
    return snapshot


@router.post("/", response_model=Snapshot, status_code=201)
def create_snapshot(snapshot: SnapshotCreate, db: Session = Depends(get_db)):
    """新增資產快照"""
    # 檢查日期是否已存在
    existing = db.query(DBSnapshot).filter(DBSnapshot.date == snapshot.date).first()
    if existing:
        raise HTTPException(
            status_code=400,
            detail=f"Snapshot for date {snapshot.date} already exists"
        )
    
    # 使用日期作為 ID
    snapshot_id = str(snapshot.date)
    
    db_snapshot = DBSnapshot(
        id=snapshot_id,
        date=snapshot.date,
        total_assets=snapshot.total_assets,
        income_received=snapshot.income_received,
        note=snapshot.note
    )
    
    db.add(db_snapshot)
    db.commit()
    db.refresh(db_snapshot)
    
    return db_snapshot


@router.put("/{snapshot_id}", response_model=Snapshot)
def update_snapshot(
    snapshot_id: str,
    snapshot: SnapshotUpdate,
    db: Session = Depends(get_db)
):
    """更新資產快照"""
    db_snapshot = db.query(DBSnapshot).filter(DBSnapshot.id == snapshot_id).first()
    if not db_snapshot:
        raise HTTPException(status_code=404, detail="Snapshot not found")
    
    db_snapshot.date = snapshot.date
    db_snapshot.total_assets = snapshot.total_assets
    db_snapshot.income_received = snapshot.income_received
    db_snapshot.note = snapshot.note
    
    db.commit()
    db.refresh(db_snapshot)
    
    return db_snapshot


@router.delete("/{snapshot_id}", status_code=204)
def delete_snapshot(snapshot_id: str, db: Session = Depends(get_db)):
    """刪除資產快照"""
    db_snapshot = db.query(DBSnapshot).filter(DBSnapshot.id == snapshot_id).first()
    if not db_snapshot:
        raise HTTPException(status_code=404, detail="Snapshot not found")
    
    db.delete(db_snapshot)
    db.commit()
    
    return None
