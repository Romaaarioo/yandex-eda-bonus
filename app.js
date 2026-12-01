(() => {
  'use strict';

  const LOCATION = {
    name: 'Зональная Станция',
    latitude: 56.42995,
    longitude: 85.01547,
    timezone: 'Asia/Tomsk',
  };

  const STORAGE_KEY = 'bonus-calculator:v2';
  const THEME_KEY = 'bonus-calculator:theme';
  const DAILY_LIMIT = 12;
  const DEFAULT_DAILY_HOURS = 8;
  const DEFAULT_SHIFTS_TEXT = '338,76 3\n708,33 3\n2521,14 11\n736,89 5\n693,87 3';
  const DEFAULT_STATE = {
    orders: 100,
    bonus: 5000,
    ordersPerHour: 1.5,
    baseRate: 200,
    realHours: 0,
    realEarnings: 0,
    ratingOrders: 0,
    parkOrders: 300,
    parkBonus: 10000,
    parkOph: 1.5,
    parkRate: 200,
  };
  const RATING_LEVELS = [
    {
      key: 'bronze',
      name: 'Бронза',
      genitive: 'Бронзы',
      min: 0,
      perk: 'Базовые условия',
    },
    {
      key: 'silver',
      name: 'Серебро',
      genitive: 'Серебра',
      min: 100,
      perk: '+5% к оплате на слотах',
    },
    {
      key: 'gold',
      name: 'Золото',
      genitive: 'Золота',
      min: 200,
      perk: '+10% к оплате на слотах',
    },
    {
      key: 'platinum',
      name: 'Платина',
      genitive: 'Платины',
      min: 310,
      perk: '+15% к оплате на слотах, промокод на Еду 300 ₽ при 5 заказах в день, отмена заказов',
    },
  ];
  const MAX_RATING_ORDERS = 150;
  const POINTS_PER_ORDER = 3;
  const MAX_RANGE_DAYS = 31;
  const WEATHER_PAST_DAYS = 92;
  const WEATHER_FUTURE_DAYS = 15;
  const WEATHER_CACHE_TTL = 30 * 60 * 1000;

  const WEEKDAYS_SHORT = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
  const MONTHS_GENITIVE = [
    'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
    'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря',
  ];

  const todayFormatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: LOCATION.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const moneyFormatter = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
  const decimalFormatter = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });
  const timeFormatter = new Intl.DateTimeFormat('ru-RU', {
    timeZone: LOCATION.timezone,
    hour: '2-digit',
    minute: '2-digit',
  });

  const $ = (id) => document.getElementById(id);

  const els = {
    metaTheme: document.querySelector('meta[name="theme-color"]'),
    themeToggle: $('theme-toggle'),
    start: $('start-date'),
    end: $('end-date'),
    orders: $('orders'),
    bonus: $('bonus'),
    goalRange: $('goal-done-range'),
    goalDone: $('goal-done'),
    goalTotal: $('goal-total'),
    goalLeft: $('goal-left'),
    goalPercent: $('goal-percent'),
    goalFill: $('goal-fill'),
    goalBar: $('goal-bar'),
    goalSection: $('goal-progress'),
    realHours: $('real-hours'),
    realEarnings: $('real-earnings'),
    realPeriod: $('real-period'),
    realDays: $('real-days'),
    realOrders: $('real-orders'),
    realHoursStat: $('real-hours-stat'),
    realEarningsStat: $('real-earnings-stat'),
    realRate: $('real-rate'),
    realRateBonus: $('real-rate-bonus'),
    realInsight: $('real-insight'),
    realInsightTitle: $('real-insight-title'),
    realInsightBadge: $('real-insight-badge'),
    realInsightText: $('real-insight-text'),
    ratingPeriod: $('rating-period'),
    ratingLevelBadge: $('rating-level-badge'),
    ratingPoints: $('rating-points'),
    ratingToNext: $('rating-to-next'),
    ratingRange: $('rating-range'),
    ratingOrders: $('rating-orders'),
    ratingBar: $('rating-bar'),
    ratingFill: $('rating-fill'),
    ratingStatus: $('rating-status'),
    ratingLevels: $('rating-levels'),
    parkPeriod: $('park-period'),
    parkVerdict: $('park-verdict'),
    parkOrders: $('park-orders'),
    parkBonus: $('park-bonus'),
    parkOph: $('park-oph'),
    parkRate: $('park-rate'),
    parkHours: $('park-hours'),
    parkPerDay: $('park-per-day'),
    parkDaysNeeded: $('park-days-needed'),
    parkOrdersPerDay: $('park-orders-per-day'),
    parkBaseRow: $('park-base-row'),
    parkBonusRow: $('park-bonus-row'),
    parkBaseEarnings: $('park-base-earnings'),
    parkBonusEarnings: $('park-bonus-earnings'),
    parkMoneyHint: $('park-money-hint'),
    parkInsight: $('park-insight'),
    parkInsightTitle: $('park-insight-title'),
    parkInsightBadge: $('park-insight-badge'),
    parkInsightText: $('park-insight-text'),
    parkDaysHint: $('park-days-hint'),
    ordersPerHour: $('orders-per-hour'),
    baseRate: $('base-rate'),
    assumptionBadge: $('assumption-badge'),
    assumptionsSummary: $('assumptions-summary'),
    formError: $('form-error'),
    formHint: $('form-hint'),
    quickRanges: $('quick-ranges'),
    dailyPresets: $('daily-presets'),
    dailyList: $('daily-list'),
    dailyTotal: $('daily-total'),
    dailyRequired: $('daily-required'),
    dailyStatus: $('daily-status'),
    resultCard: $('result-card'),
    resultPeriod: $('result-period'),
    effectiveRate: $('effective-rate'),
    rateDelta: $('rate-delta'),
    totalPayout: $('total-payout'),
    basePay: $('base-pay'),
    bonusPay: $('bonus-pay'),
    splitBar: $('split-bar'),
    baseBar: $('base-bar'),
    bonusBar: $('bonus-bar'),
    hoursTotal: $('hours-total'),
    hoursPerDay: $('hours-per-day'),
    ordersPerDay: $('orders-per-day'),
    shifts: $('shifts'),
    insight: $('insight'),
    insightTitle: $('insight-title'),
    insightBadge: $('insight-badge'),
    insightBar: $('insight-bar'),
    insightFill: $('insight-fill'),
    insightText: $('insight-text'),
    shiftsData: $('shifts-data'),
    shiftsCount: $('shifts-count'),
    avgEarnings: $('avg-earnings'),
    avgOrders: $('avg-orders'),
    shiftsTotal: $('shifts-total'),
    applyStats: $('apply-stats'),
    statsHint: $('stats-hint'),
    weatherSubtitle: $('weather-subtitle'),
    weatherSummary: $('weather-summary'),
    weatherUpdated: $('weather-updated'),
    weatherGrid: $('weather-grid'),
  };

  let today = todayISO();
  let hintTimer = null;
  let themeTimer = null;
  let dailyHours = new Map();
  let ordersDone = 0;
  let realHours = 0;
  let realEarnings = 0;
  let ratingOrders = 0;
  let ratingLevelKey = 'bronze';
  let ratingWeekStart = null;
  let lastDailyKey = null;
  let weatherDebounceTimer = null;
  let weatherAbort = null;
  let weatherRequestToken = 0;
  let weatherStatus = 'idle';
  let weatherErrorText = '';
  let weatherData = null;
  let lastWeatherKey = '';
  const weatherCache = new Map();

  function init() {
    today = todayISO();
    applyTheme(getInitialTheme(), false);
    bindThemeEvents();
    restoreState();
    updateDateBounds();
    bindFormEvents();
    bindQuickRanges();
    bindGoalEvents();
    bindRealEvents();
    bindRatingEvents();
    bindParkEvents();
    bindDailyEvents();
    bindShiftsEvents();
    renderShiftsStats();
    registerServiceWorker();
    refresh({ initial: true });
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
      return;
    }
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
  }

  function storageGet(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function storageSet(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* localStorage may be unavailable */
    }
  }

  function readJSON(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function getInitialTheme() {
    const saved = storageGet(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  function applyTheme(theme, animate) {
    document.documentElement.setAttribute('data-theme', theme);
    if (els.metaTheme) {
      els.metaTheme.setAttribute('content', theme === 'dark' ? '#000000' : '#f5f5f7');
    }
    if (els.themeToggle) {
      const nextLabel = theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему';
      els.themeToggle.setAttribute('aria-label', nextLabel);
      els.themeToggle.setAttribute('title', nextLabel);
    }
    if (animate) {
      document.body.classList.add('theme-transition');
      window.clearTimeout(themeTimer);
      themeTimer = window.setTimeout(() => {
        document.body.classList.remove('theme-transition');
      }, 380);
    }
  }

  function bindThemeEvents() {
    els.themeToggle.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next, true);
      storageSet(THEME_KEY, next);
    });

    if (window.matchMedia) {
      const media = window.matchMedia('(prefers-color-scheme: dark)');
      const onChange = (event) => {
        if (!storageGet(THEME_KEY)) {
          applyTheme(event.matches ? 'dark' : 'light', true);
        }
      };
      if (media.addEventListener) media.addEventListener('change', onChange);
      else if (media.addListener) media.addListener(onChange);
    }
  }

  function restoreState() {
    const saved = readJSON(STORAGE_KEY);
    let start = today;
    let end = addDays(today, 6);

    if (saved && isValidISODate(saved.start) && isValidISODate(saved.end)) {
      const range = daysBetween(saved.start, saved.end);
      const notTooOld = saved.start >= addDays(today, -WEATHER_PAST_DAYS);
      const notFinished = saved.end >= today;
      if (saved.start <= saved.end && range <= MAX_RANGE_DAYS && notTooOld && notFinished) {
        start = saved.start;
        end = saved.end;
      }
    }

    els.start.value = start;
    els.end.value = end;
    els.orders.value = String(validNumber(saved && saved.orders, DEFAULT_STATE.orders, 1, 100000));
    els.bonus.value = String(validNumber(saved && saved.bonus, DEFAULT_STATE.bonus, 0, 1000000));

    const savedOrders = Number(els.orders.value);
    const savedDone = saved ? Number(saved.ordersDone) : NaN;
    ordersDone = Number.isFinite(savedDone)
      ? Math.min(savedOrders, Math.max(0, Math.round(savedDone)))
      : 0;
    els.ordersPerHour.value = String(
      validNumber(saved && saved.ordersPerHour, DEFAULT_STATE.ordersPerHour, 0.1, 100)
    );
    els.baseRate.value = String(validNumber(saved && saved.baseRate, DEFAULT_STATE.baseRate, 0, 100000));

    const savedRealHours = saved ? Number(saved.realHours) : NaN;
    realHours = Number.isFinite(savedRealHours) ? Math.max(0, savedRealHours) : 0;
    const savedRealEarnings = saved ? Number(saved.realEarnings) : NaN;
    realEarnings = Number.isFinite(savedRealEarnings) ? Math.max(0, savedRealEarnings) : 0;
    if (els.realHours) els.realHours.value = realHours > 0 ? String(realHours) : '';
    if (els.realEarnings) els.realEarnings.value = realEarnings > 0 ? String(realEarnings) : '';

    const savedRatingOrders = saved ? Number(saved.ratingOrders) : NaN;
    const savedOrdersValue = Number.isFinite(savedRatingOrders)
      ? Math.min(MAX_RATING_ORDERS, Math.max(0, Math.round(savedRatingOrders)))
      : 0;
    const ratingRange = ratingWeekRange();
    ratingWeekStart = ratingRange.start;
    const savedWeek = saved && typeof saved.ratingWeek === 'string' ? saved.ratingWeek : '';
    const savedLevel = saved && RATING_LEVELS.find((level) => level.key === saved.ratingLevel);

    if (savedWeek && savedWeek !== ratingRange.start) {
      const savedLevelIndex = saved
        ? RATING_LEVELS.findIndex((level) => level.key === saved.ratingLevel)
        : -1;
      ratingLevelKey = RATING_LEVELS[
        Math.max(ratingLevelIndex(savedOrdersValue * POINTS_PER_ORDER), Math.max(0, savedLevelIndex))
      ].key;
      ratingOrders = 0;
    } else {
      ratingLevelKey = savedLevel ? savedLevel.key : 'bronze';
      ratingOrders = savedOrdersValue;
    }

    if (els.parkOrders) {
      els.parkOrders.value = String(
        validNumber(saved && saved.parkOrders, DEFAULT_STATE.parkOrders, 1, 100000)
      );
      els.parkBonus.value = String(
        validNumber(saved && saved.parkBonus, DEFAULT_STATE.parkBonus, 0, 1000000)
      );
      els.parkOph.value = String(
        validNumber(saved && saved.parkOph, DEFAULT_STATE.parkOph, 0.1, 100)
      );
      els.parkRate.value = String(
        validNumber(saved && saved.parkRate, DEFAULT_STATE.parkRate, 0, 100000)
      );
    }

    dailyHours.clear();
    if (saved && saved.dailyHours && typeof saved.dailyHours === 'object') {
      Object.entries(saved.dailyHours).forEach(([date, value]) => {
        if (!isValidISODate(date)) return;
        const hours = Number(value);
        if (Number.isFinite(hours)) {
          dailyHours.set(date, Math.min(DAILY_LIMIT, Math.max(0, hours)));
        }
      });
    }

    if (els.shiftsData) {
      els.shiftsData.value =
        saved && typeof saved.shiftsText === 'string' ? saved.shiftsText : DEFAULT_SHIFTS_TEXT;
    }
  }

  function saveState(values) {
    if (!isValidISODate(values.start) || !isValidISODate(values.end) || values.end < values.start) return;
    const daily = {};
    dateList(values.start, values.end).forEach((date) => {
      daily[date] = dailyHours.has(date) ? dailyHours.get(date) : DEFAULT_DAILY_HOURS;
    });
    const payload = {
      start: values.start,
      end: values.end,
      orders: Number.isFinite(values.orders) ? values.orders : null,
      bonus: Number.isFinite(values.bonus) ? values.bonus : null,
      ordersPerHour: values.ordersPerHour,
      baseRate: values.baseRate,
      ordersDone,
      realHours,
      realEarnings,
      ratingOrders,
      ratingLevel: ratingLevelKey,
      ratingWeek: ratingWeekStart || ratingWeekRange().start,
      parkOrders: Number(els.parkOrders ? els.parkOrders.value : DEFAULT_STATE.parkOrders) || DEFAULT_STATE.parkOrders,
      parkBonus: Number(els.parkBonus ? els.parkBonus.value : DEFAULT_STATE.parkBonus) || 0,
      parkOph: Number(els.parkOph ? els.parkOph.value : DEFAULT_STATE.parkOph) || DEFAULT_STATE.parkOph,
      parkRate: Number(els.parkRate ? els.parkRate.value : DEFAULT_STATE.parkRate) || DEFAULT_STATE.parkRate,
      dailyHours: daily,
      shiftsText: els.shiftsData ? els.shiftsData.value : DEFAULT_SHIFTS_TEXT,
    };
    storageSet(STORAGE_KEY, JSON.stringify(payload));
  }

  function validNumber(value, fallback, min, max) {
    if (value === null || value === undefined || value === '') return fallback;
    const number = Number(value);
    if (!Number.isFinite(number)) return fallback;
    return Math.min(max, Math.max(min, number));
  }

  function todayISO() {
    return todayFormatter.format(new Date());
  }

  function parseISODate(iso) {
    if (typeof iso !== 'string') return null;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    const date = new Date(Date.UTC(year, month, day, 12, 0, 0));
    if (
      date.getUTCFullYear() !== year ||
      date.getUTCMonth() !== month ||
      date.getUTCDate() !== day
    ) {
      return null;
    }
    return date;
  }

  function isValidISODate(iso) {
    return Boolean(parseISODate(iso));
  }

  function addDays(iso, days) {
    const date = parseISODate(iso);
    if (!date) return '';
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
  }

  function daysBetween(start, end) {
    const from = parseISODate(start);
    const to = parseISODate(end);
    if (!from || !to) return 0;
    return Math.round((to.getTime() - from.getTime()) / 86400000) + 1;
  }

  function dateList(start, end) {
    if (!isValidISODate(start) || !isValidISODate(end) || end < start) return [];
    const result = [];
    let cursor = start;
    let guard = 0;
    while (cursor <= end && guard < 400) {
      result.push(cursor);
      cursor = addDays(cursor, 1);
      guard += 1;
    }
    return result;
  }

  function formatDayMonth(iso) {
    const date = parseISODate(iso);
    if (!date) return '';
    return `${date.getUTCDate()} ${MONTHS_GENITIVE[date.getUTCMonth()]}`;
  }

  function formatFullDate(iso, forceYear) {
    const date = parseISODate(iso);
    if (!date) return '';
    const current = parseISODate(today);
    const showYear = forceYear || !current || date.getUTCFullYear() !== current.getUTCFullYear();
    return `${formatDayMonth(iso)}${showYear ? ` ${date.getUTCFullYear()}` : ''}`;
  }

  function formatRange(start, end) {
    const from = parseISODate(start);
    const to = parseISODate(end);
    if (!from || !to) return '';
    if (start === end) return formatFullDate(start, false);
    if (from.getUTCFullYear() !== to.getUTCFullYear()) {
      return `${formatFullDate(start, true)} — ${formatFullDate(end, true)}`;
    }
    const current = parseISODate(today);
    const showYear = !current || from.getUTCFullYear() !== current.getUTCFullYear();
    return `${formatDayMonth(start)} — ${formatDayMonth(end)}${showYear ? ` ${from.getUTCFullYear()}` : ''}`;
  }

  function formatWeekday(iso) {
    const date = parseISODate(iso);
    return date ? WEEKDAYS_SHORT[date.getUTCDay()] : '';
  }

  function plural(number, forms) {
    const abs = Math.abs(number) % 100;
    const last = abs % 10;
    if (abs > 10 && abs < 20) return forms[2];
    if (last > 1 && last < 5) return forms[1];
    if (last === 1) return forms[0];
    return forms[2];
  }

  function formatMoney(value) {
    return Number.isFinite(value) ? moneyFormatter.format(Math.round(value)) : '—';
  }

  function formatDecimal(value) {
    return Number.isFinite(value) ? decimalFormatter.format(value) : '—';
  }

  function formatHours(value) {
    return Number.isFinite(value) ? decimalFormatter.format(value) : '—';
  }

  function formatTemp(value) {
    if (!Number.isFinite(value)) return '—';
    const rounded = Math.round(value);
    if (rounded === 0) return '0°';
    return rounded < 0 ? `−${Math.abs(rounded)}°` : `${rounded}°`;
  }

  function formatTime(timestamp) {
    return timeFormatter.format(new Date(timestamp));
  }

  function readForm() {
    const ordersRaw = els.orders.value.trim();
    const bonusRaw = els.bonus.value.trim();
    const ordersPerHourRaw = els.ordersPerHour.value.trim();
    const baseRateRaw = els.baseRate.value.trim();

    const orders = ordersRaw === '' ? NaN : Number(ordersRaw);
    const bonus = bonusRaw === '' ? 0 : Number(bonusRaw);
    const ordersPerHour = ordersPerHourRaw === '' ? NaN : Number(ordersPerHourRaw);
    const baseRate = baseRateRaw === '' ? NaN : Number(baseRateRaw);

    return {
      start: els.start.value,
      end: els.end.value,
      orders,
      bonus,
      ordersPerHour:
        Number.isFinite(ordersPerHour) && ordersPerHour > 0
          ? ordersPerHour
          : DEFAULT_STATE.ordersPerHour,
      baseRate:
        Number.isFinite(baseRate) && baseRate >= 0 ? baseRate : DEFAULT_STATE.baseRate,
    };
  }

  function validate(values) {
    const errors = [];

    if (!isValidISODate(values.start) || !isValidISODate(values.end)) {
      errors.push('Укажите начало и конец периода.');
    } else if (values.end < values.start) {
      errors.push('Конец периода не может быть раньше начала.');
    } else if (daysBetween(values.start, values.end) > MAX_RANGE_DAYS) {
      errors.push(`Период — не больше ${MAX_RANGE_DAYS} дней.`);
    }

    if (!Number.isFinite(values.orders) || values.orders <= 0) {
      errors.push('Укажите количество заказов больше нуля.');
    }

    if (!Number.isFinite(values.bonus) || values.bonus < 0) {
      errors.push('Бонус не может быть отрицательным.');
    }

    return errors;
  }

  function getDateError(values) {
    if (!isValidISODate(values.start) || !isValidISODate(values.end)) {
      return 'Укажите начало и конец периода.';
    }
    if (values.end < values.start) {
      return 'Конец периода не может быть раньше начала.';
    }
    if (daysBetween(values.start, values.end) > MAX_RANGE_DAYS) {
      return `Период — не больше ${MAX_RANGE_DAYS} дней.`;
    }
    return '';
  }

  function refresh(options = {}) {
    const values = readForm();
    const dates = dateList(values.start, values.end);
    syncDailySchedule(dates);
    updateAssumptions(values);
    updateQuickRangeState(values);
    updateGoalProgress(values);
    updateRealResult(values);
    updateRating();
    updatePark(values);
    const errors = validate(values);
    renderResult(values, errors);
    setFormError(getDateError(values));
    saveState(values);

    const dateError = getDateError(values);
    if (!dateError) {
      const key = `${values.start}_${values.end}`;
      if (key !== lastWeatherKey) {
        lastWeatherKey = key;
        scheduleWeather(options.initial ? 0 : 450);
      }
    } else {
      lastWeatherKey = '';
      cancelWeather();
      weatherStatus = 'idle';
      weatherErrorText = '';
      weatherData = null;
      renderWeather();
    }
  }

  function updateAssumptions(values) {
    const ordersPerHour = formatDecimal(values.ordersPerHour);
    const baseRate = formatDecimal(values.baseRate);
    if (els.assumptionBadge) {
      els.assumptionBadge.textContent = `≈ ${ordersPerHour} зак./ч`;
    }
    els.assumptionsSummary.textContent = `${ordersPerHour} зак./ч · ${baseRate} ₽/ч`;
  }

  function updateQuickRangeState(values) {
    const buttons = els.quickRanges.querySelectorAll('button[data-range]');
    buttons.forEach((button) => {
      const range = rangeForMode(button.dataset.range);
      const active = Boolean(
        range && values.start === range.start && values.end === range.end
      );
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function rangeForMode(mode) {
    if (mode === 'today') return { start: today, end: today };
    if (mode === '3') return { start: today, end: addDays(today, 2) };
    if (mode === '7') return { start: today, end: addDays(today, 6) };
    if (mode === 'weekend') return weekendRange();
    if (mode === 'mon-thu') return mondayRange(3);
    if (mode === 'fri-sun') return fridayRange();
    return null;
  }

  function weekMonday() {
    const date = parseISODate(today);
    if (!date) return null;
    const day = date.getUTCDay();
    return addDays(today, -((day + 6) % 7));
  }

  function mondayRange(offsetEnd) {
    const monday = weekMonday();
    if (!monday) return { start: today, end: today };
    const thursday = addDays(monday, 3);
    const start = today > thursday ? addDays(monday, 7) : monday;
    return { start, end: addDays(start, offsetEnd) };
  }

  function fridayRange() {
    const monday = weekMonday();
    if (!monday) return { start: today, end: today };
    const friday = addDays(monday, 4);
    const sunday = addDays(monday, 6);
    if (today > sunday) {
      return { start: addDays(friday, 7), end: addDays(sunday, 7) };
    }
    return { start: friday > today ? friday : today, end: sunday };
  }

  function weekendRange() {
    const date = parseISODate(today);
    if (!date) return { start: today, end: today };
    const day = date.getUTCDay();
    if (day === 6) return { start: today, end: addDays(today, 1) };
    if (day === 0) return { start: addDays(today, -1), end: today };
    const saturday = addDays(today, (6 - day + 7) % 7);
    return { start: saturday, end: addDays(saturday, 1) };
  }

  function bindQuickRanges() {
    els.quickRanges.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-range]');
      if (!button) return;
      const range = rangeForMode(button.dataset.range);
      if (!range) return;
      els.start.value = range.start;
      els.end.value = range.end;
      updateDateBounds();
      refresh();
    });
  }

  function updateGoalProgress(values) {
    if (!els.goalRange) return;
    const total = Number.isFinite(values.orders) && values.orders > 0
      ? Math.round(values.orders)
      : Math.max(1, Number(els.goalRange.max) || 1);

    ordersDone = Math.min(total, Math.max(0, Math.round(ordersDone)));
    if (Number(els.goalRange.max) !== total) els.goalRange.max = String(total);
    if (Number(els.goalRange.value) !== ordersDone) els.goalRange.value = String(ordersDone);

    const percent = total > 0 ? (ordersDone / total) * 100 : 0;
    const left = Math.max(0, total - ordersDone);

    els.goalTotal.textContent = moneyFormatter.format(total);
    els.goalDone.textContent = moneyFormatter.format(ordersDone);
    els.goalLeft.textContent = moneyFormatter.format(left);
    els.goalPercent.textContent = `${formatDecimal(percent)}%`;
    els.goalFill.style.width = `${Math.min(100, Math.max(0, percent))}%`;
    els.goalBar.setAttribute('aria-valuemax', String(total));
    els.goalBar.setAttribute('aria-valuenow', String(ordersDone));
    els.goalSection.classList.toggle('is-done', total > 0 && ordersDone >= total);
  }

  function bindGoalEvents() {
    if (!els.goalRange) return;

    els.goalRange.addEventListener('input', () => {
      const value = Number(els.goalRange.value);
      ordersDone = Number.isFinite(value) ? Math.round(value) : 0;
      updateGoalProgress(readForm());
      updateRealResult(readForm());
      saveState(readForm());
    });

    els.goalRange.addEventListener('wheel', (event) => {
      event.preventDefault();
      const step = event.shiftKey ? 10 : 1;
      const delta = event.deltaY < 0 ? step : -step;
      const max = Number(els.goalRange.max) || 0;
      const next = Math.min(max, Math.max(0, (Number(els.goalRange.value) || 0) + delta));
      if (String(next) === els.goalRange.value) return;
      els.goalRange.value = String(next);
      els.goalRange.dispatchEvent(new Event('input', { bubbles: true }));
    }, { passive: false });
  }

  function bindRealEvents() {
    if (!els.realHours || !els.realEarnings) return;

    const onInput = () => {
      realHours = Math.max(0, Number(els.realHours.value) || 0);
      realEarnings = Math.max(0, Number(els.realEarnings.value) || 0);
      updateRealResult(readForm());
      saveState(readForm());
    };

    els.realHours.addEventListener('input', onInput);
    els.realEarnings.addEventListener('input', onInput);
  }

  function updateRealResult(values) {
    if (!els.realDays) return;

    const dates = dateList(values.start, values.end);
    const days = dates.length;
    const total = Number.isFinite(values.orders) && values.orders > 0 ? Math.round(values.orders) : 0;
    const done = Math.min(total || Infinity, Math.max(0, Math.round(ordersDone)));
    const daysLeft =
      days > 0 && values.end >= today ? Math.min(days, daysBetween(today, values.end)) : 0;
    const dayNumber =
      days > 0 && values.start <= today && today <= values.end
        ? Math.min(days, daysBetween(values.start, today))
        : 0;
    const elapsed =
      days > 0 && values.start <= today
        ? Math.min(days, Math.max(0, daysBetween(values.start, today) - 1))
        : 0;
    const rate = realHours > 0 ? realEarnings / realHours : NaN;
    const bonus = Number.isFinite(values.bonus) ? values.bonus : 0;
    const rateWithBonus = realHours > 0 ? (realEarnings + bonus) / realHours : NaN;
    const remaining = Math.max(0, total - done);
    const needPerDay = daysLeft > 0 ? remaining / daysLeft : remaining;
    const needHoursPerDay = needPerDay / values.ordersPerHour;

    let periodSuffix = '';
    if (days > 0) {
      if (dayNumber > 0) periodSuffix = ` · день ${dayNumber} из ${days}`;
      else if (today > values.end) periodSuffix = ` · ${days} ${plural(days, ['день', 'дня', 'дней'])} · завершён`;
      else periodSuffix = ` · ${days} ${plural(days, ['день', 'дня', 'дней'])} · ещё не начался`;
    }

    els.realPeriod.textContent = days > 0
      ? `${formatRange(values.start, values.end)}${periodSuffix}`
      : 'Выберите период';
    els.realDays.textContent = days > 0 ? String(elapsed) : '—';
    els.realOrders.textContent = total > 0 ? moneyFormatter.format(done) : '—';
    els.realHoursStat.textContent = realHours > 0 ? `${formatHours(realHours)} ч` : '—';
    els.realEarningsStat.textContent = realHours > 0 || realEarnings > 0 ? `${formatMoney(realEarnings)} ₽` : '—';
    els.realRate.textContent = Number.isFinite(rate) ? formatMoney(rate) : '—';
    const bonusPossible = total > 0 && (done >= total || daysLeft > 0);
    els.realRateBonus.textContent = bonusPossible && Number.isFinite(rateWithBonus) ? formatMoney(rateWithBonus) : '—';

    if (days <= 0 || total <= 0) {
      setBlockInsight(
        { root: els.realInsight, title: els.realInsightTitle, badge: els.realInsightBadge, text: els.realInsightText },
        {
          tone: 'neutral',
          title: 'Фактический темп',
          badge: '',
          text: 'Заполните параметры цели, чтобы отслеживать реальный результат.',
        }
      );
      return;
    }

    if (realHours <= 0 || realEarnings <= 0) {
      setBlockInsight(
        { root: els.realInsight, title: els.realInsightTitle, badge: els.realInsightBadge, text: els.realInsightText },
        {
          tone: 'neutral',
          title: 'Фактический темп',
          badge: '',
          text: 'Введите отработанные часы и заработок — покажем реальную ставку и сколько осталось до цели.',
        }
      );
      return;
    }

    const rateText = `Сейчас ${formatMoney(rate)} ₽/ч, с бонусом будет ${formatMoney(rateWithBonus)} ₽/ч.`;

    if (done >= total) {
      setBlockInsight(
        { root: els.realInsight, title: els.realInsightTitle, badge: els.realInsightBadge, text: els.realInsightText },
        {
          tone: 'success',
          title: 'Цель выполнена',
          badge: bonus > 0 ? `+${formatMoney(bonus)} ₽` : '',
          text: `Сделано ${moneyFormatter.format(done)} из ${moneyFormatter.format(total)} заказов. Сейчас ${formatMoney(rate)} ₽/ч, с бонусом — ${formatMoney(rateWithBonus)} ₽/ч.`,
        }
      );
      return;
    }

    if (daysLeft <= 0) {
      setBlockInsight(
        { root: els.realInsight, title: els.realInsightTitle, badge: els.realInsightBadge, text: els.realInsightText },
        {
          tone: 'danger',
          title: 'Период закончился',
          badge: `−${moneyFormatter.format(remaining)} зак.`,
          text: `Цель не закрыта: ${moneyFormatter.format(remaining)} заказов не хватило. Сейчас ${formatMoney(rate)} ₽/ч, бонус не начислен.`,
        }
      );
      return;
    }

    const feasible = needHoursPerDay <= DAILY_LIMIT + 0.01;
    const tone = !feasible ? 'danger' : needHoursPerDay > 8 ? 'warning' : 'success';
    const advice = feasible
      ? `Это ${formatHours(needHoursPerDay)} ч/день — укладываетесь в лимит 12 ч.`
      : `Это ${formatHours(needHoursPerDay)} ч/день — больше лимита 12 ч, цель не успеть.`;
    setBlockInsight(
      { root: els.realInsight, title: els.realInsightTitle, badge: els.realInsightBadge, text: els.realInsightText },
      {
        tone,
        title: feasible ? 'До цели успеваете' : 'До цели не успеваете',
        badge: `−${moneyFormatter.format(remaining)} зак.`,
        text: [
          `Осталось ${moneyFormatter.format(remaining)} заказов за ${daysLeft} ${plural(daysLeft, ['день', 'дня', 'дней'])} — по ${formatDecimal(needPerDay)} зак./день.`,
          advice,
          rateText,
        ].join('\n'),
      }
    );
  }

  function setBlockInsight(block, { tone, title, badge, text }) {
    if (!block.root) return;
    block.root.dataset.tone = tone;
    block.title.textContent = title;
    block.badge.textContent = badge || '';
    block.badge.hidden = !badge;
    block.text.textContent = text;
  }

  function ratingWeekRange() {
    const date = parseISODate(today);
    if (!date) return { start: today, end: today };
    const day = date.getUTCDay();
    const sinceSaturday = (day + 1) % 7;
    const start = addDays(today, -sinceSaturday);
    return { start, end: addDays(start, 6) };
  }

  function ratingLevelIndex(points) {
    let index = 0;
    RATING_LEVELS.forEach((level, levelIndex) => {
      if (points >= level.min) index = levelIndex;
    });
    return index;
  }

  function updateRating() {
    if (!els.ratingRange) return;

    const range = ratingWeekRange();
    if (ratingWeekStart && ratingWeekStart !== range.start) {
      const earnedIndex = ratingLevelIndex(ratingOrders * POINTS_PER_ORDER);
      const lockedIndex = RATING_LEVELS.findIndex((level) => level.key === ratingLevelKey);
      ratingLevelKey = RATING_LEVELS[Math.max(earnedIndex, Math.max(0, lockedIndex))].key;
      ratingOrders = 0;
      ratingWeekStart = range.start;
      saveState(readForm());
    } else if (!ratingWeekStart) {
      ratingWeekStart = range.start;
    }

    const points = ratingOrders * POINTS_PER_ORDER;
    const maxPoints = RATING_LEVELS[RATING_LEVELS.length - 1].min;
    const lockedIndex = Math.max(0, RATING_LEVELS.findIndex((level) => level.key === ratingLevelKey));
    const projectedIndex = ratingLevelIndex(points);
    const targetIndex = Math.max(lockedIndex, projectedIndex);
    const current = RATING_LEVELS[lockedIndex];
    const locked = current;
    const projected = RATING_LEVELS[projectedIndex];
    const next = RATING_LEVELS[targetIndex + 1] || null;

    if (els.ratingStatus) {
      if (projectedIndex === lockedIndex) {
        els.ratingStatus.textContent = `Сейчас действует ${locked.name}. Со следующей субботы сохранится.`;
      } else if (projectedIndex > lockedIndex) {
        els.ratingStatus.textContent = `Сейчас действует ${locked.name}. Со следующей субботы — ${projected.name}.`;
      } else {
        els.ratingStatus.textContent = `Сейчас действует ${locked.name}. Для сохранения нужно ${locked.min} баллов.`;
      }
    }

    els.ratingPeriod.textContent = `${formatRange(range.start, range.end)} · баллы с субботы по пятницу`;
    els.ratingPoints.textContent = moneyFormatter.format(points);
    els.ratingOrders.textContent = moneyFormatter.format(ratingOrders);
    els.ratingLevelBadge.textContent = current.name;
    els.ratingRange.value = String(ratingOrders);
    els.ratingBar.setAttribute('aria-valuemin', '0');
    els.ratingBar.setAttribute('aria-valuemax', String(Math.max(next ? next.min : maxPoints, points)));
    els.ratingBar.setAttribute('aria-valuenow', String(points));

    let percent = 100;
    if (next) {
      const needPoints = Math.max(0, next.min - points);
      const needOrders = Math.ceil(needPoints / POINTS_PER_ORDER);
      percent = (points / next.min) * 100;
      els.ratingToNext.textContent = `До ${next.genitive} — ${needPoints} ${plural(needPoints, ['балл', 'балла', 'баллов'])} · ${needOrders} ${plural(needOrders, ['заказ', 'заказа', 'заказов'])}`;
    } else {
      els.ratingToNext.textContent = projectedIndex > lockedIndex
        ? `Со следующей субботы — ${projected.name}`
        : 'Максимальный уровень';
    }
    els.ratingFill.style.width = `${Math.min(100, Math.max(0, percent))}%`;

    if (els.ratingLevels) {
      els.ratingLevels.querySelectorAll('.rating-level').forEach((item) => {
        const key = item.dataset.level;
        const levelIndex = RATING_LEVELS.findIndex((level) => level.key === key);
        const isCurrent = levelIndex === lockedIndex;
        const isProjected = levelIndex === projectedIndex && projectedIndex !== lockedIndex;
        item.classList.toggle('is-current', isCurrent);
        item.classList.toggle('is-projected', isProjected);
        item.classList.toggle('is-passed', levelIndex < lockedIndex);
        if (isProjected) item.title = 'Уровень со следующей субботы';
        else item.removeAttribute('title');
      });
      const card = document.getElementById('rating-card');
      if (card) card.dataset.level = current.key;
    }
  }

  function bindRatingEvents() {
    if (!els.ratingRange) return;

    els.ratingRange.addEventListener('input', () => {
      const value = Number(els.ratingRange.value);
      ratingOrders = Number.isFinite(value)
        ? Math.min(MAX_RATING_ORDERS, Math.max(0, Math.round(value)))
        : 0;
      updateRating();
      saveState(readForm());
    });

    els.ratingRange.addEventListener('wheel', (event) => {
      event.preventDefault();
      const step = event.shiftKey ? 10 : 1;
      const delta = event.deltaY < 0 ? step : -step;
      const next = Math.min(MAX_RATING_ORDERS, Math.max(0, ratingOrders + delta));
      if (next === ratingOrders) return;
      els.ratingRange.value = String(next);
      els.ratingRange.dispatchEvent(new Event('input', { bubbles: true }));
    }, { passive: false });
  }

  function parkWeekRange() {
    const monday = weekMonday();
    if (!monday) return { start: today, end: today };
    return { start: monday, end: addDays(monday, 6) };
  }

  function readParkValues() {
    const num = (input, fallback, min) => {
      if (!input) return fallback;
      const value = Number(String(input.value).replace(',', '.'));
      return Number.isFinite(value) ? Math.max(min, value) : fallback;
    };
    return {
      orders: Math.round(num(els.parkOrders, DEFAULT_STATE.parkOrders, 1)),
      bonus: num(els.parkBonus, DEFAULT_STATE.parkBonus, 0),
      ordersPerHour: num(els.parkOph, DEFAULT_STATE.parkOph, 0.1),
      baseRate: num(els.parkRate, DEFAULT_STATE.parkRate, 0),
    };
  }

  function updatePark(values) {
    if (!els.parkOrders) return;

    const park = readParkValues();
    const mainBonusRaw = values ? values.bonus : readForm().bonus;
    const mainBonus = Number.isFinite(mainBonusRaw) ? Math.max(0, mainBonusRaw) : 0;
    const range = parkWeekRange();
    const totalDays = 7;
    const daysLeft = Math.max(1, Math.min(totalDays, daysBetween(today, range.end)));
    const hours = park.orders / park.ordersPerHour;
    const perDay = hours / daysLeft;
    const daysAtLimit = Math.ceil(hours / DAILY_LIMIT);
    const maxOrders = Math.floor(daysLeft * DAILY_LIMIT * park.ordersPerHour);
    const feasible = perDay <= DAILY_LIMIT + 0.01;
    const basePay = hours * park.baseRate;
    const withParkBonus = basePay + park.bonus;
    const withBothBonuses = basePay + mainBonus + park.bonus;
    const rateWithPark = hours > 0 ? withParkBonus / hours : NaN;
    const rateWithBoth = hours > 0 ? withBothBonuses / hours : NaN;

    els.parkPeriod.textContent = `${formatRange(range.start, range.end)} · понедельник — воскресенье`;
    els.parkDaysHint.textContent = `До конца недели — ${daysLeft} ${plural(daysLeft, ['день', 'дня', 'дней'])}. Неделя задания: понедельник — воскресенье.`;
    els.parkHours.textContent = `${formatHours(hours)} ч`;
    els.parkPerDay.textContent = `${formatHours(perDay)} ч`;
    els.parkDaysNeeded.textContent = `${daysAtLimit} ${plural(daysAtLimit, ['день', 'дня', 'дней'])}`;
    els.parkOrdersPerDay.textContent = `${formatDecimal(park.orders / daysLeft)} зак.`;
    els.parkBaseEarnings.textContent = Number.isFinite(rateWithPark)
      ? `${formatMoney(rateWithPark)} ₽/ч · ${formatMoney(withParkBonus)} ₽`
      : '—';
    els.parkBonusEarnings.textContent = Number.isFinite(rateWithBoth)
      ? `${formatMoney(rateWithBoth)} ₽/ч · ${formatMoney(withBothBonuses)} ₽`
      : '—';
    if (els.parkBaseRow) els.parkBaseRow.classList.toggle('is-muted', !feasible);
    if (els.parkBonusRow) els.parkBonusRow.classList.toggle('is-muted', !feasible);
    if (els.parkMoneyHint) {
      els.parkMoneyHint.textContent = feasible
        ? `Вторая строка дополнительно учитывает бонус из «Параметров»${mainBonus > 0 ? ` — ${formatMoney(mainBonus)} ₽` : ''}.`
        : 'Задание невыполнимо — бонус парка не начисляется. Суммы с бонусами показаны для сравнения.';
    }
    els.parkVerdict.textContent = feasible ? 'Выполнимо' : 'Невыполнимо';
    els.parkVerdict.className = `badge ${feasible ? 'is-success' : 'is-danger'}`;

    const rateText = feasible
      ? ` Итог ${formatMoney(withParkBonus)} ₽ — ${formatMoney(rateWithPark)} ₽/ч с бонусом парка.`
      : ` Без бонуса ${formatMoney(basePay)} ₽ — ${formatMoney(park.baseRate)} ₽/ч.`;

    if (feasible) {
      const tone = perDay > 8 ? 'warning' : 'success';
      setBlockInsight(
        { root: els.parkInsight, title: els.parkInsightTitle, badge: els.parkInsightBadge, text: els.parkInsightText },
        {
          tone,
          title: perDay > 8 ? 'Выполнимо, но плотно' : 'Задание выполнимо',
          badge: `${formatHours(perDay)} ч/день`,
          text: `Нужно ${formatHours(hours)} ч за ${daysLeft} ${plural(daysLeft, ['день', 'дня', 'дней'])} — по ${formatHours(perDay)} ч в день.${rateText}`,
        }
      );
      return;
    }

    const shortage = park.orders - maxOrders;
    setBlockInsight(
      { root: els.parkInsight, title: els.parkInsightTitle, badge: els.parkInsightBadge, text: els.parkInsightText },
      {
        tone: 'danger',
        title: 'Задание невыполнимо',
        badge: `${formatHours(perDay)} ч/день`,
        text: `Нужно ${formatHours(hours)} ч за ${daysLeft} ${plural(daysLeft, ['день', 'дня', 'дней'])} — по ${formatHours(perDay)} ч в день, это больше лимита 12 ч. По 12 ч в день успеете ${moneyFormatter.format(maxOrders)} заказов: не хватает ${moneyFormatter.format(shortage)} — это ещё ${Math.max(1, daysAtLimit - daysLeft)} ${plural(Math.max(1, daysAtLimit - daysLeft), ['день', 'дня', 'дней'])} по 12 ч.${rateText}`,
      }
    );
  }

  function bindParkEvents() {
    if (!els.parkOrders) return;
    [els.parkOrders, els.parkBonus, els.parkOph, els.parkRate].forEach((input) => {
      if (!input) return;
      input.addEventListener('input', () => {
        updatePark();
        saveState(readForm());
      });
    });
  }

  function currentDates() {
    return dateList(els.start.value, els.end.value);
  }

  function ensureDailyHours(dates) {
    dates.forEach((date) => {
      if (!dailyHours.has(date)) dailyHours.set(date, DEFAULT_DAILY_HOURS);
      const value = dailyHours.get(date);
      if (!Number.isFinite(value) || value < 0 || value > DAILY_LIMIT) {
        dailyHours.set(date, DEFAULT_DAILY_HOURS);
      }
    });
  }

  function syncDailySchedule(dates) {
    ensureDailyHours(dates);
    const key = dates.join('|');
    if (key !== lastDailyKey) {
      lastDailyKey = key;
      renderDailyList(dates);
    }
    updateDailyTotal(dates);
  }

  function renderDailyList(dates) {
    if (!dates.length) {
      els.dailyList.innerHTML = '<p class="daily-empty">Выберите корректный период.</p>';
      return;
    }

    els.dailyList.innerHTML = dates
      .map((date) => {
        const parsed = parseISODate(date);
        const hours = dailyHours.get(date) ?? DEFAULT_DAILY_HOURS;
        const day = parsed ? parsed.getUTCDate() : '';
        const month = parsed ? MONTHS_GENITIVE[parsed.getUTCMonth()] : '';
        return `<label class="day-row${hours === 0 ? ' is-off' : ''}" data-date="${date}">
          <span class="day-row__date"><strong>${day}</strong> ${month}</span>
          <span class="day-row__weekday">${formatWeekday(date)}</span>
          <span class="day-row__control">
            <input type="number" min="0" max="${DAILY_LIMIT}" step="0.5" inputmode="decimal" value="${formatInputHours(hours)}" data-day-input="${date}" aria-label="Часы на ${formatFullDate(date)}">
            <span class="day-row__unit">ч</span>
          </span>
        </label>`;
      })
      .join('');
  }

  function formatInputHours(value) {
    return Number.isInteger(value) ? String(value) : String(value);
  }

  function updateDailyTotal(dates) {
    if (!dates.length) {
      els.dailyTotal.textContent = '—';
      els.dailyRequired.textContent = '—';
      els.dailyStatus.textContent = '';
      els.dailyStatus.className = 'daily-total__status';
      return;
    }

    const total = dates.reduce(
      (sum, date) => sum + (dailyHours.get(date) ?? DEFAULT_DAILY_HOURS),
      0
    );
    const values = readForm();
    const required =
      Number.isFinite(values.orders) && values.orders > 0
        ? values.orders / values.ordersPerHour
        : NaN;

    els.dailyTotal.textContent = `${formatHours(total)} ч`;
    els.dailyRequired.textContent = Number.isFinite(required) ? `${formatHours(required)} ч` : '—';

    if (!Number.isFinite(required)) {
      els.dailyStatus.textContent = '';
      els.dailyStatus.className = 'daily-total__status';
      return;
    }

    if (total <= 0) {
      els.dailyStatus.textContent = 'Укажите часы';
      els.dailyStatus.className = 'daily-total__status';
      return;
    }

    const diff = total - required;
    if (diff >= -0.05) {
      els.dailyStatus.textContent =
        diff > 0.05 ? `Успеваете · запас ${formatHours(diff)} ч` : 'Успеваете';
      els.dailyStatus.className = 'daily-total__status is-success';
    } else {
      els.dailyStatus.textContent = `Не хватает ${formatHours(Math.abs(diff))} ч`;
      els.dailyStatus.className = 'daily-total__status is-danger';
    }
  }

  function bindDailyEvents() {
    els.dailyPresets.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-hours]');
      if (!button) return;
      const hours = Number(button.dataset.hours);
      if (!Number.isFinite(hours)) return;

      const dates = currentDates();
      dates.forEach((date) => dailyHours.set(date, hours));
      els.dailyList.querySelectorAll('input[data-day-input]').forEach((input) => {
        input.value = formatInputHours(hours);
        const row = input.closest('.day-row');
        if (row) row.classList.toggle('is-off', hours === 0);
      });
      updateDailyTotal(dates);
      refresh();
    });

    els.dailyList.addEventListener('input', (event) => {
      const input = event.target.closest('input[data-day-input]');
      if (!input) return;
      const date = input.dataset.dayInput;
      if (!isValidISODate(date) || input.value.trim() === '') return;

      let hours = Number(input.value.replace(',', '.'));
      if (!Number.isFinite(hours)) return;

      if (hours > DAILY_LIMIT) {
        hours = DAILY_LIMIT;
        input.value = String(DAILY_LIMIT);
        showHint('Максимум 12 ч в день.');
      }
      if (hours < 0) {
        hours = 0;
        input.value = '0';
      }

      dailyHours.set(date, hours);
      const row = input.closest('.day-row');
      if (row) row.classList.toggle('is-off', hours === 0);
      updateDailyTotal(currentDates());
      refresh();
    });

    els.dailyList.addEventListener('change', (event) => {
      const input = event.target.closest('input[data-day-input]');
      if (!input) return;
      const date = input.dataset.dayInput;
      if (!isValidISODate(date)) return;

      let hours = Number(input.value.replace(',', '.'));
      if (!Number.isFinite(hours)) hours = 0;
      hours = Math.min(DAILY_LIMIT, Math.max(0, hours));
      input.value = formatInputHours(hours);
      dailyHours.set(date, hours);
      const row = input.closest('.day-row');
      if (row) row.classList.toggle('is-off', hours === 0);
      updateDailyTotal(currentDates());
      refresh();
    });
  }

  function bindFormEvents() {
    els.start.addEventListener('change', () => {
      clampDateRange('start');
      updateDateBounds();
      refresh();
    });

    els.end.addEventListener('change', () => {
      clampDateRange('end');
      updateDateBounds();
      refresh();
    });

    [els.orders, els.bonus, els.ordersPerHour, els.baseRate].forEach((input) => {
      input.addEventListener('input', () => refresh());
      input.addEventListener('change', () => refresh());
    });

    els.ordersPerHour.addEventListener('blur', () => {
      normalizeAssumptionInput(els.ordersPerHour, DEFAULT_STATE.ordersPerHour, 0.1, 100);
    });

    els.baseRate.addEventListener('blur', () => {
      normalizeAssumptionInput(els.baseRate, DEFAULT_STATE.baseRate, 0, 100000);
    });
  }

  function clampDateRange() {
    const start = els.start.value;
    const end = els.end.value;
    if (!isValidISODate(start) || !isValidISODate(end)) return;

    if (end < start) {
      els.end.value = start;
      showHint('Конец периода сдвинут к дате начала.');
    }

    const maxEnd = addDays(start, MAX_RANGE_DAYS - 1);
    if (els.end.value > maxEnd) {
      els.end.value = maxEnd;
      showHint(`Период ограничен ${MAX_RANGE_DAYS} днями.`);
    }
  }

  function updateDateBounds() {
    const min = addDays(today, -WEATHER_PAST_DAYS);
    const max = addDays(today, 365);
    els.start.min = min;
    els.start.max = max;

    if (isValidISODate(els.start.value)) {
      els.end.min = els.start.value;
      els.end.max = addDays(els.start.value, MAX_RANGE_DAYS - 1);
    } else {
      els.end.min = min;
      els.end.max = max;
    }
  }

  function normalizeAssumptionInput(input, fallback, min, max) {
    if (input.value.trim() === '') {
      input.value = String(fallback);
      refresh();
      return;
    }
    const value = Number(input.value);
    if (!Number.isFinite(value) || value < min || value > max) {
      input.value = String(fallback);
      refresh();
    }
  }

  function showHint(text) {
    if (!els.formHint) return;
    els.formHint.textContent = text;
    els.formHint.hidden = false;
    window.clearTimeout(hintTimer);
    hintTimer = window.setTimeout(() => {
      els.formHint.hidden = true;
    }, 4000);
  }

  function setFormError(text) {
    if (!els.formError) return;
    if (text) {
      els.formError.textContent = text;
      els.formError.hidden = false;
    } else {
      els.formError.textContent = '';
      els.formError.hidden = true;
    }
  }

  function compute(values) {
    const dates = dateList(values.start, values.end);
    const days = dates.length;
    const requiredHours = values.orders / values.ordersPerHour;
    const plannedHours = dates.reduce(
      (sum, date) => sum + (dailyHours.get(date) ?? DEFAULT_DAILY_HOURS),
      0
    );
    const feasible = plannedHours + 1e-9 >= requiredHours;
    const workedHours = feasible ? requiredHours : plannedHours;
    const completedOrders = Math.min(values.orders, plannedHours * values.ordersPerHour);
    const earnedBonus = feasible ? values.bonus : 0;
    const basePay = workedHours * values.baseRate;
    const total = basePay + earnedBonus;
    const effective = workedHours > 0 ? total / workedHours : NaN;
    const delta = Number.isFinite(effective) ? effective - values.baseRate : 0;
    const deltaPct = values.baseRate > 0 ? (delta / values.baseRate) * 100 : 0;
    const baseShare = total > 0 ? (basePay / total) * 100 : 0;
    const shortfallHours = Math.max(0, requiredHours - plannedHours);
    const surplusHours = Math.max(0, plannedHours - requiredHours);

    return {
      dates,
      days,
      requiredHours,
      plannedHours,
      feasible,
      workedHours,
      completedOrders,
      earnedBonus,
      basePay,
      total,
      effective,
      delta,
      deltaPct,
      baseShare: Math.min(100, Math.max(0, baseShare)),
      shortfallHours,
      surplusHours,
      extraDaysAtLimit: Math.ceil(shortfallHours / DAILY_LIMIT),
      plannedPerDay: days > 0 ? plannedHours / days : 0,
      ordersPerDay: days > 0 ? values.orders / days : 0,
    };
  }

  function renderResult(values, errors) {
    const result = errors.length === 0 ? compute(values) : null;
    els.resultCard.classList.toggle('is-empty', !result);
    els.resultPeriod.textContent = getPeriodLabel(values);

    if (!result) {
      els.effectiveRate.textContent = '—';
      els.totalPayout.textContent = '—';
      els.basePay.textContent = '—';
      els.bonusPay.textContent = '—';
      els.hoursTotal.textContent = '—';
      els.hoursPerDay.textContent = '—';
      els.ordersPerDay.textContent = '—';
      els.shifts.textContent = '—';
      els.baseBar.style.width = '0%';
      els.bonusBar.style.width = '0%';
      els.splitBar.setAttribute('aria-label', 'Состав выплаты пока не рассчитан');
      els.rateDelta.hidden = true;
      setInsight({
        tone: 'neutral',
        title: 'Проверка графика',
        badge: '',
        text: getEmptyMessage(values),
        barHidden: true,
      });
      return;
    }

    els.effectiveRate.textContent = Number.isFinite(result.effective)
      ? formatMoney(result.effective)
      : '—';
    els.totalPayout.textContent = `${formatMoney(result.total)} ₽`;
    els.basePay.textContent = `${formatMoney(result.basePay)} ₽`;
    els.bonusPay.textContent = `${formatMoney(result.earnedBonus)} ₽`;

    const baseWidth = result.baseShare;
    const hasTotal = result.total > 0;
    els.baseBar.style.width = hasTotal ? `${baseWidth}%` : '0%';
    els.bonusBar.style.width = hasTotal ? `${100 - baseWidth}%` : '0%';
    els.splitBar.setAttribute(
      'aria-label',
      `Базовая оплата ${formatMoney(result.basePay)} рублей, бонус ${formatMoney(result.earnedBonus)} рублей`
    );

    els.hoursTotal.textContent = `${formatHours(result.requiredHours)} ч`;
    els.hoursPerDay.textContent = `${formatHours(result.plannedPerDay)} ч`;
    els.ordersPerDay.textContent = formatDecimal(result.ordersPerDay);
    els.shifts.textContent = `${formatHours(result.plannedHours)} ч`;

    els.rateDelta.hidden = false;
    if (!result.feasible) {
      els.rateDelta.dataset.tone = 'neutral';
      els.rateDelta.textContent = 'Бонус не начислен — цели не хватает';
    } else if (values.bonus > 0) {
      const percent = values.baseRate > 0 ? ` · +${formatDecimal(result.deltaPct)}%` : '';
      els.rateDelta.dataset.tone = 'positive';
      els.rateDelta.textContent = `+${formatDecimal(result.delta)} ₽/ч${percent}`;
    } else {
      els.rateDelta.dataset.tone = 'neutral';
      els.rateDelta.textContent = 'Базовая ставка без бонуса';
    }

    const feasibility = buildFeasibility(values, result);
    setInsight(feasibility);
  }

  function buildFeasibility(values, result) {
    const required = formatHours(result.requiredHours);
    const planned = formatHours(result.plannedHours);
    const bonusNote =
      values.bonus <= 0 ? ' Бонус не указан — считаем только базовую оплату.' : '';

    if (result.plannedHours <= 0) {
      return {
        tone: 'danger',
        title: 'Нет часов в плане',
        badge: '0 ч',
        text: 'Укажите, сколько часов сможете работать в каждый день.',
        fill: 0,
      };
    }

    if (result.feasible) {
      const surplus = result.surplusHours;
      const tail =
        surplus > 0.05
          ? ` Запас ${formatHours(surplus)} ч — можно снизить нагрузку.`
          : ' План точно закрывает цель.';
      return {
        tone: 'success',
        title: 'Успеваете',
        badge: surplus > 0.05 ? `+${formatHours(surplus)} ч` : '0 ч',
        text: `План ${planned} ч, нужно ${required} ч.${tail}${bonusNote}`,
        fill: 100,
      };
    }

    const shortfall = result.shortfallHours;
    const extraDays = Math.max(1, result.extraDaysAtLimit);
    const perDay = result.days > 0 ? shortfall / result.days : shortfall;
    const plannedPerDay = result.days > 0 ? result.plannedHours / result.days : 0;
    const canRaisePerDay = plannedPerDay + perDay <= DAILY_LIMIT + 0.05;
    const extraDaysText = `ещё ${extraDays} ${plural(extraDays, ['день', 'дня', 'дней'])} (до 12 ч в день)`;
    const advice = canRaisePerDay
      ? ` или +${formatHours(perDay)} ч в день`
      : '. Добавить часы в текущие дни нельзя — уже достигнут лимит 12 ч';
    return {
      tone: 'danger',
      title: 'Не успеваете',
      badge: `−${formatHours(shortfall)} ч`,
      text: `План ${planned} ч, нужно ${required} ч. Не хватает ${formatHours(shortfall)} ч — это ${extraDaysText}${advice}. По плану успеете ${formatDecimal(result.completedOrders)} из ${formatDecimal(values.orders)} заказов.${bonusNote}`,
      fill: result.requiredHours > 0 ? (result.plannedHours / result.requiredHours) * 100 : 0,
    };
  }

  function getPeriodLabel(values) {
    if (!isValidISODate(values.start) || !isValidISODate(values.end) || values.end < values.start) {
      return 'Выберите период';
    }
    const days = daysBetween(values.start, values.end);
    return `${formatRange(values.start, values.end)} · ${days} ${plural(days, ['день', 'дня', 'дней'])}`;
  }

  function getEmptyMessage(values) {
    if (
      !isValidISODate(values.start) ||
      !isValidISODate(values.end) ||
      values.end < values.start
    ) {
      return 'Выберите корректный период.';
    }
    if (daysBetween(values.start, values.end) > MAX_RANGE_DAYS) {
      return `Период — не больше ${MAX_RANGE_DAYS} дней.`;
    }
    if (!Number.isFinite(values.orders) || values.orders <= 0) {
      return 'Укажите количество заказов — и расчёт появится.';
    }
    if (!Number.isFinite(values.bonus) || values.bonus < 0) {
      return 'Бонус не может быть отрицательным.';
    }
    return 'Заполните параметры, чтобы увидеть расчёт.';
  }

  function setInsight({ tone, title, badge, text, fill, barHidden }) {
    els.insight.dataset.tone = tone;
    els.insightTitle.textContent = title;
    els.insightBadge.textContent = badge || '';
    els.insightBadge.hidden = !badge;
    els.insightText.textContent = text;
    if (barHidden || !Number.isFinite(fill)) {
      els.insightBar.hidden = true;
    } else {
      els.insightBar.hidden = false;
      els.insightFill.style.width = `${Math.min(100, Math.max(0, fill))}%`;
    }
  }

  function bindShiftsEvents() {
    if (!els.shiftsData || !els.applyStats) return;

    els.shiftsData.addEventListener('input', () => {
      renderShiftsStats();
      saveState(readForm());
    });

    els.applyStats.addEventListener('click', () => {
      const stats = parseShiftsStats(els.shiftsData.value);
      if (!stats || !Number.isFinite(stats.avgEarnings)) return;

      els.baseRate.value = String(Math.round(stats.avgEarnings));
      if (Number.isFinite(stats.avgOrders)) {
        els.ordersPerHour.value = String(Math.round(stats.avgOrders * 10) / 10);
      }
      refresh();
      showHint(`Ставка обновлена: ${formatMoney(stats.avgEarnings)} ₽/ч.`);
    });
  }

  function renderShiftsStats() {
    if (!els.shiftsData) return;
    const stats = parseShiftsStats(els.shiftsData.value);

    if (!stats) {
      els.shiftsCount.textContent = '0 смен';
      els.avgEarnings.textContent = '—';
      els.avgOrders.textContent = '—';
      els.shiftsTotal.textContent = '—';
      els.applyStats.disabled = true;
      els.applyStats.textContent = 'Подставить в расчёт';
      els.statsHint.textContent = 'Добавьте строки в формате: заработок и часы.';
      return;
    }

    els.shiftsCount.textContent = `${stats.count} ${plural(stats.count, ['смена', 'смены', 'смен'])}`;
    els.avgEarnings.textContent = `${formatMoney(stats.avgEarnings)} ₽/ч`;
    els.avgOrders.textContent = Number.isFinite(stats.avgOrders)
      ? `${formatDecimal(stats.avgOrders)} /ч`
      : '—';
    els.shiftsTotal.textContent = `${formatMoney(stats.totalEarnings)} ₽ · ${formatHours(stats.totalHours)} ч`;
    els.applyStats.disabled = !Number.isFinite(stats.avgEarnings);
    els.applyStats.textContent = Number.isFinite(stats.avgOrders)
      ? 'Подставить в расчёт'
      : `Подставить ${formatMoney(stats.avgEarnings)} ₽/ч`;
    els.statsHint.textContent = Number.isFinite(stats.avgOrders)
      ? `Средние по ${stats.count} ${plural(stats.count, ['смене', 'сменам', 'сменам'])}. Ставка и заказы в час обновятся в допущениях.`
      : 'Заказы в час не посчитать: в данных нет количества заказов. Добавьте третьим числом заказы в каждой строке.';
  }

  function parseShiftsStats(text) {
    const rows = [];
    String(text)
      .split(/\r?\n/)
      .forEach((line) => {
        const parts = line.trim().replace(/,/g, '.').split(/\s+/).filter(Boolean);
        if (parts.length < 2) return;

        const earnings = Number(parts[0]);
        const hours = Number(parts[1]);
        const orders = parts.length >= 3 ? Number(parts[2]) : null;

        if (!Number.isFinite(earnings) || earnings < 0) return;
        if (!Number.isFinite(hours) || hours <= 0) return;

        rows.push({
          earnings,
          hours,
          orders: Number.isFinite(orders) && orders >= 0 ? orders : null,
        });
      });

    if (!rows.length) return null;

    const totalEarnings = rows.reduce((sum, row) => sum + row.earnings, 0);
    const totalHours = rows.reduce((sum, row) => sum + row.hours, 0);
    const allHaveOrders = rows.every((row) => row.orders !== null);
    const totalOrders = allHaveOrders
      ? rows.reduce((sum, row) => sum + row.orders, 0)
      : NaN;

    return {
      count: rows.length,
      totalEarnings,
      totalHours,
      avgEarnings: totalHours > 0 ? totalEarnings / totalHours : NaN,
      avgOrders: allHaveOrders && totalHours > 0 ? totalOrders / totalHours : NaN,
    };
  }

  function scheduleWeather(delay = 450) {
    cancelWeather();
    weatherStatus = 'loading';
    weatherErrorText = '';
    renderWeather();
    if (delay <= 0) {
      loadWeather();
      return;
    }
    weatherDebounceTimer = window.setTimeout(loadWeather, delay);
  }

  function cancelWeather() {
    weatherRequestToken += 1;
    window.clearTimeout(weatherDebounceTimer);
    weatherDebounceTimer = null;
    if (weatherAbort) {
      weatherAbort.abort();
      weatherAbort = null;
    }
  }

  async function loadWeather() {
    weatherDebounceTimer = null;
    const start = els.start.value;
    const end = els.end.value;

    if (!isValidISODate(start) || !isValidISODate(end) || end < start) {
      weatherStatus = 'idle';
      weatherData = null;
      weatherErrorText = '';
      renderWeather();
      return;
    }

    const supportedStart = addDays(today, -WEATHER_PAST_DAYS);
    const supportedEnd = addDays(today, WEATHER_FUTURE_DAYS);
    const fetchStart = start > supportedStart ? start : supportedStart;
    const fetchEnd = end < supportedEnd ? end : supportedEnd;

    if (fetchStart > fetchEnd) {
      weatherStatus = 'unavailable';
      weatherData = { byDate: new Map(), fetchedAt: null, key: '' };
      weatherErrorText = '';
      renderWeather();
      return;
    }

    const cacheKey = `${fetchStart}_${fetchEnd}`;
    const cached = weatherCache.get(cacheKey);
    if (cached && Date.now() - cached.fetchedAt < WEATHER_CACHE_TTL) {
      weatherStatus = 'success';
      weatherData = { byDate: cached.byDate, fetchedAt: cached.fetchedAt, key: cacheKey };
      weatherErrorText = '';
      renderWeather();
      return;
    }

    const token = ++weatherRequestToken;
    const controller = new AbortController();
    weatherAbort = controller;
    weatherStatus = 'loading';
    weatherErrorText = '';
    renderWeather();

    try {
      const url = new URL('https://api.open-meteo.com/v1/forecast');
      url.searchParams.set('latitude', String(LOCATION.latitude));
      url.searchParams.set('longitude', String(LOCATION.longitude));
      url.searchParams.set(
        'hourly',
        'temperature_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,wind_speed_10m'
      );
      url.searchParams.set(
        'daily',
        'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max'
      );
      url.searchParams.set('timezone', LOCATION.timezone);
      url.searchParams.set('wind_speed_unit', 'ms');
      url.searchParams.set('start_date', fetchStart);
      url.searchParams.set('end_date', fetchEnd);

      const response = await fetch(url.toString(), { signal: controller.signal });
      if (!response.ok) throw new Error(`Weather request failed: ${response.status}`);
      const payload = await response.json();
      if (token !== weatherRequestToken) return;

      const byDate = parseWeather(payload);
      const fetchedAt = Date.now();
      weatherCache.set(cacheKey, { byDate, fetchedAt });
      weatherStatus = 'success';
      weatherData = { byDate, fetchedAt, key: cacheKey };
      weatherErrorText = '';
      renderWeather();
    } catch (error) {
      if (error.name === 'AbortError' || token !== weatherRequestToken) return;
      weatherStatus = 'error';
      weatherErrorText = 'Не удалось загрузить прогноз. Проверьте соединение и попробуйте ещё раз.';
      weatherData = null;
      renderWeather();
    } finally {
      if (weatherAbort === controller) weatherAbort = null;
    }
  }

  function parseWeather(payload) {
    const byDate = new Map();
    const hourly = payload && payload.hourly ? payload.hourly : {};
    const daily = payload && payload.daily ? payload.daily : {};
    const hourlyTimes = Array.isArray(hourly.time) ? hourly.time : [];
    const dailyTimes = Array.isArray(daily.time) ? daily.time : [];
    const hourlyIndex = new Map(hourlyTimes.map((time, index) => [time, index]));
    const dailyIndex = new Map(dailyTimes.map((time, index) => [time, index]));

    dailyTimes.forEach((date) => {
      const dayIndex = dailyIndex.get(date);
      const hours = ['09:00', '14:00', '19:00'].map((time) => {
        const index = hourlyIndex.get(`${date}T${time}`);
        if (index === undefined) return null;
        return {
          time,
          temp: numberOrNull(hourly.temperature_2m && hourly.temperature_2m[index]),
          feels: numberOrNull(hourly.apparent_temperature && hourly.apparent_temperature[index]),
          wind: numberOrNull(hourly.wind_speed_10m && hourly.wind_speed_10m[index]),
          precipProb: numberOrNull(
            hourly.precipitation_probability && hourly.precipitation_probability[index]
          ),
          precip: numberOrNull(hourly.precipitation && hourly.precipitation[index]),
          code: numberOrNull(hourly.weather_code && hourly.weather_code[index]),
        };
      });

      const dailyCode = numberOrNull(daily.weather_code && daily.weather_code[dayIndex]);
      byDate.set(date, {
        date,
        code: dailyCode === null ? (hours[1] && hours[1].code) || 0 : dailyCode,
        tempMax: numberOrNull(daily.temperature_2m_max && daily.temperature_2m_max[dayIndex]),
        tempMin: numberOrNull(daily.temperature_2m_min && daily.temperature_2m_min[dayIndex]),
        precipSum: numberOrNull(daily.precipitation_sum && daily.precipitation_sum[dayIndex]),
        precipProb: numberOrNull(
          daily.precipitation_probability_max && daily.precipitation_probability_max[dayIndex]
        ),
        windMax: numberOrNull(daily.wind_speed_10m_max && daily.wind_speed_10m_max[dayIndex]),
        hours,
      });
    });

    return byDate;
  }

  function numberOrNull(value) {
    return typeof value === 'number' && Number.isFinite(value) ? value : null;
  }

  const WEATHER_CODES = {
    0: { label: 'Ясно', group: 'clear' },
    1: { label: 'Преимущественно ясно', group: 'clear' },
    2: { label: 'Переменная облачность', group: 'cloud' },
    3: { label: 'Пасмурно', group: 'cloud' },
    45: { label: 'Туман', group: 'fog' },
    48: { label: 'Изморозь', group: 'fog' },
    51: { label: 'Слабая морось', group: 'rain' },
    53: { label: 'Морось', group: 'rain' },
    55: { label: 'Сильная морось', group: 'rain' },
    56: { label: 'Ледяная морось', group: 'rain' },
    57: { label: 'Сильная ледяная морось', group: 'rain' },
    61: { label: 'Небольшой дождь', group: 'rain' },
    63: { label: 'Дождь', group: 'rain' },
    65: { label: 'Сильный дождь', group: 'rain' },
    66: { label: 'Ледяной дождь', group: 'rain' },
    67: { label: 'Сильный ледяной дождь', group: 'rain' },
    71: { label: 'Небольшой снег', group: 'snow' },
    73: { label: 'Снег', group: 'snow' },
    75: { label: 'Сильный снег', group: 'snow' },
    77: { label: 'Снежная крупа', group: 'snow' },
    80: { label: 'Небольшой ливень', group: 'rain' },
    81: { label: 'Ливень', group: 'rain' },
    82: { label: 'Сильный ливень', group: 'rain' },
    85: { label: 'Небольшой снегопад', group: 'snow' },
    86: { label: 'Сильный снегопад', group: 'snow' },
    95: { label: 'Гроза', group: 'storm' },
    96: { label: 'Гроза с градом', group: 'storm' },
    99: { label: 'Сильная гроза с градом', group: 'storm' },
  };

  function weatherMeta(code) {
    return WEATHER_CODES[code] || { label: 'Переменная облачность', group: 'cloud' };
  }

  function weatherIconKey(code) {
    if (code === 0) return 'sun';
    if (code === 1 || code === 2) return 'partly';
    if (code === 3) return 'cloud';
    if (code === 45 || code === 48) return 'fog';
    if (code >= 95) return 'storm';
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
    return 'cloud';
  }

  function weatherIconHtml(key) {
    if (key === 'sun') {
      return `<svg viewBox="0 0 32 32" aria-hidden="true">
        <circle class="wi-sun" cx="16" cy="16" r="5.8"/>
        <g class="wi-rays"><path d="M16 3.2v3.2M16 25.6v3.2M3.2 16h3.2M25.6 16h3.2M6.9 6.9l2.3 2.3M22.8 22.8l2.3 2.3M25.1 6.9l-2.3 2.3M9.2 22.8l-2.3 2.3"/></g>
      </svg>`;
    }

    if (key === 'partly') {
      return `<svg viewBox="0 0 32 32" aria-hidden="true">
        <circle class="wi-sun" cx="12" cy="12" r="4.6"/>
        <g class="wi-rays"><path d="M12 2.8v2.5M12 18.7v2.5M2.8 12h2.5M18.7 12h2.5M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8"/></g>
        <path class="wi-cloud" d="M12.5 25.5h11.2a4.1 4.1 0 0 0 .5-8.2 6.2 6.2 0 0 0-11.7-1.1 4.8 4.8 0 0 0 0 9.3Z"/>
      </svg>`;
    }

    if (key === 'rain') {
      return `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path class="wi-cloud" d="M7.8 20.2h15.5a4.5 4.5 0 0 0 .5-8.9A7 7 0 0 0 10 10.1a5.4 5.4 0 0 0-2.2 10.1Z"/>
        <g class="wi-rain"><path d="M11.2 23.4 10 27.1M16 23.4l-1.2 3.7M20.8 23.4l-1.2 3.7"/></g>
      </svg>`;
    }

    if (key === 'snow') {
      return `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path class="wi-cloud" d="M7.8 19.6h15.5a4.5 4.5 0 0 0 .5-8.9A7 7 0 0 0 10 9.5a5.4 5.4 0 0 0-2.2 10.1Z"/>
        <g class="wi-snow"><path d="M11 23v4M9.3 24l3.4 2M12.7 24l-3.4 2M21 23v4M19.3 24l3.4 2M22.7 24l-3.4 2"/></g>
      </svg>`;
    }

    if (key === 'storm') {
      return `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path class="wi-cloud" d="M7.8 19.2h15.5a4.5 4.5 0 0 0 .5-8.9A7 7 0 0 0 10 9.1a5.4 5.4 0 0 0-2.2 10.1Z"/>
        <path class="wi-bolt" d="M17.2 18.7 12.6 25h3.6l-1.1 4.2 4.9-6.7h-3.4l.6-3.8Z"/>
      </svg>`;
    }

    if (key === 'fog') {
      return `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path class="wi-cloud" d="M7.8 18.5h15.5a4.5 4.5 0 0 0 .5-8.9A7 7 0 0 0 10 8.4a5.4 5.4 0 0 0-2.2 10.1Z"/>
        <g class="wi-fog"><path d="M8.5 23h15M11 26.2h10M13.5 29.4h5"/></g>
      </svg>`;
    }

    return `<svg viewBox="0 0 32 32" aria-hidden="true">
      <path class="wi-cloud" d="M8.6 24.5h14.7a4.7 4.7 0 0 0 .6-9.3 7.2 7.2 0 0 0-13.7-1.2 5.6 5.6 0 0 0-1.6 10.5Z"/>
    </svg>`;
  }

  function renderWeather() {
    const dates = dateList(els.start.value, els.end.value);
    updateWeatherHeading(dates);

    if (!dates.length) {
      els.weatherGrid.innerHTML = emptyWeatherHtml(
        'Выберите период',
        'Погода появится, когда будут выбраны даты.'
      );
      els.weatherGrid.setAttribute('aria-busy', 'false');
      return;
    }

    if (weatherStatus === 'loading') {
      els.weatherGrid.innerHTML = skeletonCards(Math.min(dates.length, 8));
      els.weatherGrid.setAttribute('aria-busy', 'true');
      return;
    }

    if (weatherStatus === 'error') {
      els.weatherGrid.innerHTML = errorWeatherHtml(weatherErrorText);
      els.weatherGrid.setAttribute('aria-busy', 'false');
      const retry = $('weather-retry');
      if (retry) retry.addEventListener('click', () => loadWeather());
      return;
    }

    if (!weatherData || !weatherData.byDate) {
      els.weatherGrid.innerHTML = emptyWeatherHtml(
        'Выберите период',
        'Погода появится, когда будут выбраны даты.'
      );
      els.weatherGrid.setAttribute('aria-busy', 'false');
      return;
    }

    const cards = dates.map((date, index) => {
      const day = weatherData.byDate.get(date);
      return day ? weatherCardHtml(day, index) : placeholderCardHtml(date, index);
    });

    els.weatherGrid.innerHTML = cards.join('');
    els.weatherGrid.setAttribute('aria-busy', 'false');
  }

  function updateWeatherHeading(dates) {
    els.weatherSubtitle.textContent = 'Утро 9:00 · день 14:00 · вечер 19:00';

    const available =
      weatherStatus === 'success' && weatherData
        ? dates.map((date) => weatherData.byDate.get(date)).filter(Boolean)
        : [];

    if (available.length) {
      els.weatherSummary.hidden = false;
      els.weatherSummary.textContent = weatherSummaryText(available);
    } else {
      els.weatherSummary.hidden = true;
      els.weatherSummary.textContent = '';
    }

    if (weatherStatus === 'success' && weatherData && weatherData.fetchedAt) {
      els.weatherUpdated.hidden = false;
      els.weatherUpdated.textContent = `Обновлено в ${formatTime(weatherData.fetchedAt)}`;
    } else {
      els.weatherUpdated.hidden = true;
      els.weatherUpdated.textContent = '';
    }
  }

  function weatherSummaryText(days) {
    const temps = [];
    let windMax = 0;
    let precipDays = 0;

    days.forEach((day) => {
      day.hours.forEach((hour) => {
        if (hour && Number.isFinite(hour.temp)) temps.push(hour.temp);
      });
      if (Number.isFinite(day.windMax)) windMax = Math.max(windMax, day.windMax);
      if ((day.precipProb || 0) >= 50 || (day.precipSum || 0) >= 0.5) precipDays += 1;
    });

    const parts = [];
    if (temps.length) {
      parts.push(`Температура ${formatTemp(Math.min(...temps))}…${formatTemp(Math.max(...temps))}`);
    }
    parts.push(
      precipDays
        ? `осадки ${precipDays} ${plural(precipDays, ['день', 'дня', 'дней'])}`
        : 'без осадков'
    );
    if (windMax > 0) parts.push(`ветер до ${Math.round(windMax)} м/с`);
    return parts.join(' · ');
  }

  function weatherCardHtml(day, index) {
    const meta = weatherMeta(day.code);
    const isToday = day.date === today;
    const isTomorrow = day.date === addDays(today, 1);
    const dayLabel = isToday ? 'Сегодня' : isTomorrow ? 'Завтра' : formatWeekday(day.date);
    const labels = ['Утро', 'День', 'Вечер'];

    const times = day.hours
      .map((hour, hourIndex) => {
        if (!hour) {
          return `<div class="weather-time"><span class="weather-time__label">${labels[hourIndex]}</span><strong class="weather-time__temp">—</strong><span class="weather-time__feels">&nbsp;</span></div>`;
        }
        const feels = Number.isFinite(hour.feels)
          ? `ощущ. ${formatTemp(hour.feels)}`
          : '&nbsp;';
        return `<div class="weather-time"><span class="weather-time__label">${labels[hourIndex]}</span><strong class="weather-time__temp">${formatTemp(hour.temp)}</strong><span class="weather-time__feels">${feels}</span></div>`;
      })
      .join('');

    const wind = Number.isFinite(day.windMax) ? `до ${Math.round(day.windMax)} м/с` : '—';
    const precipParts = [];
    if (Number.isFinite(day.precipProb)) precipParts.push(`${Math.round(day.precipProb)}%`);
    if (Number.isFinite(day.precipSum) && day.precipSum > 0.05) {
      precipParts.push(`${formatDecimal(day.precipSum)} мм`);
    }
    const precip = precipParts.length ? precipParts.join(' · ') : 'без осадков';

    return `<article class="weather-card weather-card--${meta.group}" style="animation-delay:${Math.min(index * 30, 240)}ms">
      <div class="weather-card__head">
        <div>
          <span class="weather-card__day">${dayLabel}</span>
          <span class="weather-card__date">${formatDayMonth(day.date)}</span>
        </div>
        <span class="weather-card__icon" aria-hidden="true">${weatherIconHtml(weatherIconKey(day.code))}</span>
      </div>
      <p class="weather-card__desc">${meta.label}</p>
      <div class="weather-times">${times}</div>
      <div class="weather-card__footer">
        <span class="weather-metric"><svg class="icon" aria-hidden="true"><use href="#icon-wind"></use></svg>${wind}</span>
        <span class="weather-metric"><svg class="icon" aria-hidden="true"><use href="#icon-drop"></use></svg>${precip}</span>
      </div>
    </article>`;
  }

  function placeholderCardHtml(date, index) {
    const isFuture = date > addDays(today, WEATHER_FUTURE_DAYS);
    const title = isFuture ? 'Прогноз появится позже' : 'Нет данных';
    const text = isFuture ? 'Доступен на 16 дней вперёд.' : 'Для этой даты прогноза нет.';
    return `<article class="weather-card weather-card--placeholder" style="animation-delay:${Math.min(index * 30, 240)}ms">
      <span class="placeholder__icon"><svg class="icon" aria-hidden="true"><use href="#icon-clock"></use></svg></span>
      <span class="placeholder__title">${title}</span>
      <p class="placeholder__text">${formatWeekday(date)}, ${formatDayMonth(date)} · ${text}</p>
    </article>`;
  }

  function skeletonCards(count) {
    const total = Math.max(1, Math.min(count, 8));
    return Array.from({ length: total }, (_, index) => `<article class="weather-card weather-card--skeleton" aria-hidden="true">
      <div class="skeleton-head">
        <div style="flex:1">
          <span class="skeleton skeleton--title"></span>
          <span class="skeleton skeleton--date"></span>
        </div>
        <span class="skeleton skeleton--icon"></span>
      </div>
      <span class="skeleton skeleton--desc"></span>
      <span class="skeleton skeleton--row"></span>
      <span class="skeleton skeleton--footer"></span>
    </article>`).join('');
  }

  function emptyWeatherHtml(title, text) {
    return `<div class="weather-empty">
      <p class="weather-empty__text"><strong>${title}</strong><br> ${text}</p>
    </div>`;
  }

  function errorWeatherHtml(message) {
    return `<div class="weather-error">
      <p class="weather-error__text">${message}</p>
      <button class="retry-button" type="button" id="weather-retry">
        <svg class="icon" aria-hidden="true"><use href="#icon-refresh"></use></svg>
        Повторить
      </button>
    </div>`;
  }

  init();
})();
