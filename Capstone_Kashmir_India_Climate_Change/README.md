# ClimateWatch — Kashmir & India Climate Change Project
### Subject Project (100 Marks)

A clean, easy-to-present web application explaining climate change in **Kashmir and India** using simple English, interactive charts (Chart.js), and a live Carbon Footprint Calculator.

## Pages Included
- `index.html` — Simple introduction, 4 key numbers, and quick navigation.
- `kashmir-impacts.html` — Kashmir temperature rise graph + 6 "Before vs. Now" cards (*Chilla-i-Kalan*, Kolahoi Glacier, Apples, Saffron, Dal/Wular Lakes, Floods).
- `india-impacts.html` — Interactive India region selector + Solar & Wind clean energy growth graph.
- `calculator.html` — Live Carbon Footprint Calculator (calculates monthly/yearly CO2 and trees needed).
- `solutions.html` — 6 simple local actions for Kashmir & India.
- `about.html` — 1-minute presentation script and viva Q&As.

## How to Run / Host on VPS
- **Local:** Double-click `index.html`, or run `python -m http.server 8080` and open `http://localhost:8080`.
- **VPS (Nginx):** Copy all files to `/var/www/climatewatch` and serve `index.html` directly (zero database or Node.js required).
