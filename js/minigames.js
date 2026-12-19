// ============================================================
//  ДОПОЛНИТЕЛЬНЫЕ ИГРЫ (за снежинки)
//  1) Снежный тир
//  2) Наряди ёлку (замена «Ловли снежинок»)
//  3) Найди пару
// ============================================================

const MG_DIFFICULTIES = {
  easy:   { label: 'Легко',  reward: 10 },
  medium: { label: 'Средне', reward: 18 },
  hard:   { label: 'Сложно', reward: 28 },
};

// Активные таймеры, чтобы чистить при закрытии/перезапуске
const MG_TIMERS = { intervals: [], timeouts: [] };

function mgClearTimers() {
  MG_TIMERS.intervals.forEach(id => clearInterval(id));
  MG_TIMERS.timeouts.forEach(id => clearTimeout(id));
  MG_TIMERS.intervals = [];
  MG_TIMERS.timeouts = [];
}

function mgSetInterval(fn, ms) {
  const id = setInterval(fn, ms);
  MG_TIMERS.intervals.push(id);
  return id;
}
function mgSetTimeout(fn, ms) {
  const id = setTimeout(fn, ms);
  MG_TIMERS.timeouts.push(id);
  return id;
}

function mgEnsureState() {
  if (!state.minigames) state.minigames = {};
  if (!state.minigames.records) state.minigames.records = {};
  if (typeof state.minigames.totalPlayed !== 'number') state.minigames.totalPlayed = 0;
}
function mgGetRecord(gameId, diff) {
  mgEnsureState();
  return state.minigames.records[`${gameId}_${diff}`] || 0;
}
function mgSetRecord(gameId, diff, value) {
  mgEnsureState();
  state.minigames.records[`${gameId}_${diff}`] = value;
  saveState();
}
function mgAddSnowflakes(n) {
  if (!state) return;
  state.snowflakes += n;
  mgEnsureState();
  state.minigames.totalPlayed++;
  saveState();
  renderHUD();
  if (typeof renderShopInline === 'function') renderShopInline();
}

// ============================================================
//  СПИСОК ИГР
// ============================================================
function renderMinigamesList() {
  const root = document.getElementById('minigames-root');
  if (!root) return;
  mgEnsureState();

  const games = [
    { id: 'shooter', icon: '🎯', title: 'Снежный тир', desc: 'Кликай по мишеням и набери максимум очков.' },
    { id: 'tree',    icon: '🎄', title: 'Наряди ёлку', desc: 'Успей повесить игрушки на ёлку за 25 секунд.' },
    { id: 'memory',  icon: '🃏', title: 'Найди пару', desc: 'Открывай карточки и находи одинаковые пары.' },
  ];

  root.innerHTML = `
    <div class="mg-list">
      ${games.map(g => `
        <div class="mg-card">
          <div class="mg-card-icon">${g.icon}</div>
          <div class="mg-card-info">
            <div class="mg-card-title">${g.title}</div>
            <div class="mg-card-desc">${g.desc}</div>
            <div class="mg-card-records">
              ${Object.entries(MG_DIFFICULTIES).map(([d, cfg]) => {
                const rec = mgGetRecord(g.id, d);
                return `<span class="mg-rec">${cfg.label}: <b>${rec || '—'}</b></span>`;
              }).join('')}
            </div>
          </div>
          <button class="btn-secondary mg-play-btn" data-game="${g.id}">Играть</button>
        </div>
      `).join('')}
    </div>
  `;

  root.querySelectorAll('.mg-play-btn').forEach(btn => {
    btn.onclick = () => openDifficultyPicker(btn.dataset.game);
  });
}

// ============================================================
//  ВЫБОР СЛОЖНОСТИ
// ============================================================
function openDifficultyPicker(gameId) {
  mgClearTimers();
  const modal = document.getElementById('modal');
  const title = document.getElementById('modal-title');
  const progress = document.getElementById('modal-progress');
  const body = document.getElementById('modal-body');

  const names = { shooter: 'Снежный тир', tree: 'Наряди ёлку', memory: 'Найди пару' };
  title.textContent = names[gameId] || 'Игра';
  progress.textContent = 'Выбери сложность — за рекорд начисляются снежинки ⭐';

  body.innerHTML = `
    <div class="mg-diff-list">
      ${Object.entries(MG_DIFFICULTIES).map(([d, cfg]) => {
        const rec = mgGetRecord(gameId, d);
        return `
          <button class="mg-diff-btn" data-diff="${d}">
            <span class="mg-diff-name">${cfg.label}</span>
            <span class="mg-diff-meta">⭐ до ${cfg.reward} · рекорд: ${rec || '—'}</span>
          </button>
        `;
      }).join('')}
      <button class="btn-secondary" id="mg-back">← Назад к играм</button>
    </div>
  `;

  body.querySelectorAll('.mg-diff-btn').forEach(btn => {
    btn.onclick = () => startMinigame(gameId, btn.dataset.diff);
  });
  document.getElementById('mg-back').onclick = () => {
    modal.classList.add('hidden');
    setTimeout(() => openMinigamesModal(), 50);
  };

  modal.classList.remove('hidden');
}

function openMinigamesModal() {
  mgClearTimers();
  const modal = document.getElementById('modal');
  const title = document.getElementById('modal-title');
  const progress = document.getElementById('modal-progress');
  const body = document.getElementById('modal-body');

  title.textContent = 'Дополнительные игры';
  progress.textContent = 'Играй в любое время и копи снежинки ⭐';
  body.innerHTML = `<div id="minigames-root"></div>`;
  renderMinigamesList();
  modal.classList.remove('hidden');
}

// ============================================================
//  ЗАПУСК ИГРЫ
// ============================================================
function startMinigame(gameId, diff) {
  mgClearTimers();
  if (gameId === 'shooter') runShooter(diff);
  else if (gameId === 'tree') runTree(diff);
  else if (gameId === 'memory') runMemory(diff);
}

function showGameResult(gameId, diff, score, record, reward) {
  mgClearTimers();
  const modal = document.getElementById('modal');
  const title = document.getElementById('modal-title');
  const progress = document.getElementById('modal-progress');
  const body = document.getElementById('modal-body');

  title.textContent = 'Результат';
  progress.textContent = '';

  body.innerHTML = `
    <div class="mg-result">
      <div class="mg-result-score">Твой счёт: <b>${score}</b></div>
      <div class="mg-result-record">Рекорд (${MG_DIFFICULTIES[diff].label}): <b>${record}</b></div>
      <div class="mg-result-reward">Начислено: <b>+${reward} ⭐</b></div>
      <div class="mg-result-actions">
        <button class="btn-primary" id="mg-again">Играть ещё</button>
        <button class="btn-secondary" id="mg-to-list">К списку игр</button>
      </div>
    </div>
  `;

  document.getElementById('mg-again').onclick = () => startMinigame(gameId, diff);
  document.getElementById('mg-to-list').onclick = () => {
    modal.classList.add('hidden');
    setTimeout(() => openMinigamesModal(), 50);
  };
  modal.classList.remove('hidden');
}

function finishGame(gameId, diff, score) {
  mgClearTimers();
  const prev = mgGetRecord(gameId, diff);
  const isRecord = score > prev;
  if (isRecord) mgSetRecord(gameId, diff, score);
  let reward = 0;
  if (isRecord) {
    const base = MG_DIFFICULTIES[diff].reward;
    reward = Math.max(5, Math.min(base, Math.floor(score / 2)));
    mgAddSnowflakes(reward);
  }
  showGameResult(gameId, diff, score, Math.max(prev, score), reward);
}

// ============================================================
//  ИГРА 1: Снежный тир
// ============================================================
function runShooter(diff) {
  mgClearTimers();
  const cfg = {
    easy:   { time: 30, spawn: 900, size: 48, penalty: false },
    medium: { time: 30, spawn: 650, size: 40, penalty: false },
    hard:   { time: 35, spawn: 500, size: 34, penalty: true  },
  }[diff];

  const modal = document.getElementById('modal');
  const title = document.getElementById('modal-title');
  const progress = document.getElementById('modal-progress');
  const body = document.getElementById('modal-body');

  title.textContent = 'Снежный тир';
  progress.textContent = `Сложность: ${MG_DIFFICULTIES[diff].label}`;

  let score = 0, timeLeft = cfg.time;
  let finished = false;
  const areaId = 'mg-shooter-area';

  body.innerHTML = `
    <p class="task-text">Кликай по жёлтым мишеням. ${cfg.penalty ? '<b>Не нажимай на синие льдинки!</b>' : ''}</p>
    <div class="mg-area" id="${areaId}"></div>
    <p class="hint" id="mg-status">Очки: 0 · Время: ${timeLeft} с</p>
  `;

  const area = document.getElementById(areaId);
  const status = document.getElementById('mg-status');

  function updateStatus() {
    status.textContent = `Очки: ${score} · Время: ${timeLeft} с`;
  }

  function spawnTarget() {
    if (finished) return;
    const isPenalty = cfg.penalty && Math.random() < 0.25;
    const el = document.createElement('div');
    el.className = 'mg-target' + (isPenalty ? ' penalty' : '');
    el.style.width = cfg.size + 'px';
    el.style.height = cfg.size + 'px';
    el.style.left = Math.random() * Math.max(1, area.clientWidth - cfg.size) + 'px';
    el.style.top = Math.random() * Math.max(1, area.clientHeight - cfg.size) + 'px';
    el.innerHTML = isPenalty
      ? `<svg viewBox="0 0 24 24" width="100%" height="100%"><polygon points="12,2 22,12 12,22 2,12" fill="#4ab8ff" stroke="#1e6fa8" stroke-width="2"/></svg>`
      : `<svg viewBox="0 0 24 24" width="100%" height="100%"><circle cx="12" cy="12" r="10" fill="#ffd54a" stroke="#c9a227" stroke-width="2"/><circle cx="12" cy="12" r="5" fill="#a52a2a"/></svg>`;

    el.onclick = (e) => {
      e.stopPropagation();
      if (el.dataset.hit) return;
      el.dataset.hit = '1';
      if (isPenalty) score = Math.max(0, score - 3);
      else score++;
      updateStatus();
      el.style.transform = 'scale(0)';
      mgSetTimeout(() => el.remove(), 150);
    };
    area.appendChild(el);
    mgSetTimeout(() => { if (el.parentNode) el.remove(); }, 1200);
  }

  mgSetInterval(() => {
    if (finished) return;
    timeLeft--;
    updateStatus();
    if (timeLeft <= 0) {
      finished = true;
      mgClearTimers();
      finishGame('shooter', diff, score);
    }
  }, 1000);

  mgSetInterval(spawnTarget, cfg.spawn);
  modal.classList.remove('hidden');
}

// ============================================================
//  ИГРА 2: Наряди ёлку (замена «Ловли снежинок»)
// ============================================================
// ============================================================
//  ИГРА 2: Наряди ёлку
// ============================================================
function runTree(diff) {
  mgClearTimers();
  const cfg = {
    easy:   { time: 25, spawn: 800, max: 18 },
    medium: { time: 25, spawn: 600, max: 24 },
    hard:   { time: 30, spawn: 450, max: 30, bombs: true },
  }[diff];

  const modal = document.getElementById('modal');
  const title = document.getElementById('modal-title');
  const progress = document.getElementById('modal-progress');
  const body = document.getElementById('modal-body');

  title.textContent = 'Наряди ёлку';
  progress.textContent = `Сложность: ${MG_DIFFICULTIES[diff].label}`;

  let score = 0, timeLeft = cfg.time;
  let finished = false;

  // Точки строго по ярусам ёлки (сверху вниз)
  const treeSpots = [
    { x: 50, y: 28 },
    { x: 42, y: 36 }, { x: 58, y: 36 },
    { x: 36, y: 46 }, { x: 50, y: 46 }, { x: 64, y: 46 },
    { x: 30, y: 56 }, { x: 44, y: 56 }, { x: 56, y: 56 }, { x: 70, y: 56 },
    { x: 26, y: 68 }, { x: 40, y: 68 }, { x: 54, y: 68 }, { x: 68, y: 68 },
    { x: 34, y: 80 }, { x: 50, y: 80 }, { x: 66, y: 80 },
    { x: 50, y: 62 },
  ];
  const colors = ['#ff4a4a','#4ab8ff','#4aff8a','#ffd54a','#c06cff','#ff9f4a'];
  let nextSpot = 0;

  body.innerHTML = `
    <p class="task-text" style="margin-bottom:8px;">Нажимай на игрушки в поле ниже, чтобы повесить их на ёлку. ${cfg.bombs ? '<b>Не нажимай на красные крестики!</b>' : ''}</p>
    <div class="mg-tree-box">
      <svg viewBox="0 0 200 200" class="mg-tree-svg">
        <rect x="92" y="160" width="16" height="30" fill="#6b4226"/>
        <polygon points="100,15 45,85 155,85" fill="#1e6b3a"/>
        <polygon points="100,55 35,125 165,125" fill="#28874a"/>
        <polygon points="100,95 25,165 175,165" fill="#2f9e56"/>
        <polygon points="100,0 105,12 118,12 108,20 112,33 100,25 88,33 92,20 82,12 95,12" fill="#ffd54a" stroke="#c9a227" stroke-width="1"/>
      </svg>
      <div class="mg-tree-ornaments" id="mg-tree-ornaments"></div>
    </div>
    <div class="mg-area mg-tree-area" id="mg-tree-area"></div>
    <p class="hint" id="mg-status">Игрушек: 0 · Время: ${timeLeft} с</p>
  `;

  const area = document.getElementById('mg-tree-area');
  const status = document.getElementById('mg-status');
  const ornamentsLayer = document.getElementById('mg-tree-ornaments');

  function updateStatus() {
    status.textContent = `Игрушек: ${score} · Время: ${timeLeft} с`;
  }

  function hangOrnament() {
    if (nextSpot >= treeSpots.length) return;
    const spot = treeSpots[nextSpot++];
    const dot = document.createElement('span');
    dot.className = 'mg-ornament';
    dot.style.left = spot.x + '%';
    dot.style.top = spot.y + '%';
    dot.style.background = colors[Math.floor(Math.random() * colors.length)];
    ornamentsLayer.appendChild(dot);
  }

  function spawnToy() {
    if (finished) return;
    const isBomb = cfg.bombs && Math.random() < 0.22;
    const el = document.createElement('div');
    el.className = 'mg-target' + (isBomb ? ' penalty' : '');
    el.style.width = '40px';
    el.style.height = '40px';
    el.style.left = Math.random() * Math.max(1, area.clientWidth - 40) + 'px';
    el.style.top = Math.random() * Math.max(1, area.clientHeight - 40) + 'px';
    el.innerHTML = isBomb
      ? `<svg viewBox="0 0 24 24" width="100%" height="100%"><circle cx="12" cy="12" r="10" fill="#c0392b"/><path d="M8 8l8 8M16 8l-8 8" stroke="#fff" stroke-width="2.5"/></svg>`
      : `<svg viewBox="0 0 24 24" width="100%" height="100%"><circle cx="12" cy="12" r="9" fill="#ffd54a" stroke="#c9a227" stroke-width="2"/><rect x="11" y="2" width="2" height="4" fill="#a52a2a"/></svg>`;

    el.onclick = (e) => {
      e.stopPropagation();
      if (el.dataset.hit) return;
      el.dataset.hit = '1';
      if (isBomb) {
        score = Math.max(0, score - 2);
      } else {
        score++;
        hangOrnament();
      }
      updateStatus();
      el.style.transform = 'scale(0)';
      mgSetTimeout(() => el.remove(), 150);
    };
    area.appendChild(el);
    mgSetTimeout(() => { if (el.parentNode) el.remove(); }, 1400);
  }

  mgSetInterval(() => {
    if (finished) return;
    timeLeft--;
    updateStatus();
    if (timeLeft <= 0) {
      finished = true;
      mgClearTimers();
      finishGame('tree', diff, score);
    }
  }, 1000);

  mgSetInterval(spawnToy, cfg.spawn);
  modal.classList.remove('hidden');
}

// ============================================================
//  ИГРА 3: Найди пару (мемори)
// ============================================================
function runMemory(diff) {
  mgClearTimers();
  const cfg = {
    easy:   { pairs: 6,  cols: 4 },
    medium: { pairs: 8,  cols: 4 },
    hard:   { pairs: 12, cols: 6 },
  }[diff];

  const pool = ['❄️','🎄','⛄','⭐','🎁','🔔','🦌','🍪','🧦','🕯️','🧤','🍭'];
  const chosen = shuffle(pool).slice(0, cfg.pairs);
  const stateCards = shuffle([...chosen, ...chosen]).map(icon => ({ icon, open: false, matched: false }));

  const modal = document.getElementById('modal');
  const title = document.getElementById('modal-title');
  const progress = document.getElementById('modal-progress');
  const body = document.getElementById('modal-body');

  title.textContent = 'Найди пару';
  progress.textContent = `Сложность: ${MG_DIFFICULTIES[diff].label}`;

  let matched = 0, moves = 0, first = null, lock = false;
  const startTime = Date.now();

  body.innerHTML = `
    <p class="task-text">Открывай карточки и находи одинаковые пары.</p>
    <div class="mg-memory-grid" id="mg-memory" style="grid-template-columns:repeat(${cfg.cols},1fr);"></div>
    <p class="hint" id="mg-status">Пары: 0 из ${cfg.pairs} · Ходы: 0</p>
  `;

  const grid = document.getElementById('mg-memory');
  const status = document.getElementById('mg-status');

  function updateStatus() {
    status.textContent = `Пары: ${matched} из ${cfg.pairs} · Ходы: ${moves}`;
  }

  function renderCards() {
    grid.innerHTML = '';
    stateCards.forEach((c, idx) => {
      const card = document.createElement('div');
      card.className = 'mg-memory-card' + (c.open ? ' open' : '') + (c.matched ? ' matched' : '');
      card.textContent = (c.open || c.matched) ? c.icon : '?';
      card.onclick = () => onCard(idx);
      grid.appendChild(card);
    });
  }

  function onCard(idx) {
    if (lock) return;
    const c = stateCards[idx];
    if (c.open || c.matched) return;
    c.open = true;
    renderCards();

    if (first === null) { first = idx; return; }
    moves++;
    updateStatus();

    if (stateCards[first].icon === c.icon) {
      stateCards[first].matched = true;
      c.matched = true;
      first = null;
      matched++;
      updateStatus();
      renderCards();
      if (matched === cfg.pairs) {
        const seconds = Math.round((Date.now() - startTime) / 1000);
        const score = Math.max(1, cfg.pairs * 100 - moves * 5 - seconds);
        mgSetTimeout(() => finishGame('memory', diff, score), 400);
      }
    } else {
      lock = true;
      mgSetTimeout(() => {
        stateCards[first].open = false;
        c.open = false;
        first = null;
        lock = false;
        renderCards();
      }, 700);
    }
  }

  renderCards();
  updateStatus();
  modal.classList.remove('hidden');
}