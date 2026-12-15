"""
========================================================================================
   KASHMIR WEATHER PREDICTION & ADVISORY SYSTEM (ONLINE & OFFLINE DUAL MODE)
   Developed by: Burhan Ali
   Covers all 13 Kashmir Stations (10 Districts + Gulmarg, Pahalgam, Sonamarg)
   Features:
   - Live Satellite Weather (Open-Meteo API) + 100% Offline Climatology Fallback
   - 7-Day Forecast Engine with Atmospheric Lapse Rate (-6.5C / 1000m) & Wind Chill
   - ASCII Visual Temperature Bar Chart in Terminal
   - Multi-Station Kashmir Valley Comparison Table
   - Standalone HTML Visual Forecast Report Exporter (with inline SVG chart)
   - Green Impact Simulator: plant N trees -> monthly/yearly climate & CO2 impact (--green)
========================================================================================
"""

import os
import sys
import json
import math
import urllib.request
import urllib.error
from datetime import datetime, timedelta

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_FILE = os.path.join(BASE_DIR, "offline_kashmir_data.json")
REPORT_FILE = os.path.join(BASE_DIR, "kashmir_forecast_report.html")


def load_offline_data():
    if os.path.exists(DATA_FILE):
        with open(DATA_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    return {
        "locations": {
            "Srinagar": {"latitude": 34.0837, "longitude": 74.7973, "altitude_meters": 1585, "winter_avg_temp": 1.5, "summer_avg_temp": 24.5, "terrain": "Central Valley"},
            "Gulmarg": {"latitude": 34.0484, "longitude": 74.3805, "altitude_meters": 2650, "winter_avg_temp": -4.5, "summer_avg_temp": 16.0, "terrain": "High Altitude Ski Slopes"}
        }
    }


OFFLINE_DB = load_offline_data()

# Monthly temperature curve for Srinagar baseline (1,585m)
SRINAGAR_MONTHLY_BASELINE = {
    1: (7.0, -2.0, 55),
    2: (10.0, 0.0, 60),
    3: (15.0, 4.0, 65),
    4: (20.0, 8.0, 55),
    5: (24.0, 11.0, 40),
    6: (29.0, 15.0, 25),
    7: (31.0, 18.0, 45),
    8: (30.0, 17.0, 40),
    9: (26.0, 12.0, 25),
    10: (21.0, 6.0, 20),
    11: (14.0, 1.0, 30),
    12: (9.0, -1.0, 45),
}


def calculate_wind_chill(temp_c, wind_kmh):
    """Standard Wind Chill formula: T_wc = 13.12 + 0.6215*T - 11.37*(V^0.16) + 0.3965*T*(V^0.16)"""
    if temp_c <= 10.0 and wind_kmh >= 4.8:
        v_pow = math.pow(wind_kmh, 0.16)
        chill = 13.12 + (0.6215 * temp_c) - (11.37 * v_pow) + (0.3965 * temp_c * v_pow)
        return round(chill, 1)
    return round(temp_c, 1)


def estimate_snowline_meters(valley_temp_c):
    """Estimates elevation where rain turns to snow using -6.5C per 1000m lapse rate."""
    if valley_temp_c <= 1.0:
        return 1550
    extra_m = ((valley_temp_c - 1.0) / 6.5) * 1000.0
    return int(round(1585 + extra_m))


def interpret_weather_code(code):
    mapping = {
        0: "Clear Sky",
        1: "Mainly Clear",
        2: "Partly Cloudy",
        3: "Overcast Clouds",
        45: "Dense Valley Fog (Kohr)",
        48: "Freezing Fog",
        51: "Light Drizzle",
        61: "Light Rain",
        63: "Moderate Rain",
        65: "Heavy Rain",
        71: "Light Snowfall (Sheen)",
        73: "Moderate Snowfall",
        75: "Heavy Snowfall",
        77: "Snow Grains",
        80: "Rain Showers",
        85: "Snow Showers",
        95: "Thunderstorm / Hail Risk"
    }
    return mapping.get(code, "Variable Valley Weather")


def fetch_online_weather(lat, lon):
    """Fetches real-time weather data from Open-Meteo API."""
    url = (
        f"https://api.open-meteo.com/v1/forecast?"
        f"latitude={lat}&longitude={lon}&current_weather=true"
    )
    req = urllib.request.Request(url, headers={"User-Agent": "KashmirWeatherPredictor/2.0"})
    with urllib.request.urlopen(req, timeout=4) as response:
        if response.status == 200:
            return json.loads(response.read().decode("utf-8"))
    return None


def ascii_temp_bar(temp_c, min_scale=-10.0, max_scale=35.0, width=20):
    """Draws a clean ASCII bar representing temperature."""
    clamped = max(min_scale, min(max_scale, temp_c))
    ratio = (clamped - min_scale) / (max_scale - min_scale)
    filled = int(round(ratio * width))
    return "#" * filled + "-" * (width - filled)


def generate_prediction_engine(current_temp, wind_kmh, altitude, month):
    """
    7-Day Kashmir Weather Prediction Engine
    Uses atmospheric lapse rate (-6.5C per 1000m), wind chill, and seasonal regimes.
    """
    lapse_factor = (altitude - 1585) * (6.5 / 1000.0)
    base_high, base_low, base_rain = SRINAGAR_MONTHLY_BASELINE.get(month, (15.0, 4.0, 40))

    # Snow vs Rain phase
    if current_temp <= 1.5:
        precip_type = "Snowfall / Sleet"
        snow_risk = "HIGH" if current_temp <= -1.0 else "MODERATE"
    elif current_temp <= 4.0:
        precip_type = "Cold Rain / Wet Snow Mix"
        snow_risk = "LOW (Hills Only)"
    else:
        precip_type = "Liquid Rain"
        snow_risk = "NONE in Valley"

    if month in [12, 1, 2]:
        wd_pattern = "Winter Western Disturbance (Cold & Snow Regime)"
    elif month in [3, 4]:
        wd_pattern = "Spring Showers & Hailstorm Regime (Sonth)"
    elif month in [5, 6, 7, 8]:
        wd_pattern = "Warm Summer & Monsoon Showers (Grishim / Wahrat)"
    else:
        wd_pattern = "Crisp Dry Autumn Weather (Harud)"

    # 7-Day Forecast
    offsets_temp = [0.0, 0.8, -0.6, -1.4, 0.3, 1.2, 0.5]
    offsets_rain = [0, -10, 15, 20, -5, -15, 5]
    seven_day = []
    diurnal_spread = 8.0 if altitude < 2000 else 10.0

    for day in range(1, 8):
        pred_date = (datetime.now() + timedelta(days=day)).strftime("%a (%b %d)")
        idx = day - 1
        pred_high = round(current_temp + 2.5 + offsets_temp[idx], 1)
        pred_low = round(pred_high - diurnal_spread, 1)
        precip_prob = min(95, max(5, base_rain + (15 if altitude > 2000 else 0) + offsets_rain[idx]))

        if pred_low <= 0 and precip_prob >= 50:
            summary = "Snow / Sub-Zero"
        elif precip_prob >= 50:
            summary = "Rain / Showers"
        elif precip_prob <= 25:
            summary = "Clear & Sunny"
        else:
            summary = "Partly Cloudy"

        seven_day.append({
            "day": pred_date,
            "max": pred_high,
            "min": pred_low,
            "precip_prob": precip_prob,
            "summary": summary
        })

    # Smart Local Advisories
    advisories = []
    if altitude > 2000 and current_temp <= 1.0:
        advisories.append("GULMARG / SONAMARG / MUGHAL ROAD: Snow chains advised; watch for black ice.")
    if current_temp <= -1.0:
        advisories.append("WATER PIPES: Wrap outdoor water pipes to stop overnight freezing.")
    if month in [3, 4] and current_temp <= 6.0:
        advisories.append("APPLE & ALMOND FARMERS: Spring frost risk! Watch blooming buds overnight.")
    if month in [12, 1]:
        advisories.append("CHILLA-I-KALAN: Peak winter cold. Shake heavy snow off fruit tree branches.")
    advisories.append("NH-44 HIGHWAY: Check Ramban-Banihal traffic update before travelling.")

    snowline_m = estimate_snowline_meters(current_temp + lapse_factor)

    return {
        "precip_type": precip_type,
        "snow_risk": snow_risk,
        "snowline_m": snowline_m,
        "wd_pattern": wd_pattern,
        "seven_day_forecast": seven_day,
        "advisories": advisories
    }


def get_station_weather(location_name, mode="auto"):
    """Returns complete structured weather & 7-day forecast for any Kashmir location."""
    loc_data = OFFLINE_DB["locations"].get(location_name)
    if not loc_data:
        return None

    lat = loc_data["latitude"]
    lon = loc_data["longitude"]
    altitude = loc_data["altitude_meters"]
    month = datetime.now().month

    online_success = False
    current_temp = None
    wind_kmh = 9.0
    weather_desc = "Offline Climatology Model"

    if mode != "force_offline":
        try:
            data = fetch_online_weather(lat, lon)
            if data and "current_weather" in data:
                cw = data["current_weather"]
                current_temp = float(cw["temperature"])
                wind_kmh = float(cw["windspeed"])
                weather_desc = interpret_weather_code(cw.get("weathercode", 0))
                online_success = True
        except Exception:
            online_success = False

    if not online_success:
        # Altitude-adjusted 12-month offline baseline
        base_high, base_low, _ = SRINAGAR_MONTHLY_BASELINE.get(month, (15.0, 4.0, 40))
        lapse = (altitude - 1585) * (6.5 / 1000.0)
        current_temp = round(((base_high + base_low) / 2.0) - lapse, 1)
        weather_desc = f"{loc_data.get('terrain', 'Valley')} (Offline Baseline)"

    wind_chill = calculate_wind_chill(current_temp, wind_kmh)
    predictions = generate_prediction_engine(current_temp, wind_kmh, altitude, month)

    return {
        "location": location_name,
        "terrain": loc_data.get("terrain", "Kashmir Valley"),
        "altitude": altitude,
        "online": online_success,
        "temp": current_temp,
        "wind_chill": wind_chill,
        "wind_kmh": wind_kmh,
        "weather_desc": weather_desc,
        **predictions
    }


def print_kashmir_weather(location_name, mode="auto"):
    res = get_station_weather(location_name, mode=mode)
    if not res:
        print(f"\n>> Error: Unknown location '{location_name}'!")
        return

    print("\n" + "=" * 82)
    print("         KASHMIR WEATHER PREDICTION & ADVISORY SYSTEM (v2.0)")
    print(f"         Location: {res['location'].upper()} ({res['terrain']}) | {res['altitude']}m")
    print("=" * 82)
    print(f"  MODE                 : {'LIVE SATELLITE API (Open-Meteo)' if res['online'] else '100% OFFLINE CLIMATOLOGY ENGINE'}")
    print(f"  CURRENT TEMPERATURE  : {res['temp']:>5.1f} C   (Feels Like / Wind Chill: {res['wind_chill']:.1f} C)")
    print(f"  SURFACE WIND SPEED   : {res['wind_kmh']:>5.1f} km/h")
    print(f"  SKY CONDITION        : {res['weather_desc']}")
    print(f"  SEASONAL PATTERN     : {res['wd_pattern']}")
    print(f"  PRECIPITATION / SNOW : {res['precip_type']} | Snow Risk: {res['snow_risk']} | Snowline: ~{res['snowline_m']}m")
    print("-" * 82)

    print("\n  7-DAY FORECAST & VISUAL TEMPERATURE BAR (-10C to +35C):")
    print("  " + "-" * 78)
    print(f"  {'Day':<16} | {'High':<7} | {'Low':<7} | {'Rain%':<5} | {'Temp Bar':<20} | {'Outlook'}")
    print("  " + "-" * 78)
    for f in res["seven_day_forecast"]:
        bar = ascii_temp_bar(f["max"])
        print(f"  {f['day']:<16} | {f['max']:>4.1f} C | {f['min']:>4.1f} C | {f['precip_prob']:>3}%  | {bar:<20} | {f['summary']}")
    print("  " + "-" * 78)

    print("\n  SAFETY & FARMING ADVISORIES:")
    for adv in res["advisories"]:
        print(f"  * {adv}")
    print("=" * 82)


def compare_all_locations(mode="force_offline"):
    print("\n" + "=" * 88)
    print("            ALL 13 KASHMIR STATIONS — VALLEY COMPARISON MATRIX")
    print("=" * 88)
    print(f"  {'Location':<13} | {'Alt(m)':<6} | {'Temp':<8} | {'Feels':<8} | {'Snow Risk':<16} | {'Condition'}")
    print("-" * 88)
    for loc in OFFLINE_DB["locations"].keys():
        res = get_station_weather(loc, mode=mode)
        print(f"  {loc:<13} | {res['altitude']:<6} | {res['temp']:>5.1f} C | {res['wind_chill']:>5.1f} C | {res['snow_risk']:<16} | {res['precip_type']}")
    print("=" * 88)


def export_html_report(location_name, mode="auto"):
    res = get_station_weather(location_name, mode=mode)
    if not res:
        return

    days = res["seven_day_forecast"]
    w, h, px, py = 620, 180, 45, 28
    min_t = min(d["min"] for d in days) - 2
    max_t = max(d["max"] for d in days) + 2
    span = max(1.0, max_t - min_t)

    high_pts = []
    low_pts = []
    for i, d in enumerate(days):
        x = px + (i * (w - px * 2)) / 6
        yh = h - py - ((d["max"] - min_t) / span) * (h - py * 2)
        yl = h - py - ((d["min"] - min_t) / span) * (h - py * 2)
        high_pts.append((x, yh, d["max"], d["day"].split(" ")[0]))
        low_pts.append((x, yl, d["min"]))

    high_line = " ".join(f"{x:.1f},{y:.1f}" for x, y, _, _ in high_pts)
    low_line = " ".join(f"{x:.1f},{y:.1f}" for x, y, _ in low_pts)
    svg_labels = "".join(
        f'<circle cx="{x:.1f}" cy="{y:.1f}" r="4.5" fill="#ea580c"/>'
        f'<text x="{x:.1f}" y="{y-9:.1f}" text-anchor="middle" font-size="11" font-weight="700" fill="#9a3412">{val}°</text>'
        f'<text x="{x:.1f}" y="{h-6}" text-anchor="middle" font-size="11" fill="#4b5563">{lbl}</text>'
        for x, y, val, lbl in high_pts
    )
    svg_low_labels = "".join(
        f'<circle cx="{x:.1f}" cy="{y:.1f}" r="4" fill="#0284c7"/>'
        f'<text x="{x:.1f}" y="{y+15:.1f}" text-anchor="middle" font-size="10.5" fill="#0369a1">{val}°</text>'
        for x, y, val in low_pts
    )

    rows_html = "".join(
        f"<tr><td><strong>{d['day']}</strong></td><td>{d['max']} °C</td><td>{d['min']} °C</td><td>{d['precip_prob']}%</td><td>{d['summary']}</td></tr>"
        for d in days
    )
    adv_html = "".join(f"<li>{a}</li>" for a in res["advisories"])

    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Kashmir Weather Report - {res['location']}</title>
  <style>
    body {{ font-family: 'Segoe UI', Arial, sans-serif; background: #f8fafc; color: #0f172a; margin: 0; padding: 32px; }}
    .card {{ max-width: 860px; margin: 0 auto; background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 28px; box-shadow: 0 8px 24px rgba(0,0,0,0.05); }}
    h1 {{ margin: 0 0 6px 0; color: #0d6e6e; }}
    .meta {{ color: #475569; font-size: 14px; margin-bottom: 20px; }}
    .grid {{ display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 22px; }}
    .tile {{ background: #f1f5f9; padding: 14px; border-radius: 10px; text-align: center; }}
    .tile strong {{ display: block; font-size: 20px; margin-top: 4px; }}
    table {{ width: 100%; border-collapse: collapse; margin-top: 16px; }}
    th, td {{ padding: 10px 12px; border-bottom: 1px solid #e2e8f0; text-align: left; font-size: 14px; }}
    th {{ background: #f8fafc; }}
  </style>
</head>
<body>
  <div class="card">
    <h1>Kashmir Weather Forecast: {res['location']}</h1>
    <div class="meta">{res['terrain']} | Altitude: {res['altitude']}m | Generated: {datetime.now().strftime('%Y-%m-%d %H:%M')}</div>
    <div class="grid">
      <div class="tile"><span>Temperature</span><strong>{res['temp']} °C</strong></div>
      <div class="tile"><span>Wind Chill</span><strong>{res['wind_chill']} °C</strong></div>
      <div class="tile"><span>Snow Risk</span><strong>{res['snow_risk']}</strong></div>
      <div class="tile"><span>Snowline</span><strong>~{res['snowline_m']} m</strong></div>
    </div>
    <h3>7-Day Temperature Trend</h3>
    <svg viewBox="0 0 {w} {h}" style="width:100%; background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px;">
      <polyline fill="none" stroke="#ea580c" stroke-width="3" points="{high_line}"/>
      <polyline fill="none" stroke="#0284c7" stroke-width="3" stroke-dasharray="5,4" points="{low_line}"/>
      {svg_labels}{svg_low_labels}
    </svg>
    <table>
      <thead><tr><th>Day</th><th>High</th><th>Low</th><th>Precip %</th><th>Outlook</th></tr></thead>
      <tbody>{rows_html}</tbody>
    </table>
    <h3>Local Safety &amp; Farming Advisories</h3>
    <ul>{adv_html}</ul>
  </div>
</body>
</html>"""

    with open(REPORT_FILE, "w", encoding="utf-8") as f:
        f.write(html)
    print(f"\n>> Visual HTML Dashboard exported to: {REPORT_FILE}")


# ======================================================================================
#  GREEN IMPACT SIMULATOR  -  "What happens to Kashmir's climate if we plant N trees?"
#  A simplified, transparent scenario model (values are literature-based approximations
#  for teaching/what-if analysis, NOT a replacement for a full climate model).
# ======================================================================================
GREEN_REPORT_FILE = os.path.join(BASE_DIR, "kashmir_green_impact_report.html")
CAR_CO2_TONNES_PER_YEAR = 4.6          # average passenger car
MAX_DAY_COOLING_C = 3.0                # daytime-high cooling at 100% canopy cover (summer)
NIGHT_WARMING_C = 0.4                  # canopy traps heat: slightly warmer nights at 100%
MAX_HUMIDITY_GAIN = 8.0                # % relative humidity at 100% canopy
MAX_RAIN_GAIN = 4                      # precipitation-probability points at 100% canopy
MAX_EROSION_CUT = 75.0                 # % soil-erosion reduction at full cover
# Month -> how strongly trees cool (full leaf in summer, bare deciduous in winter)
SEASON_EFFECT = {1: .25, 2: .25, 3: .5, 4: .7, 5: .9, 6: 1.0, 7: 1.0, 8: 1.0, 9: .85, 10: .6, 11: .35, 12: .25}
MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

# species: (CO2 absorbed kg/tree/year at maturity, years to maturity, canopy radius m)
SPECIES = {
    "Apple":     (22, 8, 3.0),
    "Walnut":    (48, 15, 5.0),
    "Willow":    (35, 8, 4.0),
    "Poplar":    (40, 6, 3.0),
    "Chinar":    (60, 25, 7.0),
    "Deodar":    (30, 20, 3.5),
    "Blue Pine": (25, 18, 3.0),
    "Almond":    (15, 6, 2.5),
}


def _growth(t_years, mature_years):
    """Fraction (0-1) of full size/benefit reached after t years."""
    return min(1.0, max(0.0, t_years / mature_years)) ** 1.3


def simulate_green_impact(station, trees, species="Apple", area_ha=50.0, years=10, survival=0.8):
    """Projects the climate + carbon effect of planting `trees` of `species` in `area_ha` hectares."""
    loc = OFFLINE_DB["locations"][station]
    alt = loc["altitude_meters"]
    co2_kg, mature, radius = SPECIES[species]
    lapse = (alt - 1585) * 6.5 / 1000.0
    alive = trees * survival
    canopy_each = math.pi * radius ** 2

    def canopy_at(t):
        return min(1.0, alive * canopy_each * _growth(t, mature) / (area_ha * 10000.0))

    yearly, cum_co2 = [], 0.0
    for y in range(1, years + 1):
        canopy = canopy_at(y)
        annual_t = alive * co2_kg * _growth(y - 0.5, mature) / 1000.0
        cum_co2 += annual_t
        yearly.append({
            "year": y, "canopy_pct": round(canopy * 100, 1), "annual_co2_t": round(annual_t, 2),
            "total_co2_t": round(cum_co2, 2),
            "summer_cooling_c": round(-MAX_DAY_COOLING_C * canopy, 2),
            "humidity_gain": round(MAX_HUMIDITY_GAIN * canopy, 1),
            "erosion_cut_pct": round(MAX_EROSION_CUT * min(1.0, canopy * 1.3), 1),
            "cars_offset": round(annual_t / CAR_CO2_TONNES_PER_YEAR, 1),
        })

    # Month-by-month view of the final year (baseline vs with trees)
    canopy_final = canopy_at(years)
    monthly = []
    for m in range(1, 13):
        hi, lo, rain = SRINAGAR_MONTHLY_BASELINE[m]
        hi, lo = round(hi - lapse, 1), round(lo - lapse, 1)
        eff = SEASON_EFFECT[m] * canopy_final
        monthly.append({
            "month": MONTH_NAMES[m - 1], "base_high": hi, "new_high": round(hi - MAX_DAY_COOLING_C * eff, 2),
            "base_low": lo, "new_low": round(lo + NIGHT_WARMING_C * canopy_final, 2),
            "base_rain": rain, "new_rain": round(rain + MAX_RAIN_GAIN * canopy_final, 1),
        })
    return {"station": station, "altitude": alt, "trees": trees, "species": species, "area_ha": area_ha,
            "years": years, "survival": survival, "yearly": yearly, "monthly": monthly,
            "final_canopy_pct": round(canopy_final * 100, 1),
            "wind_cut_pct": round(30.0 * canopy_final, 1)}


def print_green_impact(r):
    print("\n" + "=" * 86)
    print("            KASHMIR GREEN IMPACT SIMULATOR - TREE PLANTING SCENARIO")
    print("=" * 86)
    print(f"  Station : {r['station']} ({r['altitude']}m)   Species : {r['species']}")
    print(f"  Planted : {r['trees']:,} trees in {r['area_ha']} ha  (survival {int(r['survival'] * 100)}%)   Horizon: {r['years']} years")
    print("-" * 86)
    print(f"  {'Year':<5}| {'Canopy':<8}| {'Summer temp':<12}| {'Humidity':<9}| {'Erosion cut':<12}| {'CO2/yr (t)':<11}| {'Total CO2 (t)':<13}| Cars offset")
    print("-" * 86)
    step = max(1, r["years"] // 10)
    for y in r["yearly"]:
        if y["year"] % step == 0 or y["year"] == r["years"] or y["year"] == 1:
            print(f"  {y['year']:<5}| {y['canopy_pct']:>5.1f}%  | {y['summer_cooling_c']:>+6.2f} C    | {y['humidity_gain']:>+5.1f}%   | "
                  f"{y['erosion_cut_pct']:>6.1f}%     | {y['annual_co2_t']:>9.1f}  | {y['total_co2_t']:>11.1f}  | {y['cars_offset']:>6.1f}")
    print("-" * 86)
    print(f"\n  MONTH-BY-MONTH CLIMATE in YEAR {r['years']} (Baseline -> With Trees):")
    print(f"  {'Month':<6}| {'High (base->new)':<20}| {'Low (base->new)':<19}| {'Rain% (base->new)':<18}| Change in High")
    print("  " + "-" * 82)
    for m in r["monthly"]:
        d = m["new_high"] - m["base_high"]
        bar = "v" * int(round(abs(d) * 6)) if d < 0 else ""
        print(f"  {m['month']:<6}| {m['base_high']:>5.1f} -> {m['new_high']:>5.1f} C   | {m['base_low']:>5.1f} -> {m['new_low']:>5.1f} C  | "
              f"{m['base_rain']:>3} -> {m['new_rain']:>5.1f}      | {d:+.2f} C {bar}")
    last = r["yearly"][-1]
    print("\n  SUMMARY:")
    print(f"  * Tree canopy cover reaches {r['final_canopy_pct']}% of the area; local wind speed drops ~{r['wind_cut_pct']}%.")
    print(f"  * Summer daytime temperature falls by {abs(last['summer_cooling_c'])} C, humidity rises {last['humidity_gain']}%.")
    print(f"  * Soil erosion (landslide/flood-silt risk) is cut by ~{last['erosion_cut_pct']}%.")
    print(f"  * Total CO2 captured in {r['years']} years: {last['total_co2_t']:,} tonnes (= {last['cars_offset']} cars off the road every year).")
    print("  * Note: simplified scenario model with literature-based averages, not a full climate simulation.")
    print("=" * 86)


def kashmir_wide_green_plan(trees_per_station=5000, species="Apple", area_ha=50.0, years=10):
    """Same planting plan applied to all 13 Kashmir stations -> valley-wide impact."""
    print("\n" + "=" * 86)
    print(f"   KASHMIR-WIDE PLAN: {trees_per_station:,} {species} trees x 13 stations over {years} years")
    print("=" * 86)
    print(f"  {'Station':<12}| {'Alt(m)':<7}| {'Canopy':<8}| {'Summer cooling':<15}| {'Erosion cut':<12}| CO2 total (t)")
    print("-" * 86)
    tot_co2, cool, results = 0.0, 0.0, []
    for st in OFFLINE_DB["locations"]:
        r = simulate_green_impact(st, trees_per_station, species, area_ha, years)
        results.append(r)
        l = r["yearly"][-1]
        tot_co2 += l["total_co2_t"]
        cool += l["summer_cooling_c"]
        print(f"  {st:<12}| {r['altitude']:<7}| {r['final_canopy_pct']:>5.1f}%  | {l['summer_cooling_c']:>+7.2f} C      | {l['erosion_cut_pct']:>6.1f}%     | {l['total_co2_t']:>10,.1f}")
    n = len(results)
    print("-" * 86)
    print(f"  TOTAL trees planted : {trees_per_station * n:,}")
    print(f"  TOTAL CO2 captured  : {tot_co2:,.1f} tonnes in {years} years")
    print(f"  AVG summer cooling  : {cool / n:+.2f} C across Kashmir's planted zones")
    print(f"  EQUIVALENT TO       : {results[0]['yearly'][-1]['cars_offset'] * n:,.0f} cars removed per year")
    print("=" * 86)


def export_green_html(r):
    m = r["monthly"]
    w, h, px, py = 620, 200, 45, 28
    allv = [x["base_high"] for x in m] + [x["new_high"] for x in m]
    lo_v, hi_v = min(allv) - 1, max(allv) + 1
    span = max(1.0, hi_v - lo_v)

    def pts(key):
        return " ".join(f"{px + i * (w - 2 * px) / 11:.1f},{h - py - ((x[key] - lo_v) / span) * (h - 2 * py):.1f}" for i, x in enumerate(m))
    labels = "".join(f'<text x="{px + i * (w - 2 * px) / 11:.1f}" y="{h - 8}" text-anchor="middle" font-size="11" fill="#475569">{x["month"]}</text>' for i, x in enumerate(m))
    rows = "".join(
        f"<tr><td>{y['year']}</td><td>{y['canopy_pct']}%</td><td>{y['summer_cooling_c']:+} °C</td><td>{y['humidity_gain']:+}%</td>"
        f"<td>{y['erosion_cut_pct']}%</td><td>{y['total_co2_t']:,}</td><td>{y['cars_offset']}</td></tr>" for y in r["yearly"])
    last = r["yearly"][-1]
    html = f"""<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Green Impact - {r['station']}</title>
<style>body{{font-family:'Segoe UI',Arial,sans-serif;background:#f0fdf4;margin:0;padding:32px;color:#0f172a}}
.card{{max-width:900px;margin:auto;background:#fff;border:1px solid #bbf7d0;border-radius:14px;padding:28px}}
h1{{color:#166534;margin:0 0 6px}}.grid{{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:18px 0}}
.tile{{background:#dcfce7;padding:14px;border-radius:10px;text-align:center}}.tile strong{{display:block;font-size:20px;margin-top:4px}}
table{{width:100%;border-collapse:collapse;margin-top:14px}}th,td{{padding:8px 10px;border-bottom:1px solid #e2e8f0;font-size:14px;text-align:left}}</style></head><body><div class="card">
<h1>Green Impact Report: {r['station']}</h1>
<div>{r['trees']:,} {r['species']} trees in {r['area_ha']} ha | {r['years']}-year projection | generated {datetime.now().strftime('%Y-%m-%d %H:%M')}</div>
<div class="grid"><div class="tile">Canopy<strong>{r['final_canopy_pct']}%</strong></div><div class="tile">Summer Cooling<strong>{last['summer_cooling_c']:+} °C</strong></div>
<div class="tile">CO₂ Captured<strong>{last['total_co2_t']:,} t</strong></div><div class="tile">Erosion Cut<strong>{last['erosion_cut_pct']}%</strong></div></div>
<h3>Monthly daytime high in year {r['years']}: baseline (orange) vs with trees (green)</h3>
<svg viewBox="0 0 {w} {h}" style="width:100%;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px">
<polyline fill="none" stroke="#ea580c" stroke-width="3" stroke-dasharray="5,4" points="{pts('base_high')}"/>
<polyline fill="none" stroke="#16a34a" stroke-width="3" points="{pts('new_high')}"/>{labels}</svg>
<h3>Year-by-year impact</h3><table><thead><tr><th>Year</th><th>Canopy</th><th>Summer temp</th><th>Humidity</th><th>Erosion cut</th><th>Total CO₂ (t)</th><th>Cars offset/yr</th></tr></thead><tbody>{rows}</tbody></table>
<p style="color:#64748b;font-size:12px">Simplified scenario model using literature-based averages; not a full climate simulation.</p></div></body></html>"""
    with open(GREEN_REPORT_FILE, "w", encoding="utf-8") as f:
        f.write(html)
    print(f"\n>> Green Impact HTML report exported to: {GREEN_REPORT_FILE}")


def _ask(prompt, default, cast):
    raw = input(f"  {prompt} [{default}]: ").strip()
    if not raw:
        return default
    try:
        val = cast(raw.replace(",", ""))
        return val if val > 0 else default
    except ValueError:
        print("    (invalid value, keeping default)")
        return default


def green_impact_interactive():
    stations = list(OFFLINE_DB["locations"].keys())
    species_list = list(SPECIES.keys())
    p = {"station": "Srinagar", "trees": 10000, "species": "Apple", "area": 50.0, "years": 10}
    while True:
        print("\n  --- Set your planting scenario (press Enter to keep the value) ---")
        print("  Stations: " + ", ".join(stations))
        s = input(f"  Station [{p['station']}]: ").strip().title()
        if s in stations:
            p["station"] = s
        print("  Species : " + ", ".join(species_list))
        sp = input(f"  Species [{p['species']}]: ").strip().title()
        if sp in SPECIES:
            p["species"] = sp
        p["trees"] = _ask("Number of trees planted", p["trees"], int)
        p["area"] = _ask("Planting area (hectares)", p["area"], float)
        p["years"] = min(50, _ask("Years to project (1-50)", p["years"], int))
        r = simulate_green_impact(p["station"], p["trees"], p["species"], p["area"], p["years"])
        print_green_impact(r)
        nxt = input("\n  [C]hange values, [K]ashmir-wide plan, [E]xport HTML, [B]ack: ").strip().lower()
        if nxt == "k":
            kashmir_wide_green_plan(p["trees"], p["species"], p["area"], p["years"])
            input("\n  Press Enter to continue...")
        elif nxt == "e":
            export_green_html(r)
        elif nxt != "c":
            break


def main():
    if "--green" in sys.argv:
        r = simulate_green_impact("Srinagar", 10000, "Apple", 50.0, 10)
        print_green_impact(r)
        kashmir_wide_green_plan(5000, "Apple", 50.0, 10)
        export_green_html(r)
        return

    if "--demo" in sys.argv:
        print_kashmir_weather("Srinagar", mode="force_offline")
        compare_all_locations(mode="force_offline")
        export_html_report("Gulmarg", mode="force_offline")
        return

    while True:
        print("\n============================================================")
        print("      KASHMIR WEATHER PREDICTOR & ADVISORY SYSTEM v2.0      ")
        print("           College Submission Project by Burhan Ali         ")
        print("============================================================")
        locations = list(OFFLINE_DB["locations"].keys())
        for idx, loc in enumerate(locations, 1):
            alt = OFFLINE_DB["locations"][loc]["altitude_meters"]
            print(f" {idx:>2}. {loc:<13} (Altitude: {alt}m)")
        print(f" {len(locations) + 1:>2}. Compare ALL 13 Kashmir Locations Side-by-Side")
        print(f" {len(locations) + 2:>2}. Force-Offline Demo (Gulmarg Snow & Frost Test)")
        print(f" {len(locations) + 3:>2}. Export Visual HTML Forecast Report (with SVG Chart)")
        print(f" {len(locations) + 4:>2}. View Traditional Kashmir 6-Season Climatology")
        print(f" {len(locations) + 5:>2}. GREEN IMPACT SIMULATOR (Plant Trees -> Climate Change Impact)")
        print(f" {len(locations) + 6:>2}. Exit")
        print("============================================================")

        choice = input("Enter choice: ").strip()
        if not choice.isdigit():
            print(">> Please enter a valid number!")
            continue

        c = int(choice)
        if 1 <= c <= len(locations):
            print_kashmir_weather(locations[c - 1], mode="auto")
        elif c == len(locations) + 1:
            compare_all_locations(mode="force_offline")
        elif c == len(locations) + 2:
            print_kashmir_weather("Gulmarg", mode="force_offline")
        elif c == len(locations) + 3:
            loc_in = input("Enter station name (e.g. Srinagar, Gulmarg, Pahalgam): ").strip().title()
            if loc_in not in OFFLINE_DB["locations"]:
                loc_in = "Srinagar"
            export_html_report(loc_in, mode="auto")
        elif c == len(locations) + 4:
            print("\n============================================================")
            print("          TRADITIONAL KASHMIR 6-SEASON CLIMATOLOGY          ")
            print("============================================================")
            for season, info in OFFLINE_DB.get("kashmir_traditional_seasons", {}).items():
                print(f"* {season.replace('_', ' ').upper()} ({info['period']}):")
                print(f"  {info['character']} | Avg Min: {info['avg_min_temp']} C\n")
        elif c == len(locations) + 5:
            green_impact_interactive()
        elif c == len(locations) + 6:
            print("\nThank you for using Kashmir Weather Predictor!")
            break
        else:
            print(">> Option out of range!")


if __name__ == "__main__":
    main()
