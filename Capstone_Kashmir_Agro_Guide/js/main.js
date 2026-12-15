/**
 * KashAgri - Core App Logic
 * Simple, clear tools for Land Matching, Crop Guide, Disease Help, and Kanal Calculator
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initCurrentSeasonBanner();

  if (document.getElementById('soil-matcher-form')) {
    initSoilMatcher();
  }

  if (document.getElementById('crop-directory-grid')) {
    initCropDirectory();
  }

  if (document.getElementById('disease-directory-container')) {
    initDiseaseDoctor();
  }

  if (document.getElementById('spray-schedule-table-body')) {
    initSpraySchedule();
  }

  if (document.getElementById('fertilizer-calc-form')) {
    initFertilizerCalculator();
  }

  if (document.getElementById('district-select-overview')) {
    initDistrictOverview();
  }
});

/* -------------------------------------------------------------------------- */
/* Navigation & Season Banner                                                 */
/* -------------------------------------------------------------------------- */
function initNavigation() {
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.navbar-kashagri .nav-link');
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath || (currentPath === '' && href === 'index.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

function getKashmirCurrentSeason() {
  const month = new Date().getMonth(); // 0 = Jan, 11 = Dec
  let seasonData = {
    name: "Sonth (Spring)",
    detail: "Good time for tree pruning, spring oil spray on apples, and preparing garden beds.",
    badgeClass: "badge-spring",
    icon: "fa-seedling",
    heroStage: "Spring Spray & Planting Prep"
  };

  if (month === 11 || month === 0) {
    seasonData = {
      name: "Wandeh / Chilla-i-Kalan (Winter)",
      detail: "Trees are resting in winter cold. Shake heavy snow off branches and protect young trunks from frost.",
      badgeClass: "badge-winter",
      icon: "fa-snowflake",
      heroStage: "Winter Rest & Snow Care"
    };
  } else if (month === 1 || month === 2) {
    seasonData = {
      name: "Late Winter & Early Sonth",
      detail: "Almond trees bloom in March. Spray winter oil on apple trees before green buds open.",
      badgeClass: "badge-spring",
      icon: "fa-leaf",
      heroStage: "1. Winter Oil Spray (Before Buds)"
    };
  } else if (month >= 3 && month <= 4) {
    seasonData = {
      name: "Sonth & Bahar (Flowering)",
      detail: "Apple flowers open now. Spray for black spots at Green Tip and Pink Bud. Never spray bug-killers on open flowers!",
      badgeClass: "badge-spring",
      icon: "fa-spa",
      heroStage: "3 & 4. Pink Bud to Petal Fall"
    };
  } else if (month >= 5 && month <= 6) {
    seasonData = {
      name: "Grishim (Summer)",
      detail: "Plant rice (Shali) seedlings in wet Gurti fields, pick cherries, and protect apple leaves from spots.",
      badgeClass: "badge-summer",
      icon: "fa-sun",
      heroStage: "5. Pea-Size Apple Spray"
    };
  } else if (month === 7) {
    seasonData = {
      name: "Wahrat (Warm Rainy)",
      detail: "Pick early apples, prepare dry Wudar land for Saffron bulbs, and watch leaves for mites and spots.",
      badgeClass: "badge-monsoon",
      icon: "fa-cloud-rain",
      heroStage: "6. Summer Leaf Cover Spray"
    };
  } else if (month >= 8 && month <= 10) {
    seasonData = {
      name: "Harud (Autumn Harvest)",
      detail: "Main apple picking season. Pick Saffron flowers at dawn in Pampore, harvest rice, and sow mustard.",
      badgeClass: "badge-autumn",
      icon: "fa-wheat-awn",
      heroStage: "Harvest & Leaf Clean-Up"
    };
  }
  return seasonData;
}

function initCurrentSeasonBanner() {
  const seasonData = getKashmirCurrentSeason();

  const heroSeason = document.getElementById('hero-season-name');
  const heroStage = document.getElementById('hero-spray-stage');
  if (heroSeason) heroSeason.textContent = seasonData.name;
  if (heroStage) heroStage.textContent = seasonData.heroStage;

  const banner = document.getElementById('current-season-banner');
  if (!banner) return;

  banner.innerHTML = `
    <div class="alert alert-custom-season d-flex flex-column flex-md-row align-items-md-center justify-content-between p-3 mb-4 rounded-3">
      <div class="d-flex align-items-center mb-2 mb-md-0">
        <span class="season-badge ${seasonData.badgeClass} me-3">
          <i class="fa-solid ${seasonData.icon} me-1"></i> ${seasonData.name}
        </span>
        <span class="text-dark small">
          <strong>Right now:</strong> ${seasonData.detail}
        </span>
      </div>
      <a href="climate-seasons.html" class="btn btn-sm btn-outline-success text-nowrap align-self-start align-self-md-auto">
        See Year Guide
      </a>
    </div>
  `;
}

/* -------------------------------------------------------------------------- */
/* Module 1: Land & Soil Matcher                                              */
/* -------------------------------------------------------------------------- */
function initSoilMatcher() {
  const form = document.getElementById('soil-matcher-form');
  const resultContainer = document.getElementById('matcher-results');
  const landSelect = document.getElementById('land-type-select');
  const districtSelect = document.getElementById('district-select');

  if (landSelect) {
    function updateHint() {
      const selectedId = landSelect.value;
      const soilInfo = KASHMIR_SOILS.find(s => s.id === selectedId);
      const hintBox = document.getElementById('land-type-hint');
      if (hintBox && soilInfo) {
        hintBox.innerHTML = `
          <div class="p-3 border-start border-3 border-success bg-light small mt-2 rounded">
            <strong>${soilInfo.localName} (${soilInfo.englishName}):</strong> ${soilInfo.description}
          </div>
        `;
      }
    }
    landSelect.addEventListener('change', updateHint);
    updateHint();
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const landId = landSelect.value;
    const district = districtSelect ? districtSelect.value : "";

    const matchedSoil = KASHMIR_SOILS.find(s => s.id === landId) || KASHMIR_SOILS[0];
    const recommended = KASHMIR_CROPS.filter(crop => matchedSoil.idealCrops.includes(crop.id));
    const avoid = KASHMIR_CROPS.filter(crop => matchedSoil.worstCrops.includes(crop.id));

    resultContainer.classList.remove('d-none');
    resultContainer.scrollIntoView({ behavior: 'smooth' });

    let recCardsHtml = recommended.map(crop => `
      <div class="col-md-6 mb-3">
        <div class="card h-100 border-success-subtle shadow-sm card-hover bg-white overflow-hidden">
          <div class="row g-0 h-100">
            <div class="col-4">
              <img src="${crop.image}" alt="${crop.name}" class="img-fluid h-100 w-100" style="object-fit: cover; min-height: 140px;">
            </div>
            <div class="col-8">
              <div class="card-body p-3">
                <div class="d-flex justify-content-between align-items-start gap-1 mb-1">
                  <h6 class="card-title text-success mb-0 fw-bold">${crop.name}</h6>
                  <span class="badge bg-success-subtle text-success-emphasis">Best Fit</span>
                </div>
                <p class="small text-muted mb-1">${crop.localNames}</p>
                <p class="small mb-1"><strong>Plant:</strong> ${crop.plantingTime}</p>
                <p class="small text-secondary mb-0">${crop.keyTips}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    `).join('');

    let avoidCardsHtml = avoid.map(crop => `
      <div class="col-md-6 mb-3">
        <div class="card h-100 border-danger-subtle bg-white shadow-sm">
          <div class="card-body p-3">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <h5 class="card-title text-danger mb-0 fw-bold">
                <i class="fa-solid fa-circle-xmark me-2"></i>${crop.name}
              </h5>
              <span class="badge bg-danger-subtle text-danger">Avoid</span>
            </div>
            <p class="small text-danger mb-0"><strong>Why:</strong> ${matchedSoil.reasonsToAvoidWorst}</p>
          </div>
        </div>
      </div>
    `).join('');

    if (avoidCardsHtml === '') {
      avoidCardsHtml = `
        <div class="col-12">
          <div class="alert alert-info small mb-0">
            Almost all normal land crops grow well in this soil if extra rainwater can drain out.
          </div>
        </div>
      `;
    }

    resultContainer.innerHTML = `
      <div class="card border-0 shadow-sm mb-4 bg-white rounded-4 overflow-hidden">
        <div class="card-header bg-white p-4 border-bottom d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div>
            <h4 class="mb-0 fw-bold text-dark"><i class="fa-solid fa-check-circle text-success me-2"></i>Result for ${matchedSoil.localName}</h4>
            <div class="small text-muted">${matchedSoil.englishName} ${district ? '| District: ' + district : ''}</div>
          </div>
          <button class="btn btn-outline-secondary btn-sm" onclick="window.print()">
            <i class="fa-solid fa-print me-1"></i> Print
          </button>
        </div>

        <div class="card-body p-4">
          <div class="row g-3 mb-4">
            <div class="col-md-6">
              <div class="p-3 bg-light rounded-3 border h-100">
                <div class="text-muted small">Water Drainage</div>
                <strong class="text-dark">${matchedSoil.drainage}</strong>
              </div>
            </div>
            <div class="col-md-6">
              <div class="p-3 bg-light rounded-3 border h-100">
                <div class="text-muted small">How to Care for This Land</div>
                <strong class="text-dark small">${matchedSoil.soilCareTip}</strong>
              </div>
            </div>
          </div>

          <h5 class="text-success border-bottom pb-2 mb-3 fw-bold">
            <i class="fa-solid fa-circle-check me-2"></i>Best Crops to Plant Here
          </h5>
          <div class="row">
            ${recCardsHtml}
          </div>

          <h5 class="text-danger border-bottom pb-2 mb-3 mt-4 fw-bold">
            <i class="fa-solid fa-triangle-exclamation me-2"></i>Do NOT Plant These Here
          </h5>
          <div class="row">
            ${avoidCardsHtml}
          </div>
        </div>
      </div>
    `;
  });
}

/* -------------------------------------------------------------------------- */
/* Module 2: Crop Directory                                                   */
/* -------------------------------------------------------------------------- */
function initCropDirectory() {
  const container = document.getElementById('crop-directory-grid');
  const searchInput = document.getElementById('crop-search-input');
  const filterBtns = document.querySelectorAll('.crop-filter-btn');

  let currentCategory = 'all';
  let searchTerm = '';

  function render() {
    const filtered = KASHMIR_CROPS.filter(crop => {
      const matchesCat = currentCategory === 'all' || 
        (currentCategory === 'fruit' && crop.category.includes('Fruit')) ||
        (currentCategory === 'cash' && crop.category.includes('Cash')) ||
        (currentCategory === 'grain' && crop.category.includes('Grain')) ||
        (currentCategory === 'vegetable' && crop.category.includes('Vegetable'));

      const matchesSearch = crop.name.toLowerCase().includes(searchTerm) ||
        crop.localNames.toLowerCase().includes(searchTerm) ||
        crop.idealSoil.toLowerCase().includes(searchTerm);

      return matchesCat && matchesSearch;
    });

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="col-12 text-center py-5">
          <h5>No crops found</h5>
          <p class="text-muted">Try searching 'Apple', 'Saffron', 'Rice', 'Haakh', or 'Mustard'.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = filtered.map(crop => `
      <div class="col-lg-4 col-md-6 mb-4">
        <div class="card h-100 border-0 shadow-sm crop-card">
          <div class="position-relative">
            <img src="${crop.image}" alt="${crop.name}" class="card-img-top" style="height: 195px; object-fit: cover;">
            <span class="badge bg-white text-dark border position-absolute top-0 end-0 m-2 shadow-sm">${crop.category}</span>
          </div>

          <div class="p-3 border-bottom bg-white">
            <h5 class="mb-0 fw-bold text-dark">${crop.name}</h5>
            <span class="small text-muted">Local: ${crop.localNames}</span>
          </div>

          <div class="card-body p-3 d-flex flex-column">
            <div class="py-1 small border-bottom d-flex justify-content-between gap-2">
              <span class="text-muted">Best Soil:</span>
              <span class="fw-semibold text-dark text-end">${crop.idealSoil}</span>
            </div>

            <div class="py-1 small border-bottom d-flex justify-content-between gap-2">
              <span class="text-muted">Avoid Soil:</span>
              <span class="text-danger fw-semibold text-end">${crop.unsuitableSoil}</span>
            </div>

            <div class="py-1 small border-bottom d-flex justify-content-between gap-2">
              <span class="text-muted">Planting:</span>
              <span class="fw-semibold text-dark text-end">${crop.plantingTime}</span>
            </div>

            <div class="py-1 small border-bottom d-flex justify-content-between gap-2">
              <span class="text-muted">Picking:</span>
              <span class="fw-semibold text-dark text-end">${crop.harvestTime}</span>
            </div>

            <div class="mt-3 p-2 bg-light rounded-2 small text-secondary flex-grow-1">
              <strong>Tip:</strong> ${crop.keyTips}
            </div>

            <div class="mt-3">
              <button class="btn btn-outline-success btn-sm w-100 fw-semibold" onclick="showCropDetailModal('${crop.id}')">
                See Full Details
              </button>
            </div>
          </div>
        </div>
      </div>
    `).join('');
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchTerm = e.target.value.toLowerCase().trim();
      render();
    });
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active', 'btn-success', 'text-white'));
      filterBtns.forEach(b => b.classList.add('btn-outline-success'));
      btn.classList.add('active', 'btn-success', 'text-white');
      btn.classList.remove('btn-outline-success');
      currentCategory = btn.getAttribute('data-filter');
      render();
    });
  });

  render();
}

window.showCropDetailModal = function(cropId) {
  const crop = KASHMIR_CROPS.find(c => c.id === cropId);
  if (!crop) return;

  const modalTitle = document.getElementById('cropModalLabel');
  const modalBody = document.getElementById('cropModalBody');

  if (modalTitle && modalBody) {
    modalTitle.innerHTML = `${crop.name}`;
    modalBody.innerHTML = `
      <div class="mb-3">
        <img src="${crop.image}" alt="${crop.name}" class="w-100 rounded-3" style="max-height: 220px; object-fit: cover;">
      </div>
      <div class="row g-3">
        <div class="col-md-6">
          <div class="p-3 bg-light rounded-3 h-100 border">
            <h6 class="text-success fw-bold">Planting & Harvest</h6>
            <ul class="list-unstyled small mb-0">
              <li class="mb-2"><strong>Spacing / Seeds:</strong> ${crop.seedRateOrSpacing}</li>
              <li class="mb-2"><strong>Planting Time:</strong> ${crop.plantingTime}</li>
              <li class="mb-2"><strong>Harvest Time:</strong> ${crop.harvestTime}</li>
              <li><strong>Winter Cold:</strong> ${crop.chillHoursNeeded}</li>
            </ul>
          </div>
        </div>
        <div class="col-md-6">
          <div class="p-3 bg-light rounded-3 h-100 border">
            <h6 class="text-success fw-bold">Fertilizer & Manure</h6>
            <p class="small text-dark mb-0">${crop.fertilizerPerTree}</p>
          </div>
        </div>

        <div class="col-12">
          <div class="p-3 border border-danger-subtle bg-danger-subtle rounded-3">
            <h6 class="text-danger fw-bold">Common Diseases & Pests</h6>
            <div class="d-flex flex-wrap gap-2">
              ${crop.majorThreats.map(t => `<span class="badge bg-danger">${t}</span>`).join(' ')}
            </div>
          </div>
        </div>
      </div>
    `;

    const cropModal = new bootstrap.Modal(document.getElementById('cropDetailModal'));
    cropModal.show();
  }
};

/* -------------------------------------------------------------------------- */
/* Module 3: Disease Diagnostic & Crop Doctor                                 */
/* -------------------------------------------------------------------------- */
function initDiseaseDoctor() {
  const container = document.getElementById('disease-directory-container');
  const searchInput = document.getElementById('disease-search-input');
  const cropFilter = document.getElementById('disease-crop-filter');

  let currentCrop = 'all';
  let searchTerm = '';

  function render() {
    const filtered = KASHMIR_DISEASES.filter(d => {
      const matchesCrop = currentCrop === 'all' || d.cropId === currentCrop;
      const matchesSearch = d.name.toLowerCase().includes(searchTerm) ||
        d.kashmiriName.toLowerCase().includes(searchTerm) ||
        d.symptoms.some(s => s.toLowerCase().includes(searchTerm));
      return matchesCrop && matchesSearch;
    });

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="col-12 text-center py-5">
          <h5>No matching disease found</h5>
          <p class="text-muted">Try typing 'black spots', 'white cotton', 'rot', or 'burnt'.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = filtered.map(d => `
      <div class="col-lg-6 mb-4">
        <div class="card h-100 border-0 shadow-sm disease-card">
          <div class="card-header bg-white py-3 border-bottom d-flex justify-content-between align-items-center">
            <div>
              <span class="badge bg-light text-secondary border me-1">${d.crop}</span>
              <span class="badge ${d.dangerLevel.includes('High') ? 'bg-danger' : 'bg-warning text-dark'}">${d.dangerLevel}</span>
            </div>
            <span class="small text-muted">${d.seasonActive}</span>
          </div>

          <div class="card-body p-4">
            <h5 class="card-title text-danger mb-1 fw-bold">${d.name}</h5>
            <p class="text-muted small mb-3">Local Name: <strong>${d.kashmiriName}</strong></p>

            <h6 class="text-dark fw-bold mb-2 small">How to Spot It:</h6>
            <ul class="small text-secondary mb-3 ps-3">
              ${d.symptoms.map(s => `<li class="mb-1">${s}</li>`).join('')}
            </ul>

            <div class="accordion accordion-flush" id="accordion-${d.id}">
              <div class="accordion-item border rounded-2 mb-2">
                <h2 class="accordion-header">
                  <button class="accordion-button collapsed py-2 px-3 small fw-semibold bg-success-subtle text-success-emphasis" type="button" data-bs-toggle="collapse" data-bs-target="#chem-${d.id}">
                    Spray Medicine & How to Treat
                  </button>
                </h2>
                <div id="chem-${d.id}" class="accordion-collapse collapse" data-bs-parent="#accordion-${d.id}">
                  <div class="accordion-body small bg-light p-3">
                    <ul class="mb-0 ps-3">
                      ${d.chemicalControl.map(c => `<li class="mb-1">${c}</li>`).join('')}
                    </ul>
                  </div>
                </div>
              </div>

              <div class="accordion-item border rounded-2">
                <h2 class="accordion-header">
                  <button class="accordion-button collapsed py-2 px-3 small fw-semibold bg-info-subtle text-info-emphasis" type="button" data-bs-toggle="collapse" data-bs-target="#org-${d.id}">
                    Natural / Clean-Up Prevention
                  </button>
                </h2>
                <div id="org-${d.id}" class="accordion-collapse collapse" data-bs-parent="#accordion-${d.id}">
                  <div class="accordion-body small bg-light p-3">
                    <ul class="mb-0 ps-3">
                      ${d.organicControl.map(o => `<li class="mb-1">${o}</li>`).join('')}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    `).join('');
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchTerm = e.target.value.toLowerCase().trim();
      render();
    });
  }

  if (cropFilter) {
    cropFilter.addEventListener('change', (e) => {
      currentCrop = e.target.value;
      render();
    });
  }

  render();
}

/* -------------------------------------------------------------------------- */
/* Module 4: Apple Spray Schedule                                             */
/* -------------------------------------------------------------------------- */
function initSpraySchedule() {
  const tbody = document.getElementById('spray-schedule-table-body');
  if (!tbody) return;

  tbody.innerHTML = APPLE_SPRAY_SCHEDULE.map((item) => `
    <tr>
      <td class="fw-bold text-nowrap text-success">${item.stage}</td>
      <td class="small">
        <strong>${item.approxDate}</strong><br>
        <span class="text-muted">${item.kashmiriTime}</span>
      </td>
      <td class="small text-danger fw-semibold">${item.targetProblems}</td>
      <td class="small text-dark">${item.recommendedSpray}</td>
      <td class="small text-secondary">${item.safetyRule}</td>
    </tr>
  `).join('');
}

/* -------------------------------------------------------------------------- */
/* Module 5: Kashmir Land Unit & Fertilizer Calculator                        */
/* -------------------------------------------------------------------------- */
function initFertilizerCalculator() {
  const form = document.getElementById('fertilizer-calc-form');
  const resultBox = document.getElementById('calc-results');
  const unitSelect = document.getElementById('land-unit');
  const areaInput = document.getElementById('land-area');
  const cropSelect = document.getElementById('calc-crop-select');

  function calculate() {
    const area = parseFloat(areaInput.value);
    const unit = unitSelect.value;
    const cropId = cropSelect.value;

    if (isNaN(area) || area <= 0) {
      resultBox.classList.add('d-none');
      return;
    }

    let kanals = area;
    if (unit === 'marla') kanals = area / 20;
    else if (unit === 'acre') kanals = area * 8;
    else if (unit === 'sqft') kanals = area / 5440;
    else if (unit === 'hectare') kanals = area * 19.76;

    let ureaKg = 0, dapKg = 0, mopKg = 0, fymTons = 0;
    let timingNotes = "";

    if (cropId === 'apple_orchard') {
      ureaKg = kanals * 10.5;
      dapKg = kanals * 15.0;
      mopKg = kanals * 11.2;
      fymTons = kanals * 0.6;
      timingNotes = "Put DAP, Potash, and cow dung around trees in Dec-Jan. Split Urea in 2 parts: half in March, half in May.";
    } else if (cropId === 'paddy') {
      ureaKg = kanals * 5.5;
      dapKg = kanals * 3.5;
      mopKg = kanals * 2.0;
      fymTons = kanals * 0.5;
      timingNotes = "Put DAP, Potash, and 1/3rd Urea when planting rice seedlings. Spread remaining Urea in 2 rounds over the next 45 days.";
    } else if (cropId === 'saffron') {
      ureaKg = kanals * 4.5;
      dapKg = kanals * 8.0;
      mopKg = kanals * 5.0;
      fymTons = kanals * 1.5;
      timingNotes = "Mix old cow dung into dry Karewa soil in July. Add DAP and Potash before planting Saffron bulbs in August.";
    } else if (cropId === 'mustard') {
      ureaKg = kanals * 3.0;
      dapKg = kanals * 3.0;
      mopKg = kanals * 1.5;
      timingNotes = "Put DAP, Potash, and half Urea when sowing in autumn. Add the rest of the Urea in spring rain.";
    } else if (cropId === 'haakh_veg') {
      ureaKg = kanals * 4.0;
      dapKg = kanals * 3.0;
      mopKg = kanals * 2.0;
      fymTons = kanals * 1.0;
      timingNotes = "Mix plenty of cow dung into soil before sowing Haakh seeds. Give light Urea after every leaf picking.";
    }

    resultBox.classList.remove('d-none');

    resultBox.innerHTML = `
      <div class="card border-0 shadow-sm mt-4 bg-white rounded-4 overflow-hidden">
        <div class="card-header bg-white p-4 border-bottom d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div>
            <h5 class="mb-0 fw-bold text-dark">Fertilizer & Manure Needed</h5>
            <div class="small text-muted">Your Land Size: ${area} ${unit.toUpperCase()} (= <strong>${kanals.toFixed(2)} Kanals</strong>)</div>
          </div>
          <button class="btn btn-outline-secondary btn-sm" onclick="window.print()">
            <i class="fa-solid fa-print me-1"></i> Print
          </button>
        </div>
        <div class="card-body p-4">
          <div class="row g-3 text-center mb-4">
            <div class="col-md-3 col-6">
              <div class="p-3 border rounded-3 bg-light">
                <span class="text-muted small">Urea (For Leaves)</span>
                <h3 class="text-primary fw-bold mb-0 mt-1">${ureaKg.toFixed(1)} <span class="fs-6">kg</span></h3>
                <span class="small text-secondary">~${(ureaKg / 45).toFixed(1)} bags (45kg)</span>
              </div>
            </div>
            <div class="col-md-3 col-6">
              <div class="p-3 border rounded-3 bg-light">
                <span class="text-muted small">D.A.P. (For Roots)</span>
                <h3 class="text-success fw-bold mb-0 mt-1">${dapKg.toFixed(1)} <span class="fs-6">kg</span></h3>
                <span class="small text-secondary">~${(dapKg / 50).toFixed(1)} bags (50kg)</span>
              </div>
            </div>
            <div class="col-md-3 col-6">
              <div class="p-3 border rounded-3 bg-light">
                <span class="text-muted small">Potash (For Fruit Color)</span>
                <h3 class="text-danger fw-bold mb-0 mt-1">${mopKg.toFixed(1)} <span class="fs-6">kg</span></h3>
                <span class="small text-secondary">~${(mopKg / 50).toFixed(1)} bags (50kg)</span>
              </div>
            </div>
            <div class="col-md-3 col-6">
              <div class="p-3 border rounded-3 bg-light">
                <span class="text-muted small">Old Cow Dung</span>
                <h3 class="text-warning fw-bold mb-0 mt-1">${(fymTons * 10).toFixed(1)} <span class="fs-6">Quintals</span></h3>
                <span class="small text-secondary">~${fymTons.toFixed(2)} Tons</span>
              </div>
            </div>
          </div>

          <div class="alert alert-info border-start border-4 border-info mb-0">
            <h6 class="alert-heading fw-bold mb-1">When & How to Put It:</h6>
            <p class="small mb-0 text-dark">${timingNotes}</p>
          </div>
        </div>
      </div>
    `;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    calculate();
    resultBox.scrollIntoView({ behavior: 'smooth' });
  });

  areaInput.addEventListener('input', calculate);
  unitSelect.addEventListener('change', calculate);
  cropSelect.addEventListener('change', calculate);
  calculate();
}

/* -------------------------------------------------------------------------- */
/* Module 6: District Agriculture Overview                                    */
/* -------------------------------------------------------------------------- */
function initDistrictOverview() {
  const select = document.getElementById('district-select-overview');
  const display = document.getElementById('district-info-display');
  if (!select || !display) return;

  function update() {
    const distName = select.value;
    const dist = KASHMIR_DISTRICTS.find(d => d.name === distName) || KASHMIR_DISTRICTS[0];

    display.innerHTML = `
      <div class="card border-0 shadow-sm p-4 bg-light rounded-4">
        <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-3">
          <div>
            <h4 class="text-success fw-bold mb-0"><i class="fa-solid fa-location-dot me-2"></i>District ${dist.name}</h4>
            <span class="text-secondary small fw-semibold">${dist.titleTag}</span>
          </div>
          <span class="small text-muted mt-1 mt-md-0"><strong>Main Market:</strong> ${dist.majorMandi}</span>
        </div>

        <div class="row g-3">
          <div class="col-md-6">
            <div class="p-3 bg-white rounded-3 border h-100">
              <h6 class="fw-bold text-dark mb-2">Main Soil Types:</h6>
              <ul class="mb-0 small ps-3">
                ${dist.primarySoils.map(s => `<li>${s}</li>`).join('')}
              </ul>
            </div>
          </div>
          <div class="col-md-6">
            <div class="p-3 bg-white rounded-3 border h-100">
              <h6 class="fw-bold text-dark mb-2">Top Crops Grown:</h6>
              <div class="d-flex flex-wrap gap-1 mb-2">
                ${dist.keyCrops.map(c => `<span class="badge bg-success-subtle text-success-emphasis border">${c}</span>`).join(' ')}
              </div>
              <div class="small text-muted mt-2 border-top pt-2">
                <strong>Famous For:</strong> ${dist.distinctFact}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  select.addEventListener('change', update);
  update();
}
