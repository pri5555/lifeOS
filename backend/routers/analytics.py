from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db, DBSnapshot, DBTransaction
from models import IntervalMetric
from services.calculator import calculate_interval_metrics, calculate_runway

router = APIRouter(prefix="/api/analytics", tags=["analytics"])


@router.get("/intervals", response_model=List[IntervalMetric])
def get_interval_metrics(db: Session = Depends(get_db)):
    """計算並返回所有區間分析數據"""
    # 獲取所有快照
    snapshots = db.query(DBSnapshot).order_by(DBSnapshot.date).all()
    snapshots_data = [
        {
            "date": s.date,
            "total_assets": s.total_assets,
            "income_received": s.income_received
        }
        for s in snapshots
    ]
    
    # 獲取所有交易
    transactions = db.query(DBTransaction).all()
    transactions_data = [
        {
            "date": t.date,
            "amount": t.amount,
            "expense_type": t.expense_type,  # 新欄位
            "project_name": t.project_name   # 新欄位
        }
        for t in transactions
    ]
    
    # 固定支出現在是交易的一種類型，不再需要單獨查詢
    monthly_fixed_total = 0  # Deprecated, kept for calculator compatibility
    
    # 計算區間指標
    intervals = calculate_interval_metrics(
        snapshots_data,
        transactions_data,
        monthly_fixed_total
    )
    
    return intervals


@router.get("/latest")
def get_latest_metrics(db: Session = Depends(get_db)):
    """獲取最新的關鍵指標"""
    intervals = get_interval_metrics(db)
    
    if not intervals:
        return {
            "total_assets": 0,
            "burn_rate_variable": 0,
            "burn_rate_total": 0,
            "runway_days": 0,
            "period_label": "N/A"
        }
    
    latest = intervals[-1]
    runway = calculate_runway(latest.total_assets, latest.burn_rate_total)
    
    return {
        "total_assets": latest.total_assets,
        "burn_rate_variable": latest.burn_rate_variable,
        "burn_rate_total": latest.burn_rate_total,
        "runway_days": runway,
        "period_label": latest.period_label,
        "status": latest.status
    }
