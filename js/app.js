const START_DATE = new Date(2026, 11, 19); // 19 декабря 2026
const STATIONS = [
  { id: 1,  date: '20.12', name: 'Снежная поляна',         icon: '❄️', color: '#ff4a4a' },
  { id: 2,  date: '21.12', name: 'Домик лесника',          icon: '🏠', color: '#ffd54a' },
  { id: 3,  date: '22.12', name: 'Замёрзшее озеро',        icon: '🧊', color: '#4aff8a' },
  { id: 4,  date: '23.12', name: 'Еловый лес',             icon: '🌲', color: '#4ab8ff' },
  { id: 5,  date: '24.12', name: 'Сочельниковая деревня',  icon: '🕯️', color: '#c06cff' },
  { id: 6,  date: '25.12', name: 'Снежная горка',          icon: '⛷️', color: '#ff9f4a' },
  { id: 7,  date: '26.12', name: 'Каток',                  icon: '⛸️', color: '#ff4a4a' },
  { id: 8,  date: '27.12', name: 'Мастерская игрушек',     icon: '🧸', color: '#ffd54a' },
  { id: 9,  date: '28.12', name: 'Почта Деда Мороза',      icon: '✉️', color: '#4aff8a' },
  { id: 10, date: '29.12', name: 'Пряничный город',        icon: '🍪', color: '#4ab8ff' },
  { id: 11, date: '30.12', name: 'Башня часов',            icon: '🕰️', color: '#c06cff' },
  { id: 12, date: '31.12', name: 'Резиденция Деда Мороза', icon: '🎁', color: '#ff9f4a' },
];

const AVATARS = ['❄️','🎄','🦌','⛄','⭐','🎁','🔔','🍪'];
const TEST_MODE = false; // ⚠️ TRUE — все станции открыты для проверки. Потом поставить false.
const LAST_PROFILE_KEY = 'last_profile';

let state = null;

function storageKey(name) { return `progress_${name.trim().toLowerCase()}`; }
function saveLastProfile(name) { localStorage.setItem(LAST_PROFILE_KEY, name.trim().toLowerCase()); }
function getLastProfileName() { return localStorage.getItem(LAST_PROFILE_KEY); }
function clearLastProfile() { localStorage.removeItem(LAST_PROFILE_KEY); }

function loadState(name) {
  const raw = localStorage.getItem(storageKey(name));
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}
function saveState() {
  if (state) localStorage.setItem(storageKey(state.name), JSON.stringify(state));
}
function createState(name, avatar) {
  return {
    name,
    avatar,
    lights: Array(12).fill(false),
    snowflakes: 0,
    tasks: {},           // { stationId: 'done' }
    stepProgress: {},    // { stationId: stepIndex }
    registeredAt: new Date().toISOString(),
  };
}

// ===== Регистрация =====
function initRegister() {
  const grid = document.getElementById('avatar-grid');
  let selected = null;

  AVATARS.forEach(a => {
    const el = document.createElement('div');
    el.className = 'avatar-item';
    el.textContent = a;
    el.onclick = () => {
      selected = a;
      document.querySelectorAll('.avatar-item').forEach(x => x.classList.remove('selected'));
      el.classList.add('selected');
    };
    grid.appendChild(el);
  });

  document.getElementById('start-btn').onclick = () => {
    const name = document.getElementById('name-input').value.trim();
    const err = document.getElementById('register-error');
    if (!name) { err.textContent = 'Введите имя'; return; }
    if (!selected) { err.textContent = 'Выберите аватар'; return; }
    err.textContent = '';
    const existing = loadState(name);
    state = existing || createState(name, selected);
    if (!existing) saveState();
    saveLastProfile(name);
    showApp();
  };

  document.getElementById('switch-profile').onclick = () => {
    clearLastProfile();
    state = null;
    document.getElementById('app-screen').classList.add('hidden');
    document.getElementById('register-screen').classList.remove('hidden');
    document.getElementById('name-input').value = '';
    document.getElementById('register-error').textContent = '';
  };
}

function showApp() {
  document.getElementById('register-screen').classList.add('hidden');
  document.getElementById('app-screen').classList.remove('hidden');
  renderGarland();
  renderHUD();
  renderMap();
  updateCountdown();
  if (typeof renderShopInline === 'function') renderShopInline();
  setInterval(updateCountdown, 1000);
}

function tryAutoLogin() {
  const last = getLastProfileName();
  if (!last) return false;
  const saved = loadState(last);
  if (!saved) return false;
  state = saved;
  showApp();
  return true;
}

// ===== Доступность станций =====
function getStationDate(stationId) {
  const d = new Date(START_DATE);
  d.setDate(START_DATE.getDate() + stationId);
  d.setHours(0, 0, 0, 0);
  return d;
}
function isStationAvailable(stationId) {
  if (TEST_MODE) return true;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  return today >= getStationDate(stationId);
}
function isStationDone(stationId) { return state && state.tasks[stationId] === 'done'; }

// ===== Гирлянда SVG =====
function renderGarland() {
  const svg = document.getElementById('garland-svg');
  const colors = STATIONS.map(s => s.color);
  const bulbPositions = [
    [110, 55], [190, 95], [265, 115], [335, 85], [420, 55], [510, 45],
    [600, 55], [690, 85], [780, 95], [860, 115], [930, 85], [960, 55],
  ];
  const wirePath = `M 0,20 C 100,80 180,110 280,95 C 360,85 400,40 500,40 C 600,40 650,90 740,95 C 830,100 900,60 1000,25`;

  let bulbsHtml = '';
  bulbPositions.forEach(([x, y], i) => {
    const on = state && state.lights[i];
    const col = colors[i];
    const glow = on
      ? `<circle cx="${x}" cy="${y}" r="40" fill="${col}" opacity="0.35"/>
         <circle cx="${x}" cy="${y}" r="26" fill="${col}" opacity="0.55"/>`
      : '';
    bulbsHtml += `
      <g class="bulb-group" data-i="${i}">
        ${glow}
        <circle cx="${x}" cy="${y}" r="18" fill="${on ? col : '#2a3f3a'}" stroke="#111" stroke-width="2"/>
        <rect x="${x - 8}" y="${y - 22}" width="16" height="8" rx="2" fill="#222"/>
        ${on ? `<circle cx="${x - 6}" cy="${y - 6}" r="5" fill="#fff" opacity="0.6"/>` : ''}
      </g>
    `;
  });

  svg.innerHTML = `
    <path d="${wirePath}" fill="none" stroke="#0a0a0a" stroke-width="5" stroke-linecap="round"/>
    <path d="${wirePath}" fill="none" stroke="#333" stroke-width="2" stroke-linecap="round"/>
    ${bulbsHtml}
  `;
}

// ===== HUD =====
function renderHUD() {
  document.getElementById('user-avatar').textContent = state.avatar;
  document.getElementById('user-name').textContent = state.name;
  document.getElementById('snowflakes-count').textContent = state.snowflakes;
  document.getElementById('lights-count').textContent = state.lights.filter(Boolean).length;
}

// ===== Карта =====
function renderMap() {
  const map = document.getElementById('map');
  map.innerHTML = '';
  STATIONS.forEach(st => {
    const available = isStationAvailable(st.id);
    const done = isStationDone(st.id);

    const el = document.createElement('div');
    el.className = 'station ' + (done ? 'done' : available ? 'available' : 'locked');

    el.innerHTML = `
      <div class="station-icon">${st.icon}</div>
      <div class="station-info">
        <div class="station-title">${st.name}</div>
        <div class="station-date">${st.date} ${done ? '· ✅ пройдено' : available ? '· ✨ доступно' : '· 🔒 откроется ' + st.date}</div>
      </div>
      <div class="station-glow" style="--glow-color:${st.color}"></div>
    `;

    if (available) el.onclick = () => openStation(st);
    map.appendChild(el);
  });
}

// ===== Открытие станции =====
function openStation(st) {
  const modal = document.getElementById('modal');
  const title = document.getElementById('modal-title');
  const body = document.getElementById('modal-body');
  const progress = document.getElementById('modal-progress');
  title.textContent = st.name;

  const alreadyDone = isStationDone(st.id);
  progress.textContent = alreadyDone
    ? '✅ День уже пройден. Можно пройти ещё раз — задания будут новыми!'
    : 'Выполни все задания дня, чтобы получить огонёк.';

  body.innerHTML = '';
  const taskFn = TASKS[st.id];
  if (!taskFn) {
    body.innerHTML = '<p>Задание скоро появится.</p>';
    modal.classList.remove('hidden');
    return;
  }

  const ctx = {
    stationId: st.id,
    state,
    stepDone: () => {},
    finish: () => {
      completeStation(st.id);
      modal.classList.add('hidden');
      showLightPopup(st.color);
    },
  };
  taskFn(body, ctx);
  modal.classList.remove('hidden');
}

// ===== Завершение станции =====
function completeStation(stationId) {
  if (!state) return;
  const firstTime = !state.tasks[stationId];
  state.tasks[stationId] = 'done';
  if (firstTime && !state.lights[stationId - 1]) {
    state.lights[stationId - 1] = true;
    state.snowflakes += 12;
  }
  saveState();
  renderGarland();
  renderHUD();
  renderMap();
  if (typeof renderShopInline === 'function') renderShopInline();
}

// ===== Анимация огонька =====
function showLightPopup(color) {
  const popup = document.getElementById('light-popup');
  const core = document.getElementById('bulb-core');
  const text = document.getElementById('light-popup-text');
  core.style.background = `radial-gradient(circle at 35% 35%, #fff, ${color} 45%, #000 130%)`;
  core.style.boxShadow = `0 0 40px 14px ${color}, 0 0 90px 30px ${color}`;
  text.textContent = 'Огонёк получен!';
  popup.classList.remove('hidden');
  setTimeout(() => { popup.classList.add('hidden'); }, 1400);
}

// ===== Обратный отсчёт =====
function updateCountdown() {
  const now = new Date();
  const nextYear = new Date(now.getFullYear() + 1, 0, 1, 0, 0, 0);
  const diff = nextYear - now;
  if (diff <= 0) {
    document.getElementById('countdown-text').textContent = 'С Новым годом! 🎉';
    return;
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);
  document.getElementById('countdown-text').textContent = `${days} д. ${hours} ч. ${mins} мин. ${secs} с.`;
}

// ===== Закрытие модалки =====
document.getElementById('modal-close').onclick = () => {
  document.getElementById('modal').classList.add('hidden');
};

// ===== Старт =====
document.addEventListener('DOMContentLoaded', () => {
  initRegister();
  tryAutoLogin();

  const openMgBtn = document.getElementById('open-minigames-btn');
  if (openMgBtn) {
    openMgBtn.onclick = () => {
      if (typeof openMinigamesModal === 'function') openMinigamesModal();
      else alert('Игры ещё не загружены');
    };
  }
});
