import os
import google.generativeai as genai
from datetime import datetime

# ==============================================================
# Gemini AI Service — Consequence & Assistance Analyzer
# Interfaces with Google Generative AI, falling back to local
# contextual generator on missing key. Supports coordinate queries.
# ==============================================================

GEMINI_KEY = os.environ.get("GEMINI_API_KEY", "placeholder_gemini_api_key")
ai_initialized = False

if GEMINI_KEY and GEMINI_KEY != "placeholder_gemini_api_key":
    try:
        genai.configure(api_key=GEMINI_KEY)
        ai_initialized = True
    except Exception as e:
        print(f"Failed to configure Gemini AI: {e}")

async def ask_gemini(query: str, city: str = None, lat: float = None, lon: float = None) -> str:
    """
    Sends a query along with dynamic situation context to the Gemini LLM
    or resolves it locally if the key is missing or invalid.
    """
    from backend.services.weather_service import get_current_weather
    from backend.services.prediction_service import generate_prediction
    from backend.services.scenario_engine import generate_dynamic_scenario
    from backend.services.recommendation_service import generate_actions
    
    weather = await get_current_weather(city=city, lat=lat, lon=lon)
    prediction = await generate_prediction(city=city, lat=lat, lon=lon)
    scenario = await generate_dynamic_scenario(city=city, lat=lat, lon=lon)
    actions = await generate_actions(city=city, lat=lat, lon=lon)
    
    resolved_city = scenario["city"]
    
    # 2. Build contextual prompt for Gemini
    context = (
        f"You are CascadeAI, an advanced emergency disaster command assistant. "
        f"Current situation in {resolved_city}:\n"
        f"- Weather: Temp {weather['temperature']}°C, Humidity {weather['humidity']}%, Wind {weather['wind_speed']} m/s, Condition: {weather['weather']} ({weather['description']})\n"
        f"- Scenario: Hazard is {scenario['hazard']}, Headline is '{scenario['headline']}', River is {scenario['river']}, Population at risk: {scenario['population_at_risk']:,}, Status Color: {scenario['status_color']}\n"
        f"- AI Prediction: Flood probability {prediction['probability']}%, Confidence {prediction['confidence']}%, Estimated Impact {prediction['impact']}, Time remaining {prediction['time_remaining']}, Rationale: {prediction['reason']}\n"
        f"- Recommended Actions:\n"
    )
    for act in actions:
        context += f"  * {act['title']} ({act['detail']}) - Priority: {act['priority']}\n"
        
    prompt = (
        f"{context}\n"
        f"A district operator is asking: '{query}'\n"
        f"Answer the query professionally, concisely, and based strictly on the metrics above. "
        f"Keep the tone urgent but calm and structured."
    )
    
    # 3. Request from Gemini if configured
    if ai_initialized:
        try:
            model = genai.GenerativeModel("gemini-1.5-flash")
            response = model.generate_content(prompt)
            if response and response.text:
                return response.text.strip()
        except Exception:
            pass
            
    # 4. Contextual Local Rule-Based Generator Fallback
    q = query.lower().strip()
    has_hazard = prediction["probability"] > 30
    
    # Case A: Normal / Stable Conditions (No active hazard)
    if not has_hazard:
        if "what is happening" in q or "current situation" in q or "status" in q:
            return (
                f"### Situation Report for {resolved_city.upper()} — {datetime.now().strftime('%H:%M Local Time')}\n\n"
                f"**Status:** Standing Monitoring (Normal Condition)\n"
                f"**Active Hazard:** None (System Status Stable)\n\n"
                f"**Meteorological Data:** Current temperature is {weather['temperature']}°C with {weather['humidity']}% humidity. "
                f"Wind speed is registered at {weather['wind_speed']} m/s under {weather['description']} conditions. "
                f"No hydrological warnings are active for the {scenario['river']} drainage basin. Population at risk: 0."
            )
        elif "what should we do" in q or "action" in q or "recommend" in q:
            return (
                f"### Action Plan — Standby Status\n\n"
                f"No immediate threat is detected in {resolved_city}. The district command should maintain the following standby protocols:\n\n"
                f"1. **Continuous Telemetry Tracking:** Monitor real-time weather and humidity indices.\n"
                f"2. **Communication Checks:** Maintain standby contacts with local emergency dispatch cells.\n"
                f"3. **Equipment Checks:** Ensure mobile dewatering pumps and backup generator systems are fueled and ready."
            )
        elif "explain" in q or "flood" in q or "why" in q:
            return (
                f"### Technical Assessment Report\n\n"
                f"The incident models for {resolved_city} register normal status:\n"
                f"1. **Precipitation Below Threshold:** Active rainfall and humidity levels ({weather['humidity']}%) do not exceed critical runoff trigger levels.\n"
                f"2. **Hydrological Capacity:** The main catchment basin ({scenario['river']}) levels are normal.\n"
                f"3. **Zero Road blockages:** All municipal highways and underpasses remain fully clear."
            )
        elif "report" in q:
            return (
                f"### Official Standby Executive Report Summary\n\n"
                f"- **Target Jurisdiction:** {resolved_city}\n"
                f"- **Emergency Code:** NORMAL-STANDBY-{datetime.now().strftime('%y%m%d')}\n"
                f"- **Weather Telemetry:** {weather['temperature']}°C, {weather['weather']}\n"
                f"- **AI Risk Rating:** Low Risk ({prediction['probability']}% Probability)\n"
                f"- **Primary Action Plan:** Standby telemetry tracking."
            )
        elif "summary" in q or "summarize" in q:
            return (
                f"**Incident Summary:** {resolved_city} is in a stable state with no active warnings. "
                f"AI prediction models calculate low risk ({prediction['probability']}% probability). Standby monitoring remains active."
            )
            
    # Case B: Active Hazard Conditions
    else:
        if "what is happening" in q or "current situation" in q or "status" in q:
            return (
                f"### Situation Report for {resolved_city.upper()} — {datetime.now().strftime('%H:%M Local Time')}\n\n"
                f"**Active Hazard:** {scenario['hazard']} ({scenario['headline']})\n"
                f"**Threat Severity:** {prediction['impact']} Risk State ({prediction['probability']}% Flood Probability calculated by AI Models).\n\n"
                f"**Meteorological Data:** Current temperature is {weather['temperature']}°C with {weather['humidity']}% humidity. "
                f"Wind speed is registered at {weather['wind_speed']} m/s with {weather['description']} conditions. "
                f"The primary river basin ({scenario['river']}) is undergoing surge stresses, placing approximately **{scenario['population_at_risk']:,} citizens** at risk."
            )
            
        elif "what should we do" in q or "action" in q or "recommend" in q:
            actions_list = "\n".join([f"{idx+1}. **{act['title']}** — *{act['detail']}* (Priority: {act['priority']})" for idx, act in enumerate(actions)])
            return (
                f"### Emergency Action Plan & Recommendations\n\n"
                f"Based on the consequence threat level for {resolved_city}, the following interventions should be executed immediately:\n\n"
                f"{actions_list}\n\n"
                f"**Deployment Rule:** Re-allocate command vehicles and dispatch emergency personnel dynamically as flood boundaries extend."
            )
            
        elif "explain" in q or "flood" in q or "why" in q:
            return (
                f"### Incident Technical Analysis\n\n"
                f"The flood hazard in {resolved_city} is caused by a meteorological chain reaction:\n"
                f"1. **Heavy Precipitation:** High humidity ({weather['humidity']}%) combined with temperature parameters trigger sustained rainfall.\n"
                f"2. **Catchment Overload:** Increased water runoff causes the primary basin ({scenario['river']}) to surge beyond capacity.\n"
                f"3. **Inundation Cascade:** As river waters overflow, low-lying sectors (such as {scenario['nearest_locality']}) experience primary inundation, blocking highways and triggering utility substation short-circuits (estimated time limit: {prediction['time_remaining']})."
            )
            
        elif "report" in q:
            return (
                f"### Official Disaster Executive Report Summary\n\n"
                f"- **Target Jurisdiction:** {resolved_city}\n"
                f"- **Emergency Code:** {scenario['hazard'].upper()}-RUN-{datetime.now().strftime('%y%m%d')}\n"
                f"- **Weather Telemetry:** {weather['temperature']}°C, {weather['weather']}\n"
                f"- **AI Risk Rating:** {prediction['impact']} ({prediction['probability']}% Probability)\n"
                f"- **Primary Action Plan:** {actions[0]['title'] if actions else 'Deploy Crews'}"
            )
            
        elif "summary" in q or "summarize" in q:
            return (
                f"**Incident Summary:** {resolved_city} is facing a {scenario['hazard']} warning. "
                f"AI prediction estimates a {prediction['probability']}% probability of critical inundation within {prediction['time_remaining']}. "
                f"Top priority action: {actions[0]['title'] if actions else 'Activate Rescue Control'}."
            )
        
    return (
        f"**CascadeAI Assistance Response:**\n\n"
        f"For the city of **{resolved_city}**, we have mapped a **{scenario['hazard']}** hazard with **{prediction['probability']}%** flood probability. "
        f"Current telemetry registers {weather['temperature']}°C with {weather['description']} conditions. "
        f"Recommended emergency action: **{actions[0]['title'] if actions else 'Coordinate Command'}**."
    )
