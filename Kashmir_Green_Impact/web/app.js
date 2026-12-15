/* Kashmir Tree-Planting Impact Model - front end (vanilla JS, no libraries) */
const $ = s => document.querySelector(s);
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const COL = {base: '#a1432e', tree: '#1d5a73', grey: '#8a8a85', ink: '#1c1c1a'};
const fmt = (n, d = 0) => (n === null || n === undefined || isNaN(n)) ? '–' : Number(n).toLocaleString('en-US', {maximumFractionDigits: d, minimumFractionDigits: d});
const sgn = (n, d = 1) => (n > 0 ? '+' : n < 0 ? '−' : '') + fmt(Math.abs(n), d);
let stations = [], SP = {}, sel = {station: 'Srinagar'}, res = null, tab = 'timeline', monthYear = null, saved = [], timer = null;
const P = {trees: 10000, area: 50, years: 25, survival: 85, species: 'Apple'};

async function api(p) { const r = await fetch(p); const j = await r.json(); if (!r.ok) throw new Error(j.error || r.statusText); return j; }

/* ================= inputs ================= */
const MAPS = {
  trees: {min: 1, max: 5e6, toS: v => (Math.log10(v) - 1) / 5 * 100, fromS: s => Math.max(1, Math.round(Math.pow(10, 1 + s / 100 * 5)))},
  area: {min: 1, max: 1e5, toS: v => Math.log10(v) / 0.04, fromS: s => Math.max(1, Math.round(Math.pow(10, s * 0.04)))},
  years: {min: 1, max: 60, toS: v => v, fromS: s => Math.round(s)},
  survival: {min: 10, max: 100, toS: v => v, fromS: s => Math.round(s)}
};
function paintSlider(k) { const el = $('#' + k), p = (el.value - el.min) / (el.max - el.min) * 100; el.style.setProperty('--p', p + '%'); }
function syncInputs() {
  for (const k of Object.keys(MAPS)) { $('#n_' + k).value = fmt(P[k]); $('#' + k).value = MAPS[k].toS(P[k]); paintSlider(k); }
}
function bindInputs() {
  for (const k of Object.keys(MAPS)) {
    $('#' + k).oninput = e => { P[k] = MAPS[k].fromS(+e.target.value); $('#n_' + k).value = fmt(P[k]); paintSlider(k); schedule(); };
    $('#n_' + k).onchange = e => {
      let v = parseFloat(String(e.target.value).replace(/,/g, '')); if (isNaN(v)) v = P[k];
      P[k] = Math.round(Math.min(MAPS[k].max, Math.max(MAPS[k].min, v))); syncInputs(); schedule();
    };
  }
}
const qs = () => (sel.station ? `station=${encodeURIComponent(sel.station)}` : `lat=${sel.lat}&lon=${sel.lon}`) +
  `&species=${encodeURIComponent(P.species)}&trees=${P.trees}&area=${P.area}&years=${P.years}&survival=${P.survival / 100}`;

/* ================= map ================= */
const MAP = {lat0: 33.55, lat1: 34.75, lon0: 73.85, lon1: 75.75, z: 9, W: 600, H: 340};
const mx = lon => (lon + 180) / 360 * 2 ** MAP.z * 256;
const my = lat => (1 - Math.log(Math.tan(lat * Math.PI / 180) + 1 / Math.cos(lat * Math.PI / 180)) / Math.PI) / 2 * 2 ** MAP.z * 256;
function drawMap() {
  const svg = $('#map'), x0 = mx(MAP.lon0), x1 = mx(MAP.lon1), y0 = my(MAP.lat1), y1 = my(MAP.lat0), sx = MAP.W / (x1 - x0), sy = MAP.H / (y1 - y0);
  const X = lon => (mx(lon) - x0) * sx, Y = lat => (my(lat) - y0) * sy; let h = '';
  for (let tx = Math.floor(x0 / 256); tx <= Math.floor(x1 / 256); tx++) for (let ty = Math.floor(y0 / 256); ty <= Math.floor(y1 / 256); ty++)
    h += `<image href="https://tile.openstreetmap.org/${MAP.z}/${tx}/${ty}.png" x="${(tx * 256 - x0) * sx}" y="${(ty * 256 - y0) * sy}" width="${256 * sx + .5}" height="${256 * sy + .5}" style="filter:grayscale(1) contrast(.9) brightness(1.08)"/>`;
  svg._inv = (px, py) => { const n = 2 ** MAP.z * 256, gx = px / sx + x0, gy = py / sy + y0; return [Math.atan(Math.sinh(Math.PI * (1 - 2 * gy / n))) * 180 / Math.PI, gx / n * 360 - 180]; };
  stations.forEach(s => {
    const on = sel.station === s.name, cx = X(s.lon), cy = Y(s.lat);
    h += `<g class="st" data-n="${s.name}" style="cursor:pointer"><circle cx="${cx}" cy="${cy}" r="${on ? 6 : 4}" fill="${on ? COL.tree : '#fff'}" stroke="${COL.ink}" stroke-width="1.4"/>
    <text x="${cx + 8}" y="${cy + 4}" font-size="11" font-weight="${on ? 700 : 500}" fill="${COL.ink}" stroke="#fff" stroke-width="3.2" paint-order="stroke" font-family="Segoe UI,sans-serif">${s.name}</text></g>`;
  });
  if (!sel.station) h += `<rect x="${X(sel.lon) - 6}" y="${Y(sel.lat) - 6}" width="12" height="12" fill="${COL.base}" stroke="#fff" stroke-width="2"/>`;
  svg.innerHTML = h;
  svg.querySelectorAll('.st').forEach(g => g.onclick = e => { e.stopPropagation(); pick({station: g.dataset.n}); });
}
$('#map').addEventListener('click', e => {
  const svg = $('#map'), r = svg.getBoundingClientRect(), [lat, lon] = svg._inv((e.clientX - r.left) / r.width * MAP.W, (e.clientY - r.top) / r.height * MAP.H);
  pick({lat: +lat.toFixed(3), lon: +lon.toFixed(3)});
});
function pick(s) { sel = s; $('#station').value = s.station || ''; drawMap(); run(); }

/* ================= chart engine ================= */
const tip = $('#tip');
function niceScale(lo, hi, n = 5) {
  if (hi - lo < 1e-9) { hi += 1; lo -= 1; }
  const raw = (hi - lo) / n, mag = 10 ** Math.floor(Math.log10(raw)), f = raw / mag, step = (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * mag;
  const a = Math.floor(lo / step) * step, b = Math.ceil(hi / step) * step, t = [];
  for (let v = a; v <= b + step / 2; v += step) t.push(+v.toFixed(10));
  return {lo: a, hi: b, ticks: t, step};
}
function chart(host, o) {
  const W = Math.max(280, host.clientWidth || 600), H = o.h || 270, L = 48, R = o.labels === false ? 14 : 84, T = 14, B = 28, n = o.xs.length;
  const vals = [].concat(...(o.series || []).map(s => s.data), o.band ? o.band.lo.concat(o.band.hi) : [], o.cols ? o.cols.data : [], o.zero || o.cols ? [0] : []);
  const sc = niceScale(Math.min(...vals), Math.max(...vals)), pw = W - L - R, ph = H - T - B;
  const bw = o.cols ? pw / n : 0, X = i => o.cols ? L + bw * (i + .5) : L + (n === 1 ? 0 : i * pw / (n - 1)), Y = v => T + (sc.hi - v) / (sc.hi - sc.lo) * ph;
  const yf = o.fmt || (v => fmt(v, sc.step < 1 ? 1 : 0));
  let s = `<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img">`;
  sc.ticks.forEach(t => { s += `<line x1="${L}" x2="${W - R}" y1="${Y(t)}" y2="${Y(t)}" stroke="${t === 0 && o.zero ? '#6a6a66' : '#e4e2dc'}"/><text x="${L - 7}" y="${Y(t) + 4}" text-anchor="end" font-size="11" fill="#6a6a66">${yf(t)}</text>`; });
  const per = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(pw / 58))));
  o.xs.forEach((x, i) => { if (i % per === 0) s += `<line x1="${X(i)}" x2="${X(i)}" y1="${H - B}" y2="${H - B + 4}" stroke="#6a6a66"/><text x="${X(i)}" y="${H - 9}" text-anchor="middle" font-size="11" fill="#6a6a66">${x}</text>`; });
  s += `<line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}" stroke="#6a6a66"/>`;
  if (o.unit) s += `<text x="${L - 7}" y="${T - 4}" text-anchor="end" font-size="10.5" fill="#6a6a66" font-style="italic">${o.unit}</text>`;
  if (o.band) s += `<polygon fill="${o.band.color}" opacity=".16" points="${o.band.hi.map((v, i) => X(i) + ',' + Y(v)).join(' ')} ${o.band.lo.map((v, i) => X(i) + ',' + Y(v)).reverse().join(' ')}"/>`;
  if (o.gap) { const a = o.series[o.gap.a].data, b = o.series[o.gap.b].data; s += `<polygon fill="${o.gap.color}" opacity=".2" points="${a.map((v, i) => X(i) + ',' + Y(v)).join(' ')} ${b.map((v, i) => X(i) + ',' + Y(v)).reverse().join(' ')}"/>`; }
  if (o.cols) o.cols.data.forEach((v, i) => { s += `<rect x="${X(i) - bw * .36}" y="${Math.min(Y(v), Y(0))}" width="${bw * .72}" height="${Math.abs(Y(v) - Y(0))}" fill="${o.cols.color}"/>`; });
  if (o.vline) s += `<line x1="${X(o.vline.i)}" x2="${X(o.vline.i)}" y1="${T}" y2="${H - B}" stroke="#6a6a66" stroke-dasharray="3,3"/><text x="${X(o.vline.i) - 5}" y="${T + 11}" text-anchor="end" font-size="11" fill="#6a6a66">${o.vline.label}</text>`;
  (o.series || []).forEach(se => { s += `<polyline fill="none" stroke="${se.color}" stroke-width="${se.w || 2}" ${se.dash ? 'stroke-dasharray="5,3"' : ''} stroke-linejoin="round" points="${se.data.map((v, i) => X(i) + ',' + Y(v)).join(' ')}"/>`; });
  if (o.labels !== false && o.series && o.series.length) {   // direct end labels with collision avoidance
    const ls = o.series.map(se => ({t: se.name, c: se.color, y: Y(se.data[n - 1])})).sort((a, b) => a.y - b.y);
    for (let i = 1; i < ls.length; i++) if (ls[i].y - ls[i - 1].y < 13) ls[i].y = ls[i - 1].y + 13;
    ls.forEach(l => s += `<text x="${W - R + 6}" y="${l.y + 4}" font-size="11.5" font-weight="600" fill="${l.c}">${l.t}</text>`);
  }
  s += `<g class="hv" style="display:none"><line y1="${T}" y2="${H - B}" stroke="${COL.ink}" stroke-width="1"/></g><rect class="ov" x="${L}" y="${T}" width="${pw}" height="${ph}" fill="transparent"/></svg>`;
  host.innerHTML = s;
  const svg = host.querySelector('svg'), hv = svg.querySelector('.hv'), line = hv.querySelector('line');
  svg.querySelector('.ov').onmousemove = e => {
    const r = svg.getBoundingClientRect(), px = (e.clientX - r.left) * W / r.width;
    const i = Math.max(0, Math.min(n - 1, o.cols ? Math.floor((px - L) / bw) : Math.round((px - L) / pw * (n - 1))));
    hv.style.display = ''; line.setAttribute('x1', X(i)); line.setAttribute('x2', X(i));
    hv.querySelectorAll('circle').forEach(c => c.remove());
    (o.series || []).forEach(se => hv.insertAdjacentHTML('beforeend', `<circle cx="${X(i)}" cy="${Y(se.data[i])}" r="3.5" fill="#fff" stroke="${se.color}" stroke-width="2"/>`));
    const f = o.tipFmt || (v => yf(v));
    let h = `<b>${o.xs[i]}</b>` + (o.series || []).map(se => `<div><span><i style="background:${se.color}"></i>${se.name}</span><span>${f(se.data[i])}</span></div>`).join('');
    if (o.cols) h += `<div><span><i style="background:${o.cols.color}"></i>${o.cols.name}</span><span>${f(o.cols.data[i])}</span></div>`;
    if (o.band) h += `<div><span>Range</span><span>${f(o.band.lo[i])} to ${f(o.band.hi[i])}</span></div>`;
    if (o.gap) { const d = o.series[o.gap.b].data[i] - o.series[o.gap.a].data[i]; h += `<div><span>Difference</span><span>${sgn(d, 2)}</span></div>`; }
    tip.innerHTML = h; tip.style.display = 'block';
    const tw = tip.offsetWidth; tip.style.left = (e.clientX + tw + 24 > innerWidth ? e.clientX - tw - 14 : e.clientX + 14) + 'px'; tip.style.top = (e.clientY - 20) + 'px';
  };
  svg.querySelector('.ov').onmouseleave = () => { hv.style.display = 'none'; tip.style.display = 'none'; };
}
const block = (id, title, cap, src) => `<div><h3>${title}${cap ? `<small>${cap}</small>` : ''}</h3><div class="ch" id="${id}"></div>${src ? `<p class="src">${src}</p>` : ''}</div>`;
const ch = (id, o) => chart(document.getElementById(id), o);

/* ================= results ================= */
function figure(k, v, u, cap) { return `<div class="fig"><div class="k">${k}</div><div class="v">${v}<small>${u || ''}</small></div><div class="c">${cap || ''}</div></div>`; }
function renderSummary() {
  const S = res.summary, Y = res.yearly, L = Y[Y.length - 1], si = res.site;
  $('#lede').innerHTML = `Planting <b>${fmt(S.trees)} ${S.species}</b> trees on <b>${fmt(S.area_ha)} ha</b> near <b>${si.name}</b> in ${S.start_year} would store about <b>${fmt(S.total_co2_t)} tonnes of CO₂</b> by ${L.year}` +
    ` and, once the canopy closes, lower summer daytime highs inside the planted area by about <b>${fmt(Math.abs(S.peak_cooling_c), 1)} °C</b> (plausible range ${fmt(Math.abs(S.cooling_range_c[1]), 1)} to ${fmt(Math.abs(S.cooling_range_c[0]), 1)} °C). ` +
    `Over the same period the climate models project ${sgn(S.baseline_warming_c, 1)} °C of background warming.`;
  $('#warn').innerHTML = S.notes.map(n => `<p class="note">${n}</p>`).join('');
  $('#kpis').innerHTML =
    figure('Carbon dioxide stored', fmt(S.total_co2_t), ' t', `range ${fmt(S.co2_range_t[0])} – ${fmt(S.co2_range_t[1])} t`) +
    figure('Peak summer cooling', sgn(S.peak_cooling_c, 2), ' °C', `range ${sgn(S.cooling_range_c[0], 1)} to ${sgn(S.cooling_range_c[1], 1)} °C`) +
    figure('Canopy cover', fmt(S.final_canopy_pct, 0), ' %', `${fmt(L.alive_trees)} trees alive in ${L.year}`) +
    figure('Background warming', sgn(S.baseline_warming_c, 1), ' °C', `CMIP6 ensemble, ${L.year} vs 1991–2020`);
  const cell = (a, b) => `<div><span>${a}</span><b>${b}</b></div>`;
  $('#minor').innerHTML = cell('Site suitability', S.site_suitability_pct + ' %') + cell('Humidity change', sgn(L.humidity_gain_pct, 1) + ' %') + cell('Wind reduction', '−' + L.wind_cut_pct + ' %') + cell('Soil-erosion reduction', L.erosion_cut_pct + ' %') +
    cell('CO₂ per tree', fmt(S.co2_per_tree_kg) + ' kg') + cell('Cars taken off road', fmt(S.cars_equivalent, 1) + ' / yr') + cell('Share of warming offset', S.warming_offset_pct == null ? '–' : S.warming_offset_pct + ' %') + cell('Growing-season temp.', S.growing_season_temp_c + ' °C');
  $('#dataBadge').innerHTML = `${si.name} · ${fmt(si.altitude_m)} m · measured warming ${sgn(si.trend_c_per_decade, 2)} °C per decade (ERA5, 1991–2024)`;
  $('#siteInfo').innerHTML = `<dt>Altitude</dt><dd>${fmt(si.altitude_m)} m</dd><dt>Terrain</dt><dd>${si.terrain || '—'}</dd><dt>Warming trend</dt><dd>${sgn(si.trend_c_per_decade, 2)} °C / decade</dd><dt>Coordinates</dt><dd>${si.lat.toFixed(2)}°N ${si.lon.toFixed(2)}°E</dd>`;
}

const T = {};
T.timeline = () => {
  const Y = res.yearly, xs = Y.map(y => y.year);
  $('#tabbody').innerHTML = `<div class="cols">` +
    block('c1', 'Annual mean air temperature', 'Shaded area = temperature difference caused by the trees', 'Baseline: ERA5 1991–2020 climate plus CMIP6 projected warming.') +
    block('c2', 'Summer daytime cooling inside the planted area', 'Change in July–August daytime highs; band shows the plausible range', 'Cooling grows as the canopy closes, then declines slowly with tree mortality.') + `</div>`;
  ch('c1', {xs, unit: '°C', h: 300, fmt: v => fmt(v, 1), tipFmt: v => fmt(v, 2) + ' °C', series: [{name: 'No trees', color: COL.base, data: Y.map(y => y.baseline_temp_c)}, {name: 'With trees', color: COL.tree, data: Y.map(y => y.tree_temp_c)}], gap: {a: 1, b: 0, color: COL.tree}});
  ch('c2', {xs, unit: '°C', h: 300, zero: true, fmt: v => fmt(v, 1), tipFmt: v => sgn(v, 2) + ' °C', series: [{name: 'Central', color: COL.tree, data: Y.map(y => y.peak_cooling_c), w: 2.4}], band: {color: COL.tree, lo: Y.map(y => y.cooling_high_c), hi: Y.map(y => y.cooling_low_c)}});
};
T.monthly = () => {
  const M = res.monthly, ys = [...new Set(M.map(m => m.year))]; if (!monthYear || !ys.includes(monthYear)) monthYear = ys[ys.length - 1];
  const r = M.filter(m => m.year === monthYear), mo = r.map(x => x.month);
  $('#tabbody').innerHTML = `<div class="sliderrow"><span>Year</span><input type="range" id="myr" min="${ys[0]}" max="${ys[ys.length - 1]}" value="${monthYear}"><output id="myo">${monthYear}</output><span style="color:var(--mut)">Drag to move through the simulation</span></div>
  <div class="cols">${block('m1', `Daytime highs, ${monthYear}`, 'Monthly mean maximum temperature', '') + block('m2', `Night-time lows, ${monthYear}`, 'Monthly mean minimum; the canopy traps heat so nights warm slightly', '')}</div>
  <div class="cols">${block('m6', 'Change caused by the trees', 'Daytime highs (blue bars) fall most in summer, when leaves, sunshine and evapotranspiration are at their peak', 'Winter effect is small for deciduous species: bare branches shade and transpire little.') + block('m3', 'Relative humidity', 'NASA POWER climatology plus tree transpiration', '')}</div>
  <div class="cols">${block('m4', 'Precipitation', 'ERA5 monthly total adjusted by the CMIP6 trend', 'Reanalysis over-estimates mountain rainfall; read the seasonal shape.') + block('m5', 'Every month of the simulation: daytime highs', '', '')}</div>
  <h3>${monthYear} in numbers</h3><table><tr><th>Month</th><th>High, no trees</th><th>High, trees</th><th>Change</th><th>Low, no trees</th><th>Low, trees</th><th>RH no trees</th><th>RH trees</th></tr>` +
    r.map(x => `<tr><td>${x.month}</td><td>${fmt(x.base_tmax, 1)}</td><td>${fmt(x.tree_tmax, 1)}</td><td>${sgn(x.tree_tmax - x.base_tmax, 2)}</td><td>${fmt(x.base_tmin, 1)}</td><td>${fmt(x.tree_tmin, 1)}</td><td>${fmt(x.base_rh)}</td><td>${fmt(x.tree_rh)}</td></tr>`).join('') + '</table>';
  const two = (a, b) => ({xs: mo, h: 250, unit: '°C', fmt: v => fmt(v, 0), tipFmt: v => fmt(v, 1) + ' °C', series: [{name: 'No trees', color: COL.base, data: r.map(x => x[a])}, {name: 'With trees', color: COL.tree, data: r.map(x => x[b])}], gap: {a: 1, b: 0, color: COL.tree}});
  ch('m1', two('base_tmax', 'tree_tmax')); ch('m2', two('base_tmin', 'tree_tmin'));
  ch('m3', {xs: mo, h: 250, unit: '%', fmt: v => fmt(v, 0), tipFmt: v => fmt(v, 1) + ' %', series: [{name: 'No trees', color: COL.base, data: r.map(x => x.base_rh)}, {name: 'With trees', color: COL.tree, data: r.map(x => x.tree_rh)}], gap: {a: 0, b: 1, color: COL.tree}});
  ch('m6', {xs: mo, h: 250, unit: '°C change', labels: false, fmt: v => fmt(v, 1), cols: {name: 'Daytime high', color: COL.tree, data: r.map(x => +(x.tree_tmax - x.base_tmax).toFixed(2))}, tipFmt: v => sgn(v, 2) + ' °C'});
  ch('m4', {xs: mo, h: 250, unit: 'mm', labels: false, cols: {name: 'Precipitation', color: '#6f8a99', data: r.map(x => x.base_precip_mm)}, tipFmt: v => fmt(v) + ' mm'});
  ch('m5', {xs: M.map(m => m.date), h: 250, unit: '°C', fmt: v => fmt(v, 0), tipFmt: v => fmt(v, 1) + ' °C', series: [{name: 'No trees', color: COL.base, data: M.map(m => m.base_tmax), w: 1.4}, {name: 'With trees', color: COL.tree, data: M.map(m => m.tree_tmax), w: 1.4}], gap: {a: 1, b: 0, color: COL.tree}});
  $('#myr').oninput = e => { monthYear = +e.target.value; T.monthly(); };
};
T.carbon = () => {
  const Y = res.yearly, xs = Y.map(y => y.year);
  $('#tabbody').innerHTML = `<div class="cols">${block('k1', 'Cumulative CO₂ stored', 'Tonnes of CO₂ held in tree biomass, above and below ground', 'Band: biomass ±30 %. Soil and litter carbon are not counted.') +
    block('k2', 'Annual CO₂ uptake', 'Net increase in stored carbon each year', 'Uptake peaks during the fastest growth phase, then falls as trees near maximum size.') +
    block('k3', 'Canopy cover', 'Share of the planted area shaded by tree crowns', '') + block('k4', 'Other local effects', 'Relative to a treeless plot', '')}</div>
  <h3>Year by year</h3><div style="max-height:360px;overflow:auto"><table><tr><th>Year</th><th>Canopy %</th><th>Peak cooling °C</th><th>Erosion cut %</th><th>CO₂ stock t</th><th>CO₂ per year t</th><th>Cars offset / yr</th></tr>` +
    Y.map(y => `<tr><td>${y.year}</td><td>${y.canopy_pct}</td><td>${sgn(y.peak_cooling_c, 2)}</td><td>${y.erosion_cut_pct}</td><td>${fmt(y.co2_stock_t)}</td><td>${fmt(y.co2_annual_t)}</td><td>${y.cars_offset}</td></tr>`).join('') + '</table></div>';
  ch('k1', {xs, unit: 't CO₂', h: 280, fmt: v => fmt(v), tipFmt: v => fmt(v) + ' t', series: [{name: 'Central', color: COL.tree, data: Y.map(y => y.co2_stock_t), w: 2.4}], band: {color: COL.tree, lo: Y.map(y => y.co2_low_t), hi: Y.map(y => y.co2_high_t)}});
  ch('k2', {xs, unit: 't CO₂ / yr', h: 280, labels: false, fmt: v => fmt(v), cols: {name: 'Uptake', color: COL.tree, data: Y.map(y => y.co2_annual_t)}, tipFmt: v => fmt(v, 1) + ' t'});
  ch('k3', {xs, unit: '%', h: 250, fmt: v => fmt(v), tipFmt: v => fmt(v, 1) + ' %', series: [{name: 'Canopy', color: COL.tree, data: Y.map(y => y.canopy_pct), w: 2.4}]});
  ch('k4', {xs, unit: '%', h: 250, fmt: v => fmt(v), tipFmt: v => fmt(v, 1) + ' %', series: [{name: 'Erosion cut', color: COL.tree, data: Y.map(y => y.erosion_cut_pct)}, {name: 'Wind cut', color: COL.grey, data: Y.map(y => y.wind_cut_pct), dash: true}, {name: 'Humidity', color: COL.base, data: Y.map(y => y.humidity_gain_pct)}]});
};
function stripeColor(a, m) { // blue - off-white - red
  const t = Math.max(-1, Math.min(1, a / m)), lo = [44, 93, 138], mid = [244, 241, 234], hi = [161, 67, 46], [p, q, u] = t < 0 ? [lo, mid, 1 + t] : [mid, hi, t];
  return `rgb(${[0, 1, 2].map(i => Math.round(p[i] + (q[i] - p[i]) * u)).join(',')})`;
}
T.site = async () => {
  $('#tabbody').innerHTML = '<p class="cap">Loading site record…</p>';
  const d = (await api(`/api/site?${sel.station ? 'station=' + encodeURIComponent(sel.station) : `lat=${sel.lat}&lon=${sel.lon}`}`)).site, cl = d.climate, yrs = cl.annual.years, at = cl.annual.tmean;
  const mean = at.reduce((a, b) => a + b) / at.length, m = Math.max(...at.map(v => Math.abs(v - mean))), slope = cl.trend.temp_c_per_decade / 10, mid = (yrs[0] + yrs[yrs.length - 1]) / 2;
  const sw = 100 / yrs.length, stripes = at.map((v, i) => `<rect x="${i * sw}%" y="0" width="${sw + .1}%" height="60" fill="${stripeColor(v - mean, m)}"><title>${yrs[i]}: ${fmt(v, 2)} °C (${sgn(v - mean, 2)})</title></rect>`).join('');
  const pj = d.projection, hi = pj.years.indexOf(2024);
  $('#tabbody').innerHTML = `<h3>Warming at ${d.name}, ${yrs[0]}–${yrs[yrs.length - 1]}<small>Each stripe is one year's average temperature relative to the period mean (blue cooler, red warmer). Measured trend ${sgn(cl.trend.temp_c_per_decade, 2)} ± ${cl.trend.temp_stderr} °C per decade.</small></h3>
  <svg width="100%" height="60" style="display:block">${stripes}</svg>
  <div class="cols">${block('s1', 'Typical year, 1991–2020', 'Monthly mean maximum, mean and minimum temperature', 'ERA5 reanalysis, about 30 km grid.') + block('s2', 'Monthly precipitation', 'Rain plus melted snow, 1991–2020 mean', 'ERA5 over-estimates mountain precipitation; use the seasonal shape, not the absolute totals.') +
    block('s3', 'Annual mean temperature', 'ERA5 record with fitted linear trend', '') + block('s4', 'Projected warming to 2050', 'CMIP6 ensemble anomaly relative to 1991–2020, 11-year smoothing', 'Models: ' + pj.models.join(', ') + '.')}</div>
  <h3>Monthly climate values</h3><div style="overflow:auto"><table><tr><th></th>${MONTHS.map(x => `<th>${x}</th>`).join('')}</tr>` +
    [['Max temp °C', cl.tmax, 1], ['Mean temp °C', cl.tmean, 1], ['Min temp °C', cl.tmin, 1], ['Precip. mm', cl.precip_mm, 0], ['Snowfall cm', cl.snowfall_cm, 0], ['ET₀ mm', cl.et0_mm, 0], ['Humidity %', d.nasa.rh_pct, 0], ['Wind m/s', d.nasa.wind_ms, 1], ['Solar kWh/m²/d', d.nasa.solar_kwh_m2_day, 1]].map(r => `<tr><td>${r[0]}</td>${r[1].map(v => `<td>${fmt(v, r[2])}</td>`).join('')}</tr>`).join('') + `</table></div>
  <p class="src">Sources: ${d.sources.join('; ')}. Downloaded ${d.fetched}.</p>`;
  ch('s1', {xs: MONTHS, unit: '°C', h: 260, zero: true, fmt: v => fmt(v, 0), tipFmt: v => fmt(v, 1) + ' °C', series: [{name: 'Max', color: COL.base, data: cl.tmax}, {name: 'Mean', color: COL.ink, data: cl.tmean, w: 1.6}, {name: 'Min', color: COL.tree, data: cl.tmin}]});
  ch('s2', {xs: MONTHS, unit: 'mm', h: 260, labels: false, cols: {name: 'Precipitation', color: '#6f8a99', data: cl.precip_mm}, tipFmt: v => fmt(v) + ' mm'});
  ch('s3', {xs: yrs, unit: '°C', h: 260, fmt: v => fmt(v, 1), tipFmt: v => fmt(v, 2) + ' °C', series: [{name: 'Annual', color: COL.base, data: at, w: 1.8}, {name: 'Trend', color: COL.ink, dash: true, data: yrs.map(y => mean + slope * (y - mid)), w: 1.4}]});
  ch('s4', {xs: pj.years, unit: '°C', h: 260, zero: true, fmt: v => fmt(v, 1), tipFmt: v => sgn(v, 2) + ' °C', series: [{name: 'Ensemble', color: COL.base, data: pj.temp_anomaly_c, w: 2.2}], vline: hi >= 0 ? {i: hi, label: 'observed | projected'} : null});
};
T.kashmir = async () => {
  $('#tabbody').innerHTML = '<p class="cap">Running all stations…</p>';
  const k = await api(`/api/kashmir?species=${encodeURIComponent(P.species)}&trees=${Math.max(1, Math.round(P.trees / 13))}&area=${Math.max(1, Math.round(P.area / 13))}&years=${P.years}`);
  const top = Math.max(...k.stations.map(s => s.co2_t)), st = [...k.stations].sort((a, b) => b.co2_t - a.co2_t);
  $('#tabbody').innerHTML = `<h3>The same planting at every station<small>Your ${fmt(P.trees)} ${P.species} trees split evenly across ${k.stations.length} stations (${fmt(k.trees_each)} each). Altitude and real local temperature decide how well each species grows.</small></h3>
  <table class="bars"><tr><th>Station</th><th>Altitude</th><th>Suitability</th><th>Canopy</th><th>Peak cooling</th><th>CO₂ stored</th><th></th></tr>` +
    st.map(s => `<tr><td>${s.station}</td><td>${fmt(s.altitude_m)} m</td><td>${s.suitability_pct} %</td><td>${s.canopy_pct} %</td><td>${sgn(s.peak_cooling_c, 2)} °C</td><td>${fmt(s.co2_t)} t</td><td class="b"><div class="bar" style="width:${s.co2_t / top * 100}%"></div></td></tr>`).join('') + `</table>
  <p class="cap" style="margin-top:10px">Total: ${fmt(k.total_trees)} trees, ${fmt(k.total_co2_t)} t CO₂ over ${k.years} years; mean peak cooling in planted zones ${sgn(k.avg_cooling_c, 2)} °C. Try Deodar or Blue Pine to see high-altitude stations overtake the valley floor.</p>`;
};
T.compare = () => {
  const top = Math.max(1, ...saved.map(s => s.co2)), mc = Math.max(0.1, ...saved.map(s => Math.abs(s.cool)));
  $('#tabbody').innerHTML = saved.length ? `<h3>Saved scenarios<small>Change the inputs on the left, press “Save for comparison”, and repeat.</small></h3><table class="bars"><tr><th>#</th><th>Location</th><th>Species</th><th>Trees</th><th>Hectares</th><th>Years</th><th>CO₂ stored (t)</th><th></th><th>Peak cooling (°C)</th><th></th><th></th></tr>` +
    saved.map((s, i) => `<tr><td>${i + 1}</td><td>${s.site}</td><td>${s.species}</td><td>${fmt(s.trees)}</td><td>${fmt(s.area)}</td><td>${s.years}</td><td>${fmt(s.co2)}</td><td class="b"><div class="bar" style="width:${s.co2 / top * 100}%"></div></td><td>${sgn(s.cool, 2)}</td><td class="b"><div class="bar" style="width:${Math.abs(s.cool) / mc * 100}%;background:${COL.base}"></div></td><td><button style="padding:1px 7px" data-del="${i}">Remove</button></td></tr>`).join('') + '</table>'
    : `<h3>Compare scenarios<small>No scenarios saved yet. Set up a planting on the left and press “Save for comparison”; then change one variable (species, place, number of trees) and save again to compare side by side.</small></h3>`;
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { saved.splice(+b.dataset.del, 1); T.compare(); });
};
T.method = () => {
  $('#tabbody').innerHTML = `<div class="prose">
  <h3>How the model works</h3>
  <ol>
    <li><b>Baseline climate.</b> Monthly normals for 1991–2020 from the ERA5 reanalysis (temperature, precipitation, snowfall, evapotranspiration) plus NASA POWER humidity, wind and solar radiation. The no-trees future adds the projected warming of three CMIP6 models, each measured against its own 1991–2020 average to remove model bias.</li>
    <li><b>Site suitability.</b> The species' elevation range combined with a thermal optimum evaluated on the real growing-season temperature of the site.</li>
    <li><b>Growth and carbon.</b> A saturating (Chapman–Richards) growth curve gives above-ground biomass per tree. Carbon = biomass × (1 + root:shoot 0.24) × 0.47; CO₂ = carbon × 44/12.</li>
    <li><b>Canopy and microclimate.</b> Canopy cover = surviving trees × crown area ÷ planted area. At full canopy the model applies about −3 °C to daytime highs, +0.4 °C to night lows, +8 % humidity and −30 % wind, scaled by month using leaf phenology, sunshine and evapotranspiration from the real data.</li>
    <li><b>Uncertainty.</b> Biomass ±30 %, climate effects 0.5× to 1.5×. The shaded bands show these ranges.</li>
  </ol>
  <h3>Data sources</h3>
  <ul><li>ERA5 reanalysis (ECMWF / Copernicus), via the Open-Meteo Historical Weather API.</li><li>CMIP6 climate projections (MPI-ESM1-2-XR, EC-Earth3P-HR, MRI-AGCM3-2-S), via the Open-Meteo Climate API.</li><li>NASA POWER climatology (RH2M, WS2M, ALLSKY_SFC_SW_DWN).</li><li>IPCC 2006 Guidelines, Vol. 4 (carbon fraction and root:shoot defaults).</li><li>Ziter et al. (2019), Proc. Natl. Acad. Sci. 116(15), doi:10.1073/pnas.1817561116: tree canopy cools summer air temperature.</li><li>Chave et al. (2014), Global Change Biology 20(10), doi:10.1111/gcb.12629: allometric basis of biomass growth.</li></ul>
  <h3>Limitations</h3>
  <ul><li>ERA5 is a coarse (about 30 km) grid. Temperature and trends are dependable; absolute precipitation is over-estimated in mountains.</li><li>The cooling coefficient and species parameters are literature-informed approximations and can be replaced with local measurements (<code>data/species.json</code>).</li><li>Effects are local to the planted area. Regional climate effects of a small planting are negligible.</li><li>CMIP6 values are projections under a high-emission pathway, not predictions.</li></ul></div>`;
};

function renderTab() { const f = T[tab]; if (f) Promise.resolve(f()).catch(e => { $('#tabbody').innerHTML = `<p class="note">${e.message}</p>`; }); }
function render() { renderSummary(); renderTab(); }
function schedule() { clearTimeout(timer); timer = setTimeout(run, 150); }
async function run() {
  $('#dataBadge').textContent = sel.station ? 'Calculating…' : 'Downloading the real climate record for this point (about a minute the first time, then cached)…';
  try { res = await api('/api/simulate?' + qs()); $('#warn').innerHTML = ''; render(); }
  catch (e) { $('#warn').innerHTML = `<p class="note">${e.message}</p>`; }
}

(async function init() {
  [stations, {species: SP}] = await Promise.all([api('/api/stations'), api('/api/species')]);
  $('#station').innerHTML = '<option value="">Custom point (selected on map)</option>' + stations.map(s => `<option>${s.name}</option>`).join('');
  $('#station').value = sel.station; $('#station').onchange = e => { if (e.target.value) pick({station: e.target.value}); };
  $('#species').innerHTML = Object.keys(SP).map(k => `<option>${k}</option>`).join(''); $('#species').value = P.species;
  const info = () => { const s = SP[P.species]; $('#speciesInfo').innerHTML = `<i>${s.scientific}</i>, ${s.kind}. ${s.use}. Grows at ${fmt(s.elev_min)}–${fmt(s.elev_max)} m, best near ${s.t_opt} °C; crown diameter ${s.canopy_radius_m * 2} m at maturity.`; };
  info(); $('#species').onchange = e => { P.species = e.target.value; info(); schedule(); };
  bindInputs(); syncInputs();
  document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { tab = b.dataset.tab; document.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x === b)); if (res) renderTab(); });
  $('#saveBtn').onclick = () => { if (!res) return; saved.push({site: res.site.name, species: P.species, trees: P.trees, area: P.area, years: P.years, co2: res.summary.total_co2_t, cool: res.summary.peak_cooling_c}); document.querySelector('[data-tab=compare]').click(); };
  $('#csvBtn').onclick = () => { location.href = '/api/export.csv?' + qs(); };
  $('#repBtn').onclick = () => window.open('/api/report?' + qs());
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => res && renderTab(), 200); });
  drawMap(); run();
})();
