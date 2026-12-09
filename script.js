const board = document.getElementById('board');
const ctx = board.getContext('2d');
const nextCanvas = document.getElementById('next');
const nextCtx = nextCanvas.getContext('2d');
const scoreEl = document.getElementById('score');
const linesEl = document.getElementById('lines');
const overlay = document.getElementById('overlay');
const finalScoreEl = document.getElementById('finalScore');
const startBtn = document.getElementById('start');
const restartBtn = document.getElementById('restart');

const COLS = 10;
const ROWS = 20;
const BLOCK = 30; // pixels per cell

const SHAPES = [
  // I
  [[0, 0, 0, 0],
   [1, 1, 1, 1],
   [0, 0, 0, 0],
   [0, 0, 0, 0]],
  // J
  [[1, 0, 0],
   [1, 1, 1],
   [0, 0, 0]],
  // L
  [[0, 0, 1],
   [1, 1, 1],
   [0, 0, 0]],
  // O
  [[1, 1],
   [1, 1]],
  // S
  [[0, 1, 1],
   [1, 1, 0],
   [0, 0, 0]],
  // T
  [[0, 1, 0],
   [1, 1, 1],
   [0, 0, 0]],
  // Z
  [[1, 1, 0],
   [0, 1, 1],
   [0, 0, 0]],
];

const COLORS = [
  null,
  '#00f0f0', // I cyan
  '#0000f0', // J blue
  '#f0a000', // L orange
  '#f0f000', // O yellow
  '#00f000', // S green
  '#a000f0', // T purple
  '#f00000', // Z red
];

function createMatrix(w, h) {
  const m = [];
  while (h--) m.push(new Array(w).fill(0));
  return m;
}

function rotate(matrix) {
  const result = createMatrix(matrix[0].length, matrix.length);
  for (let y = 0; y < matrix.length; y++) {
    for (let x = 0; x < matrix[y].length; x++) {
      result[x][matrix.length - 1 - y] = matrix[y][x];
    }
  }
  return result;
}

function collide(arena, player) {
  const m = player.matrix;
  const o = player.pos;
  for (let y = 0; y < m.length; y++) {
    for (let x = 0; x < m[y].length; x++) {
      if (m[y][x] !== 0 &&
         (arena[y + o.y] === undefined ||
          arena[y + o.y][x + o.x] === undefined ||
          arena[y + o.y][x + o.x] !== 0)) {
        return true;
      }
    }
  }
  return false;
}

function merge(arena, player) {
  player.matrix.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value !== 0) {
        arena[y + player.pos.y][x + player.pos.x] = value;
      }
    });
  });
}

function arenaSweep(arena) {
  let lines = 0;
  outer: for (let y = arena.length - 1; y > 0; y--) {
    for (let x = 0; x < arena[y].length; x++) {
      if (arena[y][x] === 0) continue outer;
    }
    const row = arena.splice(y, 1)[0].fill(0);
    arena.unshift(row);
    y++;
    lines++;
  }
  return lines;
}

function drawMatrix(matrix, offset, context, scale = BLOCK) {
  if (!matrix) return;
  matrix.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value !== 0) {
        context.fillStyle = COLORS[value];
        context.fillRect((x + offset.x) * scale,
                         (y + offset.y) * scale,
                         scale - 1, scale - 1);
      }
    });
  });
}

function draw() {
  ctx.fillStyle = '#0d0d15';
  ctx.fillRect(0, 0, board.width, board.height);
  drawMatrix(arena, { x: 0, y: 0 }, ctx);
  if (player.matrix) drawMatrix(player.matrix, player.pos, ctx);
}

function drawNext() {
  nextCtx.fillStyle = '#0d0d15';
  nextCtx.fillRect(0, 0, nextCanvas.width, nextCanvas.height);
  if (!player.next) return;
  const m = SHAPES['ILJOTSZ'.indexOf(player.next)];
  const size = m[0].length;
  const offsetX = (nextCanvas.width / BLOCK - size) / 2;
  const offsetY = (nextCanvas.height / BLOCK - size) / 2;
  drawMatrix(m, { x: offsetX, y: offsetY }, nextCtx, BLOCK / 2);
}

function playerDrop() {
  player.pos.y++;
  if (collide(arena, player)) {
    player.pos.y--;
    merge(arena, player);
    playerReset();
    const cleared = arenaSweep(arena);
    if (cleared) {
      player.lines += cleared;
      player.score += cleared * 100;
    }
    updateScore();
    drawNext();
  }
  dropCounter = 0;
}

function playerMove(dir) {
  player.pos.x += dir;
  if (collide(arena, player)) {
    player.pos.x -= dir;
  }
}

function playerRotate(dir) {
  const pos = player.pos.x;
  let offset = 1;
  const old = player.matrix;
  player.matrix = rotate(player.matrix, dir);
  while (collide(arena, player)) {
    player.pos.x += offset;
    offset = -(offset + (offset > 0 ? 1 : -1));
    if (offset > old[0].length) {
      player.matrix = old;
      player.pos.x = pos;
      return;
    }
  }
}

function playerReset() {
  const pieces = 'ILJOTSZ';
  if (player.next === null) {
    player.next = pieces[Math.floor(Math.random() * pieces.length)];
  }
  const type = player.next;
  player.next = pieces[Math.floor(Math.random() * pieces.length)];
  player.matrix = SHAPES['ILJOTSZ'.indexOf(type)];
  player.pos.y = 0;
  player.pos.x = (arena[0].length / 2 | 0) -
                 (player.matrix[0].length / 2 | 0);
  if (collide(arena, player)) {
    gameOver();
  }
}

function updateScore() {
  scoreEl.innerText = player.score;
  linesEl.innerText = player.lines;
}

function gameOver() {
  gamePaused = true;
  finalScoreEl.innerText = 'Score: ' + player.score;
  overlay.classList.remove('hidden');
}

let dropCounter = 0;
let dropInterval = 1000;
let lastTime = 0;
let gamePaused = true;

const arena = createMatrix(COLS, ROWS);

const player = {
  pos: { x: 0, y: 0 },
  matrix: null,
  next: null,
  score: 0,
  lines: 0,
};

function update(time = 0) {
  if (gamePaused) return;
  const deltaTime = time - lastTime;
  lastTime = time;
  dropCounter += deltaTime;
  if (dropCounter > dropInterval) {
    playerDrop();
  }
  draw();
  requestAnimationFrame(update);
}

function startGame() {
  arena.forEach(row => row.fill(0));
  player.score = 0;
  player.lines = 0;
  player.next = null;
  dropInterval = 1000;
  gamePaused = false;
  overlay.classList.add('hidden');
  updateScore();
  playerReset();
  drawNext();
  lastTime = performance.now();
  update(lastTime);
}

document.addEventListener('keydown', event => {
  if (gamePaused) return;
  if (['ArrowLeft','ArrowRight','ArrowDown','ArrowUp',' '].includes(event.key)) event.preventDefault();
  if (event.key === 'ArrowLeft' || event.keyCode === 37) {
    playerMove(-1);
  } else if (event.key === 'ArrowRight' || event.keyCode === 39) {
    playerMove(1);
  } else if (event.key === 'ArrowDown' || event.keyCode === 40) {
    playerDrop();
  } else if (event.key === 'ArrowUp' || event.keyCode === 38) {
    playerRotate(1);
  }
});

startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);

// initial draw
draw();
drawNext();
