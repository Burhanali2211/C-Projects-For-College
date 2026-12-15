# Kashmir Weather Prediction & Advisory System (v2.0)
**College Submission Project | Online & 100% Offline Dual-Mode Python Engine**

A specialized Python weather forecasting and advisory tool built for the **Kashmir Valley**. It runs with **zero external `pip` dependencies** and works both **online** (Open-Meteo API) and **100% offline** (using atmospheric lapse rate, wind chill, and 12-month Kashmir climatology).

## Features
- **13 Kashmir Stations:** All 10 Kashmir districts (`Srinagar`, `Pulwama`, `Shopian`, `Anantnag`, `Kulgam`, `Budgam`, `Baramulla`, `Kupwara`, `Ganderbal`, `Bandipora`) plus `Gulmarg`, `Pahalgam`, and `Sonamarg`.
- **7-Day Forecast + ASCII Temperature Bars:** Prints daily High/Low °C, rain/snow %, and visual ASCII bars right in the terminal.
- **All-13-Station Comparison Table:** Compares altitude, temperature, wind chill, snow risk, and rain/snow phase across Kashmir at once.
- **HTML Visual Report Exporter:** Generates `kashmir_forecast_report.html` with an embedded SVG 7-day temperature chart.
- **Kashmir Safety & Farming Advisories:** Snow-chain alerts, pipe freeze warnings, apple spring frost alerts, and NH-44 highway notes.

- **Green Impact Simulator (NEW):** Pick a station, tree species (Apple, Walnut, Chinar, Deodar...), number of trees, planting area and years. See how canopy cover, summer temperature, humidity, soil erosion and CO2 capture change month-by-month and year-by-year, change the values and re-run, run a Kashmir-wide 13-station plan, and export an HTML report. Menu option 18, or `python weather_predictor.py --green`.

## How to Run
```bash
cd Kashmir_Weather_Predictor
python weather_predictor.py
```
For a quick non-interactive demo:
```bash
python weather_predictor.py --demo
```

## Files
- `weather_predictor.py` — Main Python application
- `offline_kashmir_data.json` — Offline station coordinates, altitudes, and Kashmir's 6 traditional seasons
- `Kashmir_Weather_Predictor_College_Report.docx` — Complete college submission report & viva Q&A
- `kashmir_forecast_report.html` — Exported visual HTML forecast report
