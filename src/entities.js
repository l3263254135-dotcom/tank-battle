import {
  BULLET_SPEED,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  ENEMY_FIRE_COOLDOWN,
  ENEMY_SPEED,
  PLAYER_FIRE_COOLDOWN,
  SPAWN_INVINCIBLE,
  TANK_SPEED,
  TILE,
  TILE_TYPE,
} from './config.js';
import { pxToCol, pxToRow } from './geometry.js';
import { isSolid, setTile, tileAt } from './map.js';

export class Tank {
  constructor(x, y, dir, color, isPlayer = false) {
    this.x = x;
    this.y = y;
    this.dir = dir;
    this.color = color;
    this.isPlayer = isPlayer;
    this.speed = isPlayer ? TANK_SPEED : ENEMY_SPEED;
    this.fireCooldown = 0;
    this.fireRate = isPlayer ? PLAYER_FIRE_COOLDOWN : ENEMY_FIRE_COOLDOWN;
    this.alive = true;
    this.spawnProtection = isPlayer ? SPAWN_INVINCIBLE : 0;
    this.aiDirTimer = 0;
    this.trackWidth = TILE - 6;
    this.trackHeight = TILE - 6;
  }

  getCol() { return pxToCol(this.x); }
  getRow() { return pxToRow(this.y); }

  getBounds() {
    const halfWidth = this.trackWidth / 2;
    const halfHeight = this.trackHeight / 2;
    return {
      left: this.x - halfWidth,
      right: this.x + halfWidth,
      top: this.y - halfHeight,
      bottom: this.y + halfHeight,
    };
  }

  collidesWith(other) {
    const a = this.getBounds();
    const b = other.getBounds();
    return !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);
  }

  collidesWithMap(map, dx, dy) {
    const halfWidth = this.trackWidth / 2 - 1;
    const halfHeight = this.trackHeight / 2 - 1;
    const nextX = this.x + dx;
    const nextY = this.y + dy;
    const corners = [
      { x: nextX - halfWidth, y: nextY - halfHeight },
      { x: nextX + halfWidth, y: nextY - halfHeight },
      { x: nextX - halfWidth, y: nextY + halfHeight },
      { x: nextX + halfWidth, y: nextY + halfHeight },
    ];

    return corners.some((corner) => {
      const tile = tileAt(map, pxToCol(corner.x), pxToRow(corner.y));
      return tile === -1 || isSolid(tile) || tile === TILE_TYPE.WATER;
    });
  }

  move(map, dx, dy) {
    if (!this.alive || this.collidesWithMap(map, dx, dy)) return false;
    this.x = Math.max(TILE / 2, Math.min(CANVAS_WIDTH - TILE / 2, this.x + dx));
    this.y = Math.max(TILE / 2, Math.min(CANVAS_HEIGHT - TILE / 2, this.y + dy));
    return true;
  }

  moveForward(map) {
    return this.move(map, this.dir.x * this.speed, this.dir.y * this.speed);
  }

  shoot() {
    if (this.fireCooldown > 0 || !this.alive) return null;
    this.fireCooldown = this.fireRate;
    return new Bullet(
      this.x + this.dir.x * (TILE / 2),
      this.y + this.dir.y * (TILE / 2),
      this.dir,
      this.isPlayer,
    );
  }

  update() {
    if (this.fireCooldown > 0) this.fireCooldown--;
    if (this.spawnProtection > 0) this.spawnProtection--;
  }
}

export class Bullet {
  constructor(x, y, dir, isPlayer) {
    this.x = x;
    this.y = y;
    this.dir = dir;
    this.speed = isPlayer ? BULLET_SPEED : BULLET_SPEED * 0.8;
    this.isPlayer = isPlayer;
    this.alive = true;
    this.radius = 3;
  }

  update(map) {
    this.x += this.dir.x * this.speed;
    this.y += this.dir.y * this.speed;

    if (this.x < 0 || this.x > CANVAS_WIDTH || this.y < 0 || this.y > CANVAS_HEIGHT) {
      this.alive = false;
      return null;
    }

    const col = pxToCol(this.x);
    const row = pxToRow(this.y);
    const tile = tileAt(map, col, row);
    if (tile === TILE_TYPE.STEEL) {
      this.alive = false;
      return { type: 'spark', x: this.x, y: this.y, color: '#ff8800' };
    }
    if (tile === TILE_TYPE.BRICK) {
      this.alive = false;
      setTile(map, col, row, TILE_TYPE.EMPTY);
      if (Math.random() < 0.3) {
        for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          if (tileAt(map, col + dc, row + dr) === TILE_TYPE.BRICK) {
            setTile(map, col + dc, row + dr, TILE_TYPE.EMPTY);
          }
        }
      }
      return { type: 'explosion', x: this.x, y: this.y, color: '#cc6600', count: 8 };
    }
    return null;
  }
}
