"""Paths and constants shared by the whole package."""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(ROOT, "data")
PROCESSED_DIR = os.path.join(DATA_DIR, "processed")
CACHE_DIR = os.path.join(DATA_DIR, "cache")
WEB_DIR = os.path.join(ROOT, "web")
OUT_DIR = os.path.join(ROOT, "outputs")
STATIONS_BASE = os.path.join(DATA_DIR, "stations_base.json")
SPECIES_FILE = os.path.join(DATA_DIR, "species.json")

# Climatology reference period (WMO standard normal) and record span
NORMAL_START, NORMAL_END = 1991, 2020
RECORD_START, RECORD_END = 1991, 2024
PROJ_END = 2050

# Bounding box used by the map / to validate custom points (Kashmir region)
BBOX = {"lat_min": 32.4, "lat_max": 37.2, "lon_min": 73.0, "lon_max": 77.5}

MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
