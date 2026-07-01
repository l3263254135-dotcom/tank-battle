import { CANVAS_HEIGHT, CANVAS_WIDTH, COLS, ROWS, TILE, TILE_TYPE } from './config.js';

export function renderGame(ctx, state) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.save();
  applyScreenShake(ctx, state);
  drawMap(ctx, state.map);
  drawPowerUps(ctx, state.powerUps);
  for (const enemy of state.enemies) if (enemy.alive) drawTank(ctx, enemy);
  if (state.player?.alive) drawTank(ctx, state.player);
  for (const bullet of state.bullets) if (bullet.alive) drawBullet(ctx, bullet);
  for (const particle of state.particles) drawParticle(ctx, particle);
  drawForestOverlay(ctx, state.map);
  ctx.restore();

  if (state.mode === 'paused') drawPauseOverlay(ctx);
}

function applyScreenShake(ctx, state) {
  if (state.shakeTimer <= 0) return;
  const scale = state.shakeTimer / 20;
  const sx = (Math.random() - 0.5) * state.shakeIntensity * scale;
  const sy = (Math.random() - 0.5) * state.shakeIntensity * scale;
  ctx.translate(sx, sy);
}

function drawMap(ctx, map) {
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const tile = map[row][col];
      const x = col * TILE;
      const y = row * TILE;
      if (tile === TILE_TYPE.BRICK) drawBrick(ctx, x, y);
      else if (tile === TILE_TYPE.STEEL) drawSteel(ctx, x, y);
      else if (tile === TILE_TYPE.WATER) drawWater(ctx, x, y, col, row);
      else if (tile === TILE_TYPE.FOREST) drawForestBase(ctx, x, y);
    }
  }
}

function drawBrick(ctx, x, y) {
  ctx.fillStyle = '#8B4513';
  ctx.fillRect(x, y, TILE, TILE);
  ctx.fillStyle = '#A0522D';
  ctx.fillRect(x, y, TILE - 2, TILE / 2 - 2);
  ctx.fillRect(x, y + TILE / 2, TILE - 2, TILE / 2 - 2);
  ctx.strokeStyle = '#6B3410';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
  ctx.beginPath();
  ctx.moveTo(x, y + TILE / 2);
  ctx.lineTo(x + TILE, y + TILE / 2);
  ctx.stroke();
}

function drawSteel(ctx, x, y) {
  ctx.fillStyle = '#808080';
  ctx.fillRect(x, y, TILE, TILE);
  ctx.fillStyle = '#A0A0A0';
  ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);
  ctx.fillStyle = '#707070';
  ctx.fillRect(x + 5, y + 5, TILE - 10, TILE - 10);
  ctx.fillStyle = '#606060';
  for (const [rx, ry] of [[x + 4, y + 4], [x + TILE - 7, y + 4], [x + 4, y + TILE - 7], [x + TILE - 7, y + TILE - 7]]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWater(ctx, x, y, col, row) {
  ctx.fillStyle = '#1a3a6a';
  ctx.fillRect(x, y, TILE, TILE);
  const waveOffset = (Date.now() / 500 + col + row) % (Math.PI * 2);
  ctx.strokeStyle = '#2a5aaa';
  ctx.lineWidth = 1.5;
  for (let wy = 0; wy < TILE; wy += 8) {
    ctx.beginPath();
    ctx.moveTo(x, y + wy + Math.sin(waveOffset + wy * 0.5) * 2);
    for (let wx = 0; wx <= TILE; wx += 4) {
      ctx.lineTo(x + wx, y + wy + Math.sin(waveOffset + wy * 0.5 + wx * 0.3) * 3);
    }
    ctx.stroke();
  }
}

function drawForestBase(ctx, x, y) {
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(x, y, TILE, TILE);
  ctx.fillStyle = '#0d3d0d';
  ctx.beginPath();
  ctx.arc(x + TILE / 2, y + TILE / 2, TILE / 2 - 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0b2b0b';
  ctx.beginPath();
  ctx.arc(x + TILE / 3, y + TILE / 3, TILE / 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + TILE * 2 / 3, y + TILE * 2 / 3, TILE / 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawForestOverlay(ctx, map) {
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      if (map[row][col] === TILE_TYPE.FOREST) {
        ctx.fillStyle = 'rgba(0,20,0,0.25)';
        ctx.fillRect(col * TILE, row * TILE, TILE, TILE);
      }
    }
  }
}

function drawTank(ctx, tank) {
  if (tank.spawnProtection > 0 && Math.floor(tank.spawnProtection / 5) % 2 === 0) return;
  ctx.save();
  ctx.translate(tank.x, tank.y);
  ctx.rotate(tank.dir.angle);
  const halfWidth = tank.trackWidth / 2;
  const halfHeight = tank.trackHeight / 2;

  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(-halfWidth, -halfHeight, halfWidth * 2, halfHeight / 3);
  ctx.fillRect(-halfWidth, halfHeight - halfHeight / 3, halfWidth * 2, halfHeight / 3);

  ctx.fillStyle = '#2a2a2a';
  for (let i = -halfWidth + 3; i < halfWidth; i += 6) {
    ctx.fillRect(i, -halfHeight, 2, halfHeight * 2);
  }

  ctx.fillStyle = tank.color;
  const bodyWidth = halfWidth * 1.4;
  const bodyHeight = halfHeight * 1.6;
  ctx.fillRect(-bodyWidth / 2, -bodyHeight / 2, bodyWidth, bodyHeight);

  ctx.fillStyle = tank.isPlayer ? '#33cc33' : '#cc3333';
  ctx.beginPath();
  ctx.arc(0, 0, halfWidth * 0.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#555';
  ctx.fillRect(-3, -halfHeight * 1.2, 6, halfHeight * 1.4);
  ctx.fillStyle = '#777';
  ctx.fillRect(-1.5, -halfHeight * 1.2, 3, halfHeight * 1.4);
  ctx.restore();

  if (tank.spawnProtection > 0) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(tank.x, tank.y, tank.trackWidth / 2 + 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawBullet(ctx, bullet) {
  ctx.save();
  ctx.fillStyle = bullet.isPlayer ? '#ff0' : '#f88';
  ctx.shadowColor = bullet.isPlayer ? '#ff0' : '#f44';
  ctx.shadowBlur = 6;
  ctx.beginPath();
  ctx.arc(bullet.x, bullet.y, bullet.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = bullet.isPlayer ? 'rgba(255,255,0,0.4)' : 'rgba(255,100,100,0.4)';
  ctx.beginPath();
  ctx.arc(bullet.x - bullet.dir.x * 4, bullet.y - bullet.dir.y * 4, bullet.radius * 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawParticle(ctx, particle) {
  const alpha = particle.life / particle.maxLife;
  ctx.fillStyle = colorWithAlpha(particle.color, alpha);
  ctx.beginPath();
  ctx.arc(particle.x, particle.y, particle.size * alpha, 0, Math.PI * 2);
  ctx.fill();
}

function colorWithAlpha(color, alpha) {
  if (color.startsWith('#')) return `${color}${Math.floor(alpha * 255).toString(16).padStart(2, '0')}`;
  if (color.startsWith('rgba')) return color.replace(/rgba\(([^)]+),\s*[^,)]+\)/, `rgba($1, ${alpha})`);
  if (color.startsWith('rgb')) return color.replace('rgb', 'rgba').replace(')', `, ${alpha})`);
  return color;
}

function drawPowerUps(ctx, powerUps) {
  const now = Date.now();
  for (const powerUp of powerUps) {
    if (powerUp.life <= 0) continue;
    const alpha = powerUp.life < 100 ? powerUp.life / 100 : 1;
    const pulse = Math.sin(now / 200) * 0.2 + 0.8;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(powerUp.x, powerUp.y);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = 'rgba(255,255,0,0.3)';
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#333';
    ctx.strokeStyle = '#ff0';
    ctx.lineWidth = 2;
    roundedRect(ctx, -10, -10, 20, 20, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff0';
    ctx.font = '14px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (powerUp.type === 'speed') ctx.fillText('⚡', 0, 0);
    else if (powerUp.type === 'rapid') ctx.fillText('🔥', 0, 0);
    else if (powerUp.type === 'shield') ctx.fillText('🛡', 0, -1);
    ctx.restore();

    if (powerUp.life < 150) {
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillRect(powerUp.x - 10, powerUp.y - 16, 20 * (powerUp.life / 150), 2);
    }
  }
}

function roundedRect(ctx, x, y, width, height, radius) {
  if (typeof ctx.roundRect === 'function') {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    return;
  }
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
}

function drawPauseOverlay(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.62)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = '#fff';
  ctx.font = '36px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('⏸ 暂停中', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
  ctx.font = '16px "Courier New", monospace';
  ctx.fillText('按 P 或点击按钮继续', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 40);
}
