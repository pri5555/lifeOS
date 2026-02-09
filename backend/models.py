from datetime import date
from typing import Optional
from pydantic import BaseModel, Field


# === Snapshot Models ===
class SnapshotBase(BaseModel):
    date: date
    total_assets: int = Field(..., ge=0)
    income_received: int = Field(default=0, ge=0)
    note: str = ""


class SnapshotCreate(SnapshotBase):
    pass


class SnapshotUpdate(SnapshotBase):
    pass


class Snapshot(SnapshotBase):
    id: str
    calculated_expense: int = 0

    class Config:
        from_attributes = True


# === Transaction Models (Expenses) ===
class TransactionBase(BaseModel):
    date: date
    amount: int = Field(..., ge=0)
    expense_type: str = Field(..., pattern="^(專案|固定|例外)$")
    description: str = ""
    project_name: str = ""  # Only used when expense_type is "專案"
    is_personal: bool = True  # 新增：是否為個人支出（排除代付等）


class TransactionCreate(TransactionBase):
    pass


class TransactionUpdate(TransactionBase):
    pass


class Transaction(TransactionBase):
    id: str

    class Config:
        from_attributes = True


# === Receivable Models (應收帳款/代墊) ===
class ReceivableBase(BaseModel):
    date: date
    amount: int = Field(..., ge=0)
    description: str = ""
    is_settled: bool = False
    settled_date: Optional[date] = None


class ReceivableCreate(ReceivableBase):
    pass


class ReceivableUpdate(ReceivableBase):
    pass


class Receivable(ReceivableBase):
    id: str

    class Config:
        from_attributes = True


# === Credit Card Models (信用卡帳單) ===
class CreditCardBase(BaseModel):
    date: date  # 帳單日期
    amount: int = Field(..., ge=0)  # 帳單金額
    description: str = ""
    is_settled: bool = False
    settled_date: Optional[date] = None  # 結清日期


class CreditCardCreate(CreditCardBase):
    pass


class CreditCardUpdate(CreditCardBase):
    pass


class CreditCard(CreditCardBase):
    id: str

    class Config:
        from_attributes = True


# === Interval Metrics Models ===
class IntervalMetric(BaseModel):
    end_date: str
    period_label: str
    days: int
    burn_rate_total: int
    burn_rate_variable: int
    total_assets: int
    status: str  # "Safe" or "Danger"

