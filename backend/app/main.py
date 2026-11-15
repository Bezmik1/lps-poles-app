from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware  # <--- ДОБАВЛЕНО

from app.database import Base, engine
from app import models  # регистрируем модели
from app.routers import pole_photos, users
from app.routers import auth as auth_router

Base.metadata.create_all(bind=engine)

app = FastAPI(title="LPS Poles API")

# --- НАСТРОЙКА CORS (ДОБАВЛЕНО) ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"], # Адрес, где запущен ваш React
    allow_credentials=True,
    allow_methods=["*"],                     # Разрешаем все методы (GET, POST, PUT, DELETE)
    allow_headers=["*"],                     # Разрешаем все заголовки (включая Authorization)
)
# ----------------------------------

app.include_router(pole_photos.router)
app.include_router(users.router)
app.include_router(auth_router.router)


@app.get("/")
def root():
    return {"message": "LPS Poles API is running"}