# Data sources & provenance

## A. Real, downloaded data (fetched by `python run.py fetch`, stored in `data/processed/`)

| Data | Provider / dataset | Used for |
|---|---|---|
| Daily max/min/mean temperature, precipitation, snowfall, FAO-56 reference evapotranspiration, 1991-2024 | **Open-Meteo Historical Weather API**, model `era5` (ECMWF ERA5 reanalysis, Copernicus C3S) - https://open-meteo.com/en/docs/historical-weather-api | 1991-2020 monthly normals (WMO standard normal), 34-year warming trend (OLS), growing-season temperature, seasonal shape of tree effects |
| Daily temperature & precipitation 1991-2050 from 3 CMIP6 models (MPI_ESM1_2_XR, EC_Earth3P_HR, MRI_AGCM3_2_S) | **Open-Meteo Climate API** (CMIP6 HighResMIP, HighResMIP runs; the model *anomalies* are used, not absolute values) - https://open-meteo.com/en/docs/climate-api | Projected warming anomaly (vs the model's own 1991-2020) added to the ERA5 baseline -> the "no-trees future". **Computed once at Srinagar and shared by all stations and clicked points** (model grid 25-50 km; anomalies vary little across the valley; also keeps downloads inside the free API quota) |
| Monthly climatology of relative humidity (RH2M), wind (WS2M), solar radiation (ALLSKY_SFC_SW_DWN) | **NASA POWER** Climatology API - https://power.larc.nasa.gov/ | Humidity baseline, wind, sunshine weighting of the tree cooling effect |
| Station names, coordinates, altitudes | `data/stations_base.json` (from the earlier Kashmir Weather Predictor) | 13 stations: 10 districts + Gulmarg, Pahalgam, Sonamarg |

Any custom point clicked on the map is downloaded live from the same three APIs and cached in `data/cache/`.

## B. Published constants (global parameters)

| Constant | Value | Source |
|---|---|---|
| Carbon fraction of dry woody biomass | 0.47 | IPCC (2006) *Guidelines for National GHG Inventories*, Vol. 4 (AFOLU), Ch. 4 |
| Root-to-shoot ratio | 0.24 | IPCC (2006) Vol. 4 (AFOLU) default root-to-shoot ratios for forests - a typical default for temperate forest; **verify the exact table value for your forest type before publication** |
| CO2 / C molar mass ratio | 44/12 = 3.667 | Chemistry |
| Average passenger car | 4.6 t CO2 / year | US EPA, "Greenhouse Gas Emissions from a Typical Passenger Vehicle" |
| Canopy cooling at 100 % cover | ~3 C daytime (order of magnitude; +-50 % envelope used) | Consistent in magnitude with Ziter et al. (2019) *PNAS* 116(15), doi:10.1073/pnas.1817561116 (shows that tree canopy cover cools summer daytime air temperature). The paper's existence/DOI was verified via Crossref; the 3 C-at-full-cover coefficient is a modelling assumption of this project, not a number quoted from the paper - hence the +-50 % uncertainty band. |
| Allometric background | Chave et al. (2014) *Global Change Biology* 20(10), doi:10.1111/gcb.12629 | Justifies biomass growing as a saturating function of size |
| Himalayan forest carbon context | Dar & Sundarapandian (2014) *Forest Research* 3:114, doi:10.4172/2168-9776.1000114 ; Pandey et al. (2022) *Vegetos*, doi:10.1007/s42535-022-00503-2 | Order-of-magnitude check of stock values |

## C. Modelling assumptions (editable)

`data/species.json` holds per-species parameters (maximum above-ground biomass, growth rate, canopy size, elevation range, thermal optimum, cooling factor). These are **literature-informed approximations**, not measurements; they are exposed so a student/forester can replace them with local measurements. Every parameter and the reasoning is explained in `docs/METHODOLOGY.md`.

> Honest limitation: this is a scenario / what-if tool, not a regional climate model. It estimates *local microclimate* and *carbon storage*; it cannot predict regional rainfall changes or monsoon/western-disturbance behaviour.
