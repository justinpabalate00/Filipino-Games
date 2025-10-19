const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const message = document.getElementById("message");
const restartBtn = document.getElementById("restartBtn");

const WIDTH = 800;
const HEIGHT = 450;
canvas.width = WIDTH;
canvas.height = HEIGHT;

const BLOCK_SIZE = 40;
let isGameOver = false;
let score1 = 0;
let score2 = 0;
const MAX_SCORE = 5;

const player1 = {
  x: 80,
  y: HEIGHT - BLOCK_SIZE * 2,
  width: BLOCK_SIZE,
  height: BLOCK_SIZE * 2,
  color: "#1777ff",
  speed: 4,
};

const player2 = {
  x: WIDTH - 120,
  y: HEIGHT - BLOCK_SIZE * 2,
  width: BLOCK_SIZE,
  height: BLOCK_SIZE * 2,
  color: "#ff3a3a",
  speed: 4,
};

const base = {
  x: WIDTH / 2 - BLOCK_SIZE,
  y: HEIGHT / 2 - BLOCK_SIZE / 2,
  width: BLOCK_SIZE * 2,
  height: BLOCK_SIZE,
  color: "#27ae60",
};

const keys = {
  w: false, a: false, s: false, d: false,
  ArrowUp: false, ArrowLeft: false, ArrowDown: false, ArrowRight: false,
};

window.addEventListener("keydown", (e) => {
  if (e.key in keys) keys[e.key] = true;
});
window.addEventListener("keyup", (e) => {
  if (e.key in keys) keys[e.key] = false;
});

function movePlayer(player, up, left, down, right) {
  if (up && player.y > 0) player.y -= player.speed;
  if (down && player.y + player.height < HEIGHT) player.y += player.speed;
  if (left && player.x > 0) player.x -= player.speed;
  if (right && player.x + player.width < WIDTH) player.x += player.speed;
}

function isColliding(rect1, rect2) {
  return !(
    rect1.x + rect1.width < rect2.x ||
    rect1.x > rect2.x + rect2.width ||
    rect1.y + rect1.height < rect2.y ||
    rect1.y > rect2.y + rect2.height
  );
}

// Move the base to a random position
function moveBase() {
  base.x = Math.floor(Math.random() * (WIDTH - base.width - 40)) + 20;
  base.y = Math.floor(Math.random() * (HEIGHT - base.height - 40)) + 20;
}

function resetGame() {
  player1.x = 80;
  player1.y = HEIGHT - BLOCK_SIZE * 2;
  player2.x = WIDTH - 120;
  player2.y = HEIGHT - BLOCK_SIZE * 2;
  isGameOver = false;
  score1 = 0;
  score2 = 0;
  message.textContent = "Blue tries to capture the base! Red defends!";
  moveBase(); // Move base on game start
}

function drawBlockyPlayer(player) {
  ctx.fillStyle = player.color;
  ctx.fillRect(player.x, player.y, player.width, player.height);
  ctx.fillStyle = shadeColor(player.color, -20);
  ctx.fillRect(player.x + player.width - 8, player.y + 5, 8, player.height - 10);
  ctx.fillStyle = shadeColor(player.color, 20);
  ctx.fillRect(player.x + 5, player.y, player.width - 10, 8);
}

function shadeColor(color, percent) {
    let f = parseInt(color.slice(1), 16),
      t = percent < 0 ? 0 : 255,
      p = Math.abs(percent);
    let R = f >> 16,
      G = (f >> 8) & 0x00ff,
      B = f & 0x0000ff;
    let r = Math.round((t - R) * p / 100) + R;
    let g = Math.round((t - G) * p / 100) + G;
    let b = Math.round((t - B) * p / 100) + B;
    return "#" + (0x1000000 + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
  
function drawBase(base) {
  ctx.fillStyle = base.color;
  ctx.fillRect(base.x, base.y, base.width, base.height);
  ctx.fillStyle = shadeColor(base.color, 20);
  ctx.fillRect(base.x + 5, base.y, base.width - 10, 8);
  ctx.fillStyle = shadeColor(base.color, -20);
  ctx.fillRect(base.x + base.width - 8, base.y + 5, 8, base.height - 10);
}

function draw() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  drawBase(base);
  drawBlockyPlayer(player1);
  drawBlockyPlayer(player2);
}

function resetPositions() {
  player1.x = 80;
  player1.y = HEIGHT - BLOCK_SIZE * 2;
  player2.x = WIDTH - 120;
  player2.y = HEIGHT - BLOCK_SIZE * 2;
}

function update() {
  if (isGameOver) return;

  movePlayer(player1, keys.w, keys.a, keys.s, keys.d);
  movePlayer(player2, keys.ArrowUp, keys.ArrowLeft, keys.ArrowDown, keys.ArrowRight);

  // Blue captures base
  if (isColliding(player1, base)) {
    score1++;
    message.textContent = `Blue captured the base! Blue: ${score1} | Red: ${score2}`;

    resetPositions();
    moveBase(); // Move base after capture
    if (score1 >= MAX_SCORE) {
      message.textContent = "Blue wins! Game Over!";
      isGameOver = true;
    }
  }

  // Red captures base
  else if (isColliding(player2, base)) {
    score2++;
    message.textContent = `Red captured the base! Blue: ${score1} | Red: ${score2}`;
    resetPositions();
    moveBase(); // Move base after capture
    if (score2 >= MAX_SCORE) {
      message.textContent = "Red wins! Game Over!";
      isGameOver = true;
    }
  }

  // Red tags blue
  else if (isColliding(player1, player2)) {
    message.textContent = "Red tagged Blue! Game Over!";
    isGameOver = true;
  }

  draw();
  if (!isGameOver) requestAnimationFrame(update);
}

restartBtn.addEventListener("click", () => {
  resetGame();
  resetPositions();
  update();
});

resetGame();
update();