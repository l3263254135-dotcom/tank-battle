import { DIR } from './directions.js';

export class InputController {
  constructor(documentRef = document) {
    this.keys = {};
    this.onPause = () => {};
    this.onStart = () => {};
    documentRef.addEventListener('keydown', (event) => this.handleKeyDown(event));
    documentRef.addEventListener('keyup', (event) => this.handleKeyUp(event));
  }

  handleKeyDown(event) {
    this.keys[event.key] = true;
    if (event.key === 'p' || event.key === 'P') this.onPause();
    if (event.key === 'Enter') this.onStart();
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Space'].includes(event.key)) {
      event.preventDefault();
    }
  }

  handleKeyUp(event) {
    this.keys[event.key] = false;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Space'].includes(event.key)) {
      event.preventDefault();
    }
  }

  wantsUp() { return this.keys.ArrowUp || this.keys.w || this.keys.W; }
  wantsDown() { return this.keys.ArrowDown || this.keys.s || this.keys.S; }
  wantsLeft() { return this.keys.ArrowLeft || this.keys.a || this.keys.A; }
  wantsRight() { return this.keys.ArrowRight || this.keys.d || this.keys.D; }
  wantsShoot() { return this.keys[' '] || this.keys.Space; }
}

export function directionFromPointer(player, x, y) {
  const dx = x - player.x;
  const dy = y - player.y;
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? DIR.RIGHT : DIR.LEFT;
  return dy > 0 ? DIR.DOWN : DIR.UP;
}
