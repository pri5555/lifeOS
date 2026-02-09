# Life OS Backend

FastAPI 後端服務，提供財務管理 API。

## 快速開始

### 1. 安裝依賴
```bash
pip install -r requirements.txt
```

### 2. 遷移舊資料（首次使用）
```bash
python scripts/migrate_json.py
```

### 3. 啟動服務
```bash
python main.py
```

或使用 uvicorn：
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

API 文檔將在 http://localhost:8000/docs 可用。

## API 端點

### 資產快照
- `GET /api/snapshots` - 獲取所有快照
- `POST /api/snapshots` - 新增快照
- `PUT /api/snapshots/{id}` - 更新快照
- `DELETE /api/snapshots/{id}` - 刪除快照

### 交易記錄
- `GET /api/transactions` - 獲取所有交易
- `GET /api/transactions/by-project/{project_id}` - 按專案查詢
- `POST /api/transactions` - 新增交易

### 專案管理
- `GET /api/projects` - 獲取所有專案
- `GET /api/projects/{id}/budget` - 獲取專案預算情況
- `POST /api/projects` - 新增專案

### 固定支出
- `GET /api/fixed-expenses` - 獲取所有固定支出
- `GET /api/fixed-expenses/total` - 獲取每月總額
- `POST /api/fixed-expenses` - 新增固定支出

### 分析數據
- `GET /api/analytics/intervals` - 獲取區間分析數據
- `GET /api/analytics/latest` - 獲取最新關鍵指標
