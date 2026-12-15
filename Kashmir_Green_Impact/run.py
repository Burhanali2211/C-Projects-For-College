#!/usr/bin/env python3
"""Kashmir Green Impact Simulator - command line entry point.

  python run.py fetch            download real climate data for the 13 stations (once, ~15 min if rate-limited)
  python run.py serve            launch the interactive dashboard in your browser
  python run.py simulate         quick terminal scenario  (--station --species --trees --area --years)
  python run.py kashmir          valley-wide plan across all 13 stations
  python run.py test             run the unit tests
"""
import argparse
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kgi import config as C, model, sites, fetch, export, server  # noqa: E402


def cmd_simulate(a):
    res = model.simulate(sites.load_station(a.station), a.species, a.trees, a.area, a.years)
    s = res["summary"]
    print(f"\n{'=' * 78}\n KASHMIR GREEN IMPACT - {res['site']['name']} ({res['site']['altitude_m']} m)  |  {a.species} ({s['scientific']})")
    print(f" {a.trees:,} trees on {a.area} ha for {a.years} yr | site suitability {s['site_suitability_pct']}% | warming already in data: "
          f"{res['site']['trend_c_per_decade']:+} C/decade\n{'=' * 78}")
    print(f" {'Year':<6}{'Canopy':>8}{'Peak cooling':>14}{'Humidity':>10}{'CO2 stock t':>13}{'CO2/yr t':>10}{'Baseline T':>12}{'With trees':>12}")
    step = max(1, a.years // 12)
    for y in res["yearly"]:
        if y["n"] % step == 0 or y["n"] in (1, a.years):
            print(f" {y['year']:<6}{y['canopy_pct']:>7.1f}%{y['peak_cooling_c']:>+12.2f} C{y['humidity_gain_pct']:>+8.1f}%"
                  f"{y['co2_stock_t']:>13,.1f}{y['co2_annual_t']:>10,.1f}{y['baseline_temp_c']:>10.2f} C{y['tree_temp_c']:>10.2f} C")
    print(f"\n TOTAL CO2 stored: {s['total_co2_t']:,} t  (range {s['co2_range_t'][0]:,} - {s['co2_range_t'][1]:,})  = {s['cars_equivalent']} cars/yr")
    print(f" Peak summer cooling {s['peak_cooling_c']} C (range {s['cooling_range_c'][0]} to {s['cooling_range_c'][1]}); baseline warming by end {s['baseline_warming_c']:+} C")
    for n in s["notes"]:
        print(" ! " + n)
    print("=" * 78)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)
    f = sub.add_parser("fetch"); f.add_argument("--force", action="store_true")
    s = sub.add_parser("serve"); s.add_argument("--port", type=int, default=8765); s.add_argument("--no-browser", action="store_true")
    m = sub.add_parser("simulate")
    m.add_argument("--station", default="Srinagar"); m.add_argument("--species", default="Apple")
    m.add_argument("--trees", type=int, default=10000); m.add_argument("--area", type=float, default=50)
    m.add_argument("--years", type=int, default=20)
    k = sub.add_parser("kashmir"); k.add_argument("--species", default="Apple"); k.add_argument("--trees", type=int, default=5000)
    k.add_argument("--area", type=float, default=50); k.add_argument("--years", type=int, default=20)
    sub.add_parser("test")
    a = p.parse_args()
    if a.cmd == "fetch":
        fetch.fetch_all_stations(force=a.force)
    elif a.cmd == "serve":
        server.serve(a.port, not a.no_browser)
    elif a.cmd == "simulate":
        cmd_simulate(a)
    elif a.cmd == "kashmir":
        r = export.kashmir_wide(a.species, a.trees, a.area, a.years)
        print(f"\nKASHMIR-WIDE: {a.trees:,} {a.species} x 13 stations, {a.years} yr")
        for x in r["stations"]:
            print(f" {x['station']:<11}{x['altitude_m']:>6} m  suit {x['suitability_pct']:>3}%  canopy {x['canopy_pct']:>5}%  cool {x['peak_cooling_c']:>+6} C  CO2 {x['co2_t']:>10,} t")
        print(f"\n TOTAL {r['total_trees']:,} trees -> {r['total_co2_t']:,} t CO2, mean peak cooling {r['avg_cooling_c']} C")
    elif a.cmd == "test":
        unittest.main(module=None, argv=["x", "discover", "-s", os.path.join(C.ROOT, "tests")], exit=True)


if __name__ == "__main__":
    main()
