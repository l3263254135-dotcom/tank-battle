export const CANVAS_WIDTH = 780;
export const CANVAS_HEIGHT = 600;
export const TILE = 30;
export const COLS = CANVAS_WIDTH / TILE;
export const ROWS = CANVAS_HEIGHT / TILE;

export const TANK_SPEED = 2;
export const BULLET_SPEED = 4;
export const ENEMY_SPEED = 1.2;
export const PLAYER_FIRE_COOLDOWN = 30;
export const ENEMY_FIRE_COOLDOWN = 60;
export const SPAWN_INVINCIBLE = 120;
export const RESPAWN_DELAY = 90;
export const HIGH_SCORE_KEY = 'tankBattle.highScore';

export const TILE_TYPE = {
  EMPTY: 0,
  BRICK: 1,
  STEEL: 2,
  WATER: 3,
  FOREST: 4,
};
