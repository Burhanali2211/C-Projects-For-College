/**
 * ClimateWatch - Interactive Logic, Offline Weather Predictor & SVG Charts
 * Works 100% Offline
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();

  if (document.getElementById('kashmir-comparison-grid')) {
    initKashmirComparison();
  }

  if (document.getElementById('kashmir-svg-chart')) {
    renderKashmirSvgChart();
  }

  if (document.getElementById('india-region-select')) {
    initIndiaExplorer();
  }

  if (document.getElementById('india-svg-chart')) {
    renderIndiaSvgChart();
  }

  if (document.getElementById('carbon-calc-form')) {
    initCarbonCalculator();
  }

  if (document.getElementById('solutions-grid')) {
    initSolutionsGrid();
  }

  if (document.getElementById('predictor-output')) {
    initOfflinePredictor();
  }

  if (document.getElementById('cw-district-select')) {
    initDistrictSoilPage();
  }

  if (document.getElementById('bio-impact-list')) {
    initBioMedSection();
  }
});

function initNavigation() {
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.navbar-climate .nav-link');
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath || (currentPath === '' && href === 'index.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

/* -------------------------------------------------------------------------- */
/* Offline Kashmir Weather Predictor (1-Click Immersive Station)              */
/* -------------------------------------------------------------------------- */
function initOfflinePredictor() {
  const zonePills = document.querySelectorAll('.zone-pill');
  const skyPills = document.querySelectorAll('.sky-pill');
  const monthSelect = document.getElementById('pred-month');
  const output = document.getElementById('predictor-output');

  if (!monthSelect || !output) return;

  let selectedZone = 'srinagar';
  let selectedSky = 'normal';
  monthSelect.value = new Date().getMonth().toString();

  function runPrediction() {
    const monthIdx = parseInt(monthSelect.value, 10);
    const zone = KASHMIR_ZONES.find(z => z.id === selectedZone) || KASHMIR_ZONES[0];
    const base = KASHMIR_WEATHER_HISTORY[monthIdx] || KASHMIR_WEATHER_HISTORY[0];

    let highAdj = 0, lowAdj = 0, rainAdj = 0, humAdj = 0, windAdj = 0;
    let iconKey = base.icon;
    let condText = base.condition;

    if (selectedSky === 'clear') {
      highAdj = 2; lowAdj = -2; rainAdj = -25; humAdj = -10; windAdj = -2;
      iconKey = 'sun';
      condText = base.avgHigh <= 12 ? "Cold & Clear Sunny Sky" : "Bright Sunny Day";
    } else if (selectedSky === 'cloudy') {
      highAdj = -2; lowAdj = 1; rainAdj = 25; humAdj = 12; windAdj = 4;
      iconKey = base.isSnowMonth || (base.avgHigh + zone.tempOffset <= 5) ? 'snow' : 'rain';
      condText = iconKey === 'snow' ? "High Chance of Snowfall" : "Cloudy with Rain Likely";
    } else if (selectedSky === 'cold_wind') {
      highAdj = -3; lowAdj = -3; rainAdj = 10; humAdj = 5; windAdj = 9;
      if (base.avgHigh + zone.tempOffset + highAdj <= 5) {
        iconKey = 'snow';
        condText = "Freezing North Wind & Snow Chance";
      } else {
        iconKey = 'cloud';
        condText = "Chilly Mountain Wind";
      }
    } else if (selectedSky === 'warm') {
      highAdj = 3; lowAdj = 2; rainAdj = -15; humAdj = -8; windAdj = -1;
      iconKey = 'partly_cloudy';
      condText = "Warmer Than Usual";
    }

    const predHigh = base.avgHigh + zone.tempOffset + highAdj;
    const predLow = base.avgLow + zone.tempOffset + lowAdj;
    const rainChance = Math.min(95, Math.max(5, base.rainChance + zone.precipBonus + rainAdj));
    const humidity = Math.min(98, Math.max(30, base.humidity + humAdj));
    const windKmh = Math.max(3, base.windKmh + windAdj);
    const feelsLike = predHigh <= 10 ? Math.round(predHigh - (windKmh * 0.22)) : predHigh;

    const oldHigh = (base.oldHigh + zone.tempOffset).toFixed(1);
    const oldLow = (base.oldLow + zone.tempOffset).toFixed(1);

    let frostAlert = `<span class="badge bg-success-subtle text-success-emphasis border">No Frost Risk</span>`;
    if (predLow <= 0) {
      frostAlert = `<span class="badge bg-danger-subtle text-danger border border-danger-subtle">Frost / Freeze Alert (${predLow}°C)</span>`;
    } else if (predLow <= 3) {
      frostAlert = `<span class="badge bg-warning-subtle text-warning-emphasis border">Light Morning Frost Risk</span>`;
    }

    // 4-Slot Hourly Breakdown
    const morningTemp = Math.round(predLow + (predHigh - predLow) * 0.25);
    const noonTemp = predHigh;
    const eveningTemp = Math.round(predLow + (predHigh - predLow) * 0.55);
    const nightTemp = predLow;
    const hourlySlots = [
      { time: "Morning (7 AM)", temp: morningTemp, icon: predLow <= 2 && rainChance > 45 ? 'snow' : (iconKey === 'sun' ? 'partly_cloudy' : iconKey) },
      { time: "Afternoon (1 PM)", temp: noonTemp, icon: iconKey },
      { time: "Evening (6 PM)", temp: eveningTemp, icon: rainChance >= 50 ? iconKey : 'partly_cloudy' },
      { time: "Night (11 PM)", temp: nightTemp, icon: selectedSky === 'clear' ? 'cloud' : iconKey }
    ];

    // 7-Day Deterministic Offline Outlook
    const dayNames = ['Today', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'];
    const tempOffsets = [0, 1, -1, -2, 0, 2, 1];
    const rainOffsets = [0, -10, 15, 20, -5, -15, 5];

    const sevenDays = dayNames.map((label, i) => {
      const dHigh = predHigh + tempOffsets[i];
      const dLow = predLow + tempOffsets[i];
      const dRain = Math.min(95, Math.max(5, rainChance + rainOffsets[i]));
      let dIcon = iconKey;
      if (dRain >= 55) dIcon = dHigh <= 5 ? 'snow' : 'rain';
      else if (dRain <= 25) dIcon = 'sun';
      else dIcon = 'partly_cloudy';
      return { label, dHigh, dLow, dRain, dIcon };
    });

    // Dual SVG Chart: High/Low Temp Lines + Rain/Snow Probability Bars
    const svgW = 640, svgH = 210, padX = 48, padTop = 26, padBot = 52;
    const minT = Math.min(...sevenDays.map(d => d.dLow)) - 2;
    const maxT = Math.max(...sevenDays.map(d => d.dHigh)) + 2;
    const span = Math.max(1, maxT - minT);

    const highPoints = sevenDays.map((d, i) => {
      const x = padX + (i * (svgW - padX * 2)) / 6;
      const y = svgH - padBot - ((d.dHigh - minT) / span) * (svgH - padTop - padBot);
      return { x, y, val: d.dHigh, label: d.label, rain: d.dRain };
    });

    const lowPoints = sevenDays.map((d, i) => {
      const x = padX + (i * (svgW - padX * 2)) / 6;
      const y = svgH - padBot - ((d.dLow - minT) / span) * (svgH - padTop - padBot);
      return { x, y, val: d.dLow };
    });

    const highPolyline = highPoints.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const lowPolyline = lowPoints.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

    const chartSvg = `
      <svg viewBox="0 0 ${svgW} ${svgH}" class="w-100" style="max-height: 230px;">
        <!-- Subtle Rain/Snow Probability Bars at bottom -->
        ${highPoints.map(p => {
          const barH = (p.rain / 100) * 28;
          return `<rect x="${p.x - 10}" y="${svgH - 22 - barH}" width="20" height="${barH}" rx="4" fill="rgba(14, 165, 233, 0.25)" />`;
        }).join('')}
        <polyline fill="none" stroke="#ea580c" stroke-width="3" points="${highPolyline}" />
        <polyline fill="none" stroke="#0284c7" stroke-width="3" stroke-dasharray="5,4" points="${lowPolyline}" />
        ${highPoints.map(p => `
          <circle cx="${p.x}" cy="${p.y}" r="4.5" fill="#ea580c" />
          <text x="${p.x}" y="${p.y - 9}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#9a3412">${p.val}°</text>
          <text x="${p.x}" y="${svgH - 5}" text-anchor="middle" font-size="11" font-weight="600" fill="#4b5563">${p.label}</text>
        `).join('')}
        ${lowPoints.map(p => `
          <circle cx="${p.x}" cy="${p.y}" r="4" fill="#0284c7" />
          <text x="${p.x}" y="${p.y + 15}" text-anchor="middle" font-size="10.5" font-weight="600" fill="#0369a1">${p.val}°</text>
        `).join('')}
      </svg>
    `;

    output.classList.remove('d-none');
    output.innerHTML = `
      <div class="clean-card overflow-hidden bg-white mb-4">
        <!-- Dynamic Weather Header -->
        <div class="p-4 sky-banner-${iconKey}">
          <div class="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
            <div class="d-flex align-items-center gap-3">
              <div class="weather-svg-box bg-white shadow-sm">
                ${WEATHER_SVGS[iconKey] || WEATHER_SVGS.sun}
              </div>
              <div>
                <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
                  <span class="badge bg-dark text-white">100% Offline</span>
                  <span class="badge bg-white text-dark border">${base.localSeason}</span>
                  ${frostAlert}
                </div>
                <h3 class="fw-bold mb-0">${zone.name}</h3>
                <div class="text-secondary small fw-semibold">${base.name} &bull; ${condText}</div>
              </div>
            </div>
            <div class="text-md-end">
              <div class="display-5 fw-bold text-dark lh-1">${predHigh}°C <span class="fs-4 text-muted fw-normal">/ ${predLow}°C</span></div>
              <div class="small text-secondary mt-1">Feels like <strong>${feelsLike}°C</strong> &bull; Rain/Snow: <strong class="text-primary">${rainChance}%</strong></div>
            </div>
          </div>
        </div>

        <div class="p-4">
          <!-- Exact Metrics Row -->
          <div class="row g-3 mb-4 text-center">
            <div class="col-6 col-md-3">
              <div class="p-3 bg-light rounded-3 border">
                <div class="small text-muted">Humidity</div>
                <div class="fw-bold fs-5 text-dark">${humidity}%</div>
              </div>
            </div>
            <div class="col-6 col-md-3">
              <div class="p-3 bg-light rounded-3 border">
                <div class="small text-muted">Wind Speed</div>
                <div class="fw-bold fs-5 text-dark">${windKmh} km/h</div>
              </div>
            </div>
            <div class="col-6 col-md-3">
              <div class="p-3 bg-light rounded-3 border">
                <div class="small text-muted">Sunrise / Sunset</div>
                <div class="fw-bold small text-dark mt-1">${base.sunrise} / ${base.sunset}</div>
              </div>
            </div>
            <div class="col-6 col-md-3">
              <div class="p-3 bg-light rounded-3 border">
                <div class="small text-muted">Vs. 1980s Normal</div>
                <div class="fw-bold fs-5 text-danger">${base.shiftFrom1980s}</div>
              </div>
            </div>
          </div>

          <!-- 4-Slot Hourly Breakdown -->
          <h6 class="fw-bold text-dark mb-2">Today's Time-by-Time Outlook</h6>
          <div class="row g-2 mb-4">
            ${hourlySlots.map(slot => `
              <div class="col-6 col-md-3">
                <div class="hourly-slot">
                  <div class="small text-muted fw-semibold">${slot.time}</div>
                  <div class="my-1">${WEATHER_SVGS[slot.icon].replace('width="56" height="56"', 'width="38" height="38"')}</div>
                  <div class="fw-bold text-dark">${slot.temp}°C</div>
                </div>
              </div>
            `).join('')}
          </div>

          <!-- Climate Change Comparison + Advice -->
          <div class="row g-3 mb-4">
            <div class="col-md-5">
              <div class="p-3 bg-light rounded-3 border h-100">
                <div class="small fw-bold text-dark mb-1">Climate Change Shift (1980s vs Now)</div>
                <div class="small text-muted mb-1">1980s Normal: <strong>${oldHigh}°C / ${oldLow}°C</strong></div>
                <div class="small text-danger fw-semibold">Now Predicted: <strong>${predHigh}°C / ${predLow}°C</strong> (${base.shiftFrom1980s})</div>
              </div>
            </div>
            <div class="col-md-7">
              <div class="p-3 rounded-3 border h-100" style="background:#eef7f2; border-color:#cce3d6 !important;">
                <div class="small fw-bold text-success mb-1">Local Kashmir Advice:</div>
                <div class="small text-dark">${base.advice}</div>
              </div>
            </div>
          </div>

          <!-- 7-Day Dual SVG Chart -->
          <div class="pt-3 border-top">
            <div class="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">
              <h5 class="fw-bold mb-0">7-Day Offline Forecast</h5>
              <div class="small">
                <span class="me-3" style="color:#ea580c;">&#9679; High (°C)</span>
                <span class="me-3" style="color:#0284c7;">&#9679; Low (°C)</span>
                <span style="color:#0284c7;">&#9646; Rain/Snow %</span>
              </div>
            </div>
            <div class="p-2 bg-light rounded-3 border mb-3">
              ${chartSvg}
            </div>

            <div class="row g-2">
              ${sevenDays.map(d => `
                <div class="col-6 col-sm-4 col-md">
                  <div class="forecast-day-card">
                    <div class="small fw-bold text-muted mb-1">${d.label}</div>
                    <div class="my-1">${WEATHER_SVGS[d.dIcon].replace('width="56" height="56"', 'width="36" height="36"')}</div>
                    <div class="fw-bold small text-dark">${d.dHigh}° / ${d.dLow}°</div>
                    <div class="text-primary" style="font-size:0.75rem;">${d.dRain}% precip</div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  zonePills.forEach(btn => {
    btn.addEventListener('click', () => {
      zonePills.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedZone = btn.getAttribute('data-zone');
      runPrediction();
    });
  });

  skyPills.forEach(btn => {
    btn.addEventListener('click', () => {
      skyPills.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedSky = btn.getAttribute('data-sky');
      runPrediction();
    });
  });

  monthSelect.addEventListener('change', runPrediction);
  runPrediction();
}

/* -------------------------------------------------------------------------- */
/* Kashmir Before vs Now Cards (With Real Photos)                             */
/* -------------------------------------------------------------------------- */
function initKashmirComparison() {
  const container = document.getElementById('kashmir-comparison-grid');
  if (!container) return;

  container.innerHTML = KASHMIR_BEFORE_NOW.map(item => `
    <div class="col-md-6 mb-4">
      <div class="clean-card overflow-hidden h-100">
        <img src="${item.image}" alt="${item.topic}" class="impact-photo">
        <div class="p-4">
          <h5 class="fw-bold text-dark mb-3">${item.topic}</h5>
          <div class="p-3 bg-light rounded-3 border mb-3">
            <span class="badge bg-secondary mb-1">Before (20-30 Years Ago)</span>
            <p class="small text-secondary mb-0">${item.before}</p>
          </div>
          <div class="p-3 rounded-3 border border-danger-subtle" style="background:#fef2f2;">
            <span class="badge bg-danger mb-1">Now (Recent Years)</span>
            <p class="small text-dark mb-0">${item.now}</p>
          </div>
        </div>
      </div>
    </div>
  `).join('');
}

/* -------------------------------------------------------------------------- */
/* Offline Inline SVG Charts (Zero Internet Dependency)                       */
/* -------------------------------------------------------------------------- */
function renderKashmirSvgChart() {
  const box = document.getElementById('kashmir-svg-chart');
  if (!box) return;

  const data = [
    { label: '1980s', val: 0.0 },
    { label: '1990s', val: 0.3 },
    { label: '2000s', val: 0.6 },
    { label: '2010s', val: 0.9 },
    { label: '2020s', val: 1.2 }
  ];

  const w = 600, h = 210, px = 55, py = 30;
  const pts = data.map((d, i) => {
    const x = px + (i * (w - px * 2)) / (data.length - 1);
    const y = h - py - (d.val / 1.4) * (h - py * 2);
    return { x, y, ...d };
  });

  const line = pts.map(p => `${p.x},${p.y}`).join(' ');
  const area = `${pts[0].x},${h - py} ${line} ${pts[pts.length - 1].x},${h - py}`;

  box.innerHTML = `
    <svg viewBox="0 0 ${w} ${h}" class="w-100" style="max-height: 250px;">
      <line x1="${px}" y1="${h - py}" x2="${w - px}" y2="${h - py}" stroke="#cbd5e1" stroke-width="1.5" />
      <polygon points="${area}" fill="rgba(220, 38, 38, 0.1)" />
      <polyline fill="none" stroke="#dc2626" stroke-width="3.5" points="${line}" />
      ${pts.map(p => `
        <circle cx="${p.x}" cy="${p.y}" r="5.5" fill="#dc2626" />
        <text x="${p.x}" y="${p.y - 12}" text-anchor="middle" font-size="12" font-weight="700" fill="#991b1b">+${p.val.toFixed(1)}°C</text>
        <text x="${p.x}" y="${h - 8}" text-anchor="middle" font-size="12" fill="#4b5563">${p.label}</text>
      `).join('')}
    </svg>
  `;
}

function renderIndiaSvgChart() {
  const box = document.getElementById('india-svg-chart');
  if (!box) return;

  const data = [
    { label: '2016', val: 45 },
    { label: '2018', val: 70 },
    { label: '2020', val: 88 },
    { label: '2022', val: 115 },
    { label: '2024', val: 145 }
  ];

  const w = 600, h = 220, px = 55, py = 32;
  const barW = 54;

  box.innerHTML = `
    <svg viewBox="0 0 ${w} ${h}" class="w-100" style="max-height: 250px;">
      <line x1="${px}" y1="${h - py}" x2="${w - px}" y2="${h - py}" stroke="#cbd5e1" stroke-width="1.5" />
      ${data.map((d, i) => {
        const x = px + 25 + i * ((w - px * 2 - 50) / (data.length - 1)) - barW / 2;
        const barH = (d.val / 160) * (h - py * 2);
        const y = h - py - barH;
        return `
          <rect x="${x}" y="${y}" width="${barW}" height="${barH}" rx="6" fill="#0d6e6e" />
          <text x="${x + barW / 2}" y="${y - 8}" text-anchor="middle" font-size="12" font-weight="700" fill="#0f293a">${d.val} GW</text>
          <text x="${x + barW / 2}" y="${h - 8}" text-anchor="middle" font-size="12" fill="#4b5563">${d.label}</text>
        `;
      }).join('')}
    </svg>
  `;
}

/* -------------------------------------------------------------------------- */
/* India Regions Explorer                                                     */
/* -------------------------------------------------------------------------- */
function initIndiaExplorer() {
  const select = document.getElementById('india-region-select');
  const display = document.getElementById('india-region-display');
  if (!select || !display) return;

  function render() {
    const region = INDIA_REGIONS.find(r => r.id === select.value) || INDIA_REGIONS[0];
    display.innerHTML = `
      <div class="clean-card p-4 bg-white">
        <span class="badge bg-warning text-dark mb-2">${region.mainProblem}</span>
        <h4 class="fw-bold text-dark mb-2">${region.name}</h4>
        <p class="text-secondary small mb-3">${region.summary}</p>
        <h6 class="fw-bold text-dark small mb-2">Main Effects Seen Here:</h6>
        <ul class="small text-secondary mb-0 ps-3">
          ${region.impacts.map(i => `<li class="mb-1">${i}</li>`).join('')}
        </ul>
      </div>
    `;
  }

  select.addEventListener('change', render);
  render();
}

/* -------------------------------------------------------------------------- */
/* Simple Carbon Footprint Calculator                                         */
/* -------------------------------------------------------------------------- */
function initCarbonCalculator() {
  const form = document.getElementById('carbon-calc-form');
  const resultBox = document.getElementById('carbon-result-box');

  const elecInput = document.getElementById('calc-electricity');
  const travelInput = document.getElementById('calc-travel');
  const lpgInput = document.getElementById('calc-lpg');
  const plasticSelect = document.getElementById('calc-plastic');

  function calculate() {
    const kwh = parseFloat(elecInput.value) || 0;
    const km = parseFloat(travelInput.value) || 0;
    const lpg = parseFloat(lpgInput.value) || 0;
    const plastic = parseFloat(plasticSelect.value) || 0;

    const monthlyElec = kwh * 0.82;
    const monthlyTravel = km * 30 * 0.16;
    const monthlyLpg = lpg * 42;
    const totalMonthly = monthlyElec + monthlyTravel + monthlyLpg + plastic;
    const totalYearly = totalMonthly * 12;
    const treesNeeded = Math.max(1, Math.ceil(totalYearly / 21));

    let level = "Low (Good Job!)";
    let badge = "bg-success";
    if (totalMonthly > 250 && totalMonthly <= 450) {
      level = "Medium (Can Improve)";
      badge = "bg-warning text-dark";
    } else if (totalMonthly > 450) {
      level = "High (Needs Action)";
      badge = "bg-danger";
    }

    resultBox.classList.remove('d-none');
    resultBox.innerHTML = `
      <div class="clean-card p-4 mt-4 bg-white">
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3 pb-3 border-bottom">
          <div>
            <h5 class="fw-bold mb-0">Your Estimated Carbon Footprint</h5>
            <span class="small text-muted">How much warming gas your daily routine makes</span>
          </div>
          <span class="badge ${badge} fs-6">${level}</span>
        </div>

        <div class="row g-3 text-center mb-4">
          <div class="col-md-4">
            <div class="p-3 bg-light rounded-3 border">
              <div class="small text-muted">Monthly CO2</div>
              <h3 class="fw-bold text-primary mb-0 mt-1">${totalMonthly.toFixed(0)} kg</h3>
            </div>
          </div>
          <div class="col-md-4">
            <div class="p-3 bg-light rounded-3 border">
              <div class="small text-muted">Yearly CO2</div>
              <h3 class="fw-bold text-dark mb-0 mt-1">${totalYearly.toFixed(0)} kg</h3>
            </div>
          </div>
          <div class="col-md-4">
            <div class="p-3 bg-light rounded-3 border">
              <div class="small text-muted">Trees Needed to Balance</div>
              <h3 class="fw-bold text-success mb-0 mt-1">${treesNeeded} Trees</h3>
            </div>
          </div>
        </div>

        <div class="alert alert-info border-start border-4 border-info mb-0 small">
          <strong>Easy Tip:</strong> Turning off extra lights, using buses/walking for short trips, and avoiding single-use plastic can cut this number by 25% to 40%.
        </div>
      </div>
    `;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    calculate();
  });

  elecInput.addEventListener('input', calculate);
  travelInput.addEventListener('input', calculate);
  lpgInput.addEventListener('input', calculate);
  plasticSelect.addEventListener('change', calculate);
  calculate();
}

/* -------------------------------------------------------------------------- */
/* Solutions Grid                                                             */
/* -------------------------------------------------------------------------- */
function initSolutionsGrid() {
  const container = document.getElementById('solutions-grid');
  if (!container) return;

  container.innerHTML = CLIMATE_SOLUTIONS.map(s => `
    <div class="col-md-6 col-lg-4 mb-4">
      <div class="clean-card p-4 h-100">
        <div class="icon-box"><i class="fa-solid ${s.icon}"></i></div>
        <span class="badge bg-light text-dark border mb-2">${s.where}</span>
        <h5 class="fw-bold text-dark mb-2">${s.title}</h5>
        <p class="small text-secondary mb-0">${s.detail}</p>
      </div>
    </div>
  `).join('');
}


/* -------------------------------------------------------------------------- */
/* Kashmir 10 Districts & 6 Soils Explorer                                    */
/* -------------------------------------------------------------------------- */
function initDistrictSoilPage() {
  const distSelect = document.getElementById('cw-district-select');
  const distDisplay = document.getElementById('cw-district-display');
  const soilSelect = document.getElementById('cw-soil-select');
  const soilDisplay = document.getElementById('cw-soil-display');
  const soilTableBody = document.getElementById('cw-soil-table-body');

  if (distSelect && distDisplay && typeof KASHMIR_DISTRICTS !== 'undefined') {
    function renderDistrict() {
      const d = KASHMIR_DISTRICTS.find(item => item.name === distSelect.value) || KASHMIR_DISTRICTS[0];
      distDisplay.innerHTML = `
        <div class="clean-card p-4 bg-light">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div>
              <h4 class="fw-bold text-success mb-0"><i class="fa-solid fa-location-dot me-2"></i>District ${d.name}</h4>
              <span class="small text-muted fw-semibold">${d.tagline}</span>
            </div>
            <span class="badge bg-white text-dark border">Main Market: ${d.market}</span>
          </div>
          <div class="row g-3">
            <div class="col-md-4">
              <div class="p-3 bg-white rounded-3 border h-100">
                <h6 class="fw-bold small mb-2">Main Soils Found Here</h6>
                <ul class="small text-secondary ps-3 mb-0">
                  ${d.soils.map(s => `<li>${s}</li>`).join('')}
                </ul>
              </div>
            </div>
            <div class="col-md-4">
              <div class="p-3 bg-white rounded-3 border h-100">
                <h6 class="fw-bold small mb-2">Top Crops Grown</h6>
                <div class="d-flex flex-wrap gap-1">
                  ${d.crops.map(c => `<span class="badge bg-success-subtle text-success-emphasis border">${c}</span>`).join('')}
                </div>
              </div>
            </div>
            <div class="col-md-4">
              <div class="p-3 bg-white rounded-3 border h-100">
                <h6 class="fw-bold small text-danger mb-2">Climate Risk Here</h6>
                <p class="small text-secondary mb-0">${d.climateNote}</p>
              </div>
            </div>
          </div>
        </div>
      `;
    }
    distSelect.addEventListener('change', renderDistrict);
    renderDistrict();
  }

  if (soilSelect && soilDisplay && typeof KASHMIR_SOILS !== 'undefined') {
    function renderSoil() {
      const s = KASHMIR_SOILS.find(item => item.id === soilSelect.value) || KASHMIR_SOILS[0];
      soilDisplay.innerHTML = `
        <div class="clean-card p-4 bg-light">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div>
              <h4 class="fw-bold text-dark mb-0">${s.localName}</h4>
              <span class="small text-muted">${s.englishName} &bull; Water Behaviour: <strong>${s.drainage}</strong></span>
            </div>
            <span class="badge bg-white text-dark border">Found in: ${s.districts.join(', ')}</span>
          </div>
          <p class="small text-secondary mb-3">${s.description}</p>
          <div class="row g-3">
            <div class="col-md-4">
              <div class="p-3 bg-white rounded-3 border h-100">
                <h6 class="fw-bold text-success small mb-2">Best Crops to Plant</h6>
                <div class="d-flex flex-wrap gap-1">
                  ${s.bestCrops.map(c => `<span class="badge bg-success-subtle text-success-emphasis border">${c}</span>`).join('')}
                </div>
              </div>
            </div>
            <div class="col-md-4">
              <div class="p-3 bg-white rounded-3 border h-100">
                <h6 class="fw-bold text-danger small mb-2">Do NOT Plant</h6>
                <div class="d-flex flex-wrap gap-1 mb-2">
                  ${s.avoidCrops.map(c => `<span class="badge bg-danger-subtle text-danger border">${c}</span>`).join('')}
                </div>
                <p class="small text-muted mb-0">${s.whyAvoid}</p>
              </div>
            </div>
            <div class="col-md-4">
              <div class="p-3 bg-white rounded-3 border h-100">
                <h6 class="fw-bold text-primary small mb-2">Climate Change Effect</h6>
                <p class="small text-secondary mb-0">${s.climateRisk}</p>
              </div>
            </div>
          </div>
        </div>
      `;
    }
    soilSelect.addEventListener('change', renderSoil);
    renderSoil();
  }

  if (soilTableBody && typeof KASHMIR_SOILS !== 'undefined') {
    soilTableBody.innerHTML = KASHMIR_SOILS.map(s => `
      <tr>
        <td class="fw-bold text-success">${s.localName}</td>
        <td>${s.englishName}</td>
        <td>${s.drainage}</td>
        <td>${s.bestCrops.slice(0, 3).join(', ')}</td>
        <td class="text-danger">${s.avoidCrops.join(', ')}</td>
      </tr>
    `).join('');
  }
}

/* -------------------------------------------------------------------------- */
/* Biological & Medical Climate Impact Cards                                  */
/* -------------------------------------------------------------------------- */
function initBioMedSection() {
  const bioBox = document.getElementById('bio-impact-list');
  const medBox = document.getElementById('med-impact-list');
  if (typeof BIOLOGY_MEDICAL_IMPACTS === 'undefined') return;

  if (bioBox) {
    bioBox.innerHTML = BIOLOGY_MEDICAL_IMPACTS.biological.map(item => `
      <div class="col-md-6 mb-3">
        <div class="clean-card p-4 h-100 bg-white">
          <span class="badge bg-success-subtle text-success-emphasis mb-2">Biological Impact</span>
          <h6 class="fw-bold text-dark mb-1">${item.title}</h6>
          <p class="small text-secondary mb-0">${item.detail}</p>
        </div>
      </div>
    `).join('');
  }

  if (medBox) {
    medBox.innerHTML = BIOLOGY_MEDICAL_IMPACTS.medical.map(item => `
      <div class="col-md-6 mb-3">
        <div class="clean-card p-4 h-100 bg-white">
          <span class="badge bg-danger-subtle text-danger mb-2">Medical / Health Impact</span>
          <h6 class="fw-bold text-dark mb-1">${item.title}</h6>
          <p class="small text-secondary mb-0">${item.detail}</p>
        </div>
      </div>
    `).join('');
  }
}
