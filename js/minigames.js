// ============================================================
//  ДОПОЛНИТЕЛЬНЫЕ ИГРЫ (за снежинки)
//  1) Снежный тир
//  2) Наряди ёлку
//  3) Найди пару
//  4) Купи сундук (гарантированная трата снежинок)
//  5) Тетрис (с уровнями и кнопками для телефона)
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
    { id: 'shooter', icon: '🎯', title: 'Снежный тир',   desc: 'Кликай по мишеням и набери максимум очков.' },
    { id: 'tree',    icon: '🎄', title: 'Наряди ёлку',   desc: 'Успей повесить игрушки на ёлку за 25 секунд.' },
    { id: 'memory',  icon: '🃏', title: 'Найди пару',    desc: 'Открывай карточки и находи одинаковые пары.' },
    { id: 'chests',  icon: '🎁', title: 'Купи сундук',   desc: 'Потрать снежинки и получи случайный сюрприз.' },
    { id: 'tetris',  icon: '🧱', title: 'Тетрис',        desc: 'Складывай линии — уровни растут, скорость тоже.' },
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
// ============================================================
//  ВЫБОР СЛОЖНОСТИ (для «Купи сундук» пропускается)
// ============================================================
function openDifficultyPicker(gameId) {
  mgClearTimers();

  // «Купи сундук» — сложность не нужна, сразу открываем игру
  if (gameId === 'chests') {
    runChests('easy');
    return;
  }

  const modal = document.getElementById('modal');
  const title = document.getElementById('modal-title');
  const progress = document.getElementById('modal-progress');
  const body = document.getElementById('modal-body');

  const names = {
    shooter: 'Снежный тир',
    tree: 'Наряди ёлку',
    memory: 'Найди пару',
    tetris: 'Тетрис',
  };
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
  else if (gameId === 'chests') runChests(diff);
  else if (gameId === 'tetris') runTetris(diff);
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

// ============================================================
//  ИГРА 4: Купи сундук (гарантированная трата снежинок)
// ============================================================

function runChests(diff) {
  mgClearTimers();
  mgEnsureState();

  if (!Array.isArray(state.minigames.chestCollection)) {
    state.minigames.chestCollection = [];
  }

  const modal = document.getElementById('modal');
  const title = document.getElementById('modal-title');
  const progress = document.getElementById('modal-progress');
  const body = document.getElementById('modal-body');

  title.textContent = 'Купи сундук';
  progress.textContent = 'Трать снежинки на сюрпризы 🎁';

  const chests = [
    {
      id: 'small', title: 'Маленький сундук', cost: 15, icon: '🎁',
      rewards: [
        { t: 'snow', label: '+5 ⭐', val: 5 },
        { t: 'snow', label: '+10 ⭐', val: 10 },
        { t: 'sticker', label: 'Стикер «Снежинка»' },
        { t: 'note', label: 'Записка с пожеланием' },
      ],
    },
    {
      id: 'medium', title: 'Средний сундук', cost: 30, icon: '🎁',
      rewards: [
        { t: 'snow', label: '+10 ⭐', val: 10 },
        { t: 'snow', label: '+15 ⭐', val: 15 },
        { t: 'sticker', label: 'Стикер «Ёлочка»' },
        { t: 'note', label: 'Тёплая записка' },
        { t: 'bonus', label: 'Бонус: +1 к следующему сундуку' },
      ],
    },
    {
      id: 'big', title: 'Большой сундук', cost: 50, icon: '🎁',
      rewards: [
        { t: 'snow', label: '+20 ⭐', val: 20 },
        { t: 'snow', label: '+25 ⭐', val: 25 },
        { t: 'snow', label: '+30 ⭐', val: 30 },
        { t: 'sticker', label: 'Редкий стикер «Звезда»' },
        { t: 'note', label: 'Секретный сюрприз от сестры' },
      ],
    },
  ];

  function render() {
    body.innerHTML = `
      <p class="task-text">Выбери сундук. Снежинки тратятся сразу, внутри — случайный приз.</p>
      <div class="chests-balance">Твой баланс: <b>⭐ ${state.snowflakes}</b></div>
      <div class="chests-list" id="chests-list">
        ${chests.map(c => {
          const can = state.snowflakes >= c.cost;
          return `
            <div class="chest-item ${can ? '' : 'disabled'}">
              <div class="chest-icon">${c.icon}</div>
              <div class="chest-info">
                <div class="chest-title">${c.title}</div>
                <div class="chest-desc">Случайный приз внутри</div>
              </div>
              <div class="chest-side">
                <div class="chest-cost">⭐ ${c.cost}</div>
                <button class="btn-secondary chest-buy-btn" data-id="${c.id}" ${can ? '' : 'disabled'}>Купить</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
      <p class="hint" id="chest-status">Открыто сундуков: ${state.minigames.chestCollection.length}</p>
      <div id="chest-overlay" class="chest-overlay hidden">
        <div class="chest-modal">
          <div class="chest-big-anim" id="chest-big-anim">🎁</div>
          <div class="chest-reward-title" id="chest-reward-title">Твой приз!</div>
          <div class="chest-reward-value" id="chest-reward-value"></div>
          <button class="btn-primary" id="chest-close-overlay">Забрать!</button>
        </div>
      </div>
    `;

    body.querySelectorAll('.chest-buy-btn').forEach(btn => {
      btn.onclick = () => {
        const chest = chests.find(c => c.id === btn.dataset.id);
        if (!chest) return;
        if (state.snowflakes < chest.cost) {
          alert('Недостаточно снежинок для этого сундука ⭐');
          return;
        }

        // списываем и сразу выдаём приз
        state.snowflakes -= chest.cost;
        const reward = chest.rewards[Math.floor(Math.random() * chest.rewards.length)];
        if (reward.t === 'snow') {
          state.snowflakes += reward.val;
        }
        state.minigames.chestCollection.push({
          chest: chest.id,
          reward: reward.label,
          time: new Date().toISOString(),
        });
        saveState();
        renderHUD();
        if (typeof renderShopInline === 'function') renderShopInline();

        // показываем оверлей с анимацией
        const overlay = document.getElementById('chest-overlay');
        const anim = document.getElementById('chest-big-anim');
        const valEl = document.getElementById('chest-reward-value');
        valEl.textContent = reward.label;
        overlay.classList.remove('hidden');
        anim.classList.remove('open');
        // небольшая задержка, чтобы сработала анимация
        setTimeout(() => anim.classList.add('open'), 50);

        document.getElementById('chest-close-overlay').onclick = () => {
          overlay.classList.add('hidden');
          render(); // обновим баланс и кнопки
        };
      };
    });
  }

  render();
  modal.classList.remove('hidden');
}

// ============================================================
//  ИГРА 5: Тетрис (с уровнями и экранными кнопками)
// ============================================================
// ============================================================
//  ИГРА 5: Тетрис (исправленный конец игры на телефоне)
// ============================================================
function runTetris(diff) {
  mgClearTimers();
  const cfg = {
    easy:   { startSpeed: 900, speedStep: 40, rewardPerLine: 2 },
    medium: { startSpeed: 700, speedStep: 50, rewardPerLine: 3 },
    hard:   { startSpeed: 500, speedStep: 60, rewardPerLine: 5 },
  }[diff];

  const modal = document.getElementById('modal');
  const title = document.getElementById('modal-title');
  const progress = document.getElementById('modal-progress');
  const body = document.getElementById('modal-body');

  title.textContent = 'Тетрис';
  progress.textContent = `Сложность: ${MG_DIFFICULTIES[diff].label}`;

  const COLS = 10, ROWS = 18, CELL = 20;
  const SHAPES = [
    [[1,1,1,1]],
    [[1,1],[1,1]],
    [[0,1,0],[1,1,1]],
    [[1,0,0],[1,1,1]],
    [[0,0,1],[1,1,1]],
    [[0,1,1],[1,1,0]],
    [[1,1,0],[0,1,1]],
  ];
  const COLORS = ['#4ab8ff','#ffd54a','#c06cff','#ff4a4a','#4aff8a','#ff9f4a','#ff7ab6'];

  let board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
  let score = 0, lines = 0, level = 1, speed = cfg.startSpeed;
  let current = null, curX = 0, curY = 0, curColor = '';
  let running = true;
  let rafId = null;
  let lastTick = performance.now();

  body.innerHTML = `
    <p class="task-text">Стрелки ← → — движение, ↑ — поворот, ↓ — ускорить, пробел — сбросить. На телефоне — кнопки ниже.</p>
    <canvas id="tetris-canvas" width="${COLS * CELL}" height="${ROWS * CELL}" class="tetris-canvas"></canvas>
    <div class="tetris-controls">
      <button class="btn-secondary tetris-btn" data-act="left">←</button>
      <button class="btn-secondary tetris-btn" data-act="rotate">↻</button>
      <button class="btn-secondary tetris-btn" data-act="right">→</button>
      <button class="btn-secondary tetris-btn" data-act="down">↓</button>
      <button class="btn-secondary tetris-btn" data-act="drop">⤓</button>
    </div>
    <p class="hint" id="tetris-status">Очки: 0 · Линии: 0 · Уровень: 1</p>
  `;

  const canvas = document.getElementById('tetris-canvas');
  const ctx2d = canvas.getContext('2d');
  const statusEl = document.getElementById('tetris-status');

  function rotate(shape) {
    return shape[0].map((_, i) => shape.map(row => row[i]).reverse());
  }

  function collide(shape, x, y) {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (!shape[r][c]) continue;
        const nx = x + c, ny = y + r;
        if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
        if (ny >= 0 && board[ny][nx]) return true;
      }
    }
    return false;
  }

  function merge() {
    current.forEach((row, r) => row.forEach((v, c) => {
      if (v && curY + r >= 0) board[curY + r][curX + c] = curColor;
    }));
  }

  function clearLines() {
    let cleared = 0;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (board[r].every(v => v)) {
        board.splice(r, 1);
        board.unshift(Array(COLS).fill(0));
        cleared++;
        r++;
      }
    }
    if (cleared > 0) {
      lines += cleared;
      score += cleared * 100 * level;
      level = 1 + Math.floor(lines / 5);
      speed = Math.max(120, cfg.startSpeed - (level - 1) * cfg.speedStep);
      statusEl.textContent = `Очки: ${score} · Линии: ${lines} · Уровень: ${level}`;
    }
    return cleared;
  }

  function isBoardOverflow() {
    // переполнение: в верхнем ряду есть заполненные клетки
    return board[0].some(v => v);
  }

  function endGame() {
    if (!running) return;
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    mgClearTimers();
    document.removeEventListener('keydown', handleKey);
    finishGame('tetris', diff, score);
  }

  function spawn() {
    if (!running) return;
    const idx = Math.floor(Math.random() * SHAPES.length);
    current = SHAPES[idx];
    curColor = COLORS[idx];
    curX = Math.floor((COLS - current[0].length) / 2);
    curY = -current.length;

    if (collide(current, curX, curY)) {
      endGame();
    }
  }

  function draw() {
    ctx2d.fillStyle = '#fffaf2';
    ctx2d.fillRect(0, 0, canvas.width, canvas.height);
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (board[r][c]) {
          ctx2d.fillStyle = board[r][c];
          ctx2d.fillRect(c * CELL, r * CELL, CELL - 1, CELL - 1);
        }
      }
    }
    if (current && running) {
      current.forEach((row, r) => row.forEach((v, c) => {
        if (v) {
          ctx2d.fillStyle = curColor;
          ctx2d.fillRect((curX + c) * CELL, (curY + r) * CELL, CELL - 1, CELL - 1);
        }
      }));
    }
  }

  function tick() {
    if (!running) return;
    if (!current) {
      spawn();
      if (!running) return;
    }
    if (!collide(current, curX, curY + 1)) {
      curY++;
    } else {
      merge();
      clearLines();
      if (isBoardOverflow()) {
        endGame();
        return;
      }
      current = null;
      spawn();
      if (!running) return;
    }
    draw();
  }

  function handleKey(e) {
    if (!running || !current) return;
    if (e.key === 'ArrowLeft' && !collide(current, curX - 1, curY)) curX--;
    else if (e.key === 'ArrowRight' && !collide(current, curX + 1, curY)) curX++;
    else if (e.key === 'ArrowDown' && !collide(current, curX, curY + 1)) curY++;
    else if (e.key === 'ArrowUp') {
      const rotated = rotate(current);
      if (!collide(rotated, curX, curY)) current = rotated;
    } else if (e.key === ' ') {
      e.preventDefault();
      while (!collide(current, curX, curY + 1)) curY++;
    }
    if (isBoardOverflow()) { endGame(); return; }
    draw();
  }
  document.addEventListener('keydown', handleKey);

  function doAction(act) {
    if (!running || !current) return;
    if (act === 'left' && !collide(current, curX - 1, curY)) curX--;
    if (act === 'right' && !collide(current, curX + 1, curY)) curX++;
    if (act === 'down' && !collide(current, curX, curY + 1)) curY++;
    if (act === 'rotate') {
      const rotated = rotate(current);
      if (!collide(rotated, curX, curY)) current = rotated;
    }
    if (act === 'drop') {
      while (!collide(current, curX, curY + 1)) curY++;
    }
    if (isBoardOverflow()) { endGame(); return; }
    draw();
  }

  body.querySelectorAll('.tetris-btn').forEach(btn => {
    const act = btn.dataset.act;
    // pointerdown — срабатывает быстрее и надёжнее на телефоне, чем click
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      doAction(act);
    });
  });

  // Главный цикл через requestAnimationFrame (не замирает на телефоне)
  function loop(now) {
    if (!running) return;
    if (now - lastTick >= speed) {
      lastTick = now;
      tick();
    }
    if (running) rafId = requestAnimationFrame(loop);
  }

  spawn();
  draw();
  rafId = requestAnimationFrame(loop);

  modal.classList.remove('hidden');
}
