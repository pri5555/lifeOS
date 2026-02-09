from datetime import date
from typing import List
import pandas as pd
from models import IntervalMetric


def calculate_interval_metrics(
    snapshots: List[dict],
    transactions: List[dict],
    monthly_fixed_total: int
) -> List[IntervalMetric]:
    """
    核心演算法：區間分析
    根據資產快照計算每個時間區間的燃燒率和變動支出
    
    Args:
        snapshots: 資產快照列表 (需包含 date, total_assets, income_received)
        transactions: 交易記錄列表 (需包含 date, amount, expense_type, project_name)
        monthly_fixed_total: 每月固定支出總額（已棄用，保留向後兼容）
    
    Returns:
        區間指標列表
    """
    if len(snapshots) < 2:
        return []
    
    # 轉換為 DataFrame 並排序
    df_snapshot = pd.DataFrame(snapshots)
    df_snapshot['date'] = pd.to_datetime(df_snapshot['date']).dt.date
    df_snapshot = df_snapshot.sort_values(by="date")
    
    df_transactions = pd.DataFrame(transactions) if transactions else pd.DataFrame()
    if not df_transactions.empty:
        df_transactions['date'] = pd.to_datetime(df_transactions['date']).dt.date
    
    intervals = []
    
    for i in range(1, len(df_snapshot)):
        curr = df_snapshot.iloc[i]
        prev = df_snapshot.iloc[i-1]
        
        days_diff = (curr['date'] - prev['date']).days
        if days_diff <= 0:
            days_diff = 1
        
        period_label = f"{prev['date']} ~ {curr['date']}"
        
        # 計算總支出 = 上期資產 + 本期收入 - 本期資產
        period_total_expense = (
            prev['total_assets'] + curr['income_received'] - curr['total_assets']
        )
        
        # 計算專案支出（expense_type = "專案"）
        period_project_expense = 0
        if not df_transactions.empty:
            mask = (
                (df_transactions['date'] > prev['date']) & 
                (df_transactions['date'] <= curr['date'])
            )
            period_tx = df_transactions.loc[mask]
            period_project_expense = period_tx[
                period_tx['expense_type'] == '專案'
            ]['amount'].sum()
        
        # 計算固定支出（expense_type = "固定"）
        period_fixed_expense = 0
        if not df_transactions.empty:
            mask = (
                (df_transactions['date'] > prev['date']) & 
                (df_transactions['date'] <= curr['date'])
            )
            period_tx = df_transactions.loc[mask]
            period_fixed_expense = period_tx[
                period_tx['expense_type'] == '固定'
            ]['amount'].sum()
        
        # 計算變動支出（例外類型，或總支出減去專案和固定）
        period_variable_expense = (
            period_total_expense - period_project_expense - period_fixed_expense
        )
        
        # 計算日均燃燒率
        burn_rate_total = int(period_total_expense / days_diff)
        burn_rate_variable = int(period_variable_expense / days_diff)
        
        # 判斷狀態（日均變動支出 > 500 視為危險）
        status = "Danger" if burn_rate_variable > 500 else "Safe"
        
        intervals.append(IntervalMetric(
            end_date=str(curr['date']),
            period_label=period_label,
            days=days_diff,
            burn_rate_total=burn_rate_total,
            burn_rate_variable=burn_rate_variable,
            total_assets=int(curr['total_assets']),
            status=status
        ))
    
    return intervals


def calculate_runway(total_assets: int, burn_rate_total: int) -> int:
    """
    計算預估存活天數
    
    Args:
        total_assets: 當前總資產
        burn_rate_total: 日均總支出
    
    Returns:
        預估存活天數
    """
    if burn_rate_total <= 0:
        return 999
    return int(total_assets / burn_rate_total)
