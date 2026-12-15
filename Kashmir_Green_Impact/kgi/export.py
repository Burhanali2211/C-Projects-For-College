"""CSV / standalone-HTML exports and the Kashmir-wide planner."""
import csv
import io
import json
from datetime import datetime

from . import model, sites


def to_csv(res):
    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(["# Kashmir Green Impact scenario", res["site"]["name"], res["summary"]["species"],
                f"{res['summary']['trees']} trees", f"{res['summary']['area_ha']} ha"])
    ys = res["yearly"]
    w.writerow(list(ys[0].keys()))
    for r in ys:
        w.writerow(list(r.values()))
    w.writerow([])
    ms = res["monthly"]
    w.writerow(list(ms[0].keys()))
    for r in ms:
        w.writerow(list(r.values()))
    return buf.getvalue()


def kashmir_wide(species, trees_each, area_each, years):
    rows, tot_co2, tot_cool = [], 0.0, 0.0
    for s in sites.list_stations():
        res = model.simulate(sites.load_station(s["name"]), species, trees_each, area_each, years)
        sm = res["summary"]
        rows.append({"station": s["name"], "altitude_m": s["altitude_m"], "suitability_pct": sm["site_suitability_pct"],
                     "canopy_pct": sm["final_canopy_pct"], "peak_cooling_c": sm["peak_cooling_c"],
                     "co2_t": sm["total_co2_t"]})
        tot_co2 += sm["total_co2_t"]
        tot_cool += sm["peak_cooling_c"]
    n = len(rows)
    return {"species": species, "trees_each": trees_each, "stations": rows, "total_trees": trees_each * n,
            "total_co2_t": round(tot_co2, 1), "avg_cooling_c": round(tot_cool / n, 2), "years": years}


def to_html(res):
    """Self-contained printable report (data embedded as JSON, chart drawn in-page)."""
    sm = res["summary"]
    rows = "".join(
        f"<tr><td>{y['year']}</td><td>{y['canopy_pct']}%</td><td>{y['peak_cooling_c']:+} &deg;C</td>"
        f"<td>{y['humidity_gain_pct']:+}%</td><td>{y['co2_stock_t']:,}</td><td>{y['co2_annual_t']:,}</td></tr>"
        for y in res["yearly"])
    notes = "".join(f"<li>{n}</li>" for n in sm["notes"]) or "<li>No site warnings.</li>"
    srcs = "".join(f"<li>{s}</li>" for s in res["site"]["sources"])
    ys = res["yearly"]
    W, H, L, R, T, B = 760, 260, 52, 90, 16, 30
    lo = min(min(y["baseline_temp_c"], y["tree_temp_c"]) for y in ys) - 0.3
    hi = max(max(y["baseline_temp_c"], y["tree_temp_c"]) for y in ys) + 0.3
    X = lambda i: L + i * (W - L - R) / max(1, len(ys) - 1)
    Y = lambda v: T + (hi - v) / (hi - lo) * (H - T - B)
    pb = " ".join(f"{X(i):.1f},{Y(y['baseline_temp_c']):.1f}" for i, y in enumerate(ys))
    pt = " ".join(f"{X(i):.1f},{Y(y['tree_temp_c']):.1f}" for i, y in enumerate(ys))
    gap = pb + " " + " ".join(f"{X(i):.1f},{Y(y['tree_temp_c']):.1f}" for i, y in reversed(list(enumerate(ys))))
    grid = "".join(f'<line x1="{L}" x2="{W-R}" y1="{Y(v):.1f}" y2="{Y(v):.1f}" stroke="#e4e2dc"/><text x="{L-7}" y="{Y(v)+4:.1f}" text-anchor="end" font-size="11" fill="#6a6a66">{v:.1f}</text>'
                   for v in [lo + (hi - lo) * k / 4 for k in range(5)])
    xl = "".join(f'<text x="{X(i):.1f}" y="{H-9}" text-anchor="middle" font-size="11" fill="#6a6a66">{ys[i]["year"]}</text>' for i in range(0, len(ys), max(1, len(ys) // 8)))
    chart = (f'<svg viewBox="0 0 {W} {H}" style="width:100%">{grid}{xl}<polygon points="{gap}" fill="#1d5a73" opacity=".2"/>'
             f'<polyline points="{pb}" fill="none" stroke="#a1432e" stroke-width="2"/><polyline points="{pt}" fill="none" stroke="#1d5a73" stroke-width="2"/>'
             f'<text x="{W-R+6}" y="{Y(ys[-1]["baseline_temp_c"])-2:.1f}" font-size="12" font-weight="600" fill="#a1432e">No trees</text>'
             f'<text x="{W-R+6}" y="{Y(ys[-1]["tree_temp_c"])+12:.1f}" font-size="12" font-weight="600" fill="#1d5a73">With trees</text></svg>')
    return f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Tree-planting impact report - {res['site']['name']}</title>
<style>body{{font:14px/1.55 'Segoe UI',Arial,sans-serif;max-width:900px;margin:32px auto;color:#1c1c1a;padding:0 20px;background:#fbfaf7}}
h1{{font:600 24px Georgia,serif;margin:0 0 4px}}h2{{font:600 17px Georgia,serif;margin:26px 0 6px}}.sub{{color:#6a6a66;font-size:13px}}
.k{{display:grid;grid-template-columns:repeat(4,1fr);border-top:2px solid #1c1c1a;border-bottom:1px solid #d8d6d0;margin:18px 0}}
.k div{{padding:10px 12px 10px 0}}.k small{{display:block;font-size:11px;text-transform:uppercase;letter-spacing:.07em;color:#6a6a66}}.k b{{font:600 28px Georgia,serif}}
table{{width:100%;border-collapse:collapse;font-size:13px}}th{{text-align:right;font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:#6a6a66;border-bottom:1px solid #1c1c1a;padding:5px 8px}}
td{{text-align:right;padding:4px 8px;border-bottom:1px solid #efede8}}th:first-child,td:first-child{{text-align:left;padding-left:0}}
.note{{border-left:3px solid #a1432e;padding-left:10px;margin:6px 0;color:#4a3b36}}</style></head><body>
<div class="sub">Climate &amp; carbon scenario report &middot; generated {datetime.now():%Y-%m-%d}</div>
<h1>{sm['trees']:,} {sm['species']} trees at {res['site']['name']}</h1>
<div class="sub"><i>{sm['scientific']}</i> &middot; {sm['area_ha']:,} ha &middot; {res['site']['altitude_m']:,} m &middot; {sm['years']} years from {sm['start_year']} &middot; survival {int(sm['survival']*100)}%</div>
<div class="k"><div><small>CO&#8322; stored</small><b>{sm['total_co2_t']:,} t</b><br><small>range {sm['co2_range_t'][0]:,} &ndash; {sm['co2_range_t'][1]:,}</small></div>
<div><small>Peak summer cooling</small><b>{sm['peak_cooling_c']:+} &deg;C</b></div><div><small>Canopy cover</small><b>{sm['final_canopy_pct']}%</b></div>
<div><small>Background warming</small><b>{sm['baseline_warming_c']:+} &deg;C</b><br><small>CMIP6 vs 1991&ndash;2020</small></div></div>
<h2>Annual mean temperature</h2>{chart}
<h2>Year by year</h2><table><tr><th>Year</th><th>Canopy</th><th>Peak cooling</th><th>Humidity</th><th>CO&#8322; stock (t)</th><th>CO&#8322; per year (t)</th></tr>{rows}</table>
<h2>Warnings</h2>{''.join(f'<p class="note">{n}</p>' for n in sm['notes']) or '<p class="sub">None.</p>'}
<h2>Data sources</h2><ul>{srcs}</ul>
<p class="sub">Scenario estimates built from real climate baselines and literature-based tree coefficients; not a forecast. See docs/METHODOLOGY.md.</p></body></html>"""
