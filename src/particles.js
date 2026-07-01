export class Particle {
  constructor(x, y, vx, vy, life, color, size = 3) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.life = life;
    this.maxLife = life;
    this.color = color;
    this.size = size;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vx *= 0.95;
    this.vy *= 0.95;
    this.life--;
    return this.life > 0;
  }
}

export function createExplosion(x, y, color, count) {
  const particles = [];
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1 + Math.random() * 3;
    const life = 15 + Math.random() * 20;
    particles.push(new Particle(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, life, color));
  }
  return particles;
}

export function createSpark(x, y, color) {
  const particles = [];
  for (let i = 0; i < 5; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1 + Math.random() * 2;
    particles.push(new Particle(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, 10, color, 2));
  }
  return particles;
}
