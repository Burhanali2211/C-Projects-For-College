import json
import math
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from kgi import model, sites, stats  # noqa: E402


def fake_site(alt=1600):
    t = [-1, 1, 6, 11, 16, 20, 22, 21, 18, 12, 6, 1]
    return {"name": "T", "lat": 34, "lon": 74, "altitude_m": alt, "sources": [], "terrain": "",
            "climate": {"tmean": t, "tmax": [x + 6 for x in t], "tmin": [x - 6 for x in t], "precip_mm": [100] * 12,
                        "snowfall_cm": [10] * 12, "et0_mm": [20, 30, 60, 90, 120, 140, 150, 130, 100, 60, 30, 20],
                        "trend": {"temp_c_per_decade": 0.3}},
            "nasa": {"rh_pct": [60] * 12, "wind_ms": [2] * 12, "solar_kwh_m2_day": [3, 4, 5, 6, 7, 8, 8, 7, 6, 5, 4, 3]},
            "projection": {"years": list(range(1991, 2051)), "temp_anomaly_c": [i * 0.03 for i in range(60)],
                           "precip_anomaly_pct": [0] * 60}}


class ModelTests(unittest.TestCase):
    def test_more_trees_more_co2_and_cooling(self):
        a = model.simulate(fake_site(), "Apple", 1000, 50, 20)["summary"]
        b = model.simulate(fake_site(), "Apple", 5000, 50, 20)["summary"]
        self.assertGreater(b["total_co2_t"], a["total_co2_t"])
        self.assertLess(b["peak_cooling_c"], a["peak_cooling_c"])      # more negative = cooler

    def test_zero_effect_scales_with_canopy(self):
        r = model.simulate(fake_site(), "Willow", 100, 1000, 10)
        self.assertLess(abs(r["summary"]["peak_cooling_c"]), 0.05)

    def test_canopy_never_exceeds_100(self):
        r = model.simulate(fake_site(), "Poplar", 1_000_000, 1, 30)
        self.assertTrue(all(y["canopy_pct"] <= 100 for y in r["yearly"]))
        self.assertGreaterEqual(r["summary"]["peak_cooling_c"], -3.0 * 1.3)

    def test_wrong_elevation_lowers_suitability(self):
        good = model.simulate(fake_site(1800), "Deodar", 1000, 5, 10)["summary"]["site_suitability_pct"]
        bad = model.simulate(fake_site(3600), "Deodar", 1000, 5, 10)["summary"]["site_suitability_pct"]
        self.assertGreater(good, bad)

    def test_co2_unit_chain(self):
        # one tree, one year of the formula: biomass*(1+0.24)*0.47*3.667/1000 tonnes
        sp = model.SPECIES["Apple"]
        agb = model.tree_agb_kg(sp, 5, 1.0)
        expect = agb * 1.24 * 0.47 * 3.667 / 1000
        got = model.simulate(fake_site(), "Apple", 1, 1, 5, survival=1.0, annual_mortality=0)["yearly"][-1]["co2_stock_t"]
        self.assertAlmostEqual(got, expect, places=2)

    def test_uncertainty_band_ordered(self):
        s = model.simulate(fake_site(), "Walnut", 500, 10, 30)["summary"]
        self.assertLess(s["co2_range_t"][0], s["total_co2_t"])
        self.assertGreater(s["co2_range_t"][1], s["total_co2_t"])

    def test_baseline_warms_over_time(self):
        r = model.simulate(fake_site(), "Apple", 100, 10, 20, start_year=2025)
        self.assertGreater(r["yearly"][-1]["baseline_temp_c"], r["yearly"][0]["baseline_temp_c"])

    def test_monthly_rows(self):
        r = model.simulate(fake_site(), "Apple", 100, 10, 7)
        self.assertEqual(len(r["monthly"]), 12 * 7)
        self.assertTrue(all(m["tree_tmax"] <= m["base_tmax"] + 1e-9 for m in r["monthly"]))

    def test_ols(self):
        slope, _ = stats.ols_slope([0, 1, 2, 3, 4], [1, 3, 5, 7, 9])
        self.assertAlmostEqual(slope, 2.0)


class DataTests(unittest.TestCase):
    def test_real_stations_downloaded(self):
        st = sites.list_stations()
        if len(st) < 13:
            self.skipTest(f"only {len(st)}/13 stations downloaded - run `python run.py fetch` to finish")
        self.assertEqual(len(st), 13)
        for s in st:
            d = sites.load_station(s["name"])
            self.assertEqual(len(d["climate"]["tmean"]), 12)
            # sanity: warm months warmer than cold months, plausible warming trend
            self.assertGreater(max(d["climate"]["tmean"]), min(d["climate"]["tmean"]) + 10)
            self.assertTrue(-0.5 < d["climate"]["trend"]["temp_c_per_decade"] < 1.5)

    def test_higher_station_colder(self):
        try:
            a, b = sites.load_station("Srinagar"), sites.load_station("Sonamarg")
        except KeyError:
            self.skipTest("data not downloaded")
        self.assertLess(sum(b["climate"]["tmean"]), sum(a["climate"]["tmean"]))


if __name__ == "__main__":
    unittest.main()
