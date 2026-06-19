class GameEngine {
  constructor(level) {
    this.level = level;
    this.status = 'playing';
    this.board = [];
    this.slot = [];
    this.sideStorage = [];
    this.history = [];
    this.propsLeft = { ...GAME_CONFIG.PROPS };
    this._initBoard();
  }

  _initBoard() {
    this.board = this.level.tiles.map((t, i) => ({
      id: `tile-${i}`,
      type: t.type,
      layer: t.layer,
      row: t.row,
      col: t.col,
      removed: false,
      blocked: false,
    }));
    this._updateBlocked();
  }

  /** 网格坐标转屏幕像素（相对 board 容器） */
  getTilePosition(tile, boardRect) {
    const cellW = GAME_CONFIG.TILE_W + 4;
    const cellH = GAME_CONFIG.TILE_H + 4;
    const offsetX = tile.layer * 3;
    const offsetY = tile.layer * 3;
    const x = tile.col * cellW + offsetX;
    const y = tile.row * cellH + offsetY;
    return { x, y };
  }

  /** 判断两张牌是否重叠（用于遮挡检测） */
  _isOverlapping(a, b) {
    const cellW = GAME_CONFIG.TILE_W + 4;
    const cellH = GAME_CONFIG.TILE_H + 4;
    const ax = a.col * cellW + a.layer * 3;
    const ay = a.row * cellH + a.layer * 3;
    const bx = b.col * cellW + b.layer * 3;
    const by = b.row * cellH + b.layer * 3;
    const overlapX = Math.abs(ax - bx) < GAME_CONFIG.TILE_W * 0.6;
    const overlapY = Math.abs(ay - by) < GAME_CONFIG.TILE_H * 0.6;
    return overlapX && overlapY;
  }

  _updateBlocked() {
    const active = this.board.filter((t) => !t.removed);
    active.forEach((tile) => {
      tile.blocked = active.some(
        (other) => other.layer > tile.layer && this._isOverlapping(tile, other)
      );
    });
  }

  getClickableTiles() {
    return this.board.filter((t) => !t.removed && !t.blocked);
  }

  canClick(tileId) {
    const tile = this.board.find((t) => t.id === tileId);
    return tile && !tile.removed && !tile.blocked && this.status === 'playing';
  }

  clickTile(tileId) {
    if (!this.canClick(tileId)) return null;

    const tile = this.board.find((t) => t.id === tileId);
    const snapshot = this._snapshot();

    tile.removed = true;
    this.slot.push({ ...tile });
    this.history.push({ action: 'click', snapshot, tileId });

    const matched = this._checkMatch();
    if (matched !== null) {
      this._removeFromSlot(matched);
    }

    this._updateBlocked();
    this._checkEnd();

    return { matched, tile };
  }

  _checkMatch() {
    const counts = {};
    for (const t of this.slot) {
      counts[t.type] = (counts[t.type] || 0) + 1;
      if (counts[t.type] >= 3) return t.type;
    }
    return null;
  }

  _removeFromSlot(type) {
    let removed = 0;
    this.slot = this.slot.filter((t) => {
      if (t.type === type && removed < 3) {
        removed++;
        return false;
      }
      return true;
    });
  }

  _checkEnd() {
    const remaining = this.board.filter((t) => !t.removed);
    if (remaining.length === 0 && this.slot.length === 0) {
      this.status = 'won';
      return;
    }
    if (this.slot.length >= GAME_CONFIG.SLOT_SIZE) {
      const matched = this._checkMatch();
      if (matched === null) {
        this.status = 'lost';
      }
    }
  }

  undo() {
    if (this.propsLeft.undo <= 0 || this.history.length === 0 || this.status !== 'playing') {
      return false;
    }
    const last = this.history.pop();
    this._restore(last.snapshot);
    this.propsLeft.undo--;
    return true;
  }

  removeToSide() {
    if (this.propsLeft.remove <= 0 || this.slot.length < 3 || this.status !== 'playing') {
      return false;
    }
    const removed = this.slot.splice(0, 3);
    this.sideStorage.push(...removed);
    this.propsLeft.remove--;
    this._checkEnd();
    return true;
  }

  shuffle() {
    if (this.propsLeft.shuffle <= 0 || this.status !== 'playing') return false;

    const active = this.board.filter((t) => !t.removed);
    if (active.length < 2) return false;

    const types = active.map((t) => t.type);
    for (let i = types.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [types[i], types[j]] = [types[j], types[i]];
    }
    active.forEach((t, i) => { t.type = types[i]; });
    this.propsLeft.shuffle--;
    return true;
  }

  _snapshot() {
    return {
      board: this.board.map((t) => ({ ...t })),
      slot: this.slot.map((t) => ({ ...t })),
      sideStorage: this.sideStorage.map((t) => ({ ...t })),
      status: this.status,
    };
  }

  _restore(snapshot) {
    this.board = snapshot.board.map((t) => ({ ...t }));
    this.slot = snapshot.slot.map((t) => ({ ...t }));
    this.sideStorage = snapshot.sideStorage.map((t) => ({ ...t }));
    this.status = snapshot.status;
    this._updateBlocked();
  }

  restart() {
    this.status = 'playing';
    this.slot = [];
    this.sideStorage = [];
    this.history = [];
    this.propsLeft = { ...GAME_CONFIG.PROPS };
    this._initBoard();
  }
}
