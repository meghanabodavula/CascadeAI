# ==============================================================
# City Profiles Dataset — Reusable City-Specific Emergency Specs
# Maps coordinates, rivers, hazards, assets, roads, actions for:
# Vijayawada, Hyderabad, Chennai, Mumbai, Visakhapatnam, and generic fallbacks.
# ==============================================================

CITY_PROFILES = {
    "vijayawada": {
        "city": "Vijayawada",
        "lat": 16.5062,
        "lon": 80.6480,
        "river": "Krishna River",
        "hazard": "River Overflow",
        "risk_level": "High",
        "headline": "Krishna River Surge Alert",
        "description": "Monsoon inflows have increased discharge rates at the Prakasam Barrage, threatening riverside wards.",
        "population_at_risk": 45000,
        "status_color": "red",
        "assets": [
            {
                "id": "vj-hosp-1", "name": "GGH Trauma Care", "type": "hospital",
                "lat": 16.5036, "lon": 80.6418, "baseStatus": "normal", "capacity": "800 beds",
                "baseLoad": "65%", "contact": "+91 866 257 5656", "baseDetails": "Primary government trauma facility. Active ambulance hub."
            },
            {
                "id": "vj-hosp-2", "name": "NRI Emergency Center", "type": "hospital",
                "lat": 16.5090, "lon": 80.6550, "baseStatus": "normal", "capacity": "400 beds",
                "baseLoad": "58%", "contact": "+91 866 248 1122", "baseDetails": "Multi-specialty emergency care clinic."
            },
            {
                "id": "vj-shel-1", "name": "Patamata High Shelter", "type": "shelter",
                "lat": 16.5010, "lon": 80.6620, "baseStatus": "normal", "capacity": "400 persons",
                "baseLoad": "42%", "contact": "+91 866 255 1100", "baseDetails": "Public shelter equipped with auxiliary power generators."
            },
            {
                "id": "vj-shel-2", "name": "Krishnalanka Bund Shelter", "type": "shelter",
                "lat": 16.4920, "lon": 80.6510, "baseStatus": "normal", "capacity": "600 persons",
                "baseLoad": "25%", "contact": "+91 866 251 9988", "baseDetails": "Reinforced structure located near primary river bund zones."
            },
            {
                "id": "vj-pol-1", "name": "One Town Police Station", "type": "police",
                "lat": 16.5185, "lon": 80.6180, "baseStatus": "normal", "capacity": "50 officers",
                "baseLoad": "Active", "contact": "+91 866 242 0233", "baseDetails": "Directs local evacuation logistics."
            },
            {
                "id": "vj-fire-1", "name": "Central Fire Station", "type": "fire",
                "lat": 16.5105, "lon": 80.6280, "baseStatus": "normal", "capacity": "12 tenders",
                "baseLoad": "Ready", "contact": "+91 866 242 0101", "baseDetails": "Dispatches high-capacity dewatering pumps."
            }
        ],
        "roads": [
            { "step": 1, "label": "NH-16 Bund Crossing — Waterlogged", "coords": [[16.4930, 80.6480], [16.4985, 80.6490]] },
            { "step": 2, "label": "Ring Road Subway — Closed", "coords": [[16.5015, 80.6600], [16.5030, 80.6560], [16.4980, 80.6540]] },
            { "step": 3, "label": "Patamata Main Highway — Stressed", "coords": [[16.5000, 80.6610], [16.5010, 80.6660], [16.5040, 80.6700]] }
        ],
        "actions": [
            {"title": "Deploy Rescue Teams", "detail": "Krishnalanka Sector A", "type": "rescue", "priority": "Critical", "button_text": "Deploy"},
            {"title": "Alert Hospitals", "detail": "GGH & NRI Emergency", "type": "hospital", "priority": "High", "button_text": "Alert"},
            {"title": "Open Shelters", "detail": "Patamata High School", "type": "shelter", "priority": "Medium", "button_text": "Open"},
            {"title": "Close Subway Roads", "detail": "NH-16 Subway Wards", "type": "evacuate", "priority": "High", "button_text": "Close"}
        ]
    },
    "hyderabad": {
        "city": "Hyderabad",
        "lat": 17.3850,
        "lon": 78.4867,
        "river": "Musi River",
        "hazard": "Urban Flooding",
        "risk_level": "High",
        "headline": "Musi River Catchment Overflow",
        "description": "Continuous cloudbursts have filled Musi reservoirs, triggering emergency sluice gate opening.",
        "population_at_risk": 60000,
        "status_color": "orange",
        "assets": [
            {
                "id": "hyd-hosp-1", "name": "Osmania General Hospital", "type": "hospital",
                "lat": 17.3780, "lon": 78.4770, "baseStatus": "normal", "capacity": "1000 beds",
                "baseLoad": "70%", "contact": "+91 40 2460 0144", "baseDetails": "Historic tertiary trauma facility located near the riverbank."
            },
            {
                "id": "hyd-hosp-2", "name": "NIMS Emergency Wing", "type": "hospital",
                "lat": 17.4240, "lon": 78.4550, "baseStatus": "normal", "capacity": "600 beds",
                "baseLoad": "62%", "contact": "+91 40 2339 0100", "baseDetails": "Super-specialty medical support center."
            },
            {
                "id": "hyd-shel-1", "name": "Chaderghat Community Shelter", "type": "shelter",
                "lat": 17.3750, "lon": 78.4900, "baseStatus": "normal", "capacity": "500 persons",
                "baseLoad": "35%", "contact": "+91 40 2555 9901", "baseDetails": "Primary low-lying sector shelter hall."
            },
            {
                "id": "hyd-shel-2", "name": "Amberpet Stadium Relief", "type": "shelter",
                "lat": 17.3910, "lon": 78.5120, "baseStatus": "normal", "capacity": "1200 persons",
                "baseLoad": "20%", "contact": "+91 40 2555 9902", "baseDetails": "Large stadium converted to relief operations point."
            },
            {
                "id": "hyd-pol-1", "name": "Begumpet Police Station", "type": "police",
                "lat": 17.4380, "lon": 78.4720, "baseStatus": "normal", "capacity": "60 officers",
                "baseLoad": "Active", "contact": "+91 40 2785 3501", "baseDetails": "Coordinating flood evacuation routes."
            },
            {
                "id": "hyd-fire-1", "name": "Secunderabad Fire HQ", "type": "fire",
                "lat": 17.4430, "lon": 78.5010, "baseStatus": "normal", "capacity": "15 tenders",
                "baseLoad": "Ready", "contact": "+91 40 2785 3601", "baseDetails": "Dispatches flood rescue dinghies and submersibles."
            }
        ],
        "roads": [
            { "step": 1, "label": "Chaderghat Causeway — Overtopped", "coords": [[17.3760, 78.4830], [17.3790, 78.4880]] },
            { "step": 2, "label": "Begumpet Underpass — Closed", "coords": [[17.4360, 78.4710], [17.4400, 78.4750]] },
            { "step": 3, "label": "Amberpet Crossing — Stressed", "coords": [[17.3900, 78.5080], [17.3930, 78.5140]] }
        ],
        "actions": [
            {"title": "Deploy Pumps", "detail": "Khairatabad low-lying", "type": "evacuate", "priority": "High", "button_text": "Deploy"},
            {"title": "Alert Musi Catchment", "detail": "Chaderghat Sector", "type": "rescue", "priority": "Critical", "button_text": "Alert"},
            {"title": "Open Relief Shelters", "detail": "Amberpet Community", "type": "shelter", "priority": "Medium", "button_text": "Open"},
            {"title": "Evacuate Underpasses", "detail": "Begumpet & Malakpet", "type": "evacuate", "priority": "High", "button_text": "Evacuate"}
        ]
    },
    "chennai": {
        "city": "Chennai",
        "lat": 13.0827,
        "lon": 80.2707,
        "river": "Cooum River",
        "hazard": "Urban Flooding",
        "risk_level": "Critical",
        "headline": "Cooum Basin Flooding Warning",
        "description": "Intense northeast monsoon downpours have filled city canals, inundating adjacent sectors.",
        "population_at_risk": 85000,
        "status_color": "red",
        "assets": [
            {
                "id": "mds-hosp-1", "name": "Government General Hospital", "type": "hospital",
                "lat": 13.0800, "lon": 80.2730, "baseStatus": "normal", "capacity": "1200 beds",
                "baseLoad": "72%", "contact": "+91 44 2530 5000", "baseDetails": "Chennai central medical and emergency dispatch center."
            },
            {
                "id": "mds-hosp-2", "name": "Adyar Special Care", "type": "hospital",
                "lat": 13.0060, "lon": 80.2520, "baseStatus": "normal", "capacity": "500 beds",
                "baseLoad": "60%", "contact": "+91 44 2491 1515", "baseDetails": "Trauma care facility serving southern sectors."
            },
            {
                "id": "mds-shel-1", "name": "Velachery Relief Center", "type": "shelter",
                "lat": 12.9800, "lon": 80.2200, "baseStatus": "normal", "capacity": "800 persons",
                "baseLoad": "48%", "contact": "+91 44 2255 1010", "baseDetails": "Primary shelter serving Velachery low-lying basins."
            },
            {
                "id": "mds-shel-2", "name": "Adyar Corporation School", "type": "shelter",
                "lat": 13.0100, "lon": 80.2450, "baseStatus": "normal", "capacity": "500 persons",
                "baseLoad": "30%", "contact": "+91 44 2255 1011", "baseDetails": "Municipal relief shelter."
            },
            {
                "id": "mds-pol-1", "name": "Velachery Police Station", "type": "police",
                "lat": 12.9850, "lon": 80.2250, "baseStatus": "normal", "capacity": "55 officers",
                "baseLoad": "Active", "contact": "+91 44 2441 0200", "baseDetails": "Evacuation transit coordinators."
            },
            {
                "id": "mds-fire-1", "name": "Egmore Fire Station", "type": "fire",
                "lat": 13.0780, "lon": 80.2580, "baseStatus": "normal", "capacity": "14 tenders",
                "baseLoad": "Ready", "contact": "+91 44 2855 0101", "baseDetails": "Equipped with heavy water pump rigs."
            }
        ],
        "roads": [
            { "step": 1, "label": "Velachery Main Rd — Waterlogged", "coords": [[12.9780, 80.2180], [12.9830, 80.2230]] },
            { "step": 2, "label": "Madley Subway — Submerged & Closed", "coords": [[13.0380, 80.2310], [13.0410, 80.2350]] },
            { "step": 3, "label": "Adyar River Bridge Crossing — Stressed", "coords": [[13.0080, 80.2470], [13.0140, 80.2550]] }
        ],
        "actions": [
            {"title": "Deploy Rescue Boats", "detail": "Velachery Wards", "type": "rescue", "priority": "Critical", "button_text": "Deploy"},
            {"title": "Alert Coastal Teams", "detail": "Marina Command Post", "type": "hospital", "priority": "High", "button_text": "Alert"},
            {"title": "Open Relief Camps", "detail": "Adyar Relief Halls", "type": "shelter", "priority": "Medium", "button_text": "Open"},
            {"title": "Close Subway Routes", "detail": "Madley & Rangarajapuram", "type": "evacuate", "priority": "High", "button_text": "Close"}
        ]
    },
    "mumbai": {
        "city": "Mumbai",
        "lat": 19.0760,
        "lon": 72.8777,
        "river": "Mithi River",
        "hazard": "Coastal Flooding",
        "risk_level": "Critical",
        "headline": "Mithi River High-Tide Threat",
        "description": "Monsoon downpours aligning with a 4.8m high tide have locked Mithi river discharge channels, overflowing banks.",
        "population_at_risk": 95000,
        "status_color": "red",
        "assets": [
            {
                "id": "bom-hosp-1", "name": "Sion General Hospital", "type": "hospital",
                "lat": 19.0360, "lon": 72.8600, "baseStatus": "normal", "capacity": "1500 beds",
                "baseLoad": "78%", "contact": "+91 22 2407 6381", "baseDetails": "Primary trauma facility serving central suburban sectors."
            },
            {
                "id": "bom-hosp-2", "name": "KEM Hospital Emergency", "type": "hospital",
                "lat": 19.0030, "lon": 72.8420, "baseStatus": "normal", "capacity": "1800 beds",
                "baseLoad": "80%", "contact": "+91 22 2410 7000", "baseDetails": "Major municipal super-specialty hospital."
            },
            {
                "id": "bom-shel-1", "name": "Dharavi Municipal Shelter", "type": "shelter",
                "lat": 19.0400, "lon": 72.8550, "baseStatus": "normal", "capacity": "1000 persons",
                "baseLoad": "50%", "contact": "+91 22 2407 1010", "baseDetails": "Municipal relief center situated in central suburb."
            },
            {
                "id": "bom-shel-2", "name": "Kurla Relief School", "type": "shelter",
                "lat": 19.0650, "lon": 72.8880, "baseStatus": "normal", "capacity": "600 persons",
                "baseLoad": "38%", "contact": "+91 22 2407 1011", "baseDetails": "Relief shelter set up in Kurla high-risk zone."
            },
            {
                "id": "bom-pol-1", "name": "Kurla Police HQ", "type": "police",
                "lat": 19.0680, "lon": 72.8910, "baseStatus": "normal", "capacity": "80 officers",
                "baseLoad": "Active", "contact": "+91 22 2650 0100", "baseDetails": "Directs local evacuation transport paths."
            },
            {
                "id": "bom-fire-1", "name": "Dharavi Fire Station", "type": "fire",
                "lat": 19.0420, "lon": 72.8590, "baseStatus": "normal", "capacity": "10 tenders",
                "baseLoad": "Ready", "contact": "+91 22 2407 0101", "baseDetails": "Dispatches rescue inflatable rafts and utility teams."
            }
        ],
        "roads": [
            { "step": 1, "label": "Kurla LBS Road — Submerged", "coords": [[19.0640, 72.8850], [19.0690, 72.8930]] },
            { "step": 2, "label": "Sion Circle Underpass — Closed", "coords": [[19.0350, 72.8570], [19.0390, 72.8630]] },
            { "step": 3, "label": "Eastern Express Highway (Sion) — Stressed", "coords": [[19.0300, 72.8620], [19.0450, 72.8750]] }
        ],
        "actions": [
            {"title": "Initiate Sea Warning", "detail": "Mithi river outlets", "type": "evacuate", "priority": "Critical", "button_text": "Warn"},
            {"title": "Deploy NDRF Wards", "detail": "Sion & Kurla low-lying", "type": "rescue", "priority": "Critical", "button_text": "Deploy"},
            {"title": "Open Relief Schools", "detail": "Dharavi Municipal School", "type": "shelter", "priority": "Medium", "button_text": "Open"},
            {"title": "Redirect Road Traffic", "detail": "Suburban Highway 8", "type": "evacuate", "priority": "High", "button_text": "Redirect"}
        ]
    },
    "visakhapatnam": {
        "city": "Visakhapatnam",
        "lat": 17.6868,
        "lon": 83.2185,
        "river": "Meghadrigedda",
        "hazard": "Cyclone Risk",
        "risk_level": "High",
        "headline": "Cyclone Pre-Landfall Inflow Warning",
        "description": "Cyclonic weather patterns have dumped critical rainfall in the Meghadrigedda reservoir catchment.",
        "population_at_risk": 35000,
        "status_color": "orange",
        "assets": [
            {
                "id": "viz-hosp-1", "name": "King George Hospital (KGH)", "type": "hospital",
                "lat": 17.7020, "lon": 83.2980, "baseStatus": "normal", "capacity": "1200 beds",
                "baseLoad": "68%", "contact": "+91 891 256 4891", "baseDetails": "Primary teaching and emergency trauma center."
            },
            {
                "id": "viz-hosp-2", "name": "Visakha Clinic ER", "type": "hospital",
                "lat": 17.7180, "lon": 83.3150, "baseStatus": "normal", "capacity": "300 beds",
                "baseLoad": "52%", "contact": "+91 891 254 1100", "baseDetails": "Super-specialty medical center."
            },
            {
                "id": "viz-shel-1", "name": "Bheemili Cyclone Shelter", "type": "shelter",
                "lat": 17.8900, "lon": 83.4400, "baseStatus": "normal", "capacity": "600 persons",
                "baseLoad": "20%", "contact": "+91 891 252 8801", "baseDetails": "Reinforced concrete shelter designed for storm surges."
            },
            {
                "id": "viz-shel-2", "name": "RK Beach Relief Camp", "type": "shelter",
                "lat": 17.7120, "lon": 83.3220, "baseStatus": "normal", "capacity": "500 persons",
                "baseLoad": "25%", "contact": "+91 891 252 8802", "baseDetails": "Local relief camp established in municipal school."
            },
            {
                "id": "viz-pol-1", "name": "Three Town Police Station", "type": "police",
                "lat": 17.7150, "lon": 83.3050, "baseStatus": "normal", "capacity": "50 officers",
                "baseLoad": "Active", "contact": "+91 891 256 0233", "baseDetails": "Manages coastal evacuation gates."
            },
            {
                "id": "viz-fire-1", "name": "Gajuwaka Fire Wing", "type": "fire",
                "lat": 17.6920, "lon": 83.2150, "baseStatus": "normal", "capacity": "8 tenders",
                "baseLoad": "Ready", "contact": "+91 891 251 0101", "baseDetails": "Deploys heavy wind clearances and rescue tenders."
            }
        ],
        "roads": [
            { "step": 1, "label": "RK Beach Road — Coastal Washout", "coords": [[17.7100, 83.3200], [17.7160, 83.3280]] },
            { "step": 2, "label": "Gajuwaka Highway Underpass — Flooded", "coords": [[17.6890, 83.2100], [17.6950, 83.2200]] },
            { "step": 3, "label": "Bheemili Coastal Highway — Closed", "coords": [[17.8800, 83.4300], [17.8950, 83.4500]] }
        ],
        "actions": [
            {"title": "Suspend Ocean Trips", "detail": "Coastal Fishing Docks", "type": "evacuate", "priority": "Critical", "button_text": "Suspend"},
            {"title": "Deploy NDRF Crews", "detail": "RK Beach low-lying", "type": "rescue", "priority": "Critical", "button_text": "Deploy"},
            {"title": "Open Cyclone Shelters", "detail": "Bheemili Relief Center", "type": "shelter", "priority": "Medium", "button_text": "Open"},
            {"title": "Secure Power Grid", "detail": "Autonagar Grid Station", "type": "hospital", "priority": "High", "button_text": "Secure"}
        ]
    }
}

def get_city_profile(city: str) -> dict:
    """
    Retrieves the emergency profile for the given city or compiles a sensible
    generic fallback centered on regional default parameters.
    """
    key = city.lower().strip()
    if key in CITY_PROFILES:
        return CITY_PROFILES[key]
        
    # Sensible generic fallback mapping if city is not in the supported list
    # Use center geolocations from India center but named after target city
    default_lat = 20.5937
    default_lon = 78.9629
    
    return {
        "city": city,
        "lat": default_lat,
        "lon": default_lon,
        "river": f"{city} Drainage Basin",
        "hazard": "Severe Weather",
        "risk_level": "Moderate",
        "headline": f"{city} Emergency Alert",
        "description": f"Heavy localized rainfall patterns have triggered secondary catchment runoff across municipal divisions.",
        "population_at_risk": 20000,
        "status_color": "amber",
        "assets": [
            {
                "id": "gen-hosp-1", "name": f"{city} General Hospital", "type": "hospital",
                "lat": default_lat - 0.003, "lon": default_lon - 0.006, "baseStatus": "normal", "capacity": "300 beds",
                "baseLoad": "60%", "contact": "+91 000 000 0000", "baseDetails": f"Primary emergency center for {city} region."
            },
            {
                "id": "gen-shel-1", "name": f"{city} Municipal Shelter", "type": "shelter",
                "lat": default_lat - 0.005, "lon": default_lon + 0.014, "baseStatus": "normal", "capacity": "300 persons",
                "baseLoad": "30%", "contact": "+91 000 000 0000", "baseDetails": "Community relief center."
            },
            {
                "id": "gen-pol-1", "name": f"{city} Central Police", "type": "police",
                "lat": default_lat + 0.012, "lon": default_lon - 0.030, "baseStatus": "normal", "capacity": "30 officers",
                "baseLoad": "Active", "contact": "+91 000 000 0000", "baseDetails": "Regional security dispatch point."
            },
            {
                "id": "gen-fire-1", "name": f"{city} Fire Wing", "type": "fire",
                "lat": default_lat + 0.004, "lon": default_lon - 0.020, "baseStatus": "normal", "capacity": "6 tenders",
                "baseLoad": "Ready", "contact": "+91 000 000 0000", "baseDetails": "Dispatches emergency tenders."
            }
        ],
        "roads": [
            { "step": 1, "label": f"{city} Bypass Road — Strained", "coords": [[default_lat - 0.0132, default_lon], [default_lat - 0.0077, default_lon + 0.001]] },
            { "step": 2, "label": f"{city} Central Subway — Closed", "coords": [[default_lat - 0.0047, default_lon + 0.012], [default_lat - 0.0032, default_lon + 0.008]] }
        ],
        "actions": [
            {"title": "Monitor Telemetry", "detail": "Local catchment sensors", "type": "rescue", "priority": "Medium", "button_text": "Active"},
            {"title": "Alert Disaster Cells", "detail": "Municipal Headquarters", "type": "hospital", "priority": "High", "button_text": "Alert"},
            {"title": "Open Backup Stations", "detail": "Community relief centers", "type": "shelter", "priority": "Medium", "button_text": "Stage"},
            {"title": "Close Vulnerable Roads", "detail": "Low-lying crossings", "type": "evacuate", "priority": "High", "button_text": "Close"}
        ]
    }
