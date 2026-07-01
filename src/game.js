import {
  ENEMY_FIRE_COOLDOWN,
  HIGH_SCORE_KEY,
  PLAYER_FIRE_COOLDOWN,
  RESPAWN_DELAY,
  ROWS,
  TANK_SPEED,
  TILE,
} from './config.js';
import { DIR, DIR_LIST } from './directions.js';
import { Tank } from './entities.js';
import { centerTile, dist, pxToCol, pxToRow } from './geometry.js';
import { directionFromPointer } from './input.js';
import { createMap, tileAt } from './map.js';
import { createExplosion, createSpark } from './particles.js';
import { renderGame } from './renderer.js';

export class TankBattleGame {
  constructor({ canvas, input, hud, screens }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = input;
    this.hud = hud;
    this.screens = screens;
    this.highScore = Number(localStorage.getItem(HIGH_SCORE_KEY) || 0);
    this.touchActive = false;
    this.mode = 'start';
    this.resetState();
    this.bindControls();
    this.updateHUD();
    this.draw();
  }

  resetState() {
    this.level = 1;
    this.score = 0;
    this.lives = 3;
    this.levelTransition = 0;
    this.map = createMap(1);
    this.player = null;
    this.enemies = [];
    this.bullets = [];
    this.particles = [];
    this.powerUps = [];
    this.spawnQueue = [];
    this.playerRespawnTimer = 0;
    this.shakeTimer = 0;
    this.shakeIntensity = 0;
    this.speedTimer = 0;
    this.rapidTimer = 0;
  }

  bindControls() {
    this.input.onPause = () => this.togglePause();
    this.input.onStart = () => {
      if (this.mode === 'start' || this.mode === 'gameOver') this.startGame();
    };

    this.screens.startButton.addEventListener('click', () => this.startGame());
    this.screens.pauseButton.addEventListener('click', () => this.togglePause());
    this.screens.restartButton.addEventListener('click', () => this.restartGame());
    this.screens.gameOverRestartButton.addEventListener('click', () => this.restartGame());

    this.canvas.addEventListener('touchstart', (event) => this.handleTouchStart(event), { passive: false });
    this.canvas.addEventListener('touchmove', (event) => this.handleTouchMove(event), { passive: false });
    this.canvas.addEventListener('touchend', () => { this.touchActive = false; });
  }

  startGame() {
    this.resetState();
    this.hideAllScreens();
    this.mode = 'playing';
    this.initLevel(1);
  }

  restartGame() {
    this.startGame();
  }

  togglePause() {
    if (this.mode === 'playing') this.mode = 'paused';
    else if (this.mode === 'paused') this.mode = 'playing';
    this.updateHUD();
  }

  initLevel(level) {
    this.level = level;
    this.map = createMap(level);
    this.enemies = [];
    this.bullets = [];
    this.particles = [];
    this.powerUps = [];
    this.spawnQueue = [];
    this.player = null;
    this.levelTransition = 0;
    this.playerRespawnTimer = 0;
    this.speedTimer = 0;
    this.rapidTimer = 0;
    this.spawnPlayer();

    const enemyCount = 4 + level;
    for (let i = 0; i < enemyCount; i++) this.spawnQueue.push(i * 40);
    this.updateHUD();
  }

  spawnPlayer() {
    const pos = centerTile(7, ROWS - 2);
    this.player = new Tank(pos.x, pos.y, DIR.UP, '#33cc33', true);
    this.player.spawnProtection = 30;
  }

  spawnEnemy() {
    const spawns = [
      centerTile(1, 1), centerTile(2, 1), centerTile(11, 1),
      centerTile(12, 1), centerTile(20, 1), centerTile(21, 1),
    ].sort(() => Math.random() - 0.5);

    for (const spawn of spawns) {
      if (tileAt(this.map, pxToCol(spawn.x), pxToRow(spawn.y)) !== 0) continue;
      const blockedByPlayer = this.player?.alive && dist(this.player, spawn) < TILE;
      const blockedByEnemy = this.enemies.some((enemy) => enemy.alive && dist(enemy, spawn) < TILE);
      if (blockedByPlayer || blockedByEnemy) continue;
      const direction = [DIR.DOWN, DIR.LEFT, DIR.RIGHT, DIR.UP][Math.floor(Math.random() * 4)];
      const enemy = new Tank(spawn.x, spawn.y, direction, '#cc3333', false);
      enemy.spawnProtection = 60;
      enemy.fireRate = Math.max(30, ENEMY_FIRE_COOLDOWN - this.level * 2);
      this.enemies.push(enemy);
      return true;
    }
    return false;
  }

  update() {
    if (this.mode !== 'playing') return;

    this.levelTransition--;
    this.updateRespawn();
    this.updateSpawnQueue();
    this.updatePlayerInput();
    this.updatePowerTimers();
    if (this.player) this.player.update();

    for (const enemy of this.enemies) {
      if (enemy.alive) {
        this.updateEnemyAI(enemy);
        enemy.update();
      }
    }

    for (const bullet of this.bullets) {
      const event = bullet.update(this.map);
      if (event?.type === 'spark') this.spawnSpark(event.x, event.y, event.color);
      if (event?.type === 'explosion') this.spawnExplosion(event.x, event.y, event.color, event.count);
    }

    this.checkBulletTankHits();
    this.checkTankTankCollisions();
    this.checkBulletBulletCollisions();
    this.checkPowerUps();

    this.particles = this.particles.filter((particle) => particle.update());
    this.powerUps.forEach((powerUp) => powerUp.life--);
    this.powerUps = this.powerUps.filter((powerUp) => powerUp.life > 0);
    this.enemies = this.enemies.filter((enemy) => enemy.alive);
    this.bullets = this.bullets.filter((bullet) => bullet.alive);
    if (this.shakeTimer > 0) this.shakeTimer--;

    this.checkLevelComplete();
    this.updateHUD();
  }

  updateRespawn() {
    if (this.playerRespawnTimer <= 0) return;
    this.playerRespawnTimer--;
    if (this.playerRespawnTimer === 0 && !this.player?.alive) this.spawnPlayer();
  }

  updateSpawnQueue() {
    for (let i = this.spawnQueue.length - 1; i >= 0; i--) {
      this.spawnQueue[i]--;
      if (this.spawnQueue[i] <= 0) {
        if (this.spawnEnemy()) this.spawnQueue.splice(i, 1);
        else this.spawnQueue[i] = 20;
      }
    }
  }

  updatePlayerInput() {
    if (!this.player?.alive) return;
    if (this.input.wantsUp()) {
      this.player.dir = DIR.UP;
      this.player.moveForward(this.map);
    }
    if (this.input.wantsDown()) {
      this.player.dir = DIR.DOWN;
      this.player.moveForward(this.map);
    }
    if (this.input.wantsLeft()) {
      this.player.dir = DIR.LEFT;
      this.player.moveForward(this.map);
    }
    if (this.input.wantsRight()) {
      this.player.dir = DIR.RIGHT;
      this.player.moveForward(this.map);
    }
    if (this.input.wantsShoot()) this.playerShoot();
  }

  playerShoot() {
    const bullet = this.player?.shoot();
    if (bullet) this.bullets.push(bullet);
  }

  updatePowerTimers() {
    if (!this.player) return;
    if (this.speedTimer > 0 && --this.speedTimer === 0) this.player.speed = TANK_SPEED;
    if (this.rapidTimer > 0 && --this.rapidTimer === 0) this.player.fireRate = PLAYER_FIRE_COOLDOWN;
  }

  updateEnemyAI(enemy) {
    enemy.aiDirTimer--;
    if (enemy.aiDirTimer <= 0) {
      enemy.aiDirTimer = 40 + Math.floor(Math.random() * 80);
      const roll = Math.random();
      if (roll < 0.3) enemy.dir = DIR_LIST[Math.floor(Math.random() * 4)];
      else if (roll < 0.7 && this.player?.alive) {
        const dx = this.player.x - enemy.x;
        const dy = this.player.y - enemy.y;
        enemy.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? DIR.RIGHT : DIR.LEFT) : (dy > 0 ? DIR.DOWN : DIR.UP);
      }
    }

    if (!enemy.moveForward(this.map)) {
      enemy.dir = DIR_LIST[Math.floor(Math.random() * 4)];
      enemy.aiDirTimer = 20;
    }

    if (this.player?.alive) {
      const dx = this.player.x - enemy.x;
      const dy = this.player.y - enemy.y;
      const distance = dist(this.player, enemy) || 1;
      const dot = (enemy.dir.x * dx + enemy.dir.y * dy) / distance;
      if (dot > 0.7 && distance < 350) this.enemyShoot(enemy);
    } else if (Math.random() < 0.005) {
      this.enemyShoot(enemy);
    }
  }

  enemyShoot(enemy) {
    const bullet = enemy.shoot();
    if (bullet) this.bullets.push(bullet);
  }

  checkBulletTankHits() {
    for (const bullet of this.bullets) {
      if (!bullet.alive) continue;
      for (const tank of [this.player, ...this.enemies]) {
        if (!tank?.alive || tank.spawnProtection > 0 || bullet.isPlayer === tank.isPlayer) continue;
        const hitDistance = tank.trackWidth / 2 + bullet.radius;
        if ((bullet.x - tank.x) ** 2 + (bullet.y - tank.y) ** 2 < hitDistance ** 2) {
          bullet.alive = false;
          if (tank.isPlayer) this.destroyPlayer();
          else this.destroyEnemy(tank);
          break;
        }
      }
    }
  }

  checkTankTankCollisions() {
    const tanks = [this.player, ...this.enemies].filter((tank) => tank?.alive);
    for (let i = 0; i < tanks.length; i++) {
      for (let j = i + 1; j < tanks.length; j++) {
        if (!tanks[i].collidesWith(tanks[j])) continue;
        const dx = tanks[j].x - tanks[i].x;
        const dy = tanks[j].y - tanks[i].y;
        const distance = Math.hypot(dx, dy) || 1;
        const push = 0.5;
        tanks[i].x -= (dx / distance) * push;
        tanks[i].y -= (dy / distance) * push;
        tanks[j].x += (dx / distance) * push;
        tanks[j].y += (dy / distance) * push;
      }
    }
  }

  checkBulletBulletCollisions() {
    for (let i = 0; i < this.bullets.length; i++) {
      for (let j = i + 1; j < this.bullets.length; j++) {
        const a = this.bullets[i];
        const b = this.bullets[j];
        if (!a.alive || !b.alive || a.isPlayer === b.isPlayer) continue;
        if ((a.x - b.x) ** 2 + (a.y - b.y) ** 2 < 36) {
          a.alive = false;
          b.alive = false;
          this.spawnSpark((a.x + b.x) / 2, (a.y + b.y) / 2, '#fff');
        }
      }
    }
  }

  checkPowerUps() {
    if (!this.player?.alive) return;
    for (const powerUp of this.powerUps) {
      if (powerUp.life <= 0 || dist(this.player, powerUp) >= TILE / 2 + 10) continue;
      powerUp.life = 0;
      if (powerUp.type === 'speed') {
        this.player.speed = TANK_SPEED * 1.6;
        this.speedTimer = 600;
      } else if (powerUp.type === 'rapid') {
        this.player.fireRate = PLAYER_FIRE_COOLDOWN / 3;
        this.rapidTimer = 480;
      } else if (powerUp.type === 'shield') {
        this.player.spawnProtection = 240;
      }
      this.spawnExplosion(powerUp.x, powerUp.y, '#ff0', 6);
      this.score += 50;
    }
  }

  checkLevelComplete() {
    if (this.enemies.length === 0 && this.spawnQueue.length === 0 && this.levelTransition <= -60) {
      this.level++;
      this.score += 200;
      if (this.level % 3 === 0) this.lives = Math.min(this.lives + 1, 5);
      this.screens.levelMsg.textContent = `进入第 ${this.level} 关！`;
      this.screens.levelComplete.classList.add('modal--active');
      this.levelTransition = 90;
    }

    if (this.levelTransition === 0 && this.screens.levelComplete.classList.contains('modal--active')) {
      this.screens.levelComplete.classList.remove('modal--active');
      this.initLevel(this.level);
    }
  }

  destroyPlayer() {
    if (!this.player?.alive || this.player.spawnProtection > 0) return;
    this.spawnExplosion(this.player.x, this.player.y, '#33ff33', 16);
    this.player.alive = false;
    this.lives--;
    this.shakeTimer = 20;
    this.shakeIntensity = 8;

    if (this.lives <= 0) this.endGame();
    else this.playerRespawnTimer = RESPAWN_DELAY;
  }

  destroyEnemy(enemy) {
    if (!enemy.alive) return;
    this.spawnExplosion(enemy.x, enemy.y, '#ff3333', 12);
    enemy.alive = false;
    this.score += 100;
    this.shakeTimer = 6;
    this.shakeIntensity = 3;
    if (Math.random() < 0.2) this.spawnPowerUp(enemy.getCol(), enemy.getRow());
  }

  spawnPowerUp(col, row) {
    const types = ['speed', 'rapid', 'shield'];
    const type = types[Math.floor(Math.random() * types.length)];
    const pos = centerTile(col, row);
    this.powerUps.push({ x: pos.x, y: pos.y, type, life: 500 });
  }

  spawnExplosion(x, y, color, count) {
    this.particles.push(...createExplosion(x, y, color, count));
  }

  spawnSpark(x, y, color) {
    this.particles.push(...createSpark(x, y, color));
  }

  endGame() {
    this.mode = 'gameOver';
    this.saveHighScore();
    this.screens.finalScore.textContent = this.score;
    this.screens.finalHighScore.textContent = this.highScore;
    this.screens.finalLevel.textContent = this.level;
    this.screens.gameOver.classList.add('modal--active');
    this.updateHUD();
  }

  saveHighScore() {
    if (this.score <= this.highScore) return;
    this.highScore = this.score;
    localStorage.setItem(HIGH_SCORE_KEY, String(this.highScore));
  }

  hideAllScreens() {
    this.screens.startScreen.classList.remove('modal--active');
    this.screens.gameOver.classList.remove('modal--active');
    this.screens.levelComplete.classList.remove('modal--active');
  }

  updateHUD() {
    this.hud.level.textContent = this.level;
    this.hud.score.textContent = this.score;
    this.hud.highScore.textContent = this.highScore;
    this.hud.enemyCount.textContent = this.enemies.filter((enemy) => enemy.alive).length + this.spawnQueue.length;
    this.hud.lives.textContent = '❤️'.repeat(this.lives) || '💔';
    this.screens.pauseButton.textContent = this.mode === 'paused' ? '继续' : '暂停';
    this.screens.pauseButton.disabled = this.mode === 'start' || this.mode === 'gameOver';
  }

  draw() {
    renderGame(this.ctx, this);
  }

  loop() {
    this.update();
    this.draw();
    requestAnimationFrame(() => this.loop());
  }

  handleTouchStart(event) {
    event.preventDefault();
    if (this.mode === 'start') {
      this.startGame();
      return;
    }
    this.touchActive = true;
    this.aimFromTouch(event);
    this.playerShoot();
  }

  handleTouchMove(event) {
    event.preventDefault();
    if (!this.touchActive || this.mode !== 'playing') return;
    this.aimFromTouch(event);
    this.player?.moveForward(this.map);
  }

  aimFromTouch(event) {
    if (!this.player?.alive) return;
    const touch = event.touches[0];
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    const tx = (touch.clientX - rect.left) * scaleX;
    const ty = (touch.clientY - rect.top) * scaleY;
    this.player.dir = directionFromPointer(this.player, tx, ty);
  }
}
