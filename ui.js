/**
 * PulseFuel — UI Rendering, SVG Visualizations & Event Handlers
 */
(function (global) {
  'use strict';

  const Store = global.PulseFuelStore;
  const Data = global.PulseFuelData;

  let uiState = {
    microFilter: 'all',
    foodCategory: 'All',
    foodSearch: '',
    modalSelectedFoodId: null,
    modalSearch: '',
    tourOpen: false,
    tourStep: 0
  };

  const TOUR_STEPS = [
    {
      tab: 'today',
      selector: null,
      title: 'Welcome to PulseFuel',
      desc: 'Your all-in-one tracker for calories, protein, carbs, fats, hydration, and 11 essential vitamins & minerals. Let’s take a 30-second tour of the app.',
      tip: 'Everything saves locally in your browser—no account or sign-up needed.'
    },
    {
      tab: 'today',
      selector: '.dashboard-grid',
      title: 'Daily Calories, Macros & Hydration',
      desc: 'See remaining calories at a glance, adjust for workout burn, track Protein/Carbs/Fat/Fiber bars, and tap +8 oz or +16 oz to log water.',
      tip: 'Tip: Click "Edit Targets" anytime to customize your macro split.'
    },
    {
      tab: 'today',
      selector: '#mealsContainer',
      title: 'Fast Meal Logging & Favorites',
      desc: 'Add foods directly under Breakfast, Lunch, Dinner, or Snacks—or use the Quick Re-Log Favorites bar and inline −/+ steppers to adjust servings.',
      tip: 'Tip: Use the "+ Log Food" button in the top bar from any tab.'
    },
    {
      tab: 'micros',
      selector: '.micros-hero',
      title: 'Vitamins, Minerals & Smart Boosters',
      desc: 'Training increases your need for Vitamin D, Iron, Potassium, Magnesium, and B vitamins. Filter by "Needs Boost" to see low nutrients and add top food sources in one tap.',
      tip: 'Tip: Every food in the database includes full micronutrient estimates.'
    },
    {
      tab: 'foods',
      selector: '.library-controls',
      title: '115+ Foods & Specific Ingredients',
      desc: 'Search meals or single cooking ingredients—from olive oil, butter, and soy sauce to garlic, chickpeas, tofu, and salmon—or create your own custom foods.',
      tip: 'Tip: Filter by "Ingredients & Sauces" when logging home-cooked recipes.'
    },
    {
      tab: 'goals',
      selector: '.presets-card',
      title: 'Diet Presets, Calculator & Trends',
      desc: 'Pick a fitness focus like Lean Cut, Lean Bulk, Keto, or Plant-Powered, calculate your TDEE below, and track your 7-day consistency chart.',
      tip: 'You can replay this tour anytime using the "?" button in the top-right.'
    }
  ];

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fmtNum(n) {
    return Number(n || 0).toLocaleString();
  }

  function showToast(message) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 2800);
  }

  function getMealIconSvg(iconName) {
    if (iconName === 'sun') {
      return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>';
    }
    if (iconName === 'bolt') {
      return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>';
    }
    if (iconName === 'moon') {
      return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
    }
    return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"></path></svg>';
  }

  /* ---------- Top Bar, Theme, Date & Navigation ---------- */
  function renderChrome(state) {
    document.documentElement.setAttribute('data-theme', state.theme || 'light');

    // Tab active state (desktop + mobile)
    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === state.activeTab);
    });
    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.id === `tab-${state.activeTab}`);
    });

    // Show date bar on Today & Micros tabs
    const dateBar = document.getElementById('dateBar');
    if (dateBar) {
      dateBar.style.display = state.activeTab === 'today' || state.activeTab === 'micros' ? 'flex' : 'none';
    }

    const labelEl = document.getElementById('dateLabel');
    const subEl = document.getElementById('dateSubLabel');
    if (labelEl) labelEl.textContent = Store.formatDateLabel(state.selectedDate);
    if (subEl) {
      const [y, m, d] = state.selectedDate.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      subEl.textContent = dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    }

    const preset = Data.DIET_PRESETS[state.profile.dietId] || Data.DIET_PRESETS.maintain;
    const badge = document.getElementById('activeDietBadge');
    if (badge) badge.textContent = `Plan: ${preset.name}`;

    const streak = Store.getLoggingStreak();
    const streakEl = document.getElementById('streakCount');
    if (streakEl) streakEl.textContent = `${streak}d streak`;
  }

  /* ---------- Tab 1: Today Dashboard ---------- */
  function renderCalorieRing(consumed, target) {
    const container = document.getElementById('calorieRingContainer');
    if (!container) return;

    const size = 158;
    const stroke = 14;
    const radius = (size - stroke) / 2;
    const circumference = 2 * Math.PI * radius;
    const ratio = target > 0 ? consumed / target : 0;
    const clamped = Math.min(1, Math.max(0, ratio));
    const offset = circumference * (1 - clamped);
    const remaining = target - consumed;
    const isOver = remaining < 0;

    const strokeColor = isOver ? '#f43f5e' : 'url(#calorieGrad)';

    container.innerHTML = `
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
        <defs>
          <linearGradient id="calorieGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#10b981" />
            <stop offset="100%" stop-color="#06b6d4" />
          </linearGradient>
        </defs>
        <circle cx="${size / 2}" cy="${size / 2}" r="${radius}"
          fill="none" stroke="var(--border)" stroke-width="${stroke}" opacity="0.55" />
        <circle cx="${size / 2}" cy="${size / 2}" r="${radius}"
          fill="none" stroke="${strokeColor}" stroke-width="${stroke}"
          stroke-linecap="round"
          stroke-dasharray="${circumference.toFixed(2)}"
          stroke-dashoffset="${offset.toFixed(2)}"
          transform="rotate(-90 ${size / 2} ${size / 2})" />
      </svg>
      <div class="ring-center">
        <span class="ring-value">${fmtNum(Math.abs(remaining))}</span>
        <span class="ring-label">${isOver ? 'kcal over' : 'kcal left'}</span>
      </div>
    `;
  }

  function renderToday(state) {
    const totals = Store.getDayTotals(state.selectedDate);
    const goals = state.goals;

    // Welcome banner when selected day has no entries and total logs across app are empty
    const hasAnyLogs = Object.values(state.logs).some((d) => d && d.entries && d.entries.length > 0);
    const welcomeBanner = document.getElementById('welcomeBanner');
    if (welcomeBanner) {
      welcomeBanner.hidden = hasAnyLogs;
    }

    // Calories card
    renderCalorieRing(totals.calories, goals.calories);
    document.getElementById('calorieGoalSubtitle').textContent = `Target: ${fmtNum(goals.calories)} kcal`;
    document.getElementById('statConsumed').textContent = `${fmtNum(totals.calories)} kcal`;
    document.getElementById('statTarget').textContent = `${fmtNum(goals.calories)} kcal`;

    const burnInput = document.getElementById('burnedCaloriesInput');
    if (burnInput && document.activeElement !== burnInput) {
      burnInput.value = totals.burnedCalories || 0;
    }

    const net = Math.max(0, totals.calories - (totals.burnedCalories || 0));
    document.getElementById('statNet').textContent = `${fmtNum(net)} kcal`;

    const statusChip = document.getElementById('calorieStatusChip');
    const diff = totals.calories - goals.calories;
    if (totals.calories === 0) {
      statusChip.textContent = 'Ready to Log';
      statusChip.className = 'status-chip';
    } else if (diff > 150) {
      statusChip.textContent = `+${fmtNum(diff)} Over`;
      statusChip.className = 'status-chip over';
    } else if (Math.abs(diff) <= 150) {
      statusChip.textContent = 'Right on Target';
      statusChip.className = 'status-chip';
    } else {
      statusChip.textContent = `${fmtNum(Math.abs(diff))} Remaining`;
      statusChip.className = 'status-chip warn';
    }

    // Macro Bars
    const macroTotalKcal = totals.protein * 4 + totals.carbs * 4 + totals.fat * 9;
    const pSplit = macroTotalKcal > 0 ? Math.round(((totals.protein * 4) / macroTotalKcal) * 100) : 0;
    const cSplit = macroTotalKcal > 0 ? Math.round(((totals.carbs * 4) / macroTotalKcal) * 100) : 0;
    const fSplit = macroTotalKcal > 0 ? Math.round(((totals.fat * 9) / macroTotalKcal) * 100) : 0;

    document.getElementById('macroSplitSummary').textContent =
      macroTotalKcal > 0 ? `Current split: ${pSplit}% P · ${cSplit}% C · ${fSplit}% F` : 'Protein · Carbs · Fat · Fiber';

    const macrosSpec = [
      { label: 'Protein', val: totals.protein, goal: goals.protein, color: 'var(--protein)', unit: 'g' },
      { label: 'Carbs', val: totals.carbs, goal: goals.carbs, color: 'var(--carbs)', unit: 'g' },
      { label: 'Fat', val: totals.fat, goal: goals.fat, color: 'var(--fat)', unit: 'g' },
      { label: 'Fiber', val: totals.fiber, goal: goals.fiber, color: 'var(--fiber)', unit: 'g' }
    ];

    document.getElementById('macroBarsContainer').innerHTML = macrosSpec
      .map((m) => {
        const pct = m.goal > 0 ? Math.min(100, Math.round((m.val / m.goal) * 100)) : 0;
        const rawPct = m.goal > 0 ? Math.round((m.val / m.goal) * 100) : 0;
        return `
          <div class="macro-row">
            <div class="macro-row-head">
              <span class="macro-name">
                <span class="macro-dot" style="background:${m.color}"></span>
                ${m.label}
              </span>
              <span class="macro-numbers">
                <strong>${m.val}${m.unit}</strong> / ${m.goal}${m.unit}
                <span class="muted">(${rawPct}%)</span>
              </span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${pct}%; background:${m.color}"></div>
            </div>
          </div>
        `;
      })
      .join('');

    // Hydration
    const waterPct = goals.waterOz > 0 ? Math.round((totals.waterOz / goals.waterOz) * 100) : 0;
    document.getElementById('waterSummaryText').textContent = `${totals.waterOz} / ${goals.waterOz} oz`;
    document.getElementById('waterPctBadge').textContent = `${waterPct}%`;
    document.getElementById('waterProgressBar').style.width = `${Math.min(100, waterPct)}%`;

    // Micros mini snapshot (4 high-interest nutrients)
    const miniKeys = ['vitD', 'vitC', 'iron', 'potassium'];
    const miniMeta = miniKeys.map((k) => Data.NUTRIENT_META.find((n) => n.key === k)).filter(Boolean);
    document.getElementById('microMiniGrid').innerHTML = miniMeta
      .map((n) => {
        const val = totals.micros[n.key] || 0;
        const pct = Math.round((val / n.dv) * 100);
        return `
          <div class="micro-mini-item">
            <div class="micro-mini-top">
              <span>${esc(n.name.replace('Vitamin ', 'Vit '))}</span>
              <span>${pct}%</span>
            </div>
            <div class="micro-mini-bar">
              <div class="micro-mini-fill" style="width:${Math.min(100, pct)}%"></div>
            </div>
          </div>
        `;
      })
      .join('');

    // Favorites Strip
    const favFoods = state.favorites.map((id) => Store.getFoodById(id)).filter(Boolean).slice(0, 8);
    const favStrip = document.getElementById('favoritesStrip');
    if (favFoods.length === 0) {
      favStrip.innerHTML = '<span class="muted">Star foods in the Food Library to pin them here for 1-tap logging.</span>';
    } else {
      favStrip.innerHTML = favFoods
        .map(
          (f) => `
          <button class="fav-pill" data-quick-food="${esc(f.id)}" type="button">
            <span>+ ${esc(f.name)}</span>
            <span class="fav-kcal">${f.calories} kcal · ${f.protein}g P</span>
          </button>
        `
        )
        .join('');
    }

    // Meal Cards
    const mealsContainer = document.getElementById('mealsContainer');
    mealsContainer.innerHTML = Data.MEAL_TYPES.map((meal) => {
      const bucket = totals.byMeal[meal.id];
      const entriesHtml =
        bucket.entries.length === 0
          ? `<div class="meal-empty">Nothing logged for ${meal.label.toLowerCase()} yet.</div>`
          : bucket.entries
              .map(
                (entry) => `
              <div class="entry-row">
                <div class="entry-info">
                  <div class="entry-name" title="${esc(entry.food.name)}">${esc(entry.food.name)}</div>
                  <div class="entry-meta">
                    <span>${esc(entry.food.serving)}</span>
                    <span class="macro-pill p">${entry.computed.protein}g P</span>
                    <span class="macro-pill c">${entry.computed.carbs}g C</span>
                    <span class="macro-pill f">${entry.computed.fat}g F</span>
                  </div>
                </div>
                <div class="entry-actions">
                  <div class="qty-stepper">
                    <button type="button" data-step-entry="${esc(entry.uid)}" data-delta="-0.5" aria-label="Decrease servings">−</button>
                    <span>${entry.servings}x</span>
                    <button type="button" data-step-entry="${esc(entry.uid)}" data-delta="0.5" aria-label="Increase servings">+</button>
                  </div>
                  <span class="entry-kcal">${entry.computed.calories} kcal</span>
                  <button type="button" class="remove-btn" data-remove-entry="${esc(entry.uid)}" aria-label="Remove item">✕</button>
                </div>
              </div>
            `
              )
              .join('');

      return `
        <article class="card meal-card">
          <div class="meal-header">
            <div class="meal-title-wrap">
              <div class="meal-icon" aria-hidden="true">${getMealIconSvg(meal.icon)}</div>
              <div>
                <div class="meal-title">${esc(meal.label)}</div>
                <div class="meal-sub">${bucket.calories} kcal · ${bucket.protein}g P · ${bucket.carbs}g C · ${bucket.fat}g F</div>
              </div>
            </div>
            <button class="btn btn-secondary btn-xs" data-add-meal="${esc(meal.id)}" type="button">+ Add</button>
          </div>
          <div class="meal-entries">
            ${entriesHtml}
          </div>
        </article>
      `;
    }).join('');
  }

  /* ---------- Tab 2: Vitamins & Micros ---------- */
  function renderMicros(state) {
    const totals = Store.getDayTotals(state.selectedDate);
    const meta = Data.NUTRIENT_META;

    // Score: how many non-upper-limit nutrients are >= 70% DV
    const essential = meta.filter((m) => !m.isUpperLimit);
    const hitCount = essential.filter((m) => (totals.micros[m.key] || 0) / m.dv >= 0.7).length;
    document.getElementById('microScoreValue').textContent = `${hitCount}/${essential.length}`;
    document.getElementById('microScoreNote').textContent =
      totals.entryCount === 0
        ? 'Log meals to calculate coverage'
        : hitCount >= 7
          ? 'Strong micronutrient density today!'
          : 'Check suggestions below to fill gaps';

    document.querySelectorAll('#microGroupFilter .chip').forEach((ch) => {
      ch.classList.toggle('active', ch.dataset.group === uiState.microFilter);
    });

    const filtered = meta.filter((m) => {
      if (uiState.microFilter === 'vitamins') return m.group === 'vitamins';
      if (uiState.microFilter === 'minerals') return m.group === 'minerals';
      if (uiState.microFilter === 'low') {
        const pct = ((totals.micros[m.key] || 0) / m.dv) * 100;
        return !m.isUpperLimit && pct < 60;
      }
      return true;
    });

    const grid = document.getElementById('microsDetailGrid');
    if (filtered.length === 0) {
      grid.innerHTML = '<div class="card field-full"><p class="muted">All essential vitamins and minerals are at or above 60% DV today!</p></div>';
      return;
    }

    grid.innerHTML = filtered
      .map((n) => {
        const val = totals.micros[n.key] || 0;
        const pct = Math.round((val / n.dv) * 100);
        const clampedPct = Math.min(100, pct);

        let badgeClass = 'low';
        let barColor = 'var(--warning)';
        if (n.isUpperLimit) {
          badgeClass = pct > 100 ? 'limit' : 'good';
          barColor = pct > 100 ? 'var(--fat)' : 'var(--accent)';
        } else if (pct >= 70) {
          badgeClass = 'good';
          barColor = 'var(--accent)';
        }

        const topSources = Store.getTopSourcesForNutrient(n.key, 3);
        const boostHtml =
          !n.isUpperLimit && pct < 85 && topSources.length > 0
            ? `
            <div class="micro-boost-row">
              <span class="micro-boost-label">Boost with:</span>
              <div class="micro-suggest-btns">
                ${topSources
                  .map(
                    (f) => `
                  <button class="suggest-btn" data-quick-food="${esc(f.id)}" type="button">
                    + ${esc(f.name)} (${f.micros[n.key]}${n.unit})
                  </button>
                `
                  )
                  .join('')}
              </div>
            </div>
          `
            : '';

        return `
          <article class="card micro-card">
            <div class="micro-card-top">
              <div>
                <div class="micro-card-title">${esc(n.name)}</div>
                <div class="micro-card-val">${val} / ${n.dv} ${n.unit} ${n.isUpperLimit ? '(Daily Limit)' : 'DV'}</div>
              </div>
              <span class="micro-pct-badge ${badgeClass}">${pct}%</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${clampedPct}%; background:${barColor}"></div>
            </div>
            <p class="muted">${esc(n.desc)}</p>
            ${boostHtml}
          </article>
        `;
      })
      .join('');
  }

  /* ---------- Tab 3: Food Library ---------- */
  function renderFoodLibrary(state) {
    const allFoods = Store.getAllFoods();
    const categories = ['All', 'Favorites', 'Custom', ...new Set(Data.BUILTIN_FOODS.map((f) => f.category))];

    document.getElementById('foodCategoryChips').innerHTML = categories
      .map(
        (cat) => `
        <button class="chip ${uiState.foodCategory === cat ? 'active' : ''}" data-food-cat="${esc(cat)}" type="button">${esc(cat)}</button>
      `
      )
      .join('');

    const q = uiState.foodSearch.trim().toLowerCase();
    const filtered = allFoods.filter((f) => {
      if (uiState.foodCategory === 'Favorites' && !state.favorites.includes(f.id)) return false;
      if (uiState.foodCategory === 'Custom' && !f.isCustom) return false;
      if (
        uiState.foodCategory !== 'All' &&
        uiState.foodCategory !== 'Favorites' &&
        uiState.foodCategory !== 'Custom' &&
        f.category !== uiState.foodCategory
      ) {
        return false;
      }
      if (!q) return true;
      const hay = `${f.name} ${f.category} ${(f.tags || []).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });

    const grid = document.getElementById('foodLibraryGrid');
    if (filtered.length === 0) {
      grid.innerHTML = '<div class="card"><p class="muted">No matching foods found. Try another search or create a custom food!</p></div>';
      return;
    }

    grid.innerHTML = filtered
      .map((f) => {
        const isFav = state.favorites.includes(f.id);
        // Highlight top 3 notable micros
        const topMicros = Data.NUTRIENT_META
          .filter((m) => !m.isUpperLimit && f.micros && f.micros[m.key] > 0)
          .map((m) => ({ name: m.name.replace('Vitamin ', 'Vit '), pct: Math.round((f.micros[m.key] / m.dv) * 100) }))
          .filter((x) => x.pct >= 10)
          .sort((a, b) => b.pct - a.pct)
          .slice(0, 3);

        return `
          <article class="card food-card">
            <div>
              <div class="food-card-top">
                <div>
                  <span class="food-card-cat">${esc(f.category)}</span>
                  <div class="food-card-name">${esc(f.name)}</div>
                  <div class="muted">${esc(f.serving)}</div>
                </div>
                <button class="star-btn ${isFav ? 'active' : ''}" data-toggle-fav="${esc(f.id)}" type="button" aria-label="Toggle favorite" title="Pin to quick favorites">
                  ${isFav ? '★' : '☆'}
                </button>
              </div>
            </div>

            <div class="food-card-macros">
              <div><span>Calories</span><strong>${f.calories}</strong></div>
              <div><span>Protein</span><strong>${f.protein}g</strong></div>
              <div><span>Carbs</span><strong>${f.carbs}g</strong></div>
              <div><span>Fat</span><strong>${f.fat}g</strong></div>
            </div>

            ${
              topMicros.length > 0
                ? `<div class="food-card-micros">${topMicros
                    .map((m) => `<span class="micro-tag">${esc(m.name)}: ${m.pct}% DV</span>`)
                    .join('')}</div>`
                : ''
            }

            <div class="food-card-footer">
              ${
                f.isCustom
                  ? `<button class="btn btn-ghost btn-xs danger-text" data-delete-custom="${esc(f.id)}" type="button">Delete</button>`
                  : `<span class="muted">${f.fiber || 0}g fiber</span>`
              }
              <button class="btn btn-primary btn-xs" data-quick-food="${esc(f.id)}" type="button">+ Add to Meal</button>
            </div>
          </article>
        `;
      })
      .join('');
  }

  /* ---------- Tab 4: Goals & Trends ---------- */
  function renderWeeklyChart(state) {
    const days = Store.getWeeklyTrends(Store.todayKey());
    const targetCal = state.goals.calories || 2200;
    const maxVal = Math.max(targetCal * 1.15, ...days.map((d) => d.calories), 1500);

    const loggedDays = days.filter((d) => d.entryCount > 0);
    const avgCal = loggedDays.length
      ? Math.round(loggedDays.reduce((s, d) => s + d.calories, 0) / loggedDays.length)
      : 0;
    const avgPro = loggedDays.length
      ? Math.round(loggedDays.reduce((s, d) => s + d.protein, 0) / loggedDays.length)
      : 0;

    document.getElementById('trendSummaryPills').innerHTML = `
      <span class="trend-pill">7d Avg Calories: ${fmtNum(avgCal)} kcal</span>
      <span class="trend-pill">7d Avg Protein: ${avgPro}g</span>
      <span class="trend-pill">Days Logged: ${loggedDays.length}/7</span>
    `;

    const W = 680;
    const H = 220;
    const padL = 46;
    const padR = 16;
    const padT = 22;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const colW = plotW / days.length;
    const barW = Math.min(44, colW * 0.52);

    const targetY = padT + plotH - (targetCal / maxVal) * plotH;

    const barsSvg = days
      .map((d, idx) => {
        const barH = Math.max(2, (d.calories / maxVal) * plotH);
        const x = padL + idx * colW + (colW - barW) / 2;
        const y = padT + plotH - barH;
        const isOver = d.calories > targetCal + 150;
        const fill = d.calories === 0 ? 'var(--border)' : isOver ? '#f43f5e' : 'url(#barGrad)';

        return `
          <g>
            <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW}" height="${barH.toFixed(1)}" rx="8" fill="${fill}" />
            <text x="${(x + barW / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text-muted)">
              ${d.calories > 0 ? d.calories : '—'}
            </text>
            <text x="${(x + barW / 2).toFixed(1)}" y="${H - 12}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text)">
              ${esc(d.shortDay)}
            </text>
          </g>
        `;
      })
      .join('');

    document.getElementById('weeklyChartContainer').innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" width="100%" style="min-width:460px; max-height:240px;" role="img" aria-label="7-day calorie intake bar chart">
        <defs>
          <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#10b981" />
            <stop offset="100%" stop-color="#06b6d4" />
          </linearGradient>
        </defs>
        <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="var(--border)" stroke-width="1" />
        <line x1="${padL}" y1="${targetY.toFixed(1)}" x2="${W - padR}" y2="${targetY.toFixed(1)}" stroke="var(--accent)" stroke-width="1.5" stroke-dasharray="5 5" />
        <text x="4" y="${(targetY + 4).toFixed(1)}" font-size="10.5" font-weight="700" fill="var(--accent)">${targetCal}</text>
        ${barsSvg}
      </svg>
    `;
  }

  function updateCalcPreview() {
    const sex = document.getElementById('calcSex').value;
    const age = document.getElementById('calcAge').value;
    const weightLbs = document.getElementById('calcWeight').value;
    const heightIn = document.getElementById('calcHeight').value;
    const activityFactor = document.getElementById('calcActivity').value;
    const goalId = Store.getState().profile.dietId;

    const res = Store.calculateRecommendedTargets({
      sex,
      age,
      weightLbs,
      heightIn,
      activityFactor,
      goalId
    });

    const preset = Data.DIET_PRESETS[goalId] || Data.DIET_PRESETS.maintain;
    document.getElementById('calcPreviewBanner').innerHTML = `
      <span>BMR: <strong>${fmtNum(res.bmr)} kcal</strong> · Maintenance (TDEE): <strong>${fmtNum(res.tdee)} kcal</strong></span>
      <span>${esc(preset.name)} Target: <strong class="accent-text">${fmtNum(res.calories)} kcal</strong> (${res.protein}g P · ${res.carbs}g C · ${res.fat}g F)</span>
    `;
  }

  function renderGoalsAndTrends(state) {
    renderWeeklyChart(state);

    // Diet Preset Cards
    document.getElementById('dietPresetsGrid').innerHTML = Object.values(Data.DIET_PRESETS)
      .map((p) => {
        const isActive = state.profile.dietId === p.id;
        return `
          <button type="button" class="preset-card ${isActive ? 'active' : ''}" data-select-preset="${esc(p.id)}">
            <div class="preset-title">${esc(p.name)}</div>
            <div class="muted">${esc(p.tagline)}</div>
            <div class="preset-ratios">${p.ratios.protein}% P · ${p.ratios.carbs}% C · ${p.ratios.fat}% F</div>
          </button>
        `;
      })
      .join('');

    // Populate Calculator Inputs
    document.getElementById('calcSex').value = state.profile.sex;
    document.getElementById('calcAge').value = state.profile.age;
    document.getElementById('calcWeight').value = state.profile.weightLbs;
    document.getElementById('calcHeight').value = state.profile.heightIn;
    document.getElementById('calcActivity').value = String(state.profile.activityFactor);
    updateCalcPreview();

    // Populate Manual Goals Form
    document.getElementById('goalCalories').value = state.goals.calories;
    document.getElementById('goalProtein').value = state.goals.protein;
    document.getElementById('goalCarbs').value = state.goals.carbs;
    document.getElementById('goalFat').value = state.goals.fat;
    document.getElementById('goalFiber').value = state.goals.fiber;
    document.getElementById('goalWater').value = state.goals.waterOz;
  }

  /* ---------- Modals ---------- */
  function renderModalFoodList() {
    const allFoods = Store.getAllFoods();
    const q = uiState.modalSearch.trim().toLowerCase();
    const matches = allFoods.filter((f) => {
      if (!q) return true;
      return `${f.name} ${f.category} ${(f.tags || []).join(' ')}`.toLowerCase().includes(q);
    });

    if (!uiState.modalSelectedFoodId && matches.length > 0) {
      uiState.modalSelectedFoodId = matches[0].id;
    }

    const listEl = document.getElementById('modalFoodList');
    if (matches.length === 0) {
      listEl.innerHTML = '<div class="muted" style="padding:12px;">No matching foods. Click "+ Create Custom Food" below!</div>';
    } else {
      listEl.innerHTML = matches
        .slice(0, 150)
        .map(
          (f) => `
          <button type="button" class="modal-food-item ${uiState.modalSelectedFoodId === f.id ? 'selected' : ''}" data-modal-pick="${esc(f.id)}">
            <div>
              <div class="modal-food-item-name">${esc(f.name)}</div>
              <div class="modal-food-item-sub">${esc(f.serving)} · ${f.protein}g P · ${f.carbs}g C · ${f.fat}g F</div>
            </div>
            <strong>${f.calories} kcal</strong>
          </button>
        `
        )
        .join('');
    }

    renderModalPreview();
  }

  function renderModalPreview() {
    const box = document.getElementById('modalPreviewBox');
    const food = Store.getFoodById(uiState.modalSelectedFoodId);
    const servings = Math.max(0.1, Number(document.getElementById('modalServingsInput').value) || 1);
    if (!food) {
      box.innerHTML = '<span class="muted">Select a food above to preview calories and nutrients.</span>';
      return;
    }
    const cal = Math.round(food.calories * servings);
    const p = Math.round(food.protein * servings * 10) / 10;
    const c = Math.round(food.carbs * servings * 10) / 10;
    const f = Math.round(food.fat * servings * 10) / 10;
    const fib = Math.round((food.fiber || 0) * servings * 10) / 10;

    box.innerHTML = `
      <strong>${esc(food.name)} (${servings}×)</strong>
      <div style="margin-top:4px;">
        <strong>${cal} kcal</strong> ·
        <span class="macro-pill p">${p}g Protein</span> ·
        <span class="macro-pill c">${c}g Carbs</span> ·
        <span class="macro-pill f">${f}g Fat</span> ·
        <span>${fib}g Fiber</span>
      </div>
    `;
  }

  function openLogFoodModal(opts) {
    const options = opts || {};
    const modal = document.getElementById('logFoodModal');
    if (options.mealType) {
      document.getElementById('modalMealSelect').value = options.mealType;
    }
    if (options.foodId) {
      uiState.modalSelectedFoodId = options.foodId;
    } else if (!uiState.modalSelectedFoodId) {
      const first = Store.getAllFoods()[0];
      uiState.modalSelectedFoodId = first ? first.id : null;
    }

    uiState.modalSearch = '';
    document.getElementById('modalFoodSearch').value = '';
    document.getElementById('modalServingsInput').value = '1';
    document.querySelectorAll('.serving-quick-btns .chip-mini').forEach((b) => {
      b.classList.toggle('active', b.dataset.serving === '1');
    });

    renderModalFoodList();
    modal.hidden = false;
    document.getElementById('modalFoodSearch').focus();
  }

  function openCustomFoodModal() {
    const grid = document.getElementById('customMicroInputs');
    grid.innerHTML = Data.NUTRIENT_META.map(
      (n) => `
      <div class="field">
        <label for="cf_micro_${n.key}">${esc(n.name)} (${n.unit})</label>
        <input type="number" id="cf_micro_${n.key}" min="0" step="0.1" value="0" />
      </div>
    `
    ).join('');
    document.getElementById('customFoodForm').reset();
    document.getElementById('customFoodModal').hidden = false;
    document.getElementById('cfName').focus();
  }

  function closeModal(modalId) {
    const el = document.getElementById(modalId);
    if (el) el.hidden = true;
  }

  /* ---------- Interactive Guided Tutorial ---------- */
  function clearTourHighlight() {
    document.querySelectorAll('.tour-highlight').forEach((el) => {
      el.classList.remove('tour-highlight');
    });
  }

  function renderTourStep() {
    const overlay = document.getElementById('tourOverlay');
    if (!overlay) return;
    if (!uiState.tourOpen) {
      overlay.hidden = true;
      clearTourHighlight();
      return;
    }

    const total = TOUR_STEPS.length;
    const idx = Math.max(0, Math.min(total - 1, uiState.tourStep));
    uiState.tourStep = idx;
    const step = TOUR_STEPS[idx];

    if (Store.getState().activeTab !== step.tab) {
      Store.setActiveTab(step.tab);
    }

    clearTourHighlight();
    const card = document.getElementById('tourCard');
    const target = step.selector ? document.querySelector(step.selector) : null;
    if (target) {
      card.classList.remove('centered');
      target.classList.add('tour-highlight');
      if (typeof target.scrollIntoView === 'function') {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    } else {
      card.classList.add('centered');
    }

    document.getElementById('tourStepBadge').textContent = `Step ${idx + 1} of ${total}`;
    document.getElementById('tourTitle').textContent = step.title;
    document.getElementById('tourDesc').textContent = step.desc;

    const tipEl = document.getElementById('tourTip');
    if (step.tip) {
      tipEl.textContent = step.tip;
      tipEl.hidden = false;
    } else {
      tipEl.hidden = true;
    }

    document.getElementById('tourDots').innerHTML = TOUR_STEPS.map((_, i) => {
      const cls = i === idx ? 'active' : i < idx ? 'done' : '';
      return `<span class="tour-dot ${cls}"></span>`;
    }).join('');

    const isLast = idx === total - 1;
    document.getElementById('tourPrevBtn').style.display = idx === 0 ? 'none' : 'inline-flex';
    document.getElementById('tourActions').hidden = isLast;
    document.getElementById('tourFinishActions').hidden = !isLast;

    overlay.hidden = false;
  }

  function startTour() {
    uiState.tourStep = 0;
    uiState.tourOpen = true;
    renderTourStep();
  }

  function endTour(opts) {
    const options = opts || {};
    uiState.tourOpen = false;
    clearTourHighlight();
    const overlay = document.getElementById('tourOverlay');
    if (overlay) overlay.hidden = true;
    Store.setTutorialCompleted(true);

    if (options.loadSample) {
      Store.loadSampleData();
      Store.setActiveTab('today');
      showToast('Sample week loaded — explore your dashboard!');
    } else if (options.goHome) {
      Store.setActiveTab('today');
    }
  }

  /* ---------- Master Render ---------- */
  function renderAll(state) {
    renderChrome(state);
    renderToday(state);
    renderMicros(state);
    renderFoodLibrary(state);
    renderGoalsAndTrends(state);
  }

  /* ---------- Event Wiring ---------- */
  function initEvents() {
    // Tab switching
    document.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('[data-tab]');
      if (tabBtn) {
        Store.setActiveTab(tabBtn.dataset.tab);
        return;
      }

      const addMealBtn = e.target.closest('[data-add-meal]');
      if (addMealBtn) {
        openLogFoodModal({ mealType: addMealBtn.dataset.addMeal });
        return;
      }

      const quickFoodBtn = e.target.closest('[data-quick-food]');
      if (quickFoodBtn) {
        openLogFoodModal({ foodId: quickFoodBtn.dataset.quickFood });
        return;
      }

      const stepBtn = e.target.closest('[data-step-entry]');
      if (stepBtn) {
        const uid = stepBtn.dataset.stepEntry;
        const delta = Number(stepBtn.dataset.delta);
        const day = Store.getDayLog();
        const entry = day.entries.find((x) => x.uid === uid);
        if (entry) {
          const next = Math.max(0.5, Math.round((entry.servings + delta) * 10) / 10);
          Store.updateEntryServings(uid, next);
        }
        return;
      }

      const removeBtn = e.target.closest('[data-remove-entry]');
      if (removeBtn) {
        Store.removeLogEntry(removeBtn.dataset.removeEntry);
        showToast('Removed from log');
        return;
      }

      const waterBtn = e.target.closest('[data-water]');
      if (waterBtn) {
        Store.addWaterOz(Number(waterBtn.dataset.water));
        return;
      }

      const microFilterBtn = e.target.closest('#microGroupFilter .chip');
      if (microFilterBtn) {
        uiState.microFilter = microFilterBtn.dataset.group;
        renderMicros(Store.getState());
        return;
      }

      const catChip = e.target.closest('[data-food-cat]');
      if (catChip) {
        uiState.foodCategory = catChip.dataset.foodCat;
        renderFoodLibrary(Store.getState());
        return;
      }

      const favBtn = e.target.closest('[data-toggle-fav]');
      if (favBtn) {
        Store.toggleFavorite(favBtn.dataset.toggleFav);
        return;
      }

      const delCustomBtn = e.target.closest('[data-delete-custom]');
      if (delCustomBtn) {
        Store.deleteCustomFood(delCustomBtn.dataset.deleteCustom);
        showToast('Custom food deleted');
        return;
      }

      const presetBtn = e.target.closest('[data-select-preset]');
      if (presetBtn) {
        const presetId = presetBtn.dataset.selectPreset;
        const state = Store.getState();
        const rec = Store.calculateRecommendedTargets({
          ...state.profile,
          goalId: presetId
        });
        Store.updateGoalsAndProfile(
          { dietId: presetId },
          {
            calories: rec.calories,
            protein: rec.protein,
            carbs: rec.carbs,
            fat: rec.fat,
            fiber: rec.fiber
          }
        );
        showToast(`Applied ${Data.DIET_PRESETS[presetId].name} macro targets`);
        return;
      }

      const pickFoodBtn = e.target.closest('[data-modal-pick]');
      if (pickFoodBtn) {
        uiState.modalSelectedFoodId = pickFoodBtn.dataset.modalPick;
        renderModalFoodList();
        return;
      }

      const servingQuick = e.target.closest('.serving-quick-btns .chip-mini');
      if (servingQuick) {
        document.getElementById('modalServingsInput').value = servingQuick.dataset.serving;
        document.querySelectorAll('.serving-quick-btns .chip-mini').forEach((b) => {
          b.classList.toggle('active', b === servingQuick);
        });
        renderModalPreview();
        return;
      }

      const closeBtn = e.target.closest('[data-close-modal]');
      if (closeBtn) {
        closeModal(closeBtn.dataset.closeModal);
      }
    });

    // Backdrop click closes modal
    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.hidden = true;
      });
    });

    // Escape closes modals or tutorial; Arrow keys navigate tutorial
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal('logFoodModal');
        closeModal('customFoodModal');
        if (uiState.tourOpen) endTour();
      } else if (uiState.tourOpen && e.key === 'ArrowRight') {
        if (uiState.tourStep < TOUR_STEPS.length - 1) {
          uiState.tourStep += 1;
          renderTourStep();
        }
      } else if (uiState.tourOpen && e.key === 'ArrowLeft') {
        if (uiState.tourStep > 0) {
          uiState.tourStep -= 1;
          renderTourStep();
        }
      }
    });

    // Tour controls
    document.getElementById('startTourBtn').addEventListener('click', startTour);
    document.getElementById('tourSkipBtn').addEventListener('click', () => endTour());
    document.getElementById('tourSkipTextBtn').addEventListener('click', () => endTour());
    document.getElementById('tourBackdrop').addEventListener('click', () => endTour());
    document.getElementById('tourPrevBtn').addEventListener('click', () => {
      if (uiState.tourStep > 0) {
        uiState.tourStep -= 1;
        renderTourStep();
      }
    });
    document.getElementById('tourNextBtn').addEventListener('click', () => {
      if (uiState.tourStep < TOUR_STEPS.length - 1) {
        uiState.tourStep += 1;
        renderTourStep();
      }
    });
    document.getElementById('tourFinishFreshBtn').addEventListener('click', () => endTour({ goHome: true }));
    document.getElementById('tourFinishSampleBtn').addEventListener('click', () => endTour({ loadSample: true }));

    // Header & Date controls
    document.getElementById('themeToggleBtn').addEventListener('click', () => {
      const next = Store.getState().theme === 'dark' ? 'light' : 'dark';
      Store.setTheme(next);
    });

    document.getElementById('quickLogBtn').addEventListener('click', () => openLogFoodModal());
    document.getElementById('welcomeLogBtn').addEventListener('click', () => openLogFoodModal());
    document.getElementById('prevDateBtn').addEventListener('click', () => {
      Store.setSelectedDate(Store.shiftDateKey(Store.getState().selectedDate, -1));
    });
    document.getElementById('nextDateBtn').addEventListener('click', () => {
      Store.setSelectedDate(Store.shiftDateKey(Store.getState().selectedDate, 1));
    });
    document.getElementById('todayJumpBtn').addEventListener('click', () => {
      Store.setSelectedDate(Store.todayKey());
    });

    document.getElementById('loadSampleBtn').addEventListener('click', () => {
      Store.loadSampleData();
      showToast('Loaded 5-day sample athletic meal plan');
    });
    document.getElementById('welcomeSampleBtn').addEventListener('click', () => {
      Store.loadSampleData();
      showToast('Loaded 5-day sample athletic meal plan');
    });

    document.getElementById('editGoalsQuickBtn').addEventListener('click', () => {
      Store.setActiveTab('goals');
    });
    document.getElementById('viewAllMicrosBtn').addEventListener('click', () => {
      Store.setActiveTab('micros');
    });

    // Burned calories input
    document.getElementById('burnedCaloriesInput').addEventListener('change', (e) => {
      Store.setBurnedCalories(e.target.value);
    });

    // Food Library search
    document.getElementById('foodLibrarySearch').addEventListener('input', (e) => {
      uiState.foodSearch = e.target.value;
      renderFoodLibrary(Store.getState());
    });

    // Modal search & servings
    document.getElementById('modalFoodSearch').addEventListener('input', (e) => {
      uiState.modalSearch = e.target.value;
      renderModalFoodList();
    });

    document.getElementById('modalServingsInput').addEventListener('input', () => {
      document.querySelectorAll('.serving-quick-btns .chip-mini').forEach((b) => b.classList.remove('active'));
      renderModalPreview();
    });

    document.getElementById('confirmLogFoodBtn').addEventListener('click', () => {
      if (!uiState.modalSelectedFoodId) {
        showToast('Please select a food first');
        return;
      }
      const mealType = document.getElementById('modalMealSelect').value;
      const servings = Number(document.getElementById('modalServingsInput').value) || 1;
      const entry = Store.addLogEntry(uiState.modalSelectedFoodId, mealType, servings);
      closeModal('logFoodModal');
      if (entry) {
        showToast(`Logged ${entry.snapshot.name}`);
      }
    });

    // Custom Food modal triggers
    document.getElementById('openCustomFoodBtn').addEventListener('click', openCustomFoodModal);
    document.getElementById('switchToCustomFoodBtn').addEventListener('click', () => {
      closeModal('logFoodModal');
      openCustomFoodModal();
    });

    document.getElementById('customFoodForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const micros = {};
      Data.NUTRIENT_META.forEach((n) => {
        const el = document.getElementById(`cf_micro_${n.key}`);
        micros[n.key] = el ? Number(el.value) || 0 : 0;
      });
      const created = Store.addCustomFood({
        name: document.getElementById('cfName').value,
        serving: document.getElementById('cfServing').value,
        category: document.getElementById('cfCategory').value,
        calories: document.getElementById('cfCalories').value,
        protein: document.getElementById('cfProtein').value,
        carbs: document.getElementById('cfCarbs').value,
        fat: document.getElementById('cfFat').value,
        fiber: document.getElementById('cfFiber').value,
        micros
      });
      closeModal('customFoodModal');
      showToast(`Saved "${created.name}" to Food Library`);
    });

    // TDEE Calculator live preview & submit
    ['calcSex', 'calcAge', 'calcWeight', 'calcHeight', 'calcActivity'].forEach((id) => {
      document.getElementById(id).addEventListener('input', updateCalcPreview);
      document.getElementById(id).addEventListener('change', updateCalcPreview);
    });

    document.getElementById('tdeeForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const profileUpdates = {
        sex: document.getElementById('calcSex').value,
        age: Number(document.getElementById('calcAge').value),
        weightLbs: Number(document.getElementById('calcWeight').value),
        heightIn: Number(document.getElementById('calcHeight').value),
        activityFactor: Number(document.getElementById('calcActivity').value)
      };
      const rec = Store.calculateRecommendedTargets({
        ...profileUpdates,
        goalId: Store.getState().profile.dietId
      });
      Store.updateGoalsAndProfile(profileUpdates, {
        calories: rec.calories,
        protein: rec.protein,
        carbs: rec.carbs,
        fat: rec.fat,
        fiber: rec.fiber,
        waterOz: rec.waterOz
      });
      showToast(`Targets updated to ${rec.calories} kcal & ${rec.protein}g protein`);
    });

    // Manual Goal Overrides
    document.getElementById('manualGoalsForm').addEventListener('submit', (e) => {
      e.preventDefault();
      Store.updateGoalsAndProfile(
        { dietId: 'custom' },
        {
          calories: Math.max(800, Number(document.getElementById('goalCalories').value) || 2000),
          protein: Math.max(10, Number(document.getElementById('goalProtein').value) || 150),
          carbs: Math.max(0, Number(document.getElementById('goalCarbs').value) || 200),
          fat: Math.max(10, Number(document.getElementById('goalFat').value) || 65),
          fiber: Math.max(5, Number(document.getElementById('goalFiber').value) || 28),
          waterOz: Math.max(16, Number(document.getElementById('goalWater').value) || 80)
        }
      );
      showToast('Custom targets saved');
    });

    // Export / Import / Reset
    document.getElementById('exportDataBtn').addEventListener('click', () => {
      const blob = new Blob([Store.exportJson()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pulsefuel-backup-${Store.todayKey()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Backup downloaded');
    });

    document.getElementById('importDataInput').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          Store.importJson(String(reader.result || ''));
          showToast('Backup restored successfully');
        } catch (_err) {
          showToast('Invalid backup file');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    document.getElementById('resetDataBtn').addEventListener('click', () => {
      if (global.confirm('Reset all logged meals, custom foods, and goals?')) {
        Store.resetAllData();
        showToast('All data reset');
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    Store.subscribe(renderAll);
    initEvents();
    renderAll(Store.getState());
    if (!Store.getState().tutorialCompleted) {
      startTour();
    }
  });
})(window);
