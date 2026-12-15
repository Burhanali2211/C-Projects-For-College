"""
Tree-planting scenario model.  Real climate data (ERA5 normals, CMIP6 projection, NASA POWER)
form the baseline; tree effects are layered on top using documented, editable coefficients.

Pipeline
  1. site_factor    : how well the species suits the site (elevation range + real growing-season temp)
  2. biomass growth : Chapman-Richards curve per tree  -> carbon -> CO2
  3. canopy cover   : trees x crown area / planted area
  4. climate effect : cooling / humidity / wind from canopy, shaped by REAL monthly solar, ET0, temperature
  5. baseline       : ERA5 normal + CMIP6 ensemble warming anomaly (no-trees world)
"""
import json
import math
from datetime import date

from . import config as C

with open(C.SPECIES_FILE, encoding="utf-8") as _f:
    _SP = json.load(_f)
SPECIES = _SP["species"]
GLOBAL = _SP["global"]

# Effect coefficients at 100 % canopy cover (central estimate) and uncertainty multipliers
COEF = {"day_cooling_c": 3.0, "night_warming_c": 0.4, "humidity_pct": 8.0, "wind_cut_pct": 30.0,
        "erosion_cut_pct": 75.0}
LOW_HIGH = {"effect": (0.5, 1.5), "biomass": (0.7, 1.3)}   # uncertainty envelope


def _clamp(x, lo=0.0, hi=1.0):
    return max(lo, min(hi, x))


def growing_season_temp(tmean_monthly):
    warm = [t for t in tmean_monthly if t > 5.0]
    return sum(warm) / len(warm) if warm else min(tmean_monthly)


def site_factor(sp, altitude_m, tmean_monthly):
    """0..1 suitability: elevation envelope x thermal optimum (real ERA5 growing-season temperature)."""
    if altitude_m < sp["elev_min"]:
        ef = _clamp(1 - (sp["elev_min"] - altitude_m) / 400.0)
    elif altitude_m > sp["elev_max"]:
        ef = _clamp(1 - (altitude_m - sp["elev_max"]) / 400.0)
    else:
        ef = 1.0
    tgs = growing_season_temp(tmean_monthly)
    tf = math.exp(-0.5 * ((tgs - sp["t_opt"]) / sp["t_tol"]) ** 2)
    return ef, tf, ef * (0.35 + 0.65 * tf), tgs


def tree_agb_kg(sp, age, site):
    """Chapman-Richards sigmoid above-ground dry biomass of one tree (kg)."""
    return sp["agb_max_kg"] * site * (1 - math.exp(-sp["growth_k"] * age)) ** 3


def baseline_anomaly(site, year):
    """Real CMIP6-ensemble warming (deg C) for `year`; linear extrapolation past 2050."""
    pj = site["projection"]
    ys, an = pj["years"], pj["temp_anomaly_c"]
    if year <= ys[-1]:
        return an[max(0, year - ys[0])], pj["precip_anomaly_pct"][max(0, year - ys[0])]
    tail = an[-11:]
    slope = (tail[-1] - tail[0]) / 10.0
    return an[-1] + slope * (year - ys[-1]), pj["precip_anomaly_pct"][-1]


def simulate(site, species, trees, area_ha, years=20, survival=0.85, annual_mortality=0.005,
             start_year=None):
    sp = SPECIES[species]
    start_year = start_year or date.today().year + 1
    cl, nasa = site["climate"], site["nasa"]
    alt = site["altitude_m"]
    ef, tf, sf, tgs = site_factor(sp, alt, cl["tmean"])
    notes = []
    max_trees = sp["max_per_ha"] * area_ha
    if trees > max_trees:
        notes.append(f"{trees:,} trees exceed the sensible maximum for {species} on {area_ha} ha "
                     f"({int(max_trees):,}); results assume that density can be supported.")
    if ef < 0.7:
        notes.append(f"{species} is outside its natural elevation range ({sp['elev_min']}-{sp['elev_max']} m); "
                     f"site suitability is only {sf * 100:.0f}%.")
    if alt > 2800 or sum(cl["snowfall_cm"]) > 150:
        notes.append("Snow-dominated site: dark tree crowns lower surface albedo in snow season, which can "
                     "partly offset winter cooling. Carbon gain is still positive but climate benefit is smaller.")
    if tf < 0.5:
        notes.append(f"Growing-season temperature ({tgs:.1f} C) is far from the optimum of {species} "
                     f"({sp['t_opt']} C); growth will be slow.")

    crown = math.pi * sp["canopy_radius_m"] ** 2
    solar = nasa["solar_kwh_m2_day"]
    smax = max(solar)
    et0 = cl["et0_mm"]
    emax = max(et0) or 1
    # phenology: share of the year a deciduous canopy actually carries leaves, from REAL monthly temperature
    leaf = [(_clamp((t - 3.0) / 12.0) if sp["kind"] == "deciduous" else 0.85) for t in cl["tmean"]]
    # month strength of tree effect: leaves x sunshine x evapotranspiration
    mstr = [leaf[i] * (0.4 + 0.6 * solar[i] / smax) * (0.5 + 0.5 * et0[i] / emax) for i in range(12)]
    mmax = max(mstr) or 1
    mstr = [m / mmax for m in mstr]

    def run(bio_mult, eff_mult):
        rows, cum_co2, prev_total = [], 0.0, 0.0
        alive0 = trees * survival
        for y in range(1, years + 1):
            age = y - 0.5
            alive = alive0 * (1 - annual_mortality) ** y
            agb = tree_agb_kg(sp, y, sf) * bio_mult
            total_c = alive * agb * (1 + GLOBAL["root_to_shoot"]) * GLOBAL["carbon_fraction"]
            stock_co2 = total_c * GLOBAL["co2_per_c"] / 1000.0           # tonnes CO2
            annual = max(0.0, stock_co2 - prev_total)
            prev_total = stock_co2
            canopy = _clamp(alive * crown * _clamp(y / (sp["years_to_maturity"] * 0.6)) ** 1.0 / (area_ha * 10000.0))
            rows.append({"year": start_year + y - 1, "n": y, "canopy_pct": round(canopy * 100, 1),
                         "co2_stock_t": round(stock_co2, 2), "co2_annual_t": round(annual, 2),
                         "cars_offset": round(annual / GLOBAL["car_tco2_per_year"], 1),
                         "alive_trees": int(alive), "_canopy": canopy})
        return rows

    central, low, high = run(1.0, 1.0), run(LOW_HIGH["biomass"][0], 1), run(LOW_HIGH["biomass"][1], 1)

    # climate effects per year / month
    cf = sp["cooling_factor"]
    yearly, monthly = [], []
    for i, row in enumerate(central):
        can = row["_canopy"]
        yr = row["year"]
        anom, panom = baseline_anomaly(site, yr)
        cool_summer = COEF["day_cooling_c"] * can * cf
        ann_cool = sum(cool_summer * m for m in mstr) / 12
        yearly.append({**{k: v for k, v in row.items() if k != "_canopy"},
                       "co2_low_t": low[i]["co2_stock_t"], "co2_high_t": high[i]["co2_stock_t"],
                       "baseline_temp_c": round(sum(cl["tmean"]) / 12 + anom, 2),
                       "tree_temp_c": round(sum(cl["tmean"]) / 12 + anom + 0.5 * (-ann_cool + COEF["night_warming_c"] * can), 2),
                       "peak_cooling_c": round(-cool_summer, 2),
                       "cooling_low_c": round(-cool_summer * LOW_HIGH["effect"][0], 2),
                       "cooling_high_c": round(-cool_summer * LOW_HIGH["effect"][1], 2),
                       "humidity_gain_pct": round(COEF["humidity_pct"] * can, 1),
                       "wind_cut_pct": round(COEF["wind_cut_pct"] * can, 1),
                       "erosion_cut_pct": round(COEF["erosion_cut_pct"] * _clamp(can * 1.3), 1),
                       "warming_offset_pct": round(min(100.0, 100 * cool_summer / anom), 1) if anom > 0.05 else None})
        for m in range(12):
            d_hi = cool_summer * mstr[m]
            d_lo = -COEF["night_warming_c"] * can
            rh = nasa["rh_pct"][m]
            monthly.append({
                "date": f"{yr}-{m + 1:02d}", "year": yr, "month": C.MONTHS[m],
                "base_tmax": round(cl["tmax"][m] + anom, 2), "tree_tmax": round(cl["tmax"][m] + anom - d_hi, 2),
                "base_tmin": round(cl["tmin"][m] + anom, 2), "tree_tmin": round(cl["tmin"][m] + anom - d_lo, 2),
                "base_rh": round(rh, 1), "tree_rh": round(min(100, rh + COEF["humidity_pct"] * can * mstr[m]), 1),
                "base_precip_mm": round(cl["precip_mm"][m] * (1 + panom / 100), 1)})
    last = yearly[-1]
    summary = {
        "species": species, "scientific": sp["scientific"], "trees": trees, "area_ha": area_ha, "years": years,
        "start_year": start_year, "survival": survival, "site_suitability_pct": round(sf * 100),
        "elev_fit_pct": round(ef * 100), "thermal_fit_pct": round(tf * 100), "growing_season_temp_c": round(tgs, 1),
        "final_canopy_pct": last["canopy_pct"], "total_co2_t": last["co2_stock_t"],
        "co2_range_t": [last["co2_low_t"], last["co2_high_t"]],
        "co2_per_tree_kg": round(last["co2_stock_t"] * 1000 / trees, 1) if trees else 0,
        "peak_cooling_c": last["peak_cooling_c"], "cooling_range_c": [last["cooling_high_c"], last["cooling_low_c"]],
        "cars_equivalent": round(last["co2_stock_t"] / GLOBAL["car_tco2_per_year"] / years, 1),
        "baseline_warming_c": round(baseline_anomaly(site, start_year + years - 1)[0], 2),
        "warming_offset_pct": last["warming_offset_pct"], "notes": notes}
    return {"site": {"name": site["name"], "lat": site["lat"], "lon": site["lon"], "altitude_m": alt,
                     "terrain": site.get("terrain", ""), "trend_c_per_decade": cl["trend"]["temp_c_per_decade"],
                     "sources": site["sources"]},
            "summary": summary, "yearly": yearly, "monthly": monthly}
