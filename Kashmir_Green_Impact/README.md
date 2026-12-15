# Kashmir Tree-Planting Impact Model

Pick **any place in Kashmir**, choose a **tree species**, set **how many trees / how many hectares / how many years**, and see how the **local climate (temperature, humidity, wind), erosion and CO2** change - **year by year and month by month** - on top of **real climate data** (ERA5 reanalysis 1991-2024, CMIP6 projections to 2050, NASA POWER).

*Capstone project by Burhan Ali - follows on from the Kashmir Weather Predictor.*

## Quick start (no pip installs - Python 3.8+)
```bash
cd Kashmir_Green_Impact
python run.py serve          # opens the dashboard at http://127.0.0.1:8765
```
Real data for the 13 stations is already downloaded in `data/processed/`. To refresh it from the internet: `python run.py fetch --force`.

Other commands
```bash
python run.py simulate --station Gulmarg --species Deodar --trees 20000 --area 100 --years 40
python run.py kashmir  --species Walnut --trees 5000          # all 13 stations
python run.py test                                           # unit tests
```

## Features
| Feature | Description |
|---|---|
| Interactive map | 13 stations + click **any custom point** (its real climate is downloaded live and cached) |
| 10 Kashmir species | Deodar, Blue Pine, Fir, Birch, Walnut, Chinar, Willow, Poplar, Apple, Almond - editable library |
| Climate over the years | Real baseline + CMIP6 warming vs. with-trees, with uncertainty band |
| Month by month | Slide through time; highs, lows, humidity, precipitation per month |
| CO2 & canopy | Cumulative and annual CO2, cars-equivalent, canopy %, erosion cut, uncertainty range |
| Real site data | ERA5 normals, measured warming trend (+/- stderr), CMIP6 curve, NASA humidity/wind/sun |
| Kashmir-wide plan | Same trees spread across all stations - shows altitude-dependent suitability |
| Compare | Save scenarios and compare (apple vs walnut, Srinagar vs Gulmarg…) |
| Export | CSV and printable HTML report |
| Smart warnings | Wrong elevation, over-dense planting, snow-albedo effect |

## Project layout
```
Kashmir_Green_Impact/
├── run.py                # CLI: fetch | serve | simulate | kashmir | test
├── kgi/                  # python package
│   ├── fetch.py          #   downloads real data (Open-Meteo ERA5 + CMIP6, NASA POWER)
│   ├── model.py          #   growth -> carbon -> canopy -> climate effects
│   ├── sites.py  stats.py  export.py  server.py  config.py
├── web/                  # dashboard (index.html, app.js, style.css - no libraries)
├── data/
│   ├── processed/        #   13 downloaded station datasets (JSON)
│   ├── cache/            #   custom points downloaded on demand
│   ├── species.json      #   tree parameter library
│   ├── stations_base.json
│   └── SOURCES.md        #   every data source & constant, with citations
├── docs/METHODOLOGY.md   # equations, assumptions, validation, limitations
├── tests/test_model.py
└── outputs/
```

## Honest scope
Scenario tool, not a regional climate model: it estimates **local microclimate and carbon storage** from real baselines. See `docs/METHODOLOGY.md` section 8 for limitations.
