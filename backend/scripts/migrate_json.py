import os
import json
import sys
from pathlib import Path

# 將 backend 目錄加入 Python path
sys.path.append(str(Path(__file__).parent.parent))

from database import SessionLocal, init_db, DBSnapshot, DBTransaction, DBProject, DBFixedExpense


def load_json(filepath):
    """載入 JSON 文件"""
    if not os.path.exists(filepath):
        return []
    with open(filepath, 'r', encoding='utf-8') as f:
        data = json.load(f)
        return data if isinstance(data, list) else []


def migrate_data():
    """從 JSON 文件遷移資料到 SQLite"""
    print("🚀 開始資料遷移...")
    
    # 初始化資料庫
    init_db()
    db = SessionLocal()
    
    try:
        # 資料目錄
        data_dir = Path(__file__).parent.parent.parent / "data"
        
        # 1. 遷移資產快照
        print("\n📊 遷移資產快照...")
        snapshots = load_json(data_dir / "accounts_snapshot.json")
        for snap in snapshots:
            existing = db.query(DBSnapshot).filter(DBSnapshot.id == snap['id']).first()
            if not existing:
                # Parse date string to date object
                from datetime import datetime
                date_obj = datetime.strptime(snap['date'], '%Y-%m-%d').date()
                
                db_snap = DBSnapshot(
                    id=snap['id'],
                    date=date_obj,
                    total_assets=snap['total_assets'],
                    income_received=snap.get('income_received', 0),
                    note=snap.get('note', ''),
                    calculated_expense=snap.get('calculated_expense', 0)
                )
                db.add(db_snap)
        db.commit()
        print(f"✅ 已遷移 {len(snapshots)} 筆資產快照")
        
        # 2. 遷移交易記錄
        print("\n💸 遷移交易記錄...")
        transactions = load_json(data_dir / "transactions.json")
        from datetime import datetime
        for tx in transactions:
            existing = db.query(DBTransaction).filter(DBTransaction.id == tx['id']).first()
            if not existing:
                date_obj = datetime.strptime(tx['date'], '%Y-%m-%d').date()
                db_tx = DBTransaction(
                    id=tx['id'],
                    date=date_obj,
                    amount=tx['amount'],
                    category=tx['category'],
                    description=tx.get('description', ''),
                    project_id=tx.get('project_id')
                )
                db.add(db_tx)
        db.commit()
        print(f"✅ 已遷移 {len(transactions)} 筆交易記錄")
        
        # 3. 遷移專案
        print("\n🚀 遷移專案...")
        projects = load_json(data_dir / "projects.json")
        for proj in projects:
            existing = db.query(DBProject).filter(DBProject.id == proj['id']).first()
            if not existing:
                db_proj = DBProject(
                    id=proj['id'],
                    name=proj['name'],
                    budget_cap=proj['budget_cap'],
                    status=proj.get('status', 'Active')
                )
                db.add(db_proj)
        db.commit()
        print(f"✅ 已遷移 {len(projects)} 個專案")
        
        # 4. 遷移固定支出
        print("\n⚙️ 遷移固定支出...")
        fixed_expenses = load_json(data_dir / "fixed_expenses.json")
        # 清空現有固定支出（因為沒有 ID）
        db.query(DBFixedExpense).delete()
        for idx, exp in enumerate(fixed_expenses):
            db_exp = DBFixedExpense(
                name=exp['name'],
                amount=exp['amount']
            )
            db.add(db_exp)
        db.commit()
        print(f"✅ 已遷移 {len(fixed_expenses)} 筆固定支出")
        
        print("\n🎉 資料遷移完成！")
        print(f"資料庫位置: {data_dir / 'lifeos.db'}")
        
    except Exception as e:
        print(f"\n❌ 遷移失敗: {e}")
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    migrate_data()
