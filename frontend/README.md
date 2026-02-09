# Life OS Frontend

Next.js 前端應用，使用 TypeScript、TailwindCSS 和 React Query 建構。

## 快速開始

### 1. 安裝依賴
```bash
npm install
```

### 2. 配置環境變數
確保 `.env.local` 檔案存在並設定 API URL:
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 3. 啟動開發伺服器
```bash
npm run dev
```

應用將在 http://localhost:3000 啟動。

## 頁面結構

- **/** - 區間分析儀表板 (Dashboard)
  - KPI 卡片：總資產、日均消耗、預估存活
  - 歷史區間比較圖表（可調整 Y 軸範圍和警戒線）
  - 詳細數據表

- **/snapshots** - 資產快照管理
  - 新增快照表單
  - 快照歷史列表

- **/expenses** - 固定支出設定
  - 每月固定支出總額顯示
  - 內聯編輯支出項目

- **/projects** - 專案管理
  - 新增專案
  - 視覺化預算進度條

- **/transactions** - 交易記錄
  - 記錄例外/專案支出
  - 關聯專案

## 技術棧

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **State Management**: React Query (TanStack Query)
- **HTTP Client**: Axios
- **Charts**: Recharts
- **Icons**: Lucide React
