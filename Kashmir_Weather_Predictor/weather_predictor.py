"""
========================================================================================
   KASHMIR WEATHER PREDICTION & ADVISORY SYSTEM (ONLINE & OFFLINE DUAL MODE)
   Developed by: Burhan Ali (https://github.com/Burhanali2211)
   Specialized Climatology & Forecasting Engine for Jammu & Kashmir
========================================================================================
"""

import os
import sys
import json
import math
import urllib.request
import urllib.error
from datetime import datetime, timedelta

DATA_FILE = os.path.join(os.path.dirname(__file__), "offline_kashmir_data.json")

def load_offline_data():
    if os.path.exists(DATA_FILE):
        with open(DATA_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    return {
        "locations": {
            "Srinagar": {"latitude": 34.0837, "longitude": 74.7973, "altitude_meters": 1585},
            "Gulmarg": {"latitude": 34.0484, "longitude": 74.3805, "altitude_meters": 2650},
            "Pahalgam": {"latitude": 34.0160, "longitude": 75.3150, "altitude_meters": 2130},
            "Sonamarg": {"latitude": 34.3100, "longitude": 75.2900, "altitude_meters": 2740}
        }
    }

OFFLINE_DB = load_offline_data()

def calculate_wind_chill(temp_c, wind_kmh):
    """
    Standard JAG/TI formula for Wind Chill Index
    T_wc = 13.12 + 0.6215*T - 11.37*(V^0.16) + 0.3965*T*(V^0.16)
    """
    if temp_c <= 10.0 and wind_kmh >= 4.8:
        v_pow = math.pow(wind_kmh, 0.16)
        chill = 13.12 + (0.6215 * temp_c) - (11.37 * v_pow) + (0.3965 * temp_c * v_pow)
        return round(chill, 1)
    return temp_c

def interpret_weather_code(code):
    """WMO Weather interpretation codes"""
    mapping = {
        0: "Clear Sky",
        1: "Mainly Clear",
        2: "Partly Cloudy",
        3: "Overcast",
        45: "Dense Valley Fog (Kohr)",
        48: "Depositing Rime Fog",
        51: "Light Drizzle",
        61: "Slight Rain",
        63: "Moderate Rain",
        65: "Heavy Rainfall",
        71: "Slight Snowfall (Sheen)",
        73: "Moderate Snowfall",
        75: "Heavy Blizzard / Snowfall",
        77: "Snow Grains",
        80: "Rain Showers",
        85: "Snow Showers",
        95: "Thunderstorm"
    }
    return mapping.get(code, "Variable Weather Condition")

def fetch_online_weather(lat, lon):
    """Fetches real-time weather data from Open-Meteo API"""
    url = (
        f"https://api.open-meteo.com/v1/forecast?"
        f"latitude={lat}&longitude={lon}&current_weather=true&"
        f"hourly=temperature_2m,relative_humidity_2m,precipitation_probability,snowfall"
    )
    req = urllib.request.Request(url, headers={"User-Agent": "KashmirWeatherApp/1.0 (BurhanAli)"})
    with urllib.request.urlopen(req, timeout=4) as response:
        if response.status == 200:
            return json.loads(response.read().decode("utf-8"))
    return None

def generate_prediction_engine(current_temp, wind_kmh, altitude, month):
    """
    Predictive Climatological Inference Engine for Kashmir Valley
    Accounts for lapse rate (-6.5C per 1000m) and Siberian Western Disturbances
    """
    predictions = []
    
    # Atmospheric lapse rate factor
    lapse_factor = (altitude - 1585) * (6.5 / 1000.0)
    adjusted_temp = current_temp - (0.2 * lapse_factor)

    # 1. Snow vs Rain Phase Transition
    if adjusted_temp <= 1.5:
        precip_type = "Snowfall / Sleet"
        snow_risk = "HIGH" if adjusted_temp <= -1.0 else "MODERATE"
    elif adjusted_temp <= 4.0:
        precip_type = "Cold Rain / Wet Snow Mixture"
        snow_risk = "LOW (Higher Reaches only)"
    else:
        precip_type = "Liquid Rain"
        snow_risk = "NONE in valley"

    # 2. Western Disturbance Intensity Estimator
    if month in [12, 1, 2]:
        wd_pattern = "Active Winter Western Disturbance regime"
    elif month in [3, 4]:
        wd_pattern = "Spring Convective Thunderstorm & Hail regime"
    else:
        wd_pattern = "Sub-tropical Valley Monsoonal Transition"

    # 3. 3-Day Future Temperature Trend Simulation
    trend = []
    base = current_temp
    for day in range(1, 4):
        pred_date = (datetime.now() + timedelta(days=day)).strftime("%A (%b %d)")
        # Natural diurnal oscillation model
        pred_high = round(base + (1.2 * day if month in [3,4,5,6] else -0.8 * day), 1)
        pred_low = round(pred_high - (7.5 if altitude < 2000 else 10.0), 1)
        
        # Chance of precipitation based on winter/spring probabilities
        precip_prob = 65 if month in [12, 1, 2] and altitude > 2000 else (40 if month in [3, 4] else 20)
        trend.append({
            "day": pred_date,
            "max": pred_high,
            "min": pred_low,
            "precip_prob": precip_prob,
            "summary": "Snow / Sub-zero" if pred_low <= 0 and precip_prob > 50 else ("Chilly Showers" if precip_prob > 30 else "Partly Cloudy")
        })

    # 4. Regional Road & Safety Advisories
    advisories = []
    if altitude > 2000 and current_temp <= 0:
        advisories.append("GULMARG / SONAMARG: Snow chains mandatory for vehicle tires. Frost on road surface.")
    if current_temp <= -2.0:
        advisories.append("VALLEY WATER ADVISORY: Wrap exposed water pipes with insulation to prevent freeze bursting.")
    if month in [12, 1]:
        advisories.append("CHILLAI KALAN ADVISORY: Peak cold wave. Traditional Pheran & Kangri heating recommended.")
    advisories.append("NH-44 JAMMU-SRINAGAR HIGHWAY: Monitor Ramban-Banihal shooting stone / landslide updates.")

    return {
        "precip_type": precip_type,
        "snow_risk": snow_risk,
        "wd_pattern": wd_pattern,
        "three_day_forecast": trend,
        "advisories": advisories
    }

def print_kashmir_weather(location_name, mode="auto"):
    loc_data = OFFLINE_DB["locations"].get(location_name)
    if not loc_data:
        print(f"\n>> Error: Unknown location '{location_name}'!")
        return

    lat = loc_data["latitude"]
    lon = loc_data["longitude"]
    altitude = loc_data["altitude_meters"]
    now = datetime.now()
    month = now.month

    print("\n" + "=" * 76)
    print(f"      KASHMIR VALLEY WEATHER & PREDICTIVE FORECASTING SYSTEM")
    print(f"      Location: {location_name.upper()} | Altitude: {altitude}m AMSL | By: Burhan Ali")
    print("=" * 76)

    online_success = False
    current_temp = None
    wind_kmh = 10.0
    weather_desc = "Offline Simulation"

    if mode != "force_offline":
        try:
            print(">> Connecting to Satellite Meteorological Stream...", end="", flush=True)
            data = fetch_online_weather(lat, lon)
            if data and "current_weather" in data:
                cw = data["current_weather"]
                current_temp = cw["temperature"]
                wind_kmh = cw["windspeed"]
                weather_desc = interpret_weather_code(cw.get("weathercode", 0))
                online_success = True
                print(" [CONNECTED - LIVE DATA]")
        except Exception:
            print(" [OFFLINE - SWITCHING TO CLIMATIC MODEL]")

    if not online_success:
        # Fallback to authentic offline climatology database
        if month in [12, 1, 2]:
            current_temp = loc_data.get("winter_avg_temp", 2.0)
            weather_desc = "Chillai Kalan Cold Stream (Offline Model)"
        else:
            current_temp = loc_data.get("summer_avg_temp", 22.0)
            weather_desc = "Mild Valley Airflow (Offline Model)"

    wind_chill = calculate_wind_chill(current_temp, wind_kmh)
    predictions = generate_prediction_engine(current_temp, wind_kmh, altitude, month)

    print("-" * 76)
    print(f"  OPERATIONAL MODE       : {'LIVE SATELLITE API' if online_success else 'OFFLINE HISTORICAL ENGINE'}")
    print(f"  CURRENT TEMPERATURE    : {current_temp:.1f} °C (Feels like / Wind Chill: {wind_chill:.1f} °C)")
    print(f"  SURFACE WIND SPEED     : {wind_kmh:.1f} km/h")
    print(f"  SKY CONDITION          : {weather_desc}")
    print(f"  SYNOPTIC REGIME        : {predictions['wd_pattern']}")
    print(f"  PRECIPITATION PHASE    : {predictions['precip_type']} (Snow Risk: {predictions['snow_risk']})")
    print("-" * 76)

    print("\n  📅 3-DAY ADVANCED PREDICTIVE TREND:")
    print("  " + "-" * 72)
    print(f"  {'Forecast Day':<22} | {'Max Temp':<10} | {'Min Temp':<10} | {'Precip Prob':<12} | {'Outlook'}")
    print("  " + "-" * 72)
    for f in predictions["three_day_forecast"]:
        print(f"  {f['day']:<22} | {f['max']:>5.1f} °C   | {f['min']:>5.1f} °C   | {f['precip_prob']:>6}%       | {f['summary']}")
    print("  " + "-" * 72)

    print("\n  ⚠️ REGIONAL SAFETY & TRAVEL ADVISORIES:")
    for adv in predictions["advisories"]:
        print(f"  • {adv}")
    print("=" * 76)

def main():
    while True:
        print("\n=======================================================")
        print("    KASHMIR METEOROLOGICAL PREDICTOR & ADVISORY APP    ")
        print("          Developed for College Demo by Burhan Ali     ")
        print("=======================================================")
        print("Select Kashmir Location to Analyze:")
        locations = list(OFFLINE_DB["locations"].keys())
        for idx, loc in enumerate(locations, 1):
            alt = OFFLINE_DB["locations"][loc]["altitude_meters"]
            print(f" {idx}. {loc:<12} (Altitude: {alt}m)")
        print(f" {len(locations) + 1}. Test Force-Offline Demonstration (No Internet Mode)")
        print(f" {len(locations) + 2}. View Traditional Kashmir 6-Season Climatology")
        print(f" {len(locations) + 3}. Exit System")
        print("=======================================================")

        choice = input("Enter choice: ").strip()
        if not choice.isdigit():
            print(">> Please enter a valid number!")
            continue

        c = int(choice)
        if 1 <= c <= len(locations):
            selected_loc = locations[c - 1]
            print_kashmir_weather(selected_loc, mode="auto")
        elif c == len(locations) + 1:
            print("\n--- FORCED OFFLINE SIMULATION (DEMO FOR TEACHER) ---")
            print("Simulating execution without any active internet connection...")
            print_kashmir_weather("Gulmarg", mode="force_offline")
        elif c == len(locations) + 2:
            print("\n=======================================================")
            print("       TRADITIONAL KASHMIR 6-SEASON CLIMATOLOGY        ")
            print("=======================================================")
            for season, info in OFFLINE_DB.get("kashmir_traditional_seasons", {}).items():
                print(f"• {season.replace('_', ' ').upper()} ({info['period']}):")
                print(f"  {info['character']}")
                print(f"  Avg Min Temp: {info['avg_min_temp']} °C\n")
            print("=======================================================")
        elif c == len(locations) + 3:
            print("\nThank you for using Kashmir Weather Predictor. Safe travels!")
            break
        else:
            print(">> Option out of range!")

if __name__ == "__main__":
    main()
