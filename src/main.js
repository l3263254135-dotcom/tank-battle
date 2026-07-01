import { TankBattleGame } from './game.js';
import { InputController } from './input.js';

const canvas = document.getElementById('game');
const input = new InputController(document);

const game = new TankBattleGame({
  canvas,
  input,
  hud: {
    level: document.getElementById('levelNum'),
    lives: document.getElementById('lives'),
    score: document.getElementById('score'),
    highScore: document.getElementById('highScore'),
    enemyCount: document.getElementById('enemyCount'),
  },
  screens: {
    startScreen: document.getElementById('startScreen'),
    startButton: document.getElementById('startButton'),
    pauseButton: document.getElementById('pauseButton'),
    restartButton: document.getElementById('restartButton'),
    gameOver: document.getElementById('gameOver'),
    gameOverRestartButton: document.getElementById('gameOverRestartButton'),
    finalScore: document.getElementById('finalScore'),
    finalHighScore: document.getElementById('finalHighScore'),
    finalLevel: document.getElementById('finalLevel'),
    levelComplete: document.getElementById('levelComplete'),
    levelMsg: document.getElementById('levelMsg'),
  },
});

game.loop();
