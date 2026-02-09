# lifeOS

全棧財務管理系統，使用區間快照法追蹤資產與支出。

## 🏗️ 架構

本專案採用現代化全棧架構：
- **Backend**: FastAPI + SQLite (Python)
- **Frontend**: Next.js 14 + TypeScript + TailwindCSS
- **狀態管理**: React Query
- **圖表**: Recharts

## 📂 專案結構

```
lifeOS/
├── backend/          # FastAPI 後端服務
│   ├── main.py       # 應用入口
│   ├── models.py     # Pydantic 資料模型
│   ├── database.py   # SQLAlchemy 資料庫
│   ├── routers/      # API 路由
│   │   ├── snapshots.py
│   │   ├── transactions.py
│   │   ├── receivables.py
│   │   ├── credit_cards.py
│   │   └── analytics.py
│   └── services/     # 業務邏輯
│       └── calculator.py  # 核心計算公式
├── frontend/         # Next.js 前端應用
│   ├── app/          # App Router 頁面
│   │   ├── page.tsx           # 儀表板
│   │   ├── expenses/          # 支出管理
│   │   ├── snapshots/         # 快照管理
│   │   ├── receivables/       # 應收帳款
│   │   └── credit-cards/      # 信用卡帳單
│   ├── components/   # React 組件
│   └── lib/          # API 客戶端
└── data/             # 資料儲存（SQLite）

```

## 🚀 快速開始

### 前置需求
- Python 3.11+
- Node.js 18+
- npm 或 yarn

### 1. 後端設置

```bash
cd backend

# 安裝依賴
pip install -r requirements.txt

# 遷移舊資料（首次使用）
python scripts/migrate_json.py

# 啟動後端服務 (port 8000)
python main.py
```

### 2. 前端設置

```bash
cd frontend

# 安裝依賴
npm install

# 啟動前端服務 (port 3000)
npm run dev
```

### 3. 訪問應用

打開瀏覽器訪問 http://localhost:3000

### API 文檔
後端啟動後，訪問 http://localhost:8000/docs 查看 Swagger API 文檔。

## � 核心計算公式

本系統採用**區間快照法**進行財務分析，以下是核心計算邏輯：

### 1. 區間總支出計算

```
區間總支出 = 上期資產 + 本期收入 - 本期資產
```

**範例**：
- 上期資產：100,000
- 本期收入：30,000
- 本期資產：95,000
- **區間總支出** = 100,000 + 30,000 - 95,000 = **35,000**

### 2. 支出分類計算

支出分為三類：
- **專案支出**：expense_type = "專案" 的交易總和
- **固定支出**：expense_type = "固定" 的交易總和
- **變動支出**：區間總支出 - 專案支出 - 固定支出

### 3. 燃燒率計算

```
日均總燃燒率 = 區間總支出 / 區間天數
日均變動燃燒率 = 變動支出 / 區間天數
```

**範例**：
- 區間總支出：35,000
- 變動支出：15,000
- 區間天數：15 天
- **日均總燃燒率** = 35,000 / 15 = **2,333 元/天**
- **日均變動燃燒率** = 15,000 / 15 = **1,000 元/天**

### 4. 健康狀態判定

```
狀態 = "Danger" if 日均變動燃燒率 > 500 else "Safe"
```

警戒線設定在每日變動支出 500 元，超過視為過度消費。

### 5. 預估存活天數

```
預估存活天數 = 當前總資產 / 日均總燃燒率
```

### 6. 非個人支出處理

當 `is_personal = false` 時，該筆支出：
- 仍計入區間總支出（因為資產確實減少）
- 但會在個人消費分析中被排除
- 用於代付、幫家人購物等場景

## ✨ 核心功能

1. **區間分析儀表板**
   - 視覺化日均燃燒率
   - 可調整的圖表尺度與警戒線
   - KPI 監控卡片
   - 應收款與信用卡餘額顯示

2. **資產快照**
   - 週期性記錄總資產
   - 自動計算區間支出
   - 內聯編輯功能

3. **支出管理**
   - 三種支出類型：專案、固定、例外
   - 非個人支出標記（代付不計入個人開銷）
   - 專案名稱追蹤
   - 內聯編輯與刪除

4. **應收帳款**
   - 追蹤代墊款項
   - 結清狀態管理
   - 未結清總額統計

5. **信用卡帳單**
   - 記錄信用卡支出
   - 結清日期追蹤
   - 未償餘額顯示


## 🛠️ 技術棧

### Backend
- FastAPI - 高性能 Python Web 框架
- SQLAlchemy - ORM
- Pydantic - 資料驗證
- SQLite - 資料庫

### Frontend
- Next.js 14 - React 框架 (App Router)
- TypeScript - 型別安全
- TailwindCSS - 實用優先的 CSS 框架
- React Query - 伺服器狀態管理
- Recharts - 圖表庫
- Axios - HTTP 客戶端

## 📝 開發歷史

舊版 Streamlit 實作已歸檔至 `archive/main_streamlit.py`。由於 Streamlit 在即時互動性、UI 客製化和可擴展性方面的限制，專案已遷移至 Next.js + FastAPI 架構。

## 📜 授權

本專案為個人學習專案。
