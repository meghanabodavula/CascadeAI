from fastapi import HTTPException
from backend.services.weather_service import get_current_weather

# ==============================================================
# Prediction Service — Flood Prediction Rules Engine
# Calculates flood probability and severity states.
# Prevents false positive flood flags under dry/heat conditions.
# ==============================================================

async def generate_prediction(city: str = None, lat: float = None, lon: float = None) -> dict:
    """
    Evaluates weather telemetry and geolocations to calculate flood risk.
    """
    weather_data = await get_current_weather(city=city, lat=lat, lon=lon)
    
    humidity = weather_data["humidity"]
    temp = weather_data["temperature"]
    weather_main = weather_data["weather"]
    wind_speed = weather_data["wind_speed"]

    w_lower = weather_main.lower()
    is_precipitation = "rain" in w_lower or "thunderstorm" in w_lower or "storm" in w_lower or "drizzle" in w_lower

    # Heatwave or Clear Dry Weather checks -> Force flood probability to 0
    if not is_precipitation:
        return {
            "probability": 0,
            "confidence": 95,
            "impact": "Normal",
            "risk_level": "Normal",
            "time_remaining": "Monitor",
            "reason": f"System clear. Weather registers {weather_main} with no precipitation."
        }

    score = 0

    # Rule A: Humidity Contribution
    if humidity >= 85:
        score += 30
    elif 70 <= humidity <= 84:
        score += 20
    elif 50 <= humidity <= 69:
        score += 10

    # Rule B: Temperature Contribution
    if temp < 20:
        score += 10
    elif 20 <= temp <= 30:
        score += 15
    else:
        score += 20

    # Rule C: Weather Main Contribution
    if "rain" in w_lower or "thunderstorm" in w_lower or "storm" in w_lower:
        score += 35
    elif "cloud" in w_lower:
        score += 10

    # Rule D: Wind Speed Contribution
    if wind_speed > 10:
        score += 20
    elif 5 <= wind_speed <= 10:
        score += 10

    # Clamp flood probability between 0 and 100
    flood_prob = max(0, min(100, score))

    # Introduce Hazard Severity Hierarchy: Normal -> Weather Advisory -> Watch -> Warning -> Emergency
    if flood_prob <= 30:
        impact = "Low"
        time_remaining = "Monitor"
        risk_level = "Weather Advisory"
    elif flood_prob <= 60:
        impact = "Moderate"
        time_remaining = "12 Hours"
        risk_level = "Watch"
    elif flood_prob <= 80:
        impact = "High"
        time_remaining = "3-5 Hours"
        risk_level = "Warning"
    else:
        impact = "Critical"
        time_remaining = "Immediate"
        risk_level = "Emergency"

    # Generate confidence score
    confidence_score = 85 + int((temp + humidity + wind_speed) % 15)

    reasons = ["heavy precipitation"]
    if humidity >= 70:
        reasons.append("high humidity")
    if wind_speed >= 5:
        reasons.append("strong winds")

    reason = "Combined with ".join(reasons).capitalize() + "."

    return {
        "probability": flood_prob,
        "confidence": confidence_score,
        "impact": impact,
        "risk_level": risk_level,
        "time_remaining": time_remaining,
        "reason": reason
    }
