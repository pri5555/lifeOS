# lifeOS - 補充技術文檔

> 此文檔補充 README.md，提供完整的系統重現所需資訊

## 📋 資料模型

### 1. Snapshot (資產快照)

```typescript
{
  id: string,              // UUID
  date: date,              // 快照日期
  total_assets: int,       // 總資產 (≥ 0)
  income_received: int,    // 本期收入 (預設 0)
  note: string,            // 備註
  calculated_expense: int  // 自動計算的支出
}
```

**關鍵邏輯**：快照是核心數據，至少需要 2 筆才能計算區間指標。

### 2. Transaction (交易/支出)

```typescript
{
  id: string,                           // UUID
  date: date,                           // 交易日期
  amount: int,                          // 金額 (≥ 0)
  expense_type: "專案" | "固定" | "例外",  // 支出類型
  description: string,                  // 說明
  project_name: string,                 // 專案名稱 (僅"專案"類型使用)
  is_personal: boolean                  // 是否為個人支出 (預設 true)
}
```

**expense_type 說明**：
- **專案**：大額、有明確目的的支出（旅遊、購買設備）
- **固定**：每月固定的支出（房租、電話費）
- **例外**：其他日常變動支出

### 3. Receivable (應收帳款)

```typescript
{
  id: string,              // UUID
  date: date,              // 發生日期
  amount: int,             // 應收金額
  description: string,     // 說明
  is_settled: boolean,     // 是否已結清
  settled_date: date?      // 結清日期
}
```

**使用場景**：代墊、借款給別人

### 4. CreditCard (信用卡帳單)

```typescript
{
  id: string,              // UUID
  date: date,              // 帳單日期
  amount: int,             // 帳單金額
  description: string,     // 說明
  is_settled: boolean,     // 是否已結清
  settled_date: date?      // 實際付款日期
}
```

**重要**：`date` 是帳單日期，`settled_date` 是實際付款日期。

---

## 🔄 資料流程

### 新增快照流程

```
使用者輸入 → POST /api/snapshots → 儲存至 SQLite → 觸發區間計算 → 更新 Dashboard
```

1. 使用者在前端輸入快照資料
2. 前端傳送 POST 請求至後端
3. 後端驗證並儲存資料
4. 前端使用 React Query 自動失效快取
5. Dashboard 重新取得資料並計算顯示

### 新增支出流程

```
選擇支出類型 → 輸入金額與說明 → 勾選is_personal → POST /api/transactions → 儲存至資料庫 → 影響下次區間計算
```

**注意**：支出記錄不會立即影響燃燒率，需要等到下一次快照才會被計算。

### 區間計算觸發時機

區間計算由 `/api/analytics/intervals` 端點觸發：

1. Dashboard 頁面載入時
2. 新增/編輯/刪除快照後
3. 新增/編輯/刪除交易後

---

## 📡 API 端點概覽

### Snapshots (快照)

- `GET /api/snapshots` - 取得所有快照
- `POST /api/snapshots` - 新增快照
- `PUT /api/snapshots/{id}` - 更新快照
- `DELETE /api/snapshots/{id}` - 刪除快照

### Transactions (交易)

- `GET /api/transactions` - 取得所有交易
- `GET /api/transactions/by-type/{expense_type}` - 依類型篩選
- `POST /api/transactions` - 新增交易
- `PUT /api/transactions/{id}` - 更新交易
- `DELETE /api/transactions/{id}` - 刪除交易

### Receivables (應收帳款)

- `GET /api/receivables` - 取得所有應收帳款
- `POST /api/receivables` - 新增應收帳款
- `PUT /api/receivables/{id}` - 更新應收帳款
- `DELETE /api/receivables/{id}` - 刪除應收帳款

### Credit Cards (信用卡)

- `GET /api/credit-cards` - 取得所有信用卡帳單
- `POST /api/credit-cards` - 新增信用卡帳單
- `PUT /api/credit-cards/{id}` - 更新信用卡帳單
- `DELETE /api/credit-cards/{id}` - 刪除信用卡帳單

### Analytics (分析)

- `GET /api/analytics/intervals` - 取得所有區間指標
- `GET /api/analytics/latest` - 取得最新指標

---

## 💡 設計決策

### 為何使用區間快照法？

**傳統方法問題**：
- 每筆支出都要記錄，繁瑣且容易遺漏
- 難以追蹤現金以外的資產變動（投資、債務）

**快照法優勢**：
- 只需定期記錄總資產，簡單且準確
- 自動計算區間支出，無需手動統計
- 捷徑比較不同時期的燃燒率

### 為何選擇 SQLite？

- 個人使用，無需複雜資料庫配置
- 檔案式儲存，易於備份和遷移
- 輕量級，效能足夠

### 為何分離前後端？

- **更好的分離**：UI 與業務邏輯分離
- **更好的效能**：React Query 快取機制
- **更好的擴展性**：可以輕易新增行動版 APP
- **更好的開發體驗**：TypeScript 型別安全

---

## 🔧 關鍵實現細節

### 區間計算實現 (calculator.py)

```python
def calculate_interval_metrics(snapshots, transactions, monthly_fixed_total):
    # 至少需要 2 筆快照
    if len(snapshots) < 2:
        return []
    
    # 對每一對相鄰快照
    for i in range(1, len(snapshots)):
        curr = snapshots[i]
        prev = snapshots[i-1]
        
        # 計算區間總支出
        period_total_expense = (
            prev['total_assets'] + 
            curr['income_received'] - 
            curr['total_assets']
        )
        
        # 從交易記錄中提取專案和固定支出
        # 變動支出 = 總支出 - 專案支出 - 固定支出
        
        # 計算日均燃燒率
        burn_rate_total = period_total_expense / days_diff
        burn_rate_variable = period_variable_expense / days_diff
        
        # 判斷健康狀態
        status = "Danger" if burn_rate_variable > 500 else "Safe"
```

### React Query 使用模式

```typescript
// 自動快取和失效
const { data: intervals } = useQuery({
  queryKey: ['intervals'],
  queryFn: () => analyticsApi.getIntervals()
});

// 新增後自動更新
const createMutation = useMutation({
  mutationFn: snapshotsApi.create,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['intervals'] });
  }
});
```

---

## 📊 資料庫 Schema

```sql
-- snapshots 表
CREATE TABLE snapshots (
    id TEXT PRIMARY KEY,
    date DATE NOT NULL,
    total_assets INTEGER NOT NULL,
    income_received INTEGER DEFAULT 0,
    note TEXT DEFAULT '',
    calculated_expense INTEGER DEFAULT 0
);

-- transactions 表
CREATE TABLE transactions (
    id TEXT PRIMARY KEY,
    date DATE NOT NULL,
    amount INTEGER NOT NULL,
    expense_type TEXT NOT NULL,
    description TEXT DEFAULT '',
    project_name TEXT DEFAULT '',
    is_personal INTEGER DEFAULT 1  -- SQLite: 1=True, 0=False
);

-- receivables 表
CREATE TABLE receivables (
    id TEXT PRIMARY KEY,
    date DATE NOT NULL,
    amount INTEGER NOT NULL,
    description TEXT DEFAULT '',
    is_settled INTEGER DEFAULT 0,
    settled_date DATE
);

-- credit_cards 表
CREATE TABLE credit_cards (
    id TEXT PRIMARY KEY,
    date DATE NOT NULL,
    amount INTEGER NOT NULL,
    description TEXT DEFAULT '',
    is_settled INTEGER DEFAULT 0,
    settled_date DATE
);
```

---

## 🎯 使用建議

### 最佳實踐

1. **快照頻率**：建議每 7-15 天記錄一次快照
2. **支出記錄**：大額支出記得記錄 expense_type 以便分析
3. **非個人支出**：代付款項務必取消 is_personal 勾選
4. **應收帳款**：代墊後立即記錄，避免遺忘
5. **信用卡**：收到帳單時記錄，付款時更新結清狀態

### 常見問題

**Q: 為什麼需要至少 2 筆快照？**  
A: 區間分析需要比較兩個時間點的資產差異，一筆快照無法計算。

**Q: 支出記錄和快照的關係？**  
A: 支出記錄用於分類（專案/固定/例外），快照用於計算總支出。

**Q: is_personal = false 會影響什麼？**  
A: 會被排除在個人消費分析外，但仍計入區間總支出（因為錢確實花了）。

**Q: 為何信用卡要單獨管理？**  
A: 信用卡有結算週期，單獨追蹤可以知道待付金額。
