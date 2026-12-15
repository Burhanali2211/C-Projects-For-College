# KashAgri - Kashmir Farming & Land Guide
### 3rd Semester Capstone Project (100 Marks)

A simple, practical web application built for the Kashmir Valley. It helps farmers and students check which crop fits their land, follow Kashmir's 6 local seasons, spot plant diseases early, and calculate fertilizer in Kanals and Marlas.

---

## Why We Built This
1. **Wrong Crop on Wrong Land:** Many farmers plant Saffron or Almonds in wet low-lying *Gurti* clay (where roots rot) or plant Rice on high dry *Wudar* land (where water drains away fast).
2. **Hard Words on Other Sites:** Mainland websites use terms like *Kharif* and *Rabi* and measure in Hectares. KashAgri uses plain, easy English with familiar Kashmiri names (*Wudar, Gurti, Sonth, Harud, Shali, Kanals*).
3. **Apple Scab & Spray Timing:** Gives a clear 7-step Apple Spray Calendar and warns farmers never to spray bug-killers when flowers are open (to save honeybees).
4. **Kanal & Marla Calculator:** Calculates exact kg and bags of Urea, DAP, Potash, and old cow dung in local Kanals and Marlas.

---

## Project Files
```
Capstone_Kashmir_Agro_Guide/
├── index.html                   # Home page, live season banner, crop gallery & district guide
├── soil-matcher.html            # Land & Soil Matcher tool
├── climate-seasons.html         # Kashmir Weather, Cold Hours & 12-Month Work Chart
├── crop-directory.html          # 9 Kashmir Crops with real photos & search
├── crop-doctor.html             # Plant Disease signs, prevention & 7-Step Apple Spray Chart
├── calculator.html              # Kanal / Marla & Fertilizer Calculator
├── helpline.html                # District KVK Help Centers & Soil Sample Guide
├── about.html                   # Project Overview for Presentation
├── css/style.css                # Clean earthy styling
├── js/data.js                   # Kashmir soils, crops, diseases, sprays & districts data
├── js/main.js                   # Interactive search, matching & math logic
├── images/                      # Real Kashmir farming & crop photos
├── DEPLOYMENT_GUIDE.md          # How to host on a VPS (Nginx/Apache) or GitHub Pages
└── VIVA_QUESTIONS_AND_ANSWERS.md# Easy viva questions & answers for presentation
```

---

## How to Run
- **Instant:** Double-click `index.html` to open in any browser.
- **Local Server:** Run `python -m http.server 8080` inside the folder and open `http://localhost:8080`.
- **VPS Hosting:** Follow `DEPLOYMENT_GUIDE.md` to upload to Ubuntu/Nginx in 3 minutes.
