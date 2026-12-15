# Methodology - Kashmir Green Impact Simulator

## 1. Question
*If we plant N trees of species S on A hectares at a Kashmir location, how do local climate and CO2 change over months and years?*

## 2. Pipeline
```
Open-Meteo ERA5 (1991-2024) ─┐
Open-Meteo CMIP6 (to 2050) ──┼─> Site climate  ─┐
NASA POWER (RH, wind, sun) ──┘                  ├─> Baseline "no-trees" climate by month & year
                                                │
Species library (species.json) ─> site factor ──┼─> Tree growth -> biomass -> carbon -> CO2
                                                │
Canopy cover = trees x crown area / area ───────┴─> Climate effect (cooling, night warming, humidity, wind, erosion)
```

## 3. Baseline (no trees)
* `T_base(month, year) = ERA5_normal_1991-2020(month) + CMIP6_anomaly(year)`.
* CMIP6 anomaly = ensemble mean of three models, each expressed relative to *its own* 1991-2020 mean (removes model bias), smoothed with an 11-year window (removes weather noise). After 2050 it is extrapolated linearly from the 2040-2050 slope.
* The CMIP6 anomaly is computed once for the valley (Srinagar grid cell) and shared by all sites, since model grids (25-50 km) are coarser than station spacing.
* The historical ERA5 record also gives a *measured* trend (OLS slope with standard error) shown for every site.

## 4. Tree growth and carbon
1. **Site suitability** `s = f_elev x (0.35 + 0.65 x f_temp)`
   * `f_elev` = 1 inside the species' elevation range, falling linearly to 0 over 400 m outside it.
   * `f_temp = exp(-0.5 ((T_gs - T_opt)/tol)^2)` where `T_gs` is the mean temperature of months above 5 C (real ERA5 data).
2. **Biomass per tree** (Chapman-Richards sigmoid): `AGB(age) = AGB_max x s x (1 - e^(-k age))^3`.
3. **Carbon**: `C = N_alive x AGB x (1 + R:S) x 0.47`; `CO2 = C x 44/12`. `N_alive` includes initial survival and annual mortality.
4. Uncertainty envelope: biomass x0.7 / x1.3.
5. Not counted: soil carbon, litter, fruit harvest removals, fuel use - the estimate is therefore conservative for forests and optimistic for orchards where wood is pruned/burnt.

## 5. Canopy cover and microclimate
* `canopy = N_alive x pi r^2 x ramp(age) / (A x 10,000)`, capped at 100 %.
* At 100 % canopy (central values): daytime high **-3.0 C x cooling_factor**, night low **+0.4 C**, relative humidity **+8 %**, wind **-30 %**, soil-erosion cut **~75 %**.
* **Seasonal shape** of the effect uses *real monthly data*: leaf phenology of deciduous trees from monthly temperature, shortwave radiation (NASA POWER) and ET0 (ERA5). So effects peak in June-August and nearly vanish in winter for deciduous species, but persist for evergreens (Deodar, Blue Pine, Fir).
* Uncertainty envelope for climate effects: x0.5 / x1.5.

## 6. Warnings produced automatically
* Planting density above a species' sensible maximum per hectare.
* Species outside its elevation range / far from thermal optimum.
* Snow-dominated sites: reduced albedo can partly cancel cooling.

## 7. Validation done
* Unit tests (`python run.py test`): monotonicity (more trees -> more CO2, more cooling), canopy <= 100 %, units chain (kg -> t CO2), uncertainty ordering, warming over time, real data sanity (13 stations, altitude gradient, plausible trends).
* Real-data sanity: Srinagar ERA5 July mean max 27.9 C, January mean min -3.3 C - consistent with observed station climate; 34-year warming trend +0.46 +- 0.09 C/decade.

## 8. Limitations (be upfront in your presentation)
1. ERA5 is a ~30 km reanalysis - it smooths valleys and **overestimates mountain precipitation**; temperature and trends are reliable, absolute rainfall is not.
2. Cooling coefficient is an order-of-magnitude literature value; the +-50 % band shows this.
3. Effects are local (inside/near the planted block). Regional climate effects of a few thousand trees are negligible - that is itself a valuable teaching point.
4. Species parameters are approximations; replace with local forest-department yield tables for real planning.
5. CMIP6 results are projections under a high-emission pathway, not predictions.
