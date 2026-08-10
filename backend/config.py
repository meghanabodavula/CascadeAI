import os
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    # App config
    APP_NAME: str = "CascadeAI API"
    ENV: str = "development"
    
    # Supabase / Postgres Database
    # Local placeholder or actual connection string
    # Format: postgresql+asyncpg://user:pass@host:port/dbname
    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/postgres"
    
    # Gemini AI API Key
    GEMINI_API_KEY: str = "placeholder_gemini_api_key"

    # OpenWeatherMap API Key
    OPENWEATHERMAP_API_KEY: str = "placeholder_openweathermap_api_key"

    # API Keys & Auth Configuration
    SUPABASE_URL: str = "https://placeholder-project.supabase.co"
    SUPABASE_JWT_SECRET: str = "placeholder_jwt_secret"
    
    model_config = SettingsConfigDict(
        env_file=os.path.join(os.path.dirname(__file__), ".env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()

