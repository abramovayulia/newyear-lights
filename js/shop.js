// ============================================================
//  МАГАЗИН ПОДАРКОВ
//  Выбор — сразу. Обмен — после прохождения 12-го дня (31.12).
//  Отправка списка — через Google Apps Script (Mail.ru + таблица).
// ============================================================

const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyS5n06-K-nTF2Mcbnnmi-jbC3bT0NHd1XvWR82fQHJ2GEDnnmQzW-1LQQ2x9H4j0Ae/exec';

const SHOP_GIFTS = [
  { id: 'cocoa',       title: 'Секретный сюрприз',       cost: 10,  desc: 'маленький жест: записка под подушкой, снежинка на зеркале.' },
  { id: 'movie',       title: 'Выбор фильма',            cost: 70,  desc: 'право выбрать фильм/мультфильм на вечер.' },
  { id: 'compliment',  title: 'Какао-пауза',             cost: 80,  desc: 'приготовить какао/чай с чем-то вкусным.' },
  { id: 'noPhone',     title: 'Шоколадка',               cost: 100, desc: 'сладкий подарок к чаю.' },
  { id: 'noPhone1',    title: 'Бомбочка для ванны',      cost: 100, desc: 'ароматная бомбочка для расслабления.' },
  { id: 'surprise',    title: 'Секретный сюрприз',       cost: 120, desc: 'Сестра делает маленький сюрприз.' },
  { id: 'candle',      title: 'Свеча с зимним ароматом', cost: 90,  desc: 'уютная свеча с ароматом хвои, мандарина или корицы.' },
  { id: 'ornament',    title: 'Ёлочная игрушка',         cost: 100, desc: 'новогодний шар или фигурка на ёлку.' },
  { id: 'ginger',      title: 'Пряничный человечек',     cost: 85,  desc: 'пряник или печенье в подарочной упаковке.' },
  { id: 'magnit',      title: 'Магнит или брелок',       cost: 80,  desc: 'маленький сувенир с зимним рисунком.' },
  { id: 'tea',         title: 'Чай в красивой баночке',  cost: 95,  desc: 'зимний чай: облепиха, имбирь, малина.' },
  { id: 'card',        title: 'Открытка от руки',        cost: 70,  desc: 'тёплая открытка с пожеланием.' },
  { id: 'mug',         title: 'Кружка с принтом',        cost: 120, desc: 'новогодняя кружка для тёплых напитков.' },
  { id: 'garland',     title: 'Маленькая гирлянда',      cost: 130, desc: 'гирлянда на батарейках (1–2 м).' },
  { id: 'socks',       title: 'Тёплые носки',            cost: 110, desc: 'уютные носки с зимним узором.' },
  { id: 'mask',        title: 'Маска для сна',           cost: 90,  desc: 'мягкая маска для отдыха.' },
  { id: 'puzzle',      title: 'Мини-пазл',               cost: 100, desc: 'небольшой зимний пазл.' },
  { id: 'stickers',    title: 'Набор наклеек',           cost: 75,  desc: 'стикеры на телефон или ноутбук.' },
  { id: 'compliment2', title: 'Комплимент-марафон',      cost: 70,  desc: 'сестра говорит комплименты 5 минут.' },
  { id: 'breakfast',   title: 'Завтрак в постель',       cost: 110, desc: 'приготовить завтрак и принести.' },
  { id: 'massage',     title: 'Массаж плеч',             cost: 95,  desc: '10 минут расслабляющего массажа.' },
  { id: 'walk',        title: 'Прогулка вместе',         cost: 80,  desc: 'час на улице без спешки.' },
  { id: 'playlist',    title: 'Новогодний плейлист',     cost: 60,  desc: 'собрать для сестры плейлист.' },
];

// ============================================================
//  Отправка списка в Google Apps Script
// ============================================================
async function shopSendOrderToEmail(gifts, total, sisterName) {
  if (!APPS_SCRIPT_URL || APPS_SCRIPT_URL.includes('ВСТАВЬ_СЮДА')) {
    console.warn('Apps Script URL не настроен');
    return false;
  }
  const lines = gifts.map(g => `- ${g.title} (${g.cost} ⭐)`).join('\n');
  const payload = {
    sister: sisterName,
    total: `${total} ⭐`,
    gifts: lines,
    time: new Date().toLocaleString('ru-RU'),
  };
  try {
    const res = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    console.log('Apps Script response:', json);
    return !!json.ok;
  } catch (e) {
    console.warn('Ошибка отправки в Apps Script:', e);
    return false;
  }
}

// ============================================================
//  Вспомогательные функции состояния
// ============================================================
function shopEnsureState() {
  if (!state.shop) state.shop = { selected: [], confirmed: false, confirmedAt: null };
  if (!Array.isArray(state.shop.selected)) state.shop.selected = [];
}
function shopGetGift(id) { return SHOP_GIFTS.find(g => g.id === id); }
function shopGetSelectedTotal() {
  shopEnsureState();
  return state.shop.selected.reduce((sum, id) => {
    const g = shopGetGift(id);
    return sum + (g ? g.cost : 0);
  }, 0);
}
function shopIsConfirmed() { shopEnsureState(); return !!state.shop.confirmed; }
function shopCanAfford(extraCost = 0) {
  return (state.snowflakes || 0) >= shopGetSelectedTotal() + extraCost;
}

// ============================================================
//  Блок магазина на главной странице
// ============================================================
function renderShopInline() {
  const root = document.getElementById('shop-root');
  if (!root) return;
  shopEnsureState();

  const confirmed = shopIsConfirmed();
  const total = shopGetSelectedTotal();
  const day12Done = !!(state.tasks && state.tasks[12] === 'done');

  root.innerHTML = `
    <div class="shop-header">
      <span>Твои снежинки: <b>⭐ ${state.snowflakes}</b></span>
      <span>Выбрано: <b>${total} ⭐</b></span>
    </div>
    ${confirmed ? `<div class="shop-confirmed-note">✅ Подарки подтверждены! Список — в финале.</div>` : ''}
    <div class="shop-list">
      ${SHOP_GIFTS.map(g => {
        const selected = state.shop.selected.includes(g.id);
        const affordable = state.snowflakes >= g.cost;
        return `
          <div class="shop-item ${selected ? 'selected' : ''} ${confirmed ? 'locked' : ''}">
            <div class="shop-item-info">
              <div class="shop-item-title">${g.title}</div>
              <div class="shop-item-desc">${g.desc}</div>
            </div>
            <div class="shop-item-side">
              <div class="shop-item-cost">⭐ ${g.cost}</div>
              <button class="btn-secondary shop-select-btn"
                data-id="${g.id}"
                ${confirmed ? 'disabled' : ''}
                ${!selected && !affordable ? 'disabled' : ''}>
                ${selected ? 'Убрать' : 'Выбрать'}
              </button>
            </div>
          </div>
        `;
      }).join('')}
    </div>
    <div class="shop-footer">
      ${!confirmed && total > 0 ? `<button class="btn-primary" id="shop-exchange-btn">Обменять подарки ⭐</button>` : ''}
      ${confirmed ? `<div class="shop-footer-note">Обмен уже подтверждён ✅</div>` : ''}
      ${!confirmed && total === 0 ? `<div class="shop-footer-note">Выбери подарки — обмен откроется после 12-го дня.</div>` : ''}
    </div>
  `;

  root.querySelectorAll('.shop-select-btn').forEach(btn => {
    btn.onclick = () => {
      if (shopIsConfirmed()) return;
      const id = btn.dataset.id;
      const g = shopGetGift(id);
      if (!g) return;
      const idx = state.shop.selected.indexOf(id);
      if (idx >= 0) state.shop.selected.splice(idx, 1);
      else {
        if (!shopCanAfford(g.cost)) {
          alert('Недостаточно снежинок для этого подарка ⭐');
          return;
        }
        state.shop.selected.push(id);
      }
      saveState();
      renderShopInline();
    };
  });

  const exchangeBtn = root.querySelector('#shop-exchange-btn');
  if (exchangeBtn) {
    exchangeBtn.onclick = () => {
      if (!day12Done) {
        alert('Обмен подарков откроется после прохождения 12-го дня (31.12). Жди финала! ❄️');
        return;
      }
      openExchangeConfirm();
    };
  }
}

// ============================================================
//  Модалка подтверждения обмена
// ============================================================
function openExchangeConfirm() {
  shopEnsureState();
  const total = shopGetSelectedTotal();
  const selected = state.shop.selected.map(shopGetGift).filter(Boolean);

  if (state.shop.confirmed) {
    alert('Ты уже подтвердила обмен подарков ✅');
    return;
  }
  if (selected.length === 0) {
    alert('Ты ещё не выбрала ни одного подарка.');
    return;
  }
  if (state.snowflakes < total) {
    alert(`Недостаточно снежинок: нужно ${total} ⭐, у тебя ${state.snowflakes} ⭐.`);
    return;
  }

  const modal = document.getElementById('modal');
  const title = document.getElementById('modal-title');
  const progress = document.getElementById('modal-progress');
  const body = document.getElementById('modal-body');

  title.textContent = 'Подтверждение обмена';
  progress.textContent = 'Проверь список подарков перед списанием снежинок';

  body.innerHTML = `
    <div class="shop-exchange">
      <p class="task-text">Ты выбрала подарки на <b>${total} ⭐</b>:</p>
      <ul class="shop-final-list">
        ${selected.map(g => `<li>🎁 ${g.title} — ${g.cost} ⭐</li>`).join('')}
      </ul>
      <button class="btn-primary" id="shop-confirm-exchange">Подтвердить</button>
      <button class="btn-secondary" id="shop-cancel-exchange" style="margin-top:8px; width:100%;">Отмена</button>
      <div id="shop-send-status" class="hint" style="margin-top:8px; min-height:18px;"></div>
    </div>
  `;

  document.getElementById('shop-cancel-exchange').onclick = () => {
    modal.classList.add('hidden');
    renderShopInline();
  };

  document.getElementById('shop-confirm-exchange').onclick = async () => {
    const btn = document.getElementById('shop-confirm-exchange');
    const statusEl = document.getElementById('shop-send-status');
    btn.disabled = true;
    btn.textContent = 'Сохраняем...';

    // 1. Сначала списываем и сохраняем — баланс обновится сразу
    state.snowflakes -= total;
    state.shop.confirmed = true;
    state.shop.confirmedAt = new Date().toISOString();
    saveState();
    renderHUD();
    renderShopInline();

    statusEl.textContent = 'Список сохранён. Отправляем на почту...';
    btn.textContent = 'Отправляем на почту...';

    // 2. Отправка в фоне с таймаутом 8 секунд
    let sent = false;
    try {
      sent = await Promise.race([
        shopSendOrderToEmail(selected, total, state.name),
        new Promise(resolve => setTimeout(() => resolve(false), 8000)),
      ]);
    } catch (e) {
      sent = false;
    }

    // 3. Итог
    modal.classList.add('hidden');
    renderShopInline();

    if (sent) {
      alert('Подарки подтверждены, список отправлен на почту 🎁');
    } else {
      // Запасной вариант: скачать txt-файл со списком
      const text = `Заказ подарков — ${state.name}\nСумма: ${total} ⭐\n\n` +
        selected.map(g => `- ${g.title} (${g.cost} ⭐)`).join('\n');
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `подарки_${state.name}.txt`;
      a.click();
      alert('Подарки подтверждены! Почта не ответила — список скачан файлом, отправь его вручную.');
    }
  };

  modal.classList.remove('hidden');
}

// ============================================================
//  Финальный шаг 12-го дня: показ подтверждённых подарков
// ============================================================
function shopFinalExchange(container) {
  shopEnsureState();
  const selected = state.shop.selected.map(shopGetGift).filter(Boolean);
  const total = shopGetSelectedTotal();

  if (state.shop.confirmed) {
    container.innerHTML = `
      <div class="shop-exchange-done">
        <h3 class="script-title small">Подарки подтверждены!</h3>
        <ul class="shop-final-list">
          ${selected.map(g => `<li>🎁 ${g.title} — ${g.cost} ⭐</li>`).join('') || '<li>Подарки не выбраны — снежинки остались у тебя!</li>'}
        </ul>
        <p>Скажи сестре, какие подарки ты выбрала 😊</p>
      </div>
    `;
    return;
  }

  if (selected.length === 0) {
    container.innerHTML = `<p class="task-text">Ты не выбрала подарки в магазине. Снежинки остаются у тебя!</p>`;
    return;
  }

  if (state.snowflakes < total) {
    container.innerHTML = `<p class="task-text">Недостаточно снежинок для выбранных подарков (нужно ${total}, есть ${state.snowflakes}). Убери лишние в магазине.</p>`;
    return;
  }

  container.innerHTML = `
    <div class="shop-exchange">
      <p class="task-text">Ты выбрала подарки на <b>${total} ⭐</b>. Подтверди обмен:</p>
      <ul class="shop-final-list">
        ${selected.map(g => `<li>🎁 ${g.title} — ${g.cost} ⭐</li>`).join('')}
      </ul>
      <button class="btn-primary" id="shop-confirm-final">Подтвердить и отправить список</button>
    </div>
  `;

  document.getElementById('shop-confirm-final').onclick = async () => {
    const btn = document.getElementById('shop-confirm-final');
    btn.disabled = true;
    btn.textContent = 'Сохраняем...';

    state.snowflakes -= total;
    state.shop.confirmed = true;
    state.shop.confirmedAt = new Date().toISOString();
    saveState();
    renderHUD();

    btn.textContent = 'Отправляем...';
    let sent = false;
    try {
      sent = await Promise.race([
        shopSendOrderToEmail(selected, total, state.name),
        new Promise(resolve => setTimeout(() => resolve(false), 8000)),
      ]);
    } catch (e) {
      sent = false;
    }

    renderShopInline();
    shopFinalExchange(container);

    if (sent) alert('Список подарков отправлен на почту 🎁');
    else alert('Подарки подтверждены, но письмо не ушло (проверь Google Apps Script).');
  };
}