"""Zero-dependency web server: static dashboard + JSON API.   python run.py serve"""
import json
import os
import mimetypes
import urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from . import config as C, model, sites, fetch, export


def _num(q, key, default, cast=float, lo=None, hi=None):
    try:
        v = cast(q.get(key, [default])[0])
    except (ValueError, TypeError):
        v = default
    if lo is not None:
        v = max(lo, v)
    if hi is not None:
        v = min(hi, v)
    return v


def resolve_site(q):
    """station=Name  OR  lat/lon (custom point)."""
    name = q.get("station", [None])[0]
    if name:
        return sites.load_station(name), None
    lat, lon = _num(q, "lat", 34.08), _num(q, "lon", 74.8)
    b = C.BBOX
    if not (b["lat_min"] <= lat <= b["lat_max"] and b["lon_min"] <= lon <= b["lon_max"]):
        raise ValueError("Point is outside the Kashmir region covered by the map.")
    site = fetch.get_custom_site(lat, lon)
    if site:
        return site, None
    near, km = sites.nearest_station(lat, lon)
    return near, f"Live download unavailable - using nearest station {near['name']} ({km} km away)."


def run_scenario(q):
    site, warn = resolve_site(q)
    species = q.get("species", ["Apple"])[0]
    if species not in model.SPECIES:
        raise ValueError(f"Unknown species {species}")
    res = model.simulate(
        site, species,
        trees=_num(q, "trees", 10000, int, 1, 5_000_000), area_ha=_num(q, "area", 50.0, float, 0.1, 100000),
        years=_num(q, "years", 20, int, 1, 60), survival=_num(q, "survival", 0.85, float, 0.1, 1.0),
        annual_mortality=_num(q, "mortality", 0.005, float, 0, 0.1),
        start_year=_num(q, "start", 0, int) or None)
    if warn:
        res["summary"]["notes"].insert(0, warn)
    return res


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def _send(self, code, body, ctype="application/json", extra=None):
        data = body if isinstance(body, bytes) else body.encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", ctype + "; charset=utf-8" if ctype.startswith("text") or ctype == "application/json" else ctype)
        self.send_header("Content-Length", str(len(data)))
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        u = urllib.parse.urlparse(self.path)
        q = urllib.parse.parse_qs(u.query)
        try:
            if u.path == "/api/stations":
                return self._send(200, json.dumps(sites.list_stations()))
            if u.path == "/api/species":
                return self._send(200, json.dumps({"species": model.SPECIES, "global": model.GLOBAL, "coef": model.COEF}))
            if u.path == "/api/site":
                site, warn = resolve_site(q)
                return self._send(200, json.dumps({"site": site, "warning": warn}))
            if u.path == "/api/simulate":
                return self._send(200, json.dumps(run_scenario(q)))
            if u.path == "/api/export.csv":
                return self._send(200, export.to_csv(run_scenario(q)), "text/csv",
                                  {"Content-Disposition": "attachment; filename=kashmir_green_impact.csv"})
            if u.path == "/api/report":
                return self._send(200, export.to_html(run_scenario(q)), "text/html")
            if u.path == "/api/kashmir":
                return self._send(200, json.dumps(export.kashmir_wide(
                    q.get("species", ["Apple"])[0], _num(q, "trees", 5000, int, 1, 1_000_000),
                    _num(q, "area", 50.0, float, 0.1, 100000), _num(q, "years", 20, int, 1, 60))))
            rel = "index.html" if u.path in ("/", "") else u.path.lstrip("/")
            path = os.path.normpath(os.path.join(C.WEB_DIR, rel))
            if not path.startswith(C.WEB_DIR) or not os.path.isfile(path):
                return self._send(404, json.dumps({"error": "not found"}))
            with open(path, "rb") as f:
                self._send(200, f.read(), mimetypes.guess_type(path)[0] or "application/octet-stream")
        except (ValueError, KeyError) as e:
            self._send(400, json.dumps({"error": str(e)}))
        except Exception as e:  # keep the server alive
            self._send(500, json.dumps({"error": f"{type(e).__name__}: {e}"}))


def serve(port=8765, open_browser=True):
    srv = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    url = f"http://127.0.0.1:{port}/"
    print(f"Kashmir Green Impact Simulator running at {url}   (Ctrl+C to stop)")
    if open_browser:
        import webbrowser
        webbrowser.open(url)
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")
