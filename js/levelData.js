/**
 * 关卡数据
 * layer 越大越靠上；row/col 为网格坐标
 */

function grid(layer, row0, col0, rows, cols, types) {
  const tiles = [];
  for (let i = 0; i < rows * cols; i++) {
    tiles.push({
      type: types[i],
      layer,
      row: row0 + Math.floor(i / cols) * 0.88,
      col: col0 + (i % cols) * 0.88,
    });
  }
  return tiles;
}

function typesEach(typeList, count) {
  const arr = [];
  typeList.forEach((t) => {
    for (let i = 0; i < count; i++) arr.push(t);
  });
  return arr;
}

function stack(layer, row0, col0, count, type) {
  const tiles = [];
  for (let i = 0; i < count; i++) {
    tiles.push({
      type,
      layer,
      row: row0 + (i % 3) * 0.42,
      col: col0 + Math.floor(i / 3) * 0.42,
    });
  }
  return tiles;
}

function diamond(layer, cx, cy, types) {
  const offsets = [
    [0, 0], [0, 1], [1, 0], [1, 1],
    [0.5, 0.5], [0.5, 1.5], [1.5, 0.5], [1.5, 1.5],
    [1, 1],
  ];
  return types.map((type, i) => ({
    type,
    layer,
    row: cy + offsets[i % offsets.length][0] * 0.75,
    col: cx + offsets[i % offsets.length][1] * 0.75,
  }));
}

/** 一整副牌：8 种图案各 n 张（n 须为 3 的倍数） */
function fullDeck(n) {
  return typesEach([0, 1, 2, 3, 4, 5, 6, 7], n);
}

const LEVELS = [
  // ---- 1-3 基础关 ----
  {
    id: 1,
    name: '新手关',
    difficulty: 'easy',
    tiles: [
      ...grid(0, 0, 0, 3, 3, typesEach([0, 1, 2], 3)),
      ...stack(1, 0.5, 0.8, 3, 3),
      ...stack(2, 0.9, 1.1, 3, 4),
    ],
  },
  {
    id: 2,
    name: '进阶关',
    difficulty: 'medium',
    tiles: [
      ...grid(0, 0.5, 0.5, 4, 3, typesEach([0, 1, 2, 3], 3)),
      ...grid(1, 1.0, 1.0, 3, 3, typesEach([4, 5, 6], 3)),
      ...stack(2, 1.6, 1.6, 3, 7),
    ],
  },
  {
    id: 3,
    name: '羊关',
    difficulty: 'hard',
    tiles: [
      ...grid(0, 0, 0, 4, 6, fullDeck(3)),
      ...grid(1, 0.8, 0.6, 4, 3, typesEach([0, 1, 2, 3], 3)),
      ...diamond(2, 2.2, 2.0, typesEach([4, 5, 6], 3)),
      ...stack(3, 2.5, 2.3, 3, 7),
    ],
  },

  // ---- 4-6 轻松拓展 ----
  {
    id: 4,
    name: '牧场关',
    difficulty: 'easy',
    tiles: [
      ...grid(0, 0, 0, 3, 4, typesEach([0, 1, 2, 3], 3)),
      ...grid(1, 0.6, 0.6, 3, 3, typesEach([4, 5, 6], 3)),
      ...stack(2, 1.2, 1.5, 3, 7),
    ],
  },
  {
    id: 5,
    name: '林荫关',
    difficulty: 'easy',
    tiles: [
      ...grid(0, 0.5, 0, 4, 3, typesEach([0, 1, 2, 3], 3)),
      ...grid(1, 1.0, 0.5, 3, 3, typesEach([4, 5, 6], 3)),
      ...stack(2, 1.5, 1.4, 3, 7),
    ],
  },
  {
    id: 6,
    name: '风车关',
    difficulty: 'medium',
    tiles: [
      ...grid(0, 0, 0, 5, 3, typesEach([0, 1, 2, 3, 4], 3)),
      ...grid(1, 0.8, 0.8, 3, 3, typesEach([5, 6, 7], 3)),
      ...stack(2, 1.6, 1.5, 3, 0),
      ...stack(2, 2.1, 2.2, 3, 1),
    ],
  },

  // ---- 7-9 中等挑战 ----
  {
    id: 7,
    name: '花田关',
    difficulty: 'medium',
    tiles: [
      ...grid(0, 0.3, 0.3, 5, 3, typesEach([0, 1, 2, 3, 4], 3)),
      ...grid(1, 1.0, 0.8, 3, 3, typesEach([5, 6, 7], 3)),
      ...diamond(2, 2.0, 1.8, typesEach([0, 1, 2], 3)),
      ...stack(3, 2.4, 2.1, 3, 3),
    ],
  },
  {
    id: 8,
    name: '溪流关',
    difficulty: 'medium',
    tiles: [
      ...grid(0, 0, 0, 3, 5, typesEach([0, 1, 2, 3, 4], 3)),
      ...grid(1, 0.5, 0.5, 4, 3, typesEach([2, 3, 4, 5], 3)),
      ...grid(2, 1.2, 1.0, 3, 3, typesEach([6, 7, 0], 3)),
      ...stack(3, 1.9, 1.7, 3, 1),
    ],
  },
  {
    id: 9,
    name: '云岭关',
    difficulty: 'hard',
    tiles: [
      ...grid(0, 0, 0, 4, 6, fullDeck(3)),
      ...grid(1, 0.7, 0.5, 4, 3, typesEach([0, 1, 2, 3], 3)),
      ...diamond(2, 2.0, 2.0, typesEach([4, 5, 6], 3)),
      ...stack(3, 2.5, 2.2, 3, 7),
    ],
  },

  // ---- 10-12 高难度 ----
  {
    id: 10,
    name: '彩虹关',
    difficulty: 'hard',
    tiles: [
      ...grid(0, 0.2, 0.2, 6, 4, fullDeck(3)),
      ...grid(1, 0.9, 0.7, 4, 3, typesEach([0, 1, 2, 3], 3)),
      ...grid(2, 1.7, 1.5, 3, 3, typesEach([4, 5, 6], 3)),
      ...stack(3, 2.3, 2.0, 3, 7),
    ],
  },
  {
    id: 11,
    name: '气球关',
    difficulty: 'hard',
    tiles: [
      ...grid(0, 0, 0, 6, 4, fullDeck(3)),
      ...grid(1, 0.5, 0.4, 5, 3, typesEach([0, 1, 2, 3, 4], 3)),
      ...grid(2, 1.3, 1.1, 4, 3, typesEach([3, 4, 5, 6], 3)),
      ...diamond(3, 2.4, 2.0, typesEach([5, 6, 7], 3)),
    ],
  },
  {
    id: 12,
    name: '邱乙恩关',
    difficulty: 'extreme',
    tiles: [
      ...grid(0, 0, 0, 6, 4, fullDeck(3)),
      ...grid(1, 0.4, 0.3, 6, 4, fullDeck(3)),
      ...grid(2, 1.0, 0.8, 6, 4, fullDeck(3)),
    ],
  },
];
