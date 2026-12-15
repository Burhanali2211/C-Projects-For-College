# Presentation Script: Kashmir Tree-Planting Impact Model
**Demo:** Srinagar · Apple vs Deodar · 10,000 trees · 50 ha · 25 years · about 6–7 minutes

**Before you start:** run `python run.py serve`, open the page, set the inputs above, and keep the Srinagar station selected.

---

## 1. The question (30 s)
> "Everyone says planting trees helps the climate. We wanted to put numbers on it for Kashmir: if we plant a given number of trees of a given species in a given place, how much CO₂ do they store, and how much cooler does it get, month by month and year by year?"

## 2. Why it is based on real data (45 s)
Point to the header line and the **Site climate record** tab.
> "We didn't invent the climate. For Srinagar we downloaded 34 years of ERA5 reanalysis data from ECMWF. It shows measured warming of about **+0.46 °C per decade**. Future warming comes from three CMIP6 climate models. Humidity, wind and sunshine come from NASA POWER."

Show the **climate stripes**: "Each stripe is one year. It gets redder over time."

## 3. Pick the area and the trees (45 s)
Click Srinagar on the map, then show the sliders.
> "You choose any place on the map, the species, the number of trees, the hectares and the number of years. The model works out how well that species suits the place using the real growing-season temperature, so a tree planted at the wrong altitude grows badly and the tool warns you."

## 4. Result: Apple (1 min)
Read the sentence at the top of the page.
> "10,000 apple trees on 50 hectares store about **2,200 tonnes of CO₂** in 25 years, with a range of 1,560 to 2,900 tonnes. Inside the orchard, summer highs drop by about **1 °C**."

Open **Temperature over time**: "The shaded gap is the temperature difference the trees make. The band is our uncertainty."
Open **Month by month**, drag the year slider: "The effect is strongest in summer, when leaves, sunshine and evaporation peak, and almost zero in winter."

## 5. Result: Deodar (1 min)
Press **Save for comparison**, switch species to Deodar, press **Save** again, then open **Compare**.
> "Same trees, same land, same years. Deodar stores about **8,300 tonnes**, roughly 3.7 times more, and cools by up to 3 °C, because it grows into a large evergreen with a wide crown. Apple trees stay small and are pruned. The choice of species matters more than people expect."

## 6. Beyond one place (30 s)
Open **All stations**. > "The same planting behaves differently at each station because altitude changes temperature, and temperature controls growth."

## 7. Honest limits (1 min)
Open **Method & sources**.
> "This is a scenario model, not a weather forecast. Three limits:
> 1. The cooling effect is local, inside the planted area. A few thousand trees will not change Kashmir's regional climate.
> 2. The cooling size and species numbers come from published literature and are approximations. That's why every result shows a range.
> 3. The reanalysis data over-estimates mountain rainfall, so we use temperature and trends, not absolute rainfall."

## 8. Close (20 s)
> "The tool lets anyone, such as a farmer, a forest officer or a student, test a planting plan before spending money, using real Kashmir climate data."

---

## Likely questions and honest answers

| Question | Answer |
|---|---|
| **Is the data real?** | Yes. Climate data is downloaded from ERA5, CMIP6 and NASA POWER (see `data/SOURCES.md`). The tree numbers are literature-based assumptions, and the tool says so. |
| **Why is the cooling about −3 °C at full canopy?** | It's an order-of-magnitude value consistent with research such as Ziter et al. (2019, PNAS). It is our assumption, not a number taken from that paper, so we show ±50%. |
| **Deodar cools more than apple. Is that realistic?** | The direction is realistic. The size is an upper-end estimate because the model uses open-grown crown sizes. In a dense stand crowns are smaller. Use the apple result as the conservative case. |
| **Does planting trees stop climate change?** | No. In the Apple run the trees offset only part of the local warming. They help locally and store carbon, but cutting emissions matters far more. |
| **Why is rainfall not predicted?** | Local tree effects on rainfall are not reliably modelled at this scale. We show baseline rainfall only. |
| **Is the warming projection measured at each station?** | The ERA5 history (34 years) is downloaded for every station. The CMIP6 warming projection is computed once for the valley and shared, because model grids are 25-50 km and the anomaly barely varies across the valley. |
| **How do you know the model works?** | It has 11 automated tests (monotonicity, unit chain, bounds) and a sanity check against Srinagar's known climate: July highs about 28 °C and January lows about −3 °C. |
| **What would you improve?** | Replace species parameters with local forest-department measurements, add soil carbon, and model snow-albedo effects at high altitude. |

## Tips
- Be ready to explain every equation and every file yourself (`docs/METHODOLOGY.md` walks through them), and follow your course's rules on disclosing tools used to build the project. If you are asked directly how it was made, answer honestly.
- Rehearse the Apple-to-Deodar switch once; it is the most convincing moment.
- If the internet is down, the map tiles disappear but everything else still works, because the station data is saved locally.
