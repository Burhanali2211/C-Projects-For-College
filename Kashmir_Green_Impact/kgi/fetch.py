"""
Downloads REAL climate data from public, key-free APIs and condenses it:

  * Open-Meteo Historical Weather API (ERA5 / ERA5-Land reanalysis, ECMWF)  1991-2024 daily
  * Open-Meteo Climate API (CMIP6 models, downscaled)                       1991-2050 daily
  * NASA POWER Climatology (humidity, wind, solar radiation)                long-term monthly

Results are stored as compact JSON in data/processed (13 stations) or data/cache (custom points).
"""
import json
import os
import time
import urllib.parse
import urllib.request
import urllib.error

from . import config as C
from .stats import mean, ols_slope, aggregate_daily

ARCHIVE = "https://archive-api.open-meteo.com/v1/archive"
CLIMATE = "https://climate-api.open-meteo.com/v1/climate"
POWER = "https://power.larc.nasa.gov/api/temporal/climatology/point"
CMIP6_MODELS = ["MPI_ESM1_2_XR", "EC_Earth3P_HR", "MRI_AGCM3_2_S"]


def http_json(url, params, retries=6, timeout=120):
    full = url + "?" + urllib.parse.urlencode(params, safe=",")
    delay = 20
    for attempt in range(retries):
        try:
            req = urllib.request.Request(full, headers={"User-Agent": "KashmirGreenImpact/1.0 (student project)"})
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return json.loads(r.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            if e.code == 429 or e.code >= 500:
                time.sleep(delay)
                delay *= 2
                continue
            raise
        except (urllib.error.URLError, TimeoutError):
            time.sleep(delay)
            delay *= 2
    raise RuntimeError(f"Could not download {url}")


def _normals_from_daily(d):
    """Daily ERA5 -> monthly normals (1991-2020) + annual series."""
    dates = d["daily"]["time"]
    tmax = aggregate_daily(dates, d["daily"]["temperature_2m_max"])
    tmin = aggregate_daily(dates, d["daily"]["temperature_2m_min"])
    tmean = aggregate_daily(dates, d["daily"]["temperature_2m_mean"])
    prec = aggregate_daily(dates, d["daily"]["precipitation_sum"], "sum")
    snow = aggregate_daily(dates, d["daily"]["snowfall_sum"], "sum")
    et0 = aggregate_daily(dates, d["daily"]["et0_fao_evapotranspiration"], "sum")

    def normal(series):
        return [round(mean([series.get((y, m)) for y in range(C.NORMAL_START, C.NORMAL_END + 1)]), 2) for m in range(1, 13)]

    years = list(range(C.RECORD_START, C.RECORD_END + 1))
    ann_t = [mean([tmean.get((y, m)) for m in range(1, 13)]) for y in years]
    ann_p = [sum(prec.get((y, m), 0) for m in range(1, 13)) for y in years]
    slope, se = ols_slope(years, ann_t)
    pslope, _ = ols_slope(years, ann_p)
    return {
        "tmax": normal(tmax), "tmin": normal(tmin), "tmean": normal(tmean),
        "precip_mm": normal(prec), "snowfall_cm": normal(snow), "et0_mm": normal(et0),
        "annual": {"years": years, "tmean": [round(x, 2) for x in ann_t], "precip_mm": [round(x, 1) for x in ann_p]},
        "trend": {"temp_c_per_decade": round(slope * 10, 3), "temp_stderr": round(se * 10, 3),
                  "precip_pct_per_decade": round(pslope * 10 / mean(ann_p) * 100, 1)},
        "era5_elevation_m": d.get("elevation"),
    }


def _projection(lat, lon):
    """CMIP6 ensemble: annual mean-temperature ANOMALY (vs model 1991-2020) for 1991-2050."""
    d = http_json(CLIMATE, {"latitude": lat, "longitude": lon, "start_date": f"{C.RECORD_START}-01-01",
                            "end_date": f"{C.PROJ_END}-12-31", "models": ",".join(CMIP6_MODELS),
                            "daily": "temperature_2m_mean,precipitation_sum"})
    dates = d["daily"]["time"]
    years = list(range(C.RECORD_START, C.PROJ_END + 1))
    per_model_t, per_model_p = [], []
    for m in CMIP6_MODELS:
        t = d["daily"].get(f"temperature_2m_mean_{m}")
        p = d["daily"].get(f"precipitation_sum_{m}")
        if t is None:
            continue
        mt = aggregate_daily(dates, t)
        mp = aggregate_daily(dates, p, "sum")
        full = lambda y: all((y, mo) in mt for mo in range(1, 13))
        at = [mean([mt.get((y, mo)) for mo in range(1, 13)]) if full(y) else None for y in years]
        ap = [sum(mp.get((y, mo), 0) for mo in range(1, 13)) if full(y) else None for y in years]
        base_t = mean(at[: C.NORMAL_END - C.RECORD_START + 1])
        base_p = mean(ap[: C.NORMAL_END - C.RECORD_START + 1])
        per_model_t.append([None if x is None else x - base_t for x in at])
        per_model_p.append([None if x is None else ((x / base_p - 1) * 100 if base_p else 0) for x in ap])
    ens_t = [mean(col) for col in zip(*per_model_t)]
    ens_p = [mean(col) for col in zip(*per_model_p)]
    # smooth with a 11-year centred moving mean so single-year weather noise is removed
    def smooth(a, w=5):
        return [round(mean(a[max(0, i - w): i + w + 1]), 3) for i in range(len(a))]
    # (mean() ignores None, so a model that ends in 2049 simply drops out of the 2050 average)
    return {"years": years, "temp_anomaly_c": smooth(ens_t), "precip_anomaly_pct": smooth(ens_p),
            "models": CMIP6_MODELS[: len(per_model_t)]}


def _nasa_power(lat, lon, retries=6):
    d = http_json(POWER, {"parameters": "ALLSKY_SFC_SW_DWN,RH2M,WS2M", "community": "AG",
                          "longitude": lon, "latitude": lat, "format": "JSON"}, retries=retries)
    p = d["properties"]["parameter"]
    keys = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]
    return {"rh_pct": [p["RH2M"][k] for k in keys], "wind_ms": [p["WS2M"][k] for k in keys],
            "solar_kwh_m2_day": [p["ALLSKY_SFC_SW_DWN"][k] for k in keys],
            "power_elevation_note": "NASA POWER ~0.5 deg grid"}


def fetch_site(lat, lon, name="Custom point", altitude=None, extra=None, projection=None, retries=6):
    """Download + condense everything the simulator needs for one location."""
    era = http_json(ARCHIVE, {
        "latitude": lat, "longitude": lon, "start_date": f"{C.RECORD_START}-01-01", "end_date": f"{C.RECORD_END}-12-31",
        "daily": "temperature_2m_max,temperature_2m_min,temperature_2m_mean,precipitation_sum,snowfall_sum,et0_fao_evapotranspiration",
        "models": "era5", "timezone": "Asia/Kolkata"}, retries=retries)   # single model = homogeneous 34-year record
    site = {"name": name, "lat": lat, "lon": lon, "fetched": time.strftime("%Y-%m-%d"),
            "climate": _normals_from_daily(era)}
    time.sleep(3.0)
    if projection is None:                       # heavy call (counts ~900x against the free quota)
        projection = _projection(lat, lon)
        projection["scope"] = "Computed at this exact point"
    site["projection"] = projection
    time.sleep(3.0)
    site["nasa"] = _nasa_power(lat, lon, retries)
    site["altitude_m"] = altitude if altitude else site["climate"]["era5_elevation_m"]
    if extra:
        site.update(extra)
    site["sources"] = [
        "Open-Meteo Historical Weather API (ERA5/ERA5-Land, ECMWF Copernicus) 1991-2024",
        "Open-Meteo Climate API (CMIP6: " + ", ".join(CMIP6_MODELS) + ") to 2050",
        "NASA POWER climatology (RH2M, WS2M, ALLSKY_SFC_SW_DWN)"]
    return site


def _shared_projection():
    """CMIP6 anomalies vary little across the ~100 km Kashmir Valley (model grid ~25-50 km), so the
    ensemble computed once at Srinagar is shared by every station / clicked point. This keeps downloads
    within Open-Meteo's free weighted quota."""
    path = os.path.join(C.PROCESSED_DIR, "Srinagar.json")
    if os.path.exists(path):
        pj = json.load(open(path, encoding="utf-8"))["projection"]
    else:
        pj = _projection(34.0837, 74.7973)
    pj = dict(pj)
    pj["scope"] = "Regional ensemble computed at Srinagar (34.08N, 74.80E) and applied valley-wide"
    return pj


def fetch_all_stations(force=False, log=print):
    os.makedirs(C.PROCESSED_DIR, exist_ok=True)
    base = json.load(open(C.STATIONS_BASE, encoding="utf-8"))["locations"]
    failed = []
    shared = _shared_projection()
    for name, s in base.items():
        path = os.path.join(C.PROCESSED_DIR, f"{name}.json")
        if os.path.exists(path) and not force:
            log(f"  [skip] {name} already downloaded")
            continue
        log(f"  [fetch] {name} ({s['latitude']}, {s['longitude']}) ...")
        try:
            site = fetch_site(s["latitude"], s["longitude"], name, s.get("altitude_meters"),
                              {"terrain": s.get("terrain"), "official_station": True}, projection=shared)
        except Exception as e:      # rate limit etc. - keep going, re-run later to fill gaps
            failed.append(name)
            log(f"  [FAILED] {name}: {e}  (re-run `python run.py fetch` to retry)")
            continue
        json.dump(site, open(path, "w", encoding="utf-8"))
        time.sleep(10)
    log("Done. Data saved in data/processed/" + (f"  (missing: {', '.join(failed)})" if failed else ""))


def _cache_path(lat, lon):
    return os.path.join(C.CACHE_DIR, f"{lat:.2f}_{lon:.2f}.json")


def get_custom_site(lat, lon, allow_download=True):
    """Any point in Kashmir: use cached download, download live, or fall back to nearest station."""
    os.makedirs(C.CACHE_DIR, exist_ok=True)
    path = _cache_path(lat, lon)
    if os.path.exists(path):
        return json.load(open(path, encoding="utf-8"))
    if allow_download:
        try:
            site = fetch_site(round(lat, 2), round(lon, 2), f"Custom ({lat:.2f}N, {lon:.2f}E)", projection=_shared_projection(), retries=2)
            site["terrain"] = "User-selected point (live ERA5 download)"
            json.dump(site, open(path, "w", encoding="utf-8"))
            return site
        except Exception:
            pass
    return None
