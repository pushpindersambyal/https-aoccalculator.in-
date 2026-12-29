from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic_settings import BaseSettings, SettingsConfigDict

from .auth import current_user, require_role


class AppSettings(BaseSettings):
    cors_origins: str = "http://localhost:3000"
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


cfg = AppSettings()
app = FastAPI(title="MarketPulse Pro API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[x.strip() for x in cfg.cors_origins.split(",") if x.strip()],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.get("/api/v1/auth/me")
async def me(user=Depends(current_user)):
    return {"id": user["sub"], "email": user["email"], "roles": sorted(user["roles"])}


@app.get("/api/v1/market/demo")
async def market_demo(user=Depends(current_user)):
    return {"message": "Authenticated market API placeholder", "user": user["sub"]}


@app.get("/api/v1/admin/health")
async def admin_health(user=Depends(require_role("admin"))):
    return {"status": "ok", "scope": "admin"}
