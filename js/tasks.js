// ============================================================
//  Утилиты
// ============================================================
function pickRandom(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ============================================================
//  ДЕНЬ 1 (20.12) — Снежная поляна: «Новогодние правда или ложь»
//  2 шага: в каждом 1 утверждение + кнопки Правда / Ложь
// ============================================================
function day1(container, ctx) {
  const facts = [
    { text: 'Новый год в России встречают 31 декабря в полночь.', answer: true },
    { text: 'Главный новогодний персонаж в России — Санта-Клаус.', answer: false },
    { text: 'Снегурочка — внучка Деда Мороза.', answer: true },
    { text: 'Ёлку на Новый год украшают только шарами.', answer: false },
    { text: '12 месяцев — это ровно один год.', answer: true },
    { text: 'Новый год отмечают 1 января.', answer: true },
    { text: 'В Австралии Новый год встречают летом.', answer: true },
    { text: 'Мандарины — традиционный новогодний фрукт в России.', answer: true },
    { text: 'Дед Мороз приходит с подарками через chimney (дымоход) только в США.', answer: false },
    { text: 'Гирлянда на ёлке — это украшение с огоньками.', answer: true },
    { text: 'Снежинки всегда одинаковой формы.', answer: false },
    { text: 'В новогоднюю ночь принято загадывать желания под бой курантов.', answer: true },
    { text: 'Оливье — традиционный новогодний салат в России.', answer: true },
    { text: 'В Китае Новый год празднуют 31 декабря по григорианскому календарю.', answer: false },
    { text: 'Подарки под ёлку кладут в новогоднюю ночь.', answer: true },
  ];
  const picked = shuffle(facts).slice(0, 2);
  let step = 0;
  function render() {
    const f = picked[step];
    container.innerHTML = `
      <p class="task-text"><b>Шаг ${step + 1} из 2.</b> Правда или ложь?</p>
      <div class="riddle-box"><em>${f.text}</em></div>
      <div style="display:flex; gap:10px; margin-top:12px;">
        <button class="btn-primary" id="btn-true" style="margin-top:0;">Правда</button>
        <button class="btn-secondary" id="btn-false" style="margin-top:0; flex:1; font-weight:600;">Ложь</button>
      </div>
      <p class="error-text" id="e"></p>
    `;
    const check = (val) => {
      if (val === f.answer) {
        if (step === 0) { step = 1; render(); }
        else ctx.finish();
      } else {
        document.getElementById('e').textContent = 'Не угадала, попробуй ещё 🤔';
      }
    };
    document.getElementById('btn-true').onclick = () => check(true);
    document.getElementById('btn-false').onclick = () => check(false);
  }
  render();
}

// ============================================================
//  ДЕНЬ 2 (21.12) — Домик лесника: загадки с подвохом (фото 3)
// ============================================================
function day2(container, ctx) {
  const riddles = [
    { q: 'Много-много-много лет дарит нам подарки Дед, дарит ёлку, поздравленья, этот праздник — ... День рожденья?', a: ['новый год'] },
    { q: 'Кто он, с белой бородой, сам румяный и седой, он всех лучше и добрей! Догадались? — ... Бармалей?', a: ['дед мороз', 'дедмороз'] },
    { q: 'Вот она, красавица, вся переливается! Принесли её с мороза, это дерево — ... берёза?', a: ['ёлка', 'елка'] },
    { q: 'К нам приехал Дед Мороз, внучку юную привёз. Дети ждут её подарка — эта девочка — ... Русалка?', a: ['снегурочка'] },
    { q: 'Кто помощник Дед Мороза? Кто с морковкой вместо носа? Кто весь белый, чистый, свежий? Кто из снега сделан? — ... Леший?', a: ['снеговик'] },
    { q: 'Запрягает Дед Мороз трёх коней в тяжёлый воз. Как зовут их, вспоминай! — ... Март, Апрель и тёплый Май?', a: ['декабрь, январь, февраль', 'зимние месяцы', 'декабрь, январь и февраль'] },
    { q: 'Приезжайте к нам на бал! Чтоб никто вас не узнал, пусть сошьют вам ваши мамы карнавальные... пижамы?', a: ['маски', 'костюмы'] },
    { q: 'Друг ты мне или не друг, становись скорее в круг! Взявшись за руки, детишки дружно водят... за нос мишку?', a: ['хоровод'] },
    { q: 'Позабудьте про капризы, всем — конфеты, всем — сюрпризы! В Новый год не надо плакать, там, под ёлкой, ... старый лапоть?', a: ['подарки'] },
    { q: 'Чтобы светлой сделать ночь, надо Дедушке помочь. Говорят все дети в праздник хором: «Ёлочка, ... погасни?»', a: ['зажгись', 'гори'] },
  ];
  const picked = shuffle(riddles).slice(0, 2);
  let step = 0;
  function render() {
    container.innerHTML = `
      <p class="task-text"><b>Шаг ${step + 1} из 2.</b> Отгадай загадку с подвохом (будь внимательна!):</p>
      <div class="riddle-box"><em>${picked[step].q}</em></div>
      <input id="ans" class="task-input" placeholder="Твой ответ..." />
      <button class="btn-primary" id="btn">${step === 0 ? 'Далее' : 'Получить огонёк'}</button>
      <p class="error-text" id="e"></p>
    `;
    document.getElementById('btn').onclick = () => {
      const v = document.getElementById('ans').value.trim().toLowerCase().replace(/\s+/g, ' ');
      const ok = picked[step].a.some(a => v === a || v.includes(a));
      if (ok) {
        if (step === 0) { step = 1; render(); }
        else ctx.finish();
      } else document.getElementById('e').textContent = 'Подумай ещё, там есть подвох 😉';
    };
  }
  render();
}

// ============================================================
//  ДЕНЬ 3 (22.12) — Замёрзшее озеро: ФИЛВОРД (работает на телефоне)
// ============================================================
function day3(container, ctx) {
  const BASE_GRID = [
    ['Я','С','Н','Е','Г','У','Р','О','Ч','К','А','У','М'],
    ['Ё','Ф','И','Г','Р','У','Ш','К','И','Р','Л','О','А'],
    ['Л','С','Н','И','П','У','Ч','О','Л','Ь','К','А','Н'],
    ['О','Н','У','Р','К','О','Н','Ф','Е','Т','Ы','Н','Д'],
    ['Ч','Е','П','Л','Г','С','А','Л','Ю','Т','К','П','А'],
    ['К','Ж','Е','Я','С','Н','Е','Ж','И','Н','К','А','Р'],
    ['А','К','Ю','Н','М','И','Ш','У','Р','А','К','Т','И'],
    ['Г','И','Т','Д','Х','Л','О','П','У','Ш','К','А','Н'],
    ['П','О','Д','А','Р','К','И','С','А','Н','К','И','Ы'],
    ['С','Н','Е','Г','О','В','И','К','З','О','Р','В','А'],
  ];
  const ALL_WORDS = ['СНЕГУРОЧКА','СНЕЖИНКА','ЁЛОЧКА','МАНДАРИНЫ','ПОДАРКИ','КОНФЕТЫ','ГИРЛЯНДА','СНЕЖКИ','ИГРУШКИ','САНКИ','ХЛОПУШКА','САЛЮТ','СНЕГОВИК','МИШУРА'];
  const R = BASE_GRID.length, C = BASE_GRID[0].length;

  function findWord(grid, word) {
    for (let r = 0; r < R; r++) {
      for (let c = 0; c < C; c++) {
        for (const [dr, dc] of [[0,1],[0,-1],[1,0],[-1,0]]) {
          let ok = true, cells = [];
          for (let i = 0; i < word.length; i++) {
            const rr = r + dr * i, cc = c + dc * i;
            if (rr < 0 || rr >= R || cc < 0 || cc >= C || grid[rr][cc] !== word[i]) { ok = false; break; }
            cells.push([rr, cc]);
          }
          if (ok) return cells;
        }
      }
    }
    return null;
  }

  const available = ALL_WORDS.map(w => ({ w, cells: findWord(BASE_GRID, w) })).filter(x => x.cells);
  const chosen = shuffle(available).slice(0, 10);
  const words = chosen.map(x => x.w);
  const found = new Set();

  container.innerHTML = `
    <p class="task-text">Найди <b>${words.length} слов</b> в филворде. Проведи пальцем по буквам слова (по горизонтали или вертикали).</p>
    <div class="ws-words" id="ws-words">
      ${words.map(w => `<span class="ws-word" data-w="${w}">${w}</span>`).join('')}
    </div>
    <div class="word-search" id="ws"></div>
    <p class="hint" id="st">Найдено: 0 из ${words.length}</p>
  `;

  const ws = document.getElementById('ws');
  ws.style.touchAction = 'none'; // важно: чтобы браузер не скроллил при свайпе по буквам

  const cellsEl = [];
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      const cell = document.createElement('div');
      cell.className = 'ws-cell';
      cell.textContent = BASE_GRID[r][c];
      cell.dataset.r = r; cell.dataset.c = c;
      ws.appendChild(cell); cellsEl.push(cell);
    }
  }

  function cellAt(r, c) { return cellsEl.find(el => +el.dataset.r === r && +el.dataset.c === c); }
  function clearActive() { cellsEl.forEach(el => el.classList.remove('active')); }

  function checkSelection(cells) {
    if (!cells || cells.length < 2) return false;
    const str = cells.map(([r, c]) => BASE_GRID[r][c]).join('');
    const rev = [...str].reverse().join('');
    const word = words.find(w => (w === str || w === rev) && !found.has(w));
    if (!word) return false;
    found.add(word);
    const cellCoords = findWord(BASE_GRID, word);
    cellCoords.forEach(([r, c]) => cellAt(r, c)?.classList.add('found'));
    container.querySelector(`.ws-word[data-w="${word}"]`)?.classList.add('found');
    document.getElementById('st').textContent = `Найдено: ${found.size} из ${words.length}`;
    if (found.size === words.length) ctx.finish();
    return true;
  }

  function cellsBetween(r1, c1, r2, c2) {
    const cells = [];
    if (r1 === r2) {
      const from = Math.min(c1, c2), to = Math.max(c1, c2);
      for (let c = from; c <= to; c++) cells.push([r1, c]);
    } else if (c1 === c2) {
      const from = Math.min(r1, r2), to = Math.max(r1, r2);
      for (let r = from; r <= to; r++) cells.push([r, c1]);
    } else return null;
    return cells;
  }

  let startCell = null;
  let pointerActive = false;
  let currentEnd = null;

  function highlightPath(endR, endC) {
    if (!startCell) return;
    const path = cellsBetween(startCell[0], startCell[1], endR, endC);
    if (!path) return;
    clearActive();
    path.forEach(([rr, cc]) => cellAt(rr, cc)?.classList.add('active'));
    currentEnd = [endR, endC];
  }

  function handleStart(el) {
    const r = +el.dataset.r, c = +el.dataset.c;
    startCell = [r, c];
    pointerActive = true;
    currentEnd = [r, c];
    clearActive();
    el.classList.add('active');
  }

  function handleMoveToElement(el) {
    if (!pointerActive || !startCell || !el) return;
    const r = +el.dataset.r, c = +el.dataset.c;
    highlightPath(r, c);
  }

  function handleEnd() {
    if (!pointerActive) return;
    pointerActive = false;
    const active = [...ws.querySelectorAll('.ws-cell.active')].map(el => [+el.dataset.r, +el.dataset.c]);
    startCell = null;
    currentEnd = null;
    if (active.length >= 2) {
      if (!checkSelection(active)) clearActive();
    } else {
      clearActive();
    }
    setTimeout(clearActive, 250);
  }

  // --- Мышь ---
  cellsEl.forEach(el => {
    el.addEventListener('mousedown', (e) => { e.preventDefault(); handleStart(el); });
    el.addEventListener('mouseenter', () => { if (pointerActive) handleMoveToElement(el); });
    el.addEventListener('mouseup', () => handleEnd());
  });

  // --- Тач (телефон) ---
  ws.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    const el = document.elementFromPoint(t.clientX, t.clientY);
    if (el && el.classList.contains('ws-cell')) {
      e.preventDefault();
      handleStart(el);
    }
  }, { passive: false });

  ws.addEventListener('touchmove', (e) => {
    if (!pointerActive) return;
    e.preventDefault();
    const t = e.touches[0];
    const el = document.elementFromPoint(t.clientX, t.clientY);
    if (el && el.classList.contains('ws-cell')) {
      handleMoveToElement(el);
    }
  }, { passive: false });

  ws.addEventListener('touchend', (e) => {
    e.preventDefault();
    handleEnd();
  }, { passive: false });
}

// ============================================================
//  ДЕНЬ 4 (23.12) — Еловый лес: комплименты (без почты)
// ============================================================
function day4(container, ctx) {
  container.innerHTML = `
    <p class="task-text">Огонёк запутался в ветках. Напиши каждой сестре и скажи друг другу по три комплимента — лес оживёт и отдаст огонёк.</p>
    <label class="task-check"><input type="checkbox" id="ok" /> Я написала сёстрам и мы обменялись тремя комплиментами</label>
    <button class="btn-primary" id="fin">Получить огонёк</button>
    <p class="error-text" id="e"></p>
  `;
  document.getElementById('fin').onclick = () => {
    if (!document.getElementById('ok').checked) {
      document.getElementById('e').textContent = 'Сначала напиши сёстрам 💬'; return;
    }
    ctx.finish();
  };
}

// ============================================================
//  ДЕНЬ 5 (24.12) — Сочельниковая деревня: математическая загадка (ответ 10)
// ============================================================
function day5(container, ctx) {
  const q = `
    <div style="font-size:1.1rem; line-height:1.7;">
      ❄️ + ❄️ = 4<br>
      🎄 + ❄️ = 8<br>
      🎁 − 🎄 = 2<br>
      ❄️ + 🎁 = ?
    </div>
  `;
  container.innerHTML = `
    <p class="task-text">Жители деревни загадали тебе математическую загадку. Найди, чему равно выражение внизу:</p>
    <div class="riddle-box">${q}</div>
    <input id="ans" class="task-input" placeholder="Ответ..." />
    <button class="btn-primary" id="fin">Получить огонёк</button>
    <p class="error-text" id="e"></p>
  `;
  document.getElementById('fin').onclick = () => {
    const v = document.getElementById('ans').value.trim();
    if (v === '10') ctx.finish();
    else document.getElementById('e').textContent = 'Пока не то, посчитай внимательно 🧮';
  };
}

// ============================================================
//  ДЕНЬ 6 (25.12) — Снежная горка: угадай фильм по эмодзи + подсказки
// ============================================================
function day6(container, ctx) {
  const movies = [
    { emoji: '👦🏠🎄🎁', a: ['один дома'], hint: 'Мальчик остался один дома и защищает его от грабителей на Рождество.' },
    { emoji: '🟢🎄🎁', a: ['гринч'], hint: 'Зелёный ворчун, который не любит Рождество, но потом меняется.' },
    { emoji: '🚂🎫❄️🎅', a: ['полярный экспресс'], hint: 'Волшебный поезд везёт детей к Санта-Клаусу в ночь перед Рождеством.' },
    { emoji: '👭⛄🏰', a: ['холодное сердце'], hint: 'Две сестры, снеговик Олаф и ледяное королевство.' },
    { emoji: '👧🎄❄️🎅', a: ['морозко'], hint: 'Русская сказка про девочку, Морозко и жадную мачеху.' },
    { emoji: '📅❄️🌼', a: ['двенадцать месяцев'], hint: 'Девочка встречает 12 месяцев у костра и просит подснежники.' },
    { emoji: '🛁✈️🔑🏢', a: ['ирония судьбы'], hint: 'Друзья перепутали баню и улетели в другой город в ту же квартиру.' },
    { emoji: '🐱🐶💌🎄', a: ['зима в простоквашино'], hint: 'Простоквашино зимой: кот Матроскин, Шарик и письмо.' },
    { emoji: '👧🐭👑👠', a: ['щелкунчик'], hint: 'Девочка получает в подарок деревянную куклу, которая оживает.' },
    { emoji: '👑❄️🪞💔', a: ['снежная королева'], hint: 'Злая королева увозит мальчика в ледяное царство, а девочка идёт его спасать.' },
    { emoji: '⏰5️⃣🎵🎭', a: ['карнавальная ночь'], hint: 'Советская комедия про новогодний вечер и сатирика.' },
    { emoji: '👻👻👻💰🎄', a: ['рождественская история'], hint: 'Скрудж и три призрака Рождества.' },
  ];
  const picked = shuffle(movies).slice(0, 2);
  let step = 0;
  function render() {
    const m = picked[step];
    container.innerHTML = `
      <p class="task-text"><b>Шаг ${step + 1} из 2.</b> Угадай новогодний фильм по эмодзи:</p>
      <div class="riddle-box"><div class="rebus-line" style="font-size:1.8rem">${m.emoji}</div></div>
      <div class="movie-hint"><b>Подсказка:</b> ${m.hint}</div>
      <input id="ans" class="task-input" placeholder="Название фильма..." />
      <button class="btn-primary" id="btn">${step === 0 ? 'Далее' : 'Получить огонёк'}</button>
      <p class="error-text" id="e"></p>
    `;
    document.getElementById('btn').onclick = () => {
      const v = document.getElementById('ans').value.trim().toLowerCase();
      const ok = m.a.some(a => v === a || v.includes(a));
      if (ok) {
        if (step === 0) { step = 1; render(); }
        else ctx.finish();
      } else document.getElementById('e').textContent = 'Пока не угадала 🎬';
    };
  }
  render();
}

// ============================================================
//  ДЕНЬ 7 (26.12) — Каток: новогодние анаграммы (2 шага)
// ============================================================
function day7(container, ctx) {
  const words = [
    { scrambled: 'АМИЗ', answer: 'ЗИМА' },
    { scrambled: 'КАЛЁ', answer: 'ЁЛКА' },
    { scrambled: 'ГЕНС', answer: 'СНЕГ' },
    { scrambled: 'РОЗМО', answer: 'МОРОЗ' },
    { scrambled: 'КАДОРПО', answer: 'ПОДАРОК' },
    { scrambled: 'КАЖИНСЕН', answer: 'СНЕЖИНКА' },
    { scrambled: 'ДАНЯРГИЛ', answer: 'ГИРЛЯНДА' },
    { scrambled: 'КИНСА', answer: 'САНКИ' },
    { scrambled: 'КИНЬКО', answer: 'КОНЬКИ' },
    { scrambled: 'ШКАПУЛХО', answer: 'ХЛОПУШКА' },
    { scrambled: 'НИРАМАНД', answer: 'МАНДАРИН' },
    { scrambled: 'ТЕФАНКО', answer: 'КОНФЕТА' },
    { scrambled: 'КИВОГЕНС', answer: 'СНЕГОВИК' },
    { scrambled: 'РАШУМИ', answer: 'МИШУРА' },
  ];
  const picked = shuffle(words).slice(0, 2);
  let step = 0;
  function render() {
    container.innerHTML = `
      <p class="task-text"><b>Шаг ${step + 1} из 2.</b> Собери новогоднее слово из перемешанных букв:</p>
      <div class="riddle-box"><div class="rebus-line" style="letter-spacing:6px;">${picked[step].scrambled}</div></div>
      <input id="ans" class="task-input" placeholder="Слово..." />
      <button class="btn-primary" id="btn">${step === 0 ? 'Далее' : 'Получить огонёк'}</button>
      <p class="error-text" id="e"></p>
    `;
    document.getElementById('btn').onclick = () => {
      const v = document.getElementById('ans').value.trim().toLowerCase();
      if (v === picked[step].answer.toLowerCase()) {
        if (step === 0) { step = 1; render(); }
        else ctx.finish();
      } else document.getElementById('e').textContent = 'Пока не то, попробуй ещё 🔤';
    };
  }
  render();
}

// ============================================================
//  ДЕНЬ 8 (27.12) — Мастерская игрушек: «Найди новогоднюю пару»
//  Понятное задание: выбрать правильное слово к каждой картинке-описанию
// ============================================================
function day8(container, ctx) {
  const pairs = [
    { q: 'Летит с неба, тает на ладони', options: ['Снежинка', 'Мандарин', 'Гирлянда'], a: 'Снежинка' },
    { q: 'Украшение с огоньками на ёлке', options: ['Сосулька', 'Гирлянда', 'Хлопушка'], a: 'Гирлянда' },
    { q: 'Внучка Деда Мороза', options: ['Снегурочка', 'Золушка', 'Русалка'], a: 'Снегурочка' },
    { q: 'Традиционный новогодний фрукт', options: ['Яблоко', 'Мандарин', 'Банан'], a: 'Мандарин' },
    { q: 'Салат, который готовят на Новый год', options: ['Оливье', 'Борщ', 'Суп'], a: 'Оливье' },
    { q: 'Ими звенят в полночь', options: ['Куранты', 'Колокольчик', 'Бубенчик'], a: 'Куранты' },
  ];
  const picked = shuffle(pairs).slice(0, 2);
  let step = 0;
  let correct = 0;

  function render() {
    const p = picked[step];
    container.innerHTML = `
      <p class="task-text"><b>Шаг ${step + 1} из 2.</b> Выбери правильный ответ:</p>
      <div class="riddle-box"><em>${p.q}</em></div>
      <div style="display:flex; flex-direction:column; gap:8px; margin-top:12px;">
        ${p.options.map(opt => `<button class="btn-secondary answer-btn" data-opt="${opt}">${opt}</button>`).join('')}
      </div>
      <p class="error-text" id="e"></p>
    `;
    container.querySelectorAll('.answer-btn').forEach(btn => {
      btn.onclick = () => {
        if (btn.dataset.opt === p.a) {
          if (step === 0) { step = 1; render(); }
          else ctx.finish();
        } else {
          document.getElementById('e').textContent = 'Не то, подумай ещё 🤔';
        }
      };
    });
  }
  render();
}

// ============================================================
//  ДЕНЬ 9 (28.12) — Кроссворд «Зима в загадках» (по 3 загадки, подсветка)
// ============================================================
function day9(container, ctx) {
  const clues = [
    { q: 'Он пушистый, серебристый, белый-белый, чистый-чистый, ватой наземь лёг.', a: 'снег' },
    { q: 'Кто приходит в каждый дом в Новый год с большим мешком?', a: 'дедмороз' },
    { q: 'Без рук, без ног, а рисовать умеет.', a: 'мороз' },
    { q: 'Прозрачен, как стекло, только не вставишь в окно.', a: 'лёд' },
    { q: 'Его вьюга закружила, в белый плед он нарядился.', a: 'снеговик' },
    { q: 'С неба звёздочка упала, на ладонь — водой стала.', a: 'снежинка' },
  ];

  const norm = (s) => s.trim().toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, '');
  let step = 0;
  const chunk = 3;

  function render() {
    const part = clues.slice(step * chunk, step * chunk + chunk);
    const items = part.map((c, i) => `
      <div class="cross-item" data-i="${i}" style="flex-direction:column; align-items:stretch;">
        <div style="font-size:.9rem; color:#5a4632; margin-bottom:4px;"><b>${step * chunk + i + 1}.</b> ${c.q}</div>
        <input class="task-input cross-input" data-i="${i}" placeholder="Ответ..." style="margin:0;" />
        <div class="cross-feedback" data-i="${i}" style="font-size:.8rem; margin-top:4px; min-height:16px;"></div>
      </div>
    `).join('');
    container.innerHTML = `
      <p class="task-text"><b>Шаг ${step + 1} из 2.</b> Отгадай 3 загадки и впиши ответы:</p>
      <div class="cross-list">${items}</div>
      <button class="btn-primary" id="btn">${step === 0 ? 'Далее' : 'Получить огонёк'}</button>
      <p class="error-text" id="e"></p>
    `;
    document.getElementById('btn').onclick = () => {
      const inputs = [...container.querySelectorAll('.cross-input')];
      const feedbacks = [...container.querySelectorAll('.cross-feedback')];
      let allOk = true;
      inputs.forEach((inp, i) => {
        const ok = norm(inp.value) === norm(part[i].a);
        inp.style.borderColor = ok ? '#2e7d32' : '#c0392b';
        inp.style.background = ok ? '#e8f5e9' : '#fdecea';
        inp.style.color = ok ? '#1b5e20' : '#7a1c1c';
        feedbacks[i].textContent = ok ? '✅ Верно' : '❌ Неверно';
        feedbacks[i].style.color = ok ? '#2e7d32' : '#c0392b';
        if (!ok) allOk = false;
      });
      if (allOk) {
        document.getElementById('e').textContent = '';
        if (step === 0) { step = 1; setTimeout(render, 500); }
        else setTimeout(() => ctx.finish(), 500);
      } else {
        document.getElementById('e').textContent = 'Исправь красные ответы и попробуй снова ❄️';
      }
    };
  }
  render();
}

// ============================================================
//  ДЕНЬ 10 — Пряничный город (тир, 2 шага)
// ============================================================
function day10(container, ctx) {
  let step = 0;
  function renderGame() {
    let score = 0; const target = 15; let timeLeft = 30;
    let timer = null, spawnTimer = null, stopCheck = null;
    container.innerHTML = `
      <p class="task-text"><b>Шаг ${step + 1} из 2.</b> Попади по 15 мишеням за 30 секунд!</p>
      <div class="shooter-area" id="sa"></div>
      <p class="hint" id="st">Попаданий: 0 / 15 · Время: 30 с</p>
    `;
    const area = document.getElementById('sa');
    const st = document.getElementById('st');
    function spawn() {
      const t = document.createElement('div');
      t.className = 'target';
      t.innerHTML = `<svg viewBox="0 0 24 24" width="32" height="32"><circle cx="12" cy="12" r="10" fill="#d9a066" stroke="#8b5a2b" stroke-width="2"/><circle cx="12" cy="12" r="2" fill="#7a1f1f"/></svg>`;
      t.style.left = Math.random() * 80 + '%';
      t.style.top = Math.random() * 70 + '%';
      t.onclick = () => {
        if (t.dataset.hit) return;
        t.dataset.hit = '1'; t.style.transform = 'scale(0)';
        setTimeout(() => t.remove(), 200);
        score++;
        st.textContent = `Попаданий: ${score} / ${target} · Время: ${timeLeft} с`;
        if (score >= target) { cleanup(); step++; if (step === 2) ctx.finish(); else renderGame(); }
      };
      area.appendChild(t);
      setTimeout(() => { if (t.parentNode) t.remove(); }, 1200);
    }
    function cleanup() { clearInterval(timer); clearInterval(spawnTimer); clearInterval(stopCheck); }
    timer = setInterval(() => {
      timeLeft--;
      st.textContent = `Попаданий: ${score} / ${target} · Время: ${timeLeft} с`;
      if (timeLeft <= 0) {
        cleanup();
        if (score < target) {
          st.textContent = `Время вышло! Попаданий: ${score} / ${target}.`;
          const retry = document.createElement('button');
          retry.className = 'btn-primary'; retry.textContent = 'Попробовать снова';
          retry.onclick = () => renderGame();
          container.appendChild(retry);
        }
      }
    }, 1000);
    spawnTimer = setInterval(spawn, 600);
    stopCheck = setInterval(() => { if (score >= target || timeLeft <= 0) { clearInterval(spawnTimer); clearInterval(stopCheck); } }, 200);
  }
  renderGame();
}

// ============================================================
//  ДЕНЬ 11 — Башня часов (ловля снежинок, 2 шага)
// ============================================================
function day11(container, ctx) {
  let step = 0;
  function renderGame() {
    let caught = 0; const target = 20; let timeLeft = 30;
    let timer = null, spawnTimer = null, stopCheck = null;
    container.innerHTML = `
      <p class="task-text"><b>Шаг ${step + 1} из 2.</b> Поймай 20 снежинок за 30 секунд!</p>
      <div class="catch-area" id="ca"></div>
      <p class="hint" id="st">Поймано: 0 / 20 · Время: 30 с</p>
    `;
    const area = document.getElementById('ca');
    const st = document.getElementById('st');
    function spawn() {
      const f = document.createElement('div');
      f.className = 'flake';
      f.innerHTML = `<svg viewBox="0 0 24 24" width="28" height="28"><path d="M12 2v20M2 12h20M5 5l14 14M19 5L5 19" stroke="#4ab8ff" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="12" r="2" fill="#fff"/></svg>`;
      f.style.left = Math.random() * 90 + '%'; f.style.top = '-20px';
      area.appendChild(f);
      requestAnimationFrame(() => {
        f.style.transform = `translateY(${area.clientHeight + 30}px) rotate(${Math.random() * 360}deg)`;
        f.style.transition = 'transform 2.2s linear';
      });
      const rm = setTimeout(() => { if (f.parentNode) f.remove(); }, 2400);
      f.onclick = () => {
        if (f.dataset.hit) return;
        f.dataset.hit = '1'; clearTimeout(rm);
        f.style.transform = 'scale(1.6)'; f.style.opacity = '0';
        setTimeout(() => f.remove(), 200);
        caught++;
        st.textContent = `Поймано: ${caught} / ${target} · Время: ${timeLeft} с`;
        if (caught >= target) { cleanup(); step++; if (step === 2) ctx.finish(); else renderGame(); }
      };
    }
    function cleanup() { clearInterval(timer); clearInterval(spawnTimer); clearInterval(stopCheck); }
    timer = setInterval(() => {
      timeLeft--;
      st.textContent = `Поймано: ${caught} / ${target} · Время: ${timeLeft} с`;
      if (timeLeft <= 0) {
        cleanup();
        if (caught < target) {
          st.textContent = `Время вышло! Поймано: ${caught} / ${target}.`;
          const retry = document.createElement('button');
          retry.className = 'btn-primary'; retry.textContent = 'Попробовать снова';
          retry.onclick = () => renderGame();
          container.appendChild(retry);
        }
      }
    }, 1000);
    spawnTimer = setInterval(spawn, 700);
    stopCheck = setInterval(() => { if (caught >= target || timeLeft <= 0) { clearInterval(spawnTimer); clearInterval(stopCheck); } }, 200);
  }
  renderGame();
}

// ============================================================
//  ДЕНЬ 12 — Финал
// ============================================================
function day12(container, ctx) {
  let step = 0;
  function render() {
    container.innerHTML = '';
    if (step === 0) {
      container.innerHTML = `
        <p class="task-text"><b>Шаг 1 из 2.</b> Все 12 огоньков собраны! Верни их на гирлянду — и Новый год наступит.</p>
        <button class="btn-primary" id="light">✨ Зажечь гирлянду</button>
      `;
      document.getElementById('light').onclick = () => { step = 1; render(); };
    } else {
      container.innerHTML = `
        <p class="task-text"><b>Шаг 2 из 2.</b> Праздник наступил! Забери поздравление и обменяй снежинки на подарки.</p>
        <div class="final-block">
          <h3 class="script-title small">С Новым годом!</h3>
          <p>Пусть новый год принесёт тепло, свет и много радости. Ты собрала все огоньки — праздник состоится!</p>
        </div>
        <div id="shop-exchange-root" style="margin-top:14px;"></div>
        <button class="btn-primary" id="fin">Получить огонёк</button>
      `;
      if (typeof shopFinalExchange === 'function') {
        shopFinalExchange(document.getElementById('shop-exchange-root'));
      }
      document.getElementById('fin').onclick = () => ctx.finish();
    }
  }
  render();
}

// ============================================================
//  РЕГИСТРАЦИЯ
// ============================================================
const TASKS = { 1: day1, 2: day2, 3: day3, 4: day4, 5: day5, 6: day6, 7: day7, 8: day8, 9: day9, 10: day10, 11: day11, 12: day12 };
const STATION_TASKS_INFO = {};
