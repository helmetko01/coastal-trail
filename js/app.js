(function () {
  const {
    HERO_FEATURED,
    TRAILS,
    TIDE_REGIONS,
    SAFETY_ACCORDION,
    GALLERY_ITEMS,
    MARINE_TICKER_ITEMS,
    createCoastalFallbackSvg
  } = window.CoastalData;

const STORAGE_KEYS = {
  theme: 'coastal_theme_v1',
  stamps: 'coastal_stamps_v1',
  checklist: 'coastal_checklist_v1'
};

const state = {
  region: '전체',
  difficulty: '전체',
  theme: '전체',
  search: '',
  speedKmh: 4.2,
  activeTrailId: null,
  lightboxIndex: 0,
  elevChart: null,
  stamps: loadJson(STORAGE_KEYS.stamps, {}),
  checklist: loadJson(STORAGE_KEYS.checklist, {})
};

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 스토리지 접근 제한 환경에서도 앱 동작 유지
  }
}

function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

/**
 * 외부 이미지 URL을 설정하고 실패 시 SVG 바다 그라데이션 폴백을 적용한다.
 */
function setImageWithFallback(imgEl, src, title, paletteIndex = 0) {
  const fallbackUri = createCoastalFallbackSvg(title, paletteIndex);
  imgEl.dataset.fallbackApplied = 'false';
  imgEl.onerror = () => {
    if (imgEl.dataset.fallbackApplied === 'true') return;
    imgEl.dataset.fallbackApplied = 'true';
    imgEl.src = fallbackUri;
  };
  imgEl.src = src || fallbackUri;
}

/* ==========================================================================
   Theme & Navigation
   ========================================================================== */
function initTheme() {
  const saved = localStorage.getItem(STORAGE_KEYS.theme);
  const initialTheme = saved === 'dark' ? 'dark' : 'light';
  applyTheme(initialTheme);

  const toggleBtn = document.getElementById('themeToggleBtn');
  toggleBtn?.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem(STORAGE_KEYS.theme, next);
  });
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const iconEl = document.getElementById('themeIcon');
  if (iconEl) {
    iconEl.setAttribute('data-lucide', theme === 'dark' ? 'sun' : 'moon');
    refreshIcons();
  }
  if (state.activeTrailId) {
    const activeTrail = TRAILS.find((t) => t.id === state.activeTrailId);
    if (activeTrail) renderElevationChart(activeTrail);
  }
}

function initMarineTicker() {
  const track = document.getElementById('marineTickerTrack');
  if (!track || !Array.isArray(MARINE_TICKER_ITEMS)) return;

  const items = [...MARINE_TICKER_ITEMS, ...MARINE_TICKER_ITEMS];
  track.innerHTML = items
    .map(
      (item) => `
      <span class="ticker-item">
        <span class="ticker-region">${item.region}</span>
        <span class="ticker-metric mono">${item.temp} · ${item.wind} · ${item.wave}</span>
        <span class="ticker-status ${item.level}">${item.status}</span>
      </span>
    `
    )
    .join('');
}

function initNavigation() {
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('navLinks');

  mobileBtn?.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    mobileBtn.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      mobileBtn?.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ==========================================================================
   Parallax & Viewport Reveal
   ========================================================================== */
function initParallaxAndReveal() {
  const header = document.getElementById('siteHeader');
  const bgLayer = document.getElementById('heroParallaxBg');
  const mistLayer = document.getElementById('heroMistLayer');

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      const y = window.scrollY;
      if (header) {
        header.classList.toggle('scrolled', y > 24);
      }
      if (bgLayer && y < window.innerHeight * 1.2) {
        bgLayer.style.transform = `translate3d(0, ${y * 0.28}px, 0) scale(1.06)`;
      }
      if (mistLayer && y < window.innerHeight * 1.2) {
        mistLayer.style.transform = `translate3d(0, ${y * -0.14}px, 0)`;
      }
      ticking = false;
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }
}

/* ==========================================================================
   Hero Section
   ========================================================================== */
function initHero() {
  const heroImg = document.getElementById('heroBgImg');
  if (heroImg) {
    setImageWithFallback(heroImg, HERO_FEATURED.heroImage, HERO_FEATURED.title, 0);
  }

  document.getElementById('heroBadgeText').textContent = HERO_FEATURED.badge;
  document.getElementById('heroTrailTitle').textContent = HERO_FEATURED.title;
  document.getElementById('heroTrailRegion').textContent = HERO_FEATURED.region;
  document.getElementById('heroTrailDist').textContent = `${HERO_FEATURED.distanceKm} km`;
  document.getElementById('heroTrailTime').textContent = HERO_FEATURED.durationText;
  document.getElementById('heroTrailWeather').textContent = `${HERO_FEATURED.tempC}°C · ${HERO_FEATURED.windMs} m/s`;
  document.getElementById('heroTrailDiff').textContent = HERO_FEATURED.difficulty;

  document.getElementById('heroOpenDetailBtn')?.addEventListener('click', () => {
    openTrailModal(HERO_FEATURED.trailId);
  });
}

/* ==========================================================================
   Trail Explorer & Multi-Filters
   ========================================================================== */
function getDifficultyBadgeClass(difficulty) {
  if (difficulty.startsWith('쉬움')) return 'badge-diff-easy';
  if (difficulty.startsWith('보통')) return 'badge-diff-medium';
  return 'badge-diff-hard';
}

function getFilteredTrails() {
  const q = state.search.trim().toLowerCase();
  return TRAILS.filter((trail) => {
    const matchRegion = state.region === '전체' || trail.region === state.region;
    const matchDiff = state.difficulty === '전체' || trail.difficulty === state.difficulty;
    const matchTheme = state.theme === '전체' || trail.themes.includes(state.theme);
    const matchSearch =
      !q ||
      trail.name.toLowerCase().includes(q) ||
      trail.location.toLowerCase().includes(q) ||
      trail.subtitle.toLowerCase().includes(q) ||
      trail.summary.toLowerCase().includes(q) ||
      trail.tags.some((tag) => tag.toLowerCase().includes(q));
    return matchRegion && matchDiff && matchTheme && matchSearch;
  });
}

function renderTrailGrid() {
  const grid = document.getElementById('trailGrid');
  const countEl = document.getElementById('trailCountNum');
  const filtered = getFilteredTrails();

  if (countEl) countEl.textContent = String(filtered.length);
  if (!grid) return;

  grid.innerHTML = '';

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <p style="margin:0 0 12px;font-weight:700;font-size:1.05rem;">조건에 맞는 해안 둘레길이 없습니다.</p>
        <p style="margin:0 0 16px;color:var(--text-muted);font-size:0.92rem;">필터 조건을 완화하거나 검색어를 변경해 보세요.</p>
        <button type="button" class="btn btn-primary" id="emptyResetBtn">모든 코스 보기</button>
      </div>
    `;
    document.getElementById('emptyResetBtn')?.addEventListener('click', resetFilters);
    return;
  }

  filtered.forEach((trail, idx) => {
    const isStamped = Boolean(state.stamps[trail.id]);
    const card = document.createElement('article');
    card.className = 'trail-card';
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `${trail.name} 상세 보기`);

    card.innerHTML = `
      <div class="trail-card-media">
        <img alt="${trail.name} 해안 풍경" loading="lazy" />
        <div class="trail-card-badges">
          <span class="badge badge-region">${trail.region}</span>
          <span class="badge ${getDifficultyBadgeClass(trail.difficulty)}">${trail.difficulty}</span>
        </div>
        ${
          isStamped
            ? `<span class="trail-stamped-tag"><i data-lucide="check-circle-2" style="width:13px;height:13px;"></i>완주</span>`
            : ''
        }
      </div>
      <div class="trail-card-body">
        <h3 class="trail-card-title">${trail.name}</h3>
        <p class="trail-card-sub">${trail.subtitle}</p>
        <p class="trail-card-desc">${trail.summary}</p>
        <div class="trail-stats">
          <div class="trail-stat">
            <i data-lucide="route" style="width:16px;height:16px;color:var(--color-teal);"></i>
            <span>총 <strong class="mono">${trail.distanceKm} km</strong></span>
          </div>
          <div class="trail-stat">
            <i data-lucide="clock" style="width:16px;height:16px;color:var(--color-coral);"></i>
            <span><strong>${trail.durationText}</strong></span>
          </div>
        </div>
        <div class="trail-tags">
          ${trail.tags.slice(0, 3).map((tag) => `<span class="trail-tag">#${tag}</span>`).join('')}
        </div>
      </div>
    `;

    const imgEl = card.querySelector('img');
    setImageWithFallback(imgEl, trail.image, trail.name, idx);

    card.addEventListener('click', () => openTrailModal(trail.id));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openTrailModal(trail.id);
      }
    });

    grid.appendChild(card);
  });

  refreshIcons();
}

function bindFilterGroup(groupId, stateKey) {
  const group = document.getElementById(groupId);
  if (!group) return;
  group.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-chip');
    if (!btn) return;
    group.querySelectorAll('.filter-chip').forEach((chip) => chip.classList.remove('active'));
    btn.classList.add('active');
    state[stateKey] = btn.dataset.value;
    renderTrailGrid();
  });
}

function resetFilters() {
  state.region = '전체';
  state.difficulty = '전체';
  state.theme = '전체';
  state.search = '';

  const searchInput = document.getElementById('trailSearchInput');
  if (searchInput) searchInput.value = '';

  ['regionFilterGroup', 'difficultyFilterGroup', 'themeFilterGroup'].forEach((id) => {
    const group = document.getElementById(id);
    group?.querySelectorAll('.filter-chip').forEach((chip, i) => {
      chip.classList.toggle('active', i === 0);
    });
  });

  renderTrailGrid();
}

function initExplorer() {
  bindFilterGroup('regionFilterGroup', 'region');
  bindFilterGroup('difficultyFilterGroup', 'difficulty');
  bindFilterGroup('themeFilterGroup', 'theme');

  const searchInput = document.getElementById('trailSearchInput');
  searchInput?.addEventListener('input', (e) => {
    state.search = e.target.value;
    renderTrailGrid();
  });

  document.getElementById('resetFiltersBtn')?.addEventListener('click', resetFilters);
  renderTrailGrid();
}

/* ==========================================================================
   Trail Detail Modal & Coastal Elevation Profile SVG
   ========================================================================== */
function buildElevationSvg(elevation) {
  const { points, maxM } = elevation;
  const width = 760;
  const height = 190;
  const padX = 44;
  const padTop = 26;
  const padBottom = 38;
  const chartW = width - padX * 2;
  const chartH = height - padTop - padBottom;
  const topScale = Math.max(maxM * 1.15, 40);

  const coords = points.map((pt, i) => {
    const x = padX + (chartW * i) / Math.max(points.length - 1, 1);
    const y = padTop + chartH - (pt.elev / topScale) * chartH;
    return { ...pt, x, y };
  });

  const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${padTop + chartH} L ${coords[0].x.toFixed(1)} ${padTop + chartH} Z`;

  return `
    <svg viewBox="0 0 ${width} ${height}" width="100%" height="190" role="img" aria-label="코스 고도 프로필 그래프">
      <defs>
        <linearGradient id="elevGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#14B8A6" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#0E7490" stop-opacity="0.03"/>
        </linearGradient>
      </defs>
      <line x1="${padX}" y1="${padTop + chartH}" x2="${width - padX}" y2="${padTop + chartH}" stroke="rgba(148,163,184,0.35)" stroke-width="1"/>
      <path d="${areaPath}" fill="url(#elevGrad)"/>
      <path d="${linePath}" fill="none" stroke="#0E7490" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      ${coords
        .map(
          (c) => `
          <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4.5" fill="#F97316" stroke="#FFFFFF" stroke-width="2"/>
          <text x="${c.x.toFixed(1)}" y="${(c.y - 10).toFixed(1)}" text-anchor="middle" fill="currentColor" font-size="11" font-family="JetBrains Mono, monospace" font-weight="700">${c.elev}m</text>
          <text x="${c.x.toFixed(1)}" y="${height - 12}" text-anchor="middle" fill="var(--text-muted)" font-size="10.5" font-family="Pretendard, sans-serif">${c.label}</text>
        `
        )
        .join('')}
    </svg>
  `;
}

function renderElevationChart(trail) {
  const wrap = document.getElementById('modalElevSvgWrap');
  if (!wrap) return;

  if (typeof window.Chart !== 'function') {
    wrap.className = 'elevation-svg-wrap';
    wrap.innerHTML = buildElevationSvg(trail.elevation);
    return;
  }

  wrap.className = 'elevation-chart-wrap';
  let canvas = document.getElementById('modalElevChart');
  if (!canvas) {
    wrap.innerHTML = '<canvas id="modalElevChart" aria-label="코스 고도 및 경사도 프로필 차트"></canvas>';
    canvas = document.getElementById('modalElevChart');
  }

  if (state.elevChart) {
    state.elevChart.destroy();
    state.elevChart = null;
  }

  const ctx = canvas.getContext('2d');
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const tickColor = isDark ? '#94A3B8' : '#64748B';
  const gridColor = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 44, 89, 0.08)';
  const lineColor = isDark ? '#2DD4BF' : '#0E7490';

  const gradient = ctx.createLinearGradient(0, 0, 0, 220);
  gradient.addColorStop(0, isDark ? 'rgba(45, 212, 191, 0.42)' : 'rgba(20, 184, 166, 0.36)');
  gradient.addColorStop(1, isDark ? 'rgba(14, 116, 144, 0.02)' : 'rgba(14, 116, 144, 0.02)');

  const labels = trail.elevation.points.map((pt) => pt.label);
  const values = trail.elevation.points.map((pt) => pt.elev);

  state.elevChart = new window.Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: '고도 (m)',
          data: values,
          borderColor: lineColor,
          backgroundColor: gradient,
          borderWidth: 3,
          fill: true,
          tension: 0.42,
          pointRadius: 4.5,
          pointHoverRadius: 7,
          pointBackgroundColor: '#F97316',
          pointBorderColor: '#FFFFFF',
          pointBorderWidth: 2
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: isDark ? 'rgba(6, 19, 38, 0.94)' : 'rgba(15, 44, 89, 0.92)',
          titleFont: { family: 'Pretendard, sans-serif', size: 12, weight: '700' },
          bodyFont: { family: 'JetBrains Mono, monospace', size: 12 },
          padding: 10,
          cornerRadius: 10,
          callbacks: {
            label: (context) => {
              const idx = context.dataIndex;
              const cur = context.parsed.y;
              if (idx === 0) return `고도: ${cur}m (출발 지점)`;
              const diff = cur - values[idx - 1];
              const diffText = diff >= 0 ? `+${diff}m 오르막` : `${diff}m 내리막`;
              return `고도: ${cur}m (${diffText})`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            color: tickColor,
            font: { family: 'Pretendard, sans-serif', size: 11 }
          }
        },
        y: {
          beginAtZero: true,
          suggestedMax: Math.max(trail.elevation.maxM + 15, 50),
          grid: { color: gridColor },
          ticks: {
            color: tickColor,
            font: { family: 'JetBrains Mono, monospace', size: 11 },
            callback: (val) => `${val}m`
          }
        }
      }
    }
  });
}

function openTrailModal(trailId) {
  const trail = TRAILS.find((t) => t.id === trailId);
  if (!trail) return;
  state.activeTrailId = trail.id;

  const backdrop = document.getElementById('trailModalBackdrop');
  const heroImg = document.getElementById('modalHeroImg');
  setImageWithFallback(heroImg, trail.image, trail.name, TRAILS.indexOf(trail));
  heroImg.alt = `${trail.name} 대표 풍경`;

  document.getElementById('modalRegionBadge').textContent = `${trail.region} · ${trail.location}`;
  document.getElementById('modalTrailTitle').textContent = trail.name;
  document.getElementById('modalTrailSub').textContent = trail.subtitle;
  document.getElementById('modalTrailSummary').textContent = trail.summary;
  document.getElementById('modalDist').textContent = `${trail.distanceKm} km`;
  document.getElementById('modalTime').textContent = trail.durationText;
  document.getElementById('modalDiff').textContent = trail.difficulty;
  document.getElementById('modalCoord').textContent = trail.coordinates;

  document.getElementById('modalElevStats').innerHTML = `
    <span>최저 ${trail.elevation.minM}m</span>
    <span>최고 ${trail.elevation.maxM}m</span>
    <span>누적상승 +${trail.elevation.gainM}m</span>
  `;
  renderElevationChart(trail);
  document.getElementById('modalTideNote').textContent = `물때·기상 참고: ${trail.tideNote}`;

  document.getElementById('modalPhotoSpots').innerHTML = trail.photoSpots
    .map(
      (spot) => `
      <div class="photo-spot-item">
        <strong>${spot.name}</strong>
        <p>${spot.tip}</p>
      </div>
    `
    )
    .join('');

  renderModalChecklist(trail);
  updateModalStampButton(trail.id);

  backdrop.classList.add('open');
  document.body.style.overflow = 'hidden';
  refreshIcons();
}

function renderModalChecklist(trail) {
  const container = document.getElementById('modalChecklist');
  const savedItems = state.checklist[trail.id] || {};
  container.innerHTML = '';

  trail.checklist.forEach((item, index) => {
    const checked = Boolean(savedItems[index]);
    const label = document.createElement('label');
    label.className = `checklist-row ${checked ? 'checked' : ''}`;
    label.innerHTML = `
      <input type="checkbox" ${checked ? 'checked' : ''} />
      <span>${item}</span>
    `;
    const checkbox = label.querySelector('input');
    checkbox.addEventListener('change', () => {
      if (!state.checklist[trail.id]) state.checklist[trail.id] = {};
      state.checklist[trail.id][index] = checkbox.checked;
      label.classList.toggle('checked', checkbox.checked);
      saveJson(STORAGE_KEYS.checklist, state.checklist);
    });
    container.appendChild(label);
  });
}

function updateModalStampButton(trailId) {
  const isStamped = Boolean(state.stamps[trailId]);
  const btnText = document.getElementById('modalStampBtnText');
  if (btnText) {
    btnText.textContent = isStamped ? '완주 스탬프 취소하기' : '이 코스 완주 스탬프 찍기';
  }
}

function closeTrailModal() {
  document.getElementById('trailModalBackdrop')?.classList.remove('open');
  document.body.style.overflow = '';
  state.activeTrailId = null;
}

function initModal() {
  const backdrop = document.getElementById('trailModalBackdrop');
  document.getElementById('modalCloseBtn')?.addEventListener('click', closeTrailModal);
  backdrop?.addEventListener('click', (e) => {
    if (e.target === backdrop) closeTrailModal();
  });

  document.getElementById('modalToggleStampBtn')?.addEventListener('click', () => {
    if (!state.activeTrailId) return;
    toggleStamp(state.activeTrailId);
    updateModalStampButton(state.activeTrailId);
  });

  document.getElementById('modalApplySimBtn')?.addEventListener('click', () => {
    const trail = TRAILS.find((t) => t.id === state.activeTrailId);
    if (!trail) return;
    const distSlider = document.getElementById('simDistance');
    if (distSlider) {
      distSlider.value = String(Math.min(30, Math.max(1, Math.round(trail.distanceKm * 2) / 2)));
      updatePaceSimulator();
    }
    closeTrailModal();
    document.getElementById('dashboard')?.scrollIntoView({ behavior: 'smooth' });
  });
}

/* ==========================================================================
   Pace & Wind Chill Simulator
   ========================================================================== */
function calculateWindChill(tempC, windMs) {
  const windKmh = windMs * 3.6;
  if (windKmh <= 4.8) return tempC;
  if (tempC <= 10) {
    return 13.12 + 0.6215 * tempC - 11.37 * Math.pow(windKmh, 0.16) + 0.3965 * tempC * Math.pow(windKmh, 0.16);
  }
  // 10°C 초과 구간에서는 해풍 냉각 체감 보정 적용
  return tempC - Math.min(windMs * 0.45, 6.5);
}

function getOutfitAdvice(feelsLike, windMs) {
  const windWarning = windMs >= 9 ? ' 해풍이 강하므로 모자 스트랩과 방풍 아우터를 꼭 챙기세요.' : '';
  if (feelsLike <= 2) {
    return `방풍·보온 다운 재킷과 기모 이너, 방한 장갑·넥게이터 착용을 권장합니다.${windWarning}`;
  }
  if (feelsLike <= 10) {
    return `속건성 긴팔 이너 위에 플리스와 방풍 윈드브레이커를 겹쳐 입기 좋습니다.${windWarning}`;
  }
  if (feelsLike <= 18) {
    return `가벼운 긴팔 기능성 티셔츠와 얇은 바람막이 레이어링이 쾌적합니다.${windWarning}`;
  }
  if (feelsLike <= 25) {
    return `통풍이 잘되는 반팔·얇은 긴팔과 자외선 차단 모자, 충분한 식수를 준비하세요.${windWarning}`;
  }
  return `무더위 해안 트레킹입니다. 쿨링 기능성 의류, 선글라스, 전해질 음료와 휴식 일정을 넉넉히 잡으세요.${windWarning}`;
}

function updatePaceSimulator() {
  const dist = parseFloat(document.getElementById('simDistance')?.value || '10');
  const temp = parseFloat(document.getElementById('simTemp')?.value || '14');
  const wind = parseFloat(document.getElementById('simWind')?.value || '5');
  const speed = state.speedKmh;

  document.getElementById('simDistanceVal').textContent = `${dist.toFixed(1)} km`;
  document.getElementById('simSpeedVal').textContent = `${speed.toFixed(1)} km/h`;
  document.getElementById('simTempVal').textContent = `${temp} °C`;
  document.getElementById('simWindVal').textContent = `${wind.toFixed(1)} m/s`;

  const totalMinutes = Math.round((dist / speed) * 60);
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  document.getElementById('resDuration').textContent = hours > 0 ? `${hours}시간 ${mins}분` : `${mins}분`;

  // 65kg 성인 기준 보행 속도별 소비 칼로리 근사 (MET 3.5 ~ 5.3)
  const met = speed < 3.5 ? 3.5 : speed < 4.8 ? 4.3 : 5.3;
  const calories = Math.round(met * 65 * (totalMinutes / 60));
  document.getElementById('resCalories').textContent = `${calories.toLocaleString()} kcal`;

  const feelsLike = calculateWindChill(temp, wind);
  document.getElementById('resWindChill').textContent = `${feelsLike.toFixed(1)} °C`;
  document.getElementById('resOutfit').textContent = getOutfitAdvice(feelsLike, wind);
}

function initDashboard() {
  ['simDistance', 'simTemp', 'simWind'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', updatePaceSimulator);
  });

  const paceGroup = document.getElementById('paceSegment');
  paceGroup?.addEventListener('click', (e) => {
    const btn = e.target.closest('.pace-btn');
    if (!btn) return;
    paceGroup.querySelectorAll('.pace-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.speedKmh = parseFloat(btn.dataset.speed || '4.2');
    updatePaceSimulator();
  });

  updatePaceSimulator();

  // Tide list
  const tideList = document.getElementById('tideList');
  if (tideList) {
    tideList.innerHTML = TIDE_REGIONS.map(
      (item) => `
      <div class="tide-item">
        <div class="tide-item-top">
          <span class="tide-region-name">${item.region}</span>
          <span class="tide-status-pill ${item.statusLevel}">${item.status}</span>
        </div>
        <div class="tide-times mono">
          <span>간조: ${item.lowTide}</span>
          <span>만조: ${item.highTide}</span>
          <span>${item.tideRange}</span>
        </div>
        <p class="tide-advice">${item.advice}</p>
      </div>
    `
    ).join('');
  }

  // Safety Accordion
  const accordion = document.getElementById('safetyAccordion');
  if (accordion) {
    accordion.innerHTML = SAFETY_ACCORDION.map(
      (sec, idx) => `
      <div class="accordion-item ${idx === 0 ? 'open' : ''}">
        <button type="button" class="accordion-trigger" aria-expanded="${idx === 0}">
          <span class="accordion-trigger-left">
            <span class="accordion-badge">${sec.badge}</span>
            <span>${sec.title}</span>
          </span>
          <i data-lucide="chevron-down" class="accordion-chevron" style="width:18px;height:18px;"></i>
        </button>
        <div class="accordion-content" style="${idx === 0 ? 'max-height:360px;' : ''}">
          <div class="accordion-inner">
            <ul>
              ${sec.content.map((line) => `<li>${line}</li>`).join('')}
            </ul>
          </div>
        </div>
      </div>
    `
    ).join('');

    accordion.querySelectorAll('.accordion-trigger').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const item = trigger.closest('.accordion-item');
        const content = item.querySelector('.accordion-content');
        const willOpen = !item.classList.contains('open');

        item.classList.toggle('open', willOpen);
        trigger.setAttribute('aria-expanded', String(willOpen));
        content.style.maxHeight = willOpen ? `${content.scrollHeight}px` : '0px';
      });
    });
  }

  refreshIcons();
}

/* ==========================================================================
   Gallery & Lightbox
   ========================================================================== */
function openLightbox(index) {
  state.lightboxIndex = (index + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
  const item = GALLERY_ITEMS[state.lightboxIndex];
  const imgEl = document.getElementById('lightboxImg');
  setImageWithFallback(imgEl, item.image, item.title, state.lightboxIndex);
  imgEl.alt = item.title;

  document.getElementById('lightboxRegion').textContent = item.region;
  document.getElementById('lightboxTitle').textContent = item.title;
  document.getElementById('lightboxCaption').textContent = item.caption;

  document.getElementById('lightboxBackdrop')?.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  document.getElementById('lightboxBackdrop')?.classList.remove('open');
  document.body.style.overflow = '';
}

function initGallery() {
  const grid = document.getElementById('bentoGallery');
  if (!grid) return;

  grid.innerHTML = '';
  GALLERY_ITEMS.forEach((item, index) => {
    const card = document.createElement('figure');
    card.className = `gallery-card ${item.size}`;
    card.style.margin = '0';
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `${item.title} 크게 보기`);

    card.innerHTML = `
      <img alt="${item.title}" loading="lazy" />
      <figcaption class="gallery-caption">
        <small>${item.region}</small>
        <strong>${item.title}</strong>
      </figcaption>
    `;

    const imgEl = card.querySelector('img');
    setImageWithFallback(imgEl, item.image, item.title, index);

    card.addEventListener('click', () => openLightbox(index));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(index);
      }
    });

    grid.appendChild(card);
  });

  const lbBackdrop = document.getElementById('lightboxBackdrop');
  document.getElementById('lightboxCloseBtn')?.addEventListener('click', closeLightbox);
  document.getElementById('lightboxPrevBtn')?.addEventListener('click', () => openLightbox(state.lightboxIndex - 1));
  document.getElementById('lightboxNextBtn')?.addEventListener('click', () => openLightbox(state.lightboxIndex + 1));
  lbBackdrop?.addEventListener('click', (e) => {
    if (e.target === lbBackdrop) closeLightbox();
  });
}

/* ==========================================================================
   Walking Stamp Log (localStorage)
   ========================================================================== */
function getRankLabel(count) {
  if (count === 0) return '해안길 입문자';
  if (count <= 3) return '바닷바람 산책가';
  if (count <= 6) return '파도 길잡이';
  if (count <= 9) return '해안 트레킹 마스터';
  return '코리아둘레길 그랜드슬램';
}

function toggleStamp(trailId) {
  if (state.stamps[trailId]) {
    delete state.stamps[trailId];
  } else {
    const now = new Date();
    const dateStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;
    state.stamps[trailId] = dateStr;
  }
  saveJson(STORAGE_KEYS.stamps, state.stamps);
  renderStampLog();
  renderTrailGrid();
}

function renderStampLog() {
  const total = TRAILS.length;
  const completedCount = TRAILS.filter((t) => Boolean(state.stamps[t.id])).length;
  const percent = Math.round((completedCount / total) * 100);

  document.getElementById('navStampCount').textContent = `${completedCount} / ${total}`;
  document.getElementById('stampProgressText').textContent = `${completedCount} / ${total} (${percent}%)`;
  document.getElementById('stampRankText').textContent = getRankLabel(completedCount);
  document.getElementById('stampProgressFill').style.width = `${percent}%`;
  document.getElementById('stampProgressBar')?.setAttribute('aria-valuenow', String(percent));

  const grid = document.getElementById('stampGrid');
  if (!grid) return;
  grid.innerHTML = '';

  TRAILS.forEach((trail) => {
    const stampedDate = state.stamps[trail.id];
    const isStamped = Boolean(stampedDate);
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `stamp-card ${isStamped ? 'stamped' : ''}`;
    card.innerHTML = `
      <div class="stamp-seal" aria-hidden="true">
        <i data-lucide="${isStamped ? 'award' : 'footprints'}" style="width:24px;height:24px;"></i>
      </div>
      <div class="stamp-name">${trail.name}</div>
      <div class="stamp-date mono">${isStamped ? `완주 · ${stampedDate}` : '클릭해 스탬프 찍기'}</div>
    `;
    card.addEventListener('click', () => toggleStamp(trail.id));
    grid.appendChild(card);
  });

  refreshIcons();
}

function initStampLog() {
  document.getElementById('resetStampsBtn')?.addEventListener('click', () => {
    state.stamps = {};
    saveJson(STORAGE_KEYS.stamps, state.stamps);
    renderStampLog();
    renderTrailGrid();
  });
  renderStampLog();
}

/* ==========================================================================
   Global Keyboard Shortcuts & Bootstrap
   ========================================================================== */
function initGlobalEvents() {
  document.addEventListener('keydown', (e) => {
    const modalOpen = document.getElementById('trailModalBackdrop')?.classList.contains('open');
    const lbOpen = document.getElementById('lightboxBackdrop')?.classList.contains('open');

    if (e.key === 'Escape') {
      if (modalOpen) closeTrailModal();
      if (lbOpen) closeLightbox();
    } else if (lbOpen && e.key === 'ArrowLeft') {
      openLightbox(state.lightboxIndex - 1);
    } else if (lbOpen && e.key === 'ArrowRight') {
      openLightbox(state.lightboxIndex + 1);
    }
  });
}

  document.addEventListener('DOMContentLoaded', () => {
    document.documentElement.classList.add('js-ready');
    initTheme();
    initMarineTicker();
    initNavigation();
    initHero();
    initExplorer();
    initModal();
    initDashboard();
    initGallery();
    initStampLog();
    initParallaxAndReveal();
    initGlobalEvents();
    refreshIcons();
  });
})();
