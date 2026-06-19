let engine = null;
let currentLevelId = null;

const $ = (sel) => document.querySelector(sel);

const startScreen = $('#start-screen');
const gameScreen = $('#game-screen');
const boardEl = $('#board');
const slotBarEl = $('#slot-bar');
const levelNameEl = $('#level-name');
const slotHintEl = $('#slot-hint');
const modal = $('#modal');
const modalTitle = $('#modal-title');
const modalMsg = $('#modal-msg');

function showScreen(name) {
  startScreen.classList.toggle('active', name === 'start');
  gameScreen.classList.toggle('active', name === 'game');
}

function initLevelList() {
  const list = $('#level-list');
  list.innerHTML = '';
  LEVELS.forEach((lv) => {
    const btn = document.createElement('button');
    btn.className = 'level-btn';
    const diffLabel = { easy: '简单', medium: '中等', hard: '困难', extreme: '极难' }[lv.difficulty];
    btn.innerHTML = `
      <span>关卡${lv.id} · ${lv.name}</span>
      <span class="difficulty ${lv.difficulty}">${diffLabel}</span>
    `;
    btn.addEventListener('click', () => startLevel(lv.id));
    list.appendChild(btn);
  });
}

function startLevel(id) {
  const level = LEVELS.find((l) => l.id === id);
  if (!level) return;

  currentLevelId = id;
  engine = new GameEngine(level);
  levelNameEl.textContent = level.name;
  showScreen('game');
  render();
}

function render() {
  renderBoard();
  renderSlot();
  renderProps();
  updateHint();
}

function getBoardOffset() {
  const active = engine.board.filter((t) => !t.removed);
  if (active.length === 0) return { x: 0, y: 0 };

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  active.forEach((tile) => {
    const pos = engine.getTilePosition(tile);
    minX = Math.min(minX, pos.x);
    minY = Math.min(minY, pos.y);
    maxX = Math.max(maxX, pos.x + GAME_CONFIG.TILE_W);
    maxY = Math.max(maxY, pos.y + GAME_CONFIG.TILE_H);
  });

  const boardW = boardEl.clientWidth;
  const boardH = boardEl.clientHeight;
  const contentW = maxX - minX;
  const contentH = maxY - minY;

  return {
    x: (boardW - contentW) / 2 - minX,
    y: (boardH - contentH) / 2 - minY,
  };
}

function renderBoard() {
  boardEl.innerHTML = '';
  const active = engine.board.filter((t) => !t.removed);
  const sorted = [...active].sort((a, b) => a.layer - b.layer);
  const offset = getBoardOffset();

  sorted.forEach((tile) => {
    const el = document.createElement('div');
    el.className = 'tile';
    el.dataset.id = tile.id;
    el.textContent = TILE_TYPES[tile.type];
    el.style.zIndex = tile.layer + 1;

    const pos = engine.getTilePosition(tile);
    el.style.left = (pos.x + offset.x) + 'px';
    el.style.top = (pos.y + offset.y) + 'px';

    if (tile.blocked) {
      el.classList.add('blocked');
    } else {
      el.classList.add('clickable');
      el.addEventListener('click', () => onTileClick(tile.id));
    }

    boardEl.appendChild(el);
  });
}

function renderSlot() {
  slotBarEl.innerHTML = '';
  const danger = engine.slot.length >= GAME_CONFIG.SLOT_SIZE - 1;

  for (let i = 0; i < GAME_CONFIG.SLOT_SIZE; i++) {
    const cell = document.createElement('div');
    cell.className = 'slot-cell';
    if (engine.slot[i]) {
      cell.classList.add('filled');
      cell.textContent = TILE_TYPES[engine.slot[i].type];
    }
    if (danger && i === GAME_CONFIG.SLOT_SIZE - 1 && !engine.slot[i]) {
      cell.classList.add('danger');
    }
    slotBarEl.appendChild(cell);
  }
}

function renderProps() {
  const undoBtn = $('#btn-undo');
  const removeBtn = $('#btn-remove');
  const shuffleBtn = $('#btn-shuffle');

  undoBtn.disabled = engine.propsLeft.undo <= 0 || engine.history.length === 0;
  removeBtn.disabled = engine.propsLeft.remove <= 0 || engine.slot.length < 3;
  shuffleBtn.disabled = engine.propsLeft.shuffle <= 0;

  undoBtn.querySelector('small').textContent = `撤回(${engine.propsLeft.undo})`;
  removeBtn.querySelector('small').textContent = `移出(${engine.propsLeft.remove})`;
  shuffleBtn.querySelector('small').textContent = `洗牌(${engine.propsLeft.shuffle})`;
}

function updateHint() {
  const left = engine.board.filter((t) => !t.removed).length;
  const slotLen = engine.slot.length;
  if (engine.status === 'playing') {
    slotHintEl.textContent = `剩余 ${left} 张 · 槽位 ${slotLen}/${GAME_CONFIG.SLOT_SIZE}`;
  }
}

function onTileClick(tileId) {
  if (!engine.canClick(tileId)) return;

  SfxManager.playClick();

  const tileEl = boardEl.querySelector(`[data-id="${tileId}"]`);
  if (tileEl) tileEl.classList.add('removing');

  setTimeout(() => {
    const result = engine.clickTile(tileId);
    render();

    if (result && result.matched !== null) {
      SfxManager.playMatch();
    }

    if (engine.status === 'won') {
      SfxManager.playWin();
      showModal('🎉 恭喜过关！', '你太厉害了，羊群被你消灭了！');
    } else if (engine.status === 'lost') {
      SfxManager.playLose();
      showModal('😢 槽位已满', '再接再厉，羊羊们还在等你！');
    }
  }, 200);
}

function showModal(title, msg) {
  modalTitle.textContent = title;
  modalMsg.textContent = msg;
  modal.classList.remove('hidden');
}

function hideModal() {
  modal.classList.add('hidden');
}

// ---- 事件绑定 ----
$('#btn-back').addEventListener('click', () => {
  hideModal();
  showScreen('start');
});

$('#btn-restart').addEventListener('click', () => {
  hideModal();
  engine.restart();
  render();
});

$('#btn-undo').addEventListener('click', () => {
  if (engine.undo()) render();
});

$('#btn-remove').addEventListener('click', () => {
  if (engine.removeToSide()) render();
});

$('#btn-shuffle').addEventListener('click', () => {
  if (engine.shuffle()) render();
});

$('#btn-modal-restart').addEventListener('click', () => {
  hideModal();
  engine.restart();
  render();
});

$('#btn-modal-back').addEventListener('click', () => {
  hideModal();
  showScreen('start');
});

// ---- 启动 ----
initLevelList();
showScreen('start');
