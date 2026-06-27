import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.routers import auth, daily, meals, overrides, suggestions, users

app = FastAPI(title="Nutrients Tracker API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs(settings.image_upload_dir, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.image_upload_dir), name="uploads")

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(meals.router)
app.include_router(daily.router)
app.include_router(overrides.router)
app.include_router(suggestions.router)


@app.get("/health")
async def health():
    return {"status": "ok"}
