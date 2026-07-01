import { TILE } from './config.js';

export function pxToCol(x) { return Math.floor(x / TILE); }
export function pxToRow(y) { return Math.floor(y / TILE); }
export function centerTile(col, row) { return { x: col * TILE + TILE / 2, y: row * TILE + TILE / 2 }; }
export function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
