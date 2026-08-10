import os
import sys
import time
import logging
from datetime import datetime

# Ensure current backend directory is first in sys.path for standalone imports
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from fastapi import FastAPI, Depends, Request
from fastapi.middleware.cors import CORSMiddleware
from config import settings
from routers import hazards, scenarios, runs, interventions, twin, weather, prediction, scenario, actions, export, analytics, assistant
from dependencies import verify_auth_role

# ==============================================================
# CASCADEAI — Production Monolith Application
# Includes Logging, Performance Monitoring, Health Checks & CORS
# ==============================================================

# ---- Configure Production Logging ----
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    handlers=[
        logging.StreamHandler()
    ]
)
logger = logging.getLogger("cascadeai")

app = FastAPI(
    title=settings.APP_NAME,
    description="AI-powered Urban Consequence Simulation Platform backend",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# ---- Configure Production CORS Origins ----
cors_origins_str = os.environ.get("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000")
cors_origins = [origin.strip() for origin in cors_origins_str.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---- Performance & Traffic Monitoring Middleware ----
@app.middleware("http")
async def monitor_performance(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    duration = time.time() - start_time
    
    logger.info(
        f"API Request | Path: {request.url.path} | Method: {request.method} | "
        f"Status: {response.status_code} | Latency: {duration:.4f}s"
    )
    return response

# ---- Include API Routers ----
# Secured under Role-based Access Control verify_auth_role dependency check
api_dependencies = [Depends(verify_auth_role)]

app.include_router(hazards.router, prefix="/api/v1", dependencies=api_dependencies)
app.include_router(scenarios.router, prefix="/api/v1", dependencies=api_dependencies)
app.include_router(runs.router, prefix="/api/v1", dependencies=api_dependencies)
app.include_router(interventions.router, prefix="/api/v1", dependencies=api_dependencies)
app.include_router(twin.router, prefix="/api/v1", dependencies=api_dependencies)
app.include_router(weather.router, prefix="/api/v1", dependencies=api_dependencies)
app.include_router(prediction.router, prefix="/api/v1", dependencies=api_dependencies)
app.include_router(scenario.router, prefix="/api/v1", dependencies=api_dependencies)
app.include_router(actions.router, prefix="/api/v1", dependencies=api_dependencies)
app.include_router(export.router, prefix="/api/v1", dependencies=api_dependencies)
app.include_router(analytics.router, prefix="/api/v1", dependencies=api_dependencies)
app.include_router(assistant.router, prefix="/api/v1", dependencies=api_dependencies)

@app.get("/")
async def root():
    return {
        "status": "online",
        "app": settings.APP_NAME,
        "environment": settings.ENV,
        "docs": "/docs"
    }

# ---- Production Health Check Endpoint ----
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "services": {
            "api_gateway": "online",
            "weather_telemetry": "online",
            "predictive_models": "online",
            "scenario_engine": "online",
            "recommendation_engine": "online"
        }
    }
