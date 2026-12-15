"""Loading of downloaded site data (13 stations + custom points)."""
import glob
import json
import math
import os

from . import config as C


def list_stations():
    out = []
    for path in sorted(glob.glob(os.path.join(C.PROCESSED_DIR, "*.json"))):
        s = json.load(open(path, encoding="utf-8"))
        out.append({"name": s["name"], "lat": s["lat"], "lon": s["lon"], "altitude_m": s["altitude_m"],
                    "terrain": s.get("terrain", ""),
                    "mean_temp_c": round(sum(s["climate"]["tmean"]) / 12, 1),
                    "warming_c_per_decade": s["climate"]["trend"]["temp_c_per_decade"]})
    return out


def load_station(name):
    path = os.path.join(C.PROCESSED_DIR, f"{name}.json")
    if not os.path.exists(path):
        raise KeyError(f"Unknown station '{name}'. Run: python run.py fetch")
    return json.load(open(path, encoding="utf-8"))


def haversine_km(a, b, c, d):
    p = math.pi / 180
    h = math.sin((c - a) * p / 2) ** 2 + math.cos(a * p) * math.cos(c * p) * math.sin((d - b) * p / 2) ** 2
    return 12742 * math.asin(math.sqrt(h))


def nearest_station(lat, lon):
    best = min(list_stations(), key=lambda s: haversine_km(lat, lon, s["lat"], s["lon"]))
    return load_station(best["name"]), round(haversine_km(lat, lon, best["lat"], best["lon"]), 1)
