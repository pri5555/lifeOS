from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from database import init_db
from routers import snapshots, transactions, analytics, receivables, credit_cards

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    init_db()
    yield
    # Shutdown (if needed)

# 初始化 FastAPI 應用
app = FastAPI(
    title="Life OS API",
    description="財務管理系統 API",
    version="2.0.0",  # Bumped version for simplified design
    lifespan=lifespan
)

# CORS 配置（允許 Next.js 前端存取）
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 註冊路由
app.include_router(snapshots.router)
app.include_router(transactions.router)  # Now handles all expense types
app.include_router(receivables.router)
app.include_router(credit_cards.router)
app.include_router(analytics.router)


@app.get("/")
def root():
    """API 根路徑"""
    return {
        "message": "Life OS API",
        "version": "1.0.0",
        "docs": "/docs"
    }


@app.get("/health")
def health_check():
    """健康檢查端點"""
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
