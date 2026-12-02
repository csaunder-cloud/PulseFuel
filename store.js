/**
 * PulseFuel — State Management, Nutrition Math, Calculator & LocalStorage Persistence
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'pulsefuel_state_v1';

  function getDataRef() {
    return global.PulseFuelData;
  }

  function toDateKey(date) {
    const d = date instanceof Date ? date : new Date(date);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function todayKey() {
    return toDateKey(new Date());
  }

  function shiftDateKey(dateKey, deltaDays) {
    const [y, m, d] = dateKey.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + deltaDays);
    return toDateKey(dt);
  }

  function formatDateLabel(dateKey) {
    const today = todayKey();
    if (dateKey === today) return 'Today';
    if (dateKey === shiftDateKey(today, -1)) return 'Yesterday';
    if (dateKey === shiftDateKey(today, 1)) return 'Tomorrow';
    const [y, m, d] = dateKey.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  }

  function round1(val) {
    return Math.round((Number(val) || 0) * 10) / 10;
  }

  function computeMacroGrams(calories, ratios) {
    const cal = Math.max(1000, Number(calories) || 2000);
    const pRatio = Number(ratios.protein) || 30;
    const cRatio = Number(ratios.carbs) || 40;
    const fRatio = Number(ratios.fat) || 30;
    const sum = pRatio + cRatio + fRatio || 100;
    return {
      protein: Math.round((cal * (pRatio / sum)) / 4),
      carbs: Math.round((cal * (cRatio / sum)) / 4),
      fat: Math.round((cal * (fRatio / sum)) / 9)
    };
  }

  /**
   * Mifflin-St Jeor BMR + TDEE calculator
   * @param {Object} params - { sex, age, weightLbs, heightIn, activityFactor, goalId }
   */
  function calculateRecommendedTargets(params) {
    const sex = params.sex === 'female' ? 'female' : 'male';
    const age = Math.min(95, Math.max(14, Number(params.age) || 21));
    const weightKg = (Number(params.weightLbs) || 165) * 0.45359237;
    const heightCm = (Number(params.heightIn) || 69) * 2.54;
    const activity = Number(params.activityFactor) || 1.55;

    const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
    const bmr = Math.round(sex === 'male' ? base + 5 : base - 161);
    const tdee = Math.round(bmr * activity);

    const presets = getDataRef().DIET_PRESETS;
    const preset = presets[params.goalId] || presets.maintain;
    const targetCalories = Math.max(1200, Math.round((tdee + preset.calDelta) / 10) * 10);
    const macros = computeMacroGrams(targetCalories, preset.ratios);

    return {
      bmr,
      tdee,
      calories: targetCalories,
      protein: macros.protein,
      carbs: macros.carbs,
      fat: macros.fat,
      fiber: preset.fiber,
      waterOz: Math.max(64, Math.round((Number(params.weightLbs) || 165) * 0.55))
    };
  }

  function createDefaultState() {
    return {
      version: 1,
      theme: 'light',
      tutorialCompleted: false,
      activeTab: 'today',
      selectedDate: todayKey(),
      profile: {
        sex: 'male',
        age: 21,
        weightLbs: 165,
        heightIn: 70,
        activityFactor: 1.55,
        dietId: 'maintain'
      },
      goals: {
        calories: 2450,
        protein: 184,
        carbs: 245,
        fat: 82,
        fiber: 30,
        waterOz: 90
      },
      customFoods: [],
      favorites: ['overnight-oats', 'chicken-burrito-bowl', 'whey-shake', 'greek-yogurt'],
      logs: {}
    };
  }

  function emptyDay() {
    return {
      entries: [],
      waterOz: 0,
      burnedCalories: 0
    };
  }

  function loadState() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const def = createDefaultState();
      return {
        ...def,
        ...parsed,
        profile: { ...def.profile, ...(parsed.profile || {}) },
        goals: { ...def.goals, ...(parsed.goals || {}) },
        customFoods: Array.isArray(parsed.customFoods) ? parsed.customFoods : [],
        favorites: Array.isArray(parsed.favorites) ? parsed.favorites : def.favorites,
        logs: parsed.logs && typeof parsed.logs === 'object' ? parsed.logs : {}
      };
    } catch (_err) {
      return createDefaultState();
    }
  }

  let state = loadState();
  const listeners = new Set();

  function saveState() {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Ignore storage quota errors in restricted modes
    }
  }

  function notify() {
    saveState();
    listeners.forEach((fn) => fn(state));
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function getState() {
    return state;
  }

  function getAllFoods() {
    const builtins = getDataRef().BUILTIN_FOODS;
    return [...state.customFoods, ...builtins];
  }

  function getFoodById(foodId) {
    return getAllFoods().find((f) => f.id === foodId) || null;
  }

  function getDayLog(dateKey) {
    const key = dateKey || state.selectedDate;
    return state.logs[key] || emptyDay();
  }

  function ensureDayLog(dateKey) {
    const key = dateKey || state.selectedDate;
    if (!state.logs[key]) {
      state.logs[key] = emptyDay();
    }
    return state.logs[key];
  }

  function setTheme(theme) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    notify();
  }

  function setTutorialCompleted(done) {
    state.tutorialCompleted = Boolean(done);
    notify();
  }

  function setActiveTab(tab) {
    state.activeTab = tab;
    notify();
  }

  function setSelectedDate(dateKey) {
    state.selectedDate = dateKey;
    notify();
  }

  function addLogEntry(foodId, mealType, servings, dateKey) {
    const food = getFoodById(foodId);
    if (!food) return null;
    const qty = Math.max(0.1, round1(servings || 1));
    const day = ensureDayLog(dateKey || state.selectedDate);
    const entry = {
      uid: `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      foodId: food.id,
      mealType: mealType || 'snacks',
      servings: qty,
      snapshot: food, // keep snapshot so deleting/editing custom food doesn't break history
      createdAt: Date.now()
    };
    day.entries.push(entry);
    notify();
    return entry;
  }

  function updateEntryServings(uid, newServings, dateKey) {
    const day = ensureDayLog(dateKey || state.selectedDate);
    const entry = day.entries.find((e) => e.uid === uid);
    if (!entry) return;
    const qty = Math.max(0.1, round1(newServings));
    entry.servings = qty;
    notify();
  }

  function removeLogEntry(uid, dateKey) {
    const key = dateKey || state.selectedDate;
    const day = state.logs[key];
    if (!day) return;
    day.entries = day.entries.filter((e) => e.uid !== uid);
    notify();
  }

  function addWaterOz(delta, dateKey) {
    const day = ensureDayLog(dateKey || state.selectedDate);
    day.waterOz = Math.max(0, Math.round((day.waterOz || 0) + delta));
    notify();
  }

  function setBurnedCalories(kcal, dateKey) {
    const day = ensureDayLog(dateKey || state.selectedDate);
    day.burnedCalories = Math.max(0, Math.round(Number(kcal) || 0));
    notify();
  }

  function toggleFavorite(foodId) {
    if (state.favorites.includes(foodId)) {
      state.favorites = state.favorites.filter((id) => id !== foodId);
    } else {
      state.favorites = [foodId, ...state.favorites];
    }
    notify();
  }

  function addCustomFood(foodInput) {
    const micros = {};
    getDataRef().NUTRIENT_META.forEach((n) => {
      micros[n.key] = Math.max(0, round1(foodInput.micros && foodInput.micros[n.key]));
    });
    const newFood = {
      id: `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: String(foodInput.name || 'Custom Food').trim(),
      serving: String(foodInput.serving || '1 serving').trim(),
      category: foodInput.category || 'Custom',
      tags: ['custom'],
      isCustom: true,
      calories: Math.max(0, Math.round(Number(foodInput.calories) || 0)),
      protein: Math.max(0, round1(foodInput.protein)),
      carbs: Math.max(0, round1(foodInput.carbs)),
      fat: Math.max(0, round1(foodInput.fat)),
      fiber: Math.max(0, round1(foodInput.fiber)),
      micros
    };
    state.customFoods.unshift(newFood);
    if (!state.favorites.includes(newFood.id)) {
      state.favorites.unshift(newFood.id);
    }
    notify();
    return newFood;
  }

  function deleteCustomFood(foodId) {
    state.customFoods = state.customFoods.filter((f) => f.id !== foodId);
    state.favorites = state.favorites.filter((id) => id !== foodId);
    notify();
  }

  function updateGoalsAndProfile(profileUpdates, goalUpdates) {
    state.profile = { ...state.profile, ...(profileUpdates || {}) };
    state.goals = { ...state.goals, ...(goalUpdates || {}) };
    notify();
  }

  function getDayTotals(dateKey) {
    const day = getDayLog(dateKey);
    const meta = getDataRef().NUTRIENT_META;
    const micros = {};
    meta.forEach((m) => {
      micros[m.key] = 0;
    });

    const byMeal = {
      breakfast: { calories: 0, protein: 0, carbs: 0, fat: 0, entries: [] },
      lunch: { calories: 0, protein: 0, carbs: 0, fat: 0, entries: [] },
      dinner: { calories: 0, protein: 0, carbs: 0, fat: 0, entries: [] },
      snacks: { calories: 0, protein: 0, carbs: 0, fat: 0, entries: [] }
    };

    let calories = 0;
    let protein = 0;
    let carbs = 0;
    let fat = 0;
    let fiber = 0;

    day.entries.forEach((entry) => {
      const food = entry.snapshot || getFoodById(entry.foodId);
      if (!food) return;
      const mult = Number(entry.servings) || 1;
      const eCal = Math.round(food.calories * mult);
      const ePro = round1(food.protein * mult);
      const eCarb = round1(food.carbs * mult);
      const eFat = round1(food.fat * mult);
      const eFib = round1((food.fiber || 0) * mult);

      calories += eCal;
      protein += ePro;
      carbs += eCarb;
      fat += eFat;
      fiber += eFib;

      meta.forEach((m) => {
        const val = (food.micros && food.micros[m.key]) || 0;
        micros[m.key] += val * mult;
      });

      const bucket = byMeal[entry.mealType] || byMeal.snacks;
      bucket.calories += eCal;
      bucket.protein = round1(bucket.protein + ePro);
      bucket.carbs = round1(bucket.carbs + eCarb);
      bucket.fat = round1(bucket.fat + eFat);
      bucket.entries.push({
        ...entry,
        food,
        computed: { calories: eCal, protein: ePro, carbs: eCarb, fat: eFat, fiber: eFib }
      });
    });

    meta.forEach((m) => {
      micros[m.key] = round1(micros[m.key]);
    });

    return {
      calories: Math.round(calories),
      protein: round1(protein),
      carbs: round1(carbs),
      fat: round1(fat),
      fiber: round1(fiber),
      waterOz: day.waterOz || 0,
      burnedCalories: day.burnedCalories || 0,
      micros,
      byMeal,
      entryCount: day.entries.length
    };
  }

  function getWeeklyTrends(endDateKey) {
    const end = endDateKey || todayKey();
    const days = [];
    for (let i = -6; i <= 0; i++) {
      const dk = shiftDateKey(end, i);
      const totals = getDayTotals(dk);
      const [y, m, d] = dk.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      days.push({
        dateKey: dk,
        shortDay: dt.toLocaleDateString(undefined, { weekday: 'short' }),
        calories: totals.calories,
        protein: totals.protein,
        carbs: totals.carbs,
        fat: totals.fat,
        waterOz: totals.waterOz,
        entryCount: totals.entryCount
      });
    }
    return days;
  }

  function getLoggingStreak() {
    let streak = 0;
    let cursor = todayKey();
    // If today has entries, count today and backwards; otherwise check starting yesterday
    if (getDayLog(cursor).entries.length === 0) {
      cursor = shiftDateKey(cursor, -1);
    }
    while (streak < 365) {
      const log = state.logs[cursor];
      if (!log || !log.entries || log.entries.length === 0) break;
      streak++;
      cursor = shiftDateKey(cursor, -1);
    }
    return streak;
  }

  function getTopSourcesForNutrient(nutrientKey, limit) {
    const max = limit || 3;
    return getAllFoods()
      .filter((f) => f.micros && (f.micros[nutrientKey] || 0) > 0)
      .sort((a, b) => (b.micros[nutrientKey] || 0) - (a.micros[nutrientKey] || 0))
      .slice(0, max);
  }

  function loadSampleData() {
    const t = todayKey();
    const sampleMeals = [
      {
        offset: 0,
        waterOz: 64,
        burnedCalories: 320,
        items: [
          ['overnight-oats', 'breakfast', 1],
          ['iced-latte', 'breakfast', 1],
          ['chicken-burrito-bowl', 'lunch', 1],
          ['banana', 'snacks', 1],
          ['whey-shake', 'snacks', 1],
          ['salmon-fillet', 'dinner', 1],
          ['sweet-potato', 'dinner', 1],
          ['broccoli', 'dinner', 1]
        ]
      },
      {
        offset: -1,
        waterOz: 80,
        burnedCalories: 410,
        items: [
          ['eggs-whole', 'breakfast', 1.5],
          ['sourdough-bread', 'breakfast', 1],
          ['orange', 'breakfast', 1],
          ['turkey-wrap', 'lunch', 1],
          ['greek-yogurt', 'snacks', 1],
          ['blueberries', 'snacks', 1],
          ['ground-turkey', 'dinner', 1.2],
          ['brown-rice', 'dinner', 1],
          ['spinach-raw', 'dinner', 1]
        ]
      },
      {
        offset: -2,
        waterOz: 72,
        burnedCalories: 260,
        items: [
          ['acai-bowl', 'breakfast', 1],
          ['poke-bowl', 'lunch', 1],
          ['protein-bar', 'snacks', 1],
          ['almonds', 'snacks', 1],
          ['chicken-breast', 'dinner', 1.2],
          ['quinoa', 'dinner', 1],
          ['bell-pepper', 'dinner', 1]
        ]
      },
      {
        offset: -3,
        waterOz: 88,
        burnedCalories: 480,
        items: [
          ['rolled-oats', 'breakfast', 1.5],
          ['soy-milk', 'breakfast', 1],
          ['peanut-butter', 'breakfast', 1],
          ['banana', 'breakfast', 1],
          ['canned-tuna', 'lunch', 1],
          ['avocado', 'lunch', 1],
          ['sourdough-bread', 'lunch', 1],
          ['edamame', 'snacks', 1],
          ['lean-beef', 'dinner', 1],
          ['pasta-cooked', 'dinner', 1],
          ['kale', 'dinner', 1]
        ]
      },
      {
        offset: -4,
        waterOz: 64,
        burnedCalories: 200,
        items: [
          ['plain-bagel', 'breakfast', 1],
          ['egg-whites', 'breakfast', 1],
          ['greek-yogurt', 'snacks', 1],
          ['strawberries', 'snacks', 1],
          ['firm-tofu', 'dinner', 1.2],
          ['white-rice', 'dinner', 1],
          ['broccoli', 'dinner', 1.5]
        ]
      }
    ];

    sampleMeals.forEach((daySpec) => {
      const dk = shiftDateKey(t, daySpec.offset);
      const entries = [];
      daySpec.items.forEach(([foodId, mealType, servings], idx) => {
        const food = getFoodById(foodId);
        if (!food) return;
        entries.push({
          uid: `sample_${dk}_${idx}`,
          foodId: food.id,
          mealType,
          servings,
          snapshot: food,
          createdAt: Date.now()
        });
      });
      state.logs[dk] = {
        entries,
        waterOz: daySpec.waterOz,
        burnedCalories: daySpec.burnedCalories
      };
    });

    state.selectedDate = t;
    notify();
  }

  function resetAllData() {
    const theme = state.theme;
    state = createDefaultState();
    state.theme = theme;
    notify();
  }

  function exportJson() {
    return JSON.stringify(state, null, 2);
  }

  function importJson(jsonString) {
    const parsed = JSON.parse(jsonString);
    if (!parsed || typeof parsed !== 'object' || !parsed.goals || !parsed.logs) {
      throw new Error('Invalid PulseFuel backup file.');
    }
    const def = createDefaultState();
    state = {
      ...def,
      ...parsed,
      profile: { ...def.profile, ...(parsed.profile || {}) },
      goals: { ...def.goals, ...(parsed.goals || {}) },
      customFoods: Array.isArray(parsed.customFoods) ? parsed.customFoods : [],
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : def.favorites,
      logs: parsed.logs && typeof parsed.logs === 'object' ? parsed.logs : {}
    };
    notify();
  }

  global.PulseFuelStore = {
    todayKey,
    shiftDateKey,
    formatDateLabel,
    computeMacroGrams,
    calculateRecommendedTargets,
    subscribe,
    getState,
    getAllFoods,
    getFoodById,
    getDayLog,
    getDayTotals,
    getWeeklyTrends,
    getLoggingStreak,
    getTopSourcesForNutrient,
    setTheme,
    setTutorialCompleted,
    setActiveTab,
    setSelectedDate,
    addLogEntry,
    updateEntryServings,
    removeLogEntry,
    addWaterOz,
    setBurnedCalories,
    toggleFavorite,
    addCustomFood,
    deleteCustomFood,
    updateGoalsAndProfile,
    loadSampleData,
    resetAllData,
    exportJson,
    importJson
  };
})(window);
