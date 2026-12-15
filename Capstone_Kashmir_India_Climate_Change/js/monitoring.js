/**
 * ClimateWatch - Kashmir Climate & Environment Monitor
 * Easy English + Real Kashmir Facts
 * 1. Live NASA POWER Satellite Weather (with clear offline fallback)
 * 2. Kashmir Glacier & Snow Watch (Kolahoi & Thajiwas)
 * 3. Jhelum Flood Risk Map (Leaflet.js + Real Danger Marks)
 * 4. Kashmir Forest & Wildlife Watch
 * 5. Easy Climate Charts & Report Download
 */

const MONITORING_STATIONS = [
  { id: "srinagar", name: "Srinagar (Main Valley)", lat: 34.0837, lon: 74.7973, elev: "1,585m" },
  { id: "gulmarg", name: "Gulmarg (High Mountains)", lat: 34.0484, lon: 74.3805, elev: "2,650m" },
  { id: "pahalgam", name: "Pahalgam (Near Kolahoi Glacier)", lat: 34.0161, lon: 75.3150, elev: "2,200m" },
  { id: "anantnag", name: "Anantnag (South Kashmir)", lat: 33.7311, lon: 75.1487, elev: "1,600m" },
  { id: "kupwara", name: "Kupwara (North Forest Area)", lat: 34.5262, lon: 74.2546, elev: "1,620m" }
];

const KASHMIR_FLOOD_ZONES = [
  {
    name: "Sangam (Anantnag - Jhelum River)",
    lat: 33.8295, lon: 75.0596,
    risk: "High",
    dangerLevelFt: "21.0 ft",
    alertLevelFt: "18.0 ft",
    demoCurrentFt: "11.4 ft (Safe)",
    note: "First main water-level check point for South Kashmir. Heavy rain in Lidder and Vishaw streams raises water here fast."
  },
  {
    name: "Ram Munshi Bagh (Srinagar)",
    lat: 34.0725, lon: 74.8285,
    risk: "High",
    dangerLevelFt: "18.0 ft",
    alertLevelFt: "16.0 ft",
    demoCurrentFt: "9.8 ft (Safe)",
    note: "Main water-level check point in Srinagar city. Water crossed 23 ft here during the September 2014 floods."
  },
  {
    name: "Rajbagh & Jawahar Nagar (Srinagar)",
    lat: 34.0630, lon: 74.8140,
    risk: "Very High",
    dangerLevelFt: "Low Basin",
    alertLevelFt: "16.0 ft at RMB",
    demoCurrentFt: "Dry / Safe",
    note: "Low-lying Srinagar area that went underwater in September 2014 when Jhelum river walls broke."
  },
  {
    name: "Wular Lake & Sumbal (Bandipora)",
    lat: 34.3450, lon: 74.5850,
    risk: "Medium-High",
    dangerLevelFt: "1578.0 m",
    alertLevelFt: "1577.2 m",
    demoCurrentFt: "1575.4 m (Normal)",
    note: "Kashmir's biggest lake. It acts like a giant sponge to hold floodwater, though mud and waste have made it shallower."
  },
  {
    name: "Baramulla (River Exit Point)",
    lat: 34.2090, lon: 74.3430,
    risk: "Medium",
    dangerLevelFt: "Outflow Check",
    alertLevelFt: "Fast Flow",
    demoCurrentFt: "Normal Flow",
    note: "Narrow mountain exit where the Jhelum leaves Kashmir. Water slows down here during heavy valley rain."
  }
];

const HISTORICAL_FLOOD_RECORDS = [
  { year: "September 2014", trigger: "6 days of non-stop heavy rain across Kashmir", peak: "23+ ft at Ram Munshi Bagh", impact: "Worst flood in over 60 years. Most of Srinagar, Rajbagh, and Bemina went underwater." },
  { year: "March 2015", trigger: "Heavy spring rain mixed with melting snow", peak: "18.6 ft at Ram Munshi Bagh", impact: "Flood warning sounded; landslides blocked the Srinagar-Jammu highway." },
  { year: "April 2022", trigger: "Sudden heavy spring rain & hailstorms", peak: "15.2 ft at Sangam", impact: "Local stream flooding in South Kashmir and damage to blooming apple trees." }
];

const FOREST_DIVISIONS = [
  { name: "Kupwara & Kamraj Forests", area2000: 76, area2024: 71, sensitivity: "High", species: "Deodar, Kail Pine, Fir", threat: "Illegal tree cutting and heavy grazing on hill slopes" },
  { name: "Dachigam National Park (Srinagar)", area2000: 84, area2024: 83, sensitivity: "Very Important (Hangul Home)", species: "Chinar, Oak, Walnut, Pine", threat: "Protected park, but dry summers reduce stream water for deer" },
  { name: "Lidder & Pahalgam Forests", area2000: 72, area2024: 68, sensitivity: "High", species: "Blue Pine, Silver Fir, Birch", threat: "Road widening, tourist plastic waste, and hill slides" },
  { name: "Shopian & Pir Panjal Slopes", area2000: 68, area2024: 63, sensitivity: "High", species: "Pine Trees & Mountain Grasslands", threat: "Clearing slopes for new orchards and soil washing away" }
];

let nasaChartInstance = null;
let glacierChartInstance = null;
let forestChartInstance = null;
let analyticsChartInstance = null;
let floodMapInstance = null;

document.addEventListener('DOMContentLoaded', () => {
  if (!document.getElementById('monitoring-hub')) return;

  initLiveClimateModule();
  initGlacierModule();
  initForestModule();
  initAnalyticsModule();

  const floodTabBtn = document.querySelector('[data-bs-target="#tab-flood"]');
  if (floodTabBtn) {
    floodTabBtn.addEventListener('shown.bs.tab', () => {
      initFloodMap();
      if (floodMapInstance) {
        setTimeout(() => floodMapInstance.invalidateSize(), 150);
      }
    });
  }
});

/* -------------------------------------------------------------------------- */
/* 1. Live Satellite Climate (NASA POWER API + Easy Offline Fallback)         */
/* -------------------------------------------------------------------------- */
function initLiveClimateModule() {
  const stationSelect = document.getElementById('monitor-station-select');
  const refreshBtn = document.getElementById('monitor-refresh-btn');
  if (!stationSelect) return;

  async function fetchNasaPower(stationId) {
    const station = MONITORING_STATIONS.find(s => s.id === stationId) || MONITORING_STATIONS[0];
    const statusBox = document.getElementById('live-climate-status');
    const metricsBox = document.getElementById('live-climate-metrics');

    statusBox.innerHTML = `
      <div class="d-flex align-items-center gap-2 text-primary small py-2">
        <div class="spinner-border spinner-border-sm" role="status"></div>
        <span>Getting recent satellite weather from <strong>NASA POWER</strong> for ${station.name}...</span>
      </div>
    `;

    const end = new Date();
    end.setDate(end.getDate() - 3);
    const start = new Date(end);
    start.setDate(start.getDate() - 13);

    const fmt = d => d.toISOString().slice(0, 10).replace(/-/g, '');
    const url = `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M,T2M_MAX,T2M_MIN,RH2M,PRECTOTCORR&community=RE&longitude=${station.lon}&latitude=${station.lat}&start=${fmt(start)}&end=${fmt(end)}&format=JSON`;

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);

      if (!res.ok) throw new Error(`Server returned ${res.status}`);
      const json = await res.json();
      const params = json?.properties?.parameter;
      if (!params || !params.T2M) throw new Error("Missing satellite data");

      const dates = Object.keys(params.T2M).filter(k => params.T2M[k] !== -999);
      if (dates.length === 0) throw new Error("No recent data points");

      const latestKey = dates[dates.length - 1];
      const latestDate = `${latestKey.slice(0, 4)}-${latestKey.slice(4, 6)}-${latestKey.slice(6, 8)}`;
      const tAvg = params.T2M[latestKey].toFixed(1);
      const tMax = params.T2M_MAX[latestKey].toFixed(1);
      const tMin = params.T2M_MIN[latestKey].toFixed(1);
      const rh = params.RH2M[latestKey].toFixed(0);
      const rain = params.PRECTOTCORR[latestKey].toFixed(1);

      statusBox.innerHTML = `
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 py-1">
          <div>
            <span class="data-badge-live me-2"><i class="fa-solid fa-satellite me-1"></i>Live NASA Data</span>
            <span class="small text-muted">Place: <strong>${station.name}</strong> (${station.elev}) &bull; Latest Date: <strong>${latestDate}</strong></span>
          </div>
          <span class="small text-success fw-semibold">Connected</span>
        </div>
      `;

      metricsBox.innerHTML = `
        <div class="col-6 col-md-3">
          <div class="p-3 bg-light rounded-3 border text-center">
            <div class="small text-muted">Average Temp</div>
            <div class="fs-4 fw-bold text-dark">${tAvg}°C</div>
            <div class="small text-secondary">Low ${tMin}° / High ${tMax}°</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="p-3 bg-light rounded-3 border text-center">
            <div class="small text-muted">Air Moisture (Humidity)</div>
            <div class="fs-4 fw-bold text-primary">${rh}%</div>
            <div class="small text-secondary">Daily Average</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="p-3 bg-light rounded-3 border text-center">
            <div class="small text-muted">Daily Rain / Snow</div>
            <div class="fs-4 fw-bold text-info">${rain} mm</div>
            <div class="small text-secondary">Total Water</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="p-3 bg-light rounded-3 border text-center">
            <div class="small text-muted">Height</div>
            <div class="fs-4 fw-bold text-success">${station.elev}</div>
            <div class="small text-secondary">${station.lat.toFixed(2)}°N, ${station.lon.toFixed(2)}°E</div>
          </div>
        </div>
      `;

      const labels = dates.map(d => `${d.slice(6, 8)}/${d.slice(4, 6)}`);
      const temps = dates.map(d => params.T2M[d]);
      const rains = dates.map(d => params.PRECTOTCORR[d]);
      renderNasaChart(labels, temps, rains, `Recent 14-Day Weather (${station.name})`);

    } catch (err) {
      const curMonth = new Date().getMonth();
      const hist = (typeof KASHMIR_WEATHER_HISTORY !== 'undefined')
        ? KASHMIR_WEATHER_HISTORY[curMonth]
        : { name: "This Month", avgHigh: 12, avgLow: 2, humidity: 70, rainChance: 40 };

      statusBox.innerHTML = `
        <div class="alert alert-warning border-start border-4 border-warning py-2 px-3 mb-0 small">
          <span class="data-badge-hist me-2">Past Weather Records (Offline)</span>
          Live NASA service is not reachable right now (${err.message}). Showing <strong>normal past weather records</strong> for ${station.name} (${hist.name}).
        </div>
      `;

      metricsBox.innerHTML = `
        <div class="col-6 col-md-3">
          <div class="p-3 bg-light rounded-3 border text-center">
            <div class="small text-muted">Normal Day / Night</div>
            <div class="fs-4 fw-bold text-dark">${hist.avgHigh}° / ${hist.avgLow}°C</div>
            <div class="small text-secondary">Past Average</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="p-3 bg-light rounded-3 border text-center">
            <div class="small text-muted">Normal Humidity</div>
            <div class="fs-4 fw-bold text-primary">${hist.humidity}%</div>
            <div class="small text-secondary">Past Average</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="p-3 bg-light rounded-3 border text-center">
            <div class="small text-muted">Rain / Snow Chance</div>
            <div class="fs-4 fw-bold text-info">${hist.rainChance}%</div>
            <div class="small text-secondary">Monthly Normal</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="p-3 bg-light rounded-3 border text-center">
            <div class="small text-muted">Height</div>
            <div class="fs-4 fw-bold text-success">${station.elev}</div>
            <div class="small text-secondary">${station.lat.toFixed(2)}°N, ${station.lon.toFixed(2)}°E</div>
          </div>
        </div>
      `;

      if (typeof KASHMIR_WEATHER_HISTORY !== 'undefined') {
        const labels = KASHMIR_WEATHER_HISTORY.map(m => m.name.slice(0, 3));
        const temps = KASHMIR_WEATHER_HISTORY.map(m => Math.round((m.avgHigh + m.avgLow) / 2));
        const rains = KASHMIR_WEATHER_HISTORY.map(m => m.rainChance);
        renderNasaChart(labels, temps, rains, "Kashmir Normal Monthly Weather (Past Records)");
      }
    }
  }

  stationSelect.addEventListener('change', () => fetchNasaPower(stationSelect.value));
  if (refreshBtn) refreshBtn.addEventListener('click', () => fetchNasaPower(stationSelect.value));
  fetchNasaPower(stationSelect.value);
}

function renderNasaChart(labels, temps, rains, titleText) {
  const ctx = document.getElementById('nasaClimateChart');
  if (!ctx || typeof Chart === 'undefined') return;
  if (nasaChartInstance) nasaChartInstance.destroy();

  nasaChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Temperature (°C)',
          data: temps,
          borderColor: '#dc2626',
          backgroundColor: 'rgba(220, 38, 38, 0.08)',
          borderWidth: 2.5,
          fill: true,
          tension: 0.3,
          yAxisID: 'y'
        },
        {
          label: 'Rain / Snow',
          data: rains,
          borderColor: '#0284c7',
          backgroundColor: 'rgba(2, 132, 199, 0.15)',
          borderWidth: 2,
          type: 'bar',
          yAxisID: 'y1'
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        title: { display: true, text: titleText },
        legend: { position: 'bottom' }
      },
      scales: {
        y: { type: 'linear', position: 'left', title: { display: true, text: 'Temp (°C)' } },
        y1: { type: 'linear', position: 'right', grid: { drawOnChartArea: false }, title: { display: true, text: 'Rain / Snow' } }
      }
    }
  });
}

/* -------------------------------------------------------------------------- */
/* 2. Kashmir Glacier & Snow Watch                                            */
/* -------------------------------------------------------------------------- */
function initGlacierModule() {
  const slider = document.getElementById('glacier-year-slider');
  const yearLabel = document.getElementById('glacier-slider-year');
  const areaLabel = document.getElementById('glacier-area-stat');
  const icePolygon = document.getElementById('glacier-ice-layer');

  if (slider && icePolygon) {
    const snapshots = {
      1985: { area: "14.2 sq km", scale: 1.0, note: "1985: Thick ice reaching far down the valley." },
      2000: { area: "12.9 sq km", scale: 0.88, note: "2000: Ice starting to thin at the front edge." },
      2015: { area: "11.6 sq km", scale: 0.76, note: "2015: Ice pulled back, bare rocks showing." },
      2024: { area: "10.8 sq km", scale: 0.66, note: "2024: About 24% of ice area lost compared to 1985." }
    };

    function updateGlacier() {
      const yr = slider.value;
      const snap = snapshots[yr] || snapshots[2024];
      yearLabel.textContent = yr;
      areaLabel.textContent = `${snap.area} — ${snap.note}`;
      icePolygon.setAttribute('transform', `translate(${(1 - snap.scale) * 140}, ${(1 - snap.scale) * 20}) scale(${snap.scale})`);
    }

    slider.addEventListener('input', updateGlacier);
    updateGlacier();
  }

  const ctx = document.getElementById('glacierSnowChart');
  if (ctx && typeof Chart !== 'undefined') {
    if (glacierChartInstance) glacierChartInstance.destroy();
    glacierChartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['1985', '1995', '2005', '2015', '2024'],
        datasets: [{
          label: 'Kolahoi Glacier Ice Area (sq km)',
          data: [14.2, 13.5, 12.4, 11.6, 10.8],
          borderColor: '#0284c7',
          backgroundColor: 'rgba(2, 132, 199, 0.12)',
          borderWidth: 3,
          fill: true,
          tension: 0.25
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { position: 'bottom' } },
        scales: { y: { min: 8, max: 16, title: { display: true, text: 'Ice Size (sq km)' } } }
      }
    });
  }
}

/* -------------------------------------------------------------------------- */
/* 3. Flood Risk Map (Leaflet.js + Real Danger Marks)                         */
/* -------------------------------------------------------------------------- */
function initFloodMap() {
  const mapEl = document.getElementById('kashmir-flood-map');
  if (!mapEl || typeof L === 'undefined') return;
  if (floodMapInstance) return;

  floodMapInstance = L.map('kashmir-flood-map').setView([34.08, 74.79], 9);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap'
  }).addTo(floodMapInstance);

  KASHMIR_FLOOD_ZONES.forEach(z => {
    const color = z.risk.includes('Very High') || z.risk.includes('High') ? '#dc2626' : '#d97706';
    L.circle([z.lat, z.lon], {
      color,
      fillColor: color,
      fillOpacity: 0.25,
      radius: 4500
    }).addTo(floodMapInstance);

    L.marker([z.lat, z.lon]).addTo(floodMapInstance).bindPopup(`
      <strong>${z.name}</strong><br>
      <span style="color:${color}; font-weight:700;">Flood Risk: ${z.risk}</span><br>
      Danger Mark: ${z.dangerLevelFt}<br>
      <small>${z.note}</small>
    `);
  });

  const tbody = document.getElementById('flood-threshold-tbody');
  if (tbody) {
    tbody.innerHTML = KASHMIR_FLOOD_ZONES.map(z => `
      <tr>
        <td class="fw-bold">${z.name}</td>
        <td><span class="badge ${z.risk.includes('Very High') || z.risk.includes('High') ? 'bg-danger' : 'bg-warning text-dark'}">${z.risk}</span></td>
        <td class="small">${z.alertLevelFt}</td>
        <td class="small text-danger fw-semibold">${z.dangerLevelFt}</td>
        <td><span class="threshold-pill threshold-normal">${z.demoCurrentFt}</span></td>
      </tr>
    `).join('');
  }

  const histBox = document.getElementById('historical-floods-list');
  if (histBox) {
    histBox.innerHTML = HISTORICAL_FLOOD_RECORDS.map(h => `
      <div class="p-3 bg-light rounded-3 border mb-2">
        <div class="d-flex justify-content-between align-items-center mb-1">
          <strong class="text-danger">${h.year}</strong>
          <span class="badge bg-white text-dark border">${h.peak}</span>
        </div>
        <div class="small text-dark fw-semibold">${h.trigger}</div>
        <div class="small text-muted">${h.impact}</div>
      </div>
    `).join('');
  }
}

/* -------------------------------------------------------------------------- */
/* 4. Kashmir Forest & Wildlife Watch                                         */
/* -------------------------------------------------------------------------- */
function initForestModule() {
  const ctx = document.getElementById('forestCoverChart');
  if (ctx && typeof Chart !== 'undefined') {
    if (forestChartInstance) forestChartInstance.destroy();
    forestChartInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: FOREST_DIVISIONS.map(f => f.name.split(' ')[0]),
        datasets: [
          {
            label: 'Year 2000 Tree Cover (%)',
            data: FOREST_DIVISIONS.map(f => f.area2000),
            backgroundColor: '#1e6b4b',
            borderRadius: 6
          },
          {
            label: 'Year 2024 Tree Cover (%)',
            data: FOREST_DIVISIONS.map(f => f.area2024),
            backgroundColor: '#84cc16',
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        plugins: { legend: { position: 'bottom' } },
        scales: { y: { min: 40, max: 100, title: { display: true, text: 'Tree Cover (%)' } } }
      }
    });
  }

  const list = document.getElementById('forest-divisions-list');
  if (list) {
    list.innerHTML = FOREST_DIVISIONS.map(f => `
      <div class="col-md-6 mb-3">
        <div class="p-3 bg-light rounded-3 border h-100">
          <div class="d-flex justify-content-between align-items-center mb-1">
            <strong class="text-dark">${f.name}</strong>
            <span class="badge ${f.sensitivity.includes('Very') ? 'bg-danger' : 'bg-warning text-dark'}">${f.sensitivity}</span>
          </div>
          <div class="small text-secondary mb-1"><strong>Main Trees:</strong> ${f.species}</div>
          <div class="small text-muted"><strong>Tree Cover (2000&rarr;2024):</strong> ${f.area2000}% &rarr; ${f.area2024}% | <strong>Risk:</strong> ${f.threat}</div>
        </div>
      </div>
    `).join('');
  }
}

/* -------------------------------------------------------------------------- */
/* 5. Easy Climate Charts & Report Download                                   */
/* -------------------------------------------------------------------------- */
function initAnalyticsModule() {
  const ctx = document.getElementById('analyticsSeasonalChart');
  if (ctx && typeof Chart !== 'undefined' && typeof KASHMIR_WEATHER_HISTORY !== 'undefined') {
    if (analyticsChartInstance) analyticsChartInstance.destroy();
    analyticsChartInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: KASHMIR_WEATHER_HISTORY.map(m => m.name.slice(0, 3)),
        datasets: [
          {
            label: '1980s Normal High (°C)',
            data: KASHMIR_WEATHER_HISTORY.map(m => m.oldHigh),
            backgroundColor: '#94a3b8',
            borderRadius: 4
          },
          {
            label: '2020s Normal High (°C)',
            data: KASHMIR_WEATHER_HISTORY.map(m => m.avgHigh),
            backgroundColor: '#ea580c',
            borderRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        plugins: { legend: { position: 'bottom' } },
        scales: { y: { title: { display: true, text: 'Temperature (°C)' } } }
      }
    });
  }

  const csvBtn = document.getElementById('download-csv-report');
  const jsonBtn = document.getElementById('download-json-report');

  if (csvBtn && typeof KASHMIR_WEATHER_HISTORY !== 'undefined') {
    csvBtn.addEventListener('click', () => {
      const header = "Month,Local_Season,1980s_High_C,2020s_High_C,Avg_Low_C,Rain_Snow_Chance_Pct,Warming_Shift\n";
      const rows = KASHMIR_WEATHER_HISTORY.map(m =>
        `${m.name},"${m.localSeason}",${m.oldHigh},${m.avgHigh},${m.avgLow},${m.rainChance},${m.shiftFrom1980s}`
      ).join('\n');
      triggerDownload(header + rows, 'kashmir_climate_report.csv', 'text/csv');
    });
  }

  if (jsonBtn && typeof KASHMIR_WEATHER_HISTORY !== 'undefined') {
    jsonBtn.addEventListener('click', () => {
      const payload = {
        generatedAt: new Date().toISOString(),
        region: "Kashmir Valley",
        note: "Past climate records and reference monitoring data",
        monthlyClimate: KASHMIR_WEATHER_HISTORY,
        floodZones: KASHMIR_FLOOD_ZONES,
        forestDivisions: FOREST_DIVISIONS
      };
      triggerDownload(JSON.stringify(payload, null, 2), 'kashmir_climate_report.json', 'application/json');
    });
  }
}

function triggerDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
