from backend.services.scenario_engine import generate_dynamic_scenario

# ==============================================================
# Recommendation Service — Emergency Action Generator
# Generates contextual emergency actions from dynamic geolocations
# ==============================================================

async def generate_actions(city: str = None, lat: float = None, lon: float = None) -> list:
    """
    Dynamically generates emergency response recommendations based on coordinates or city search.
    """
    sc = await generate_dynamic_scenario(city=city, lat=lat, lon=lon)
    return sc.get("actions_list", [])
