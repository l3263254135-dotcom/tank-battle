import { COLS, ROWS, TILE_TYPE } from './config.js';

export function createMap(level) {
  const map = Array.from({ length: ROWS }, () => new Array(COLS).fill(TILE_TYPE.EMPTY));

  for (let c = 0; c < COLS; c++) {
    map[0][c] = TILE_TYPE.STEEL;
    map[ROWS - 1][c] = TILE_TYPE.STEEL;
  }
  for (let r = 0; r < ROWS; r++) {
    map[r][0] = TILE_TYPE.STEEL;
    map[r][COLS - 1] = TILE_TYPE.STEEL;
  }

  clearSpawnZones(map);
  placeSteel(map, level);
  placeBricks(map, level);
  placeWater(map, level);
  placeForest(map);
  clearSpawnZones(map);

  return map;
}

export function tileAt(map, col, row) {
  if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return -1;
  return map[row][col];
}

export function setTile(map, col, row, value) {
  if (col >= 0 && col < COLS && row >= 0 && row < ROWS) {
    map[row][col] = value;
  }
}

export function isSolid(tile) {
  return tile === TILE_TYPE.BRICK || tile === TILE_TYPE.STEEL;
}

function clearSpawnZones(map) {
  for (let r = ROWS - 3; r < ROWS - 1; r++) {
    for (let c = 6; c < 10; c++) map[r][c] = TILE_TYPE.EMPTY;
  }
  for (let c = 1; c < 4; c++) map[1][c] = TILE_TYPE.EMPTY;
  for (let c = 10; c < 13; c++) map[1][c] = TILE_TYPE.EMPTY;
  for (let c = 19; c < 22; c++) map[1][c] = TILE_TYPE.EMPTY;
}

function placeSteel(map, level) {
  const steelPatterns = [
    [4, 4], [5, 4], [6, 4], [12, 6], [13, 6], [12, 7], [13, 7],
    [19, 4], [20, 4], [21, 4], [6, 10], [7, 10], [19, 10], [20, 10],
    [8, 14], [9, 14], [17, 14], [18, 14],
  ];
  for (const [col, row] of steelPatterns) {
    if (col < COLS && row < ROWS) map[row][col] = TILE_TYPE.STEEL;
  }

  let placed = 0;
  let attempts = 0;
  const steelCount = 5 + level * 2;
  while (placed < steelCount && attempts < 200) {
    attempts++;
    const col = 2 + Math.floor(Math.random() * (COLS - 4));
    const row = 2 + Math.floor(Math.random() * (ROWS - 6));
    if (map[row][col] === TILE_TYPE.EMPTY) {
      map[row][col] = TILE_TYPE.STEEL;
      placed++;
    }
  }
}

function placeBricks(map, level) {
  const brickCount = 30 + level * 5;
  const numClusters = 8 + level;
  let placed = 0;

  for (let i = 0; i < numClusters; i++) {
    const cx = 2 + Math.floor(Math.random() * (COLS - 4));
    const cy = 3 + Math.floor(Math.random() * (ROWS - 8));
    const cw = 2 + Math.floor(Math.random() * 3);
    const ch = 1 + Math.floor(Math.random() * 3);
    for (let dr = 0; dr < ch; dr++) {
      for (let dc = 0; dc < cw; dc++) {
        const col = cx + dc;
        const row = cy + dr;
        if (col > 0 && col < COLS - 1 && row > 1 && row < ROWS - 3 && map[row][col] === TILE_TYPE.EMPTY) {
          map[row][col] = TILE_TYPE.BRICK;
          placed++;
        }
      }
    }
  }

  let attempts = 0;
  while (placed < brickCount && attempts < 300) {
    attempts++;
    const col = 1 + Math.floor(Math.random() * (COLS - 2));
    const row = 3 + Math.floor(Math.random() * (ROWS - 6));
    if (map[row][col] === TILE_TYPE.EMPTY && !(row >= ROWS - 3 && col >= 6 && col <= 9)) {
      map[row][col] = TILE_TYPE.BRICK;
      placed++;
    }
  }
}

function placeWater(map, level) {
  for (let i = 0; i < 3 + level; i++) {
    const cx = 3 + Math.floor(Math.random() * (COLS - 8));
    const cy = 4 + Math.floor(Math.random() * (ROWS - 8));
    for (let dr = 0; dr < 2; dr++) {
      for (let dc = 0; dc < 2; dc++) {
        const col = cx + dc;
        const row = cy + dr;
        if (map[row][col] === TILE_TYPE.EMPTY) map[row][col] = TILE_TYPE.WATER;
      }
    }
  }
}

function placeForest(map) {
  for (let i = 0; i < 6; i++) {
    const cx = 2 + Math.floor(Math.random() * (COLS - 6));
    const cy = 4 + Math.floor(Math.random() * (ROWS - 8));
    for (let dr = 0; dr < 2; dr++) {
      for (let dc = 0; dc < 3; dc++) {
        const col = cx + dc;
        const row = cy + dr;
        if (col < COLS - 1 && row < ROWS - 3 && map[row][col] === TILE_TYPE.EMPTY) {
          map[row][col] = TILE_TYPE.FOREST;
        }
      }
    }
  }
}
