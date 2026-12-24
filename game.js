const canvas = document.querySelector("#game");
const ctx = canvas.getContext("2d");
const coinLabel = document.querySelector("#coin-count");
const lifeLabel = document.querySelector("#life-count");
const message = document.querySelector("#message");
const messageTitle = document.querySelector("#message-title");
const messageCopy = document.querySelector("#message-copy");
const restartButton = document.querySelector("#restart");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const WORLD_WIDTH = 3100;
const GRAVITY = 0.62;
const MOVE_SPEED = 4.1;
const JUMP_SPEED = -12.2;
const platforms = [
  { x: 0, y: 452, width: 510 },
  { x: 620, y: 452, width: 420 },
  { x: 1150, y: 452, width: 510 },
  { x: 1780, y: 452, width: 410 },
  { x: 2290, y: 452, width: 810 },
  { x: 275, y: 360, width: 120 },
  { x: 700, y: 350, width: 130 },
  { x: 900, y: 300, width: 120 },
  { x: 1280, y: 350, width: 150 },
  { x: 1510, y: 305, width: 120 },
  { x: 1880, y: 355, width: 130 },
  { x: 2080, y: 300, width: 125 },
  { x: 2430, y: 355, width: 140 },
  { x: 2630, y: 305, width: 120 }
];
const coins = [
  [190, 405], [320, 315], [455, 405], [690, 405], [750, 305],
  [950, 255], [1000, 405], [1230, 405], [1340, 305], [1570, 260],
  [1710, 405], [1935, 310], [2135, 255], [2230, 405], [2490, 305],
  [2680, 255], [2810, 405], [2920, 405]
].map(([x, y]) => ({ x, y, collected: false }));
const keys = new Set();
const touchKeys = new Set();

const player = { x: 64, y: 390, width: 28, height: 40, vx: 0, vy: 0, grounded: false };
let cameraX = 0;
let lives = 3;
let collectedCoins = 0;
let gameState = "playing";
let lastFrame = 0;
let animationFrame = 0;

function updateHud() {
  coinLabel.textContent = `${collectedCoins} / ${coins.length}`;
  lifeLabel.textContent = `${"♥ ".repeat(lives).trim()}${"♡ ".repeat(3 - lives)}`;
}

function resetGame() {
  player.x = 64;
  player.y = 390;
  player.vx = 0;
  player.vy = 0;
  player.grounded = false;
  cameraX = 0;
  lives = 3;
  collectedCoins = 0;
  coins.forEach((coin) => { coin.collected = false; });
  gameState = "playing";
  message.hidden = true;
  updateHud();
}

function finishGame(won) {
  gameState = won ? "won" : "lost";
  messageTitle.textContent = won ? "ゴール！" : "ゲームオーバー";
  messageCopy.textContent = won
    ? `コインを ${collectedCoins} 枚集めました。冒険クリア！`
    : "ライフがなくなりました。もう一度チャレンジ！";
  message.hidden = false;
  restartButton.focus();
}

function jump() {
  if (gameState === "playing" && player.grounded) {
    player.vy = JUMP_SPEED;
    player.grounded = false;
  }
}

function isPressed(...controls) {
  return controls.some((control) => keys.has(control) || touchKeys.has(control));
}

function update() {
  if (gameState !== "playing") return;

  const direction = Number(isPressed("ArrowRight", "d", "D", "right"))
    - Number(isPressed("ArrowLeft", "a", "A", "left"));
  player.vx = direction * MOVE_SPEED;
  player.x = Math.max(0, Math.min(WORLD_WIDTH - player.width, player.x + player.vx));

  const wasGrounded = player.grounded;
  const previousBottom = player.y + player.height;
  player.vy = Math.min(player.vy + GRAVITY, 14);
  player.y += player.vy;
  player.grounded = false;

  if (player.vy >= 0) {
    for (const platform of platforms) {
      const overlapsX = player.x + player.width > platform.x && player.x < platform.x + platform.width;
      if (overlapsX && previousBottom <= platform.y && player.y + player.height >= platform.y) {
        player.y = platform.y - player.height;
        player.vy = 0;
        player.grounded = true;
        break;
      }
    }
  }

  if (player.grounded && !wasGrounded && isPressed("Space", "ArrowUp", "w", "W", "jump")) jump();

  for (const coin of coins) {
    if (!coin.collected
      && player.x < coin.x + 12 && player.x + player.width > coin.x - 12
      && player.y < coin.y + 12 && player.y + player.height > coin.y - 12) {
      coin.collected = true;
      collectedCoins += 1;
      updateHud();
    }
  }

  if (player.y > HEIGHT + 80) {
    lives -= 1;
    updateHud();
    if (lives === 0) {
      finishGame(false);
    } else {
      player.x = Math.max(64, Math.floor(player.x / 620) * 620);
      player.y = 330;
      player.vy = 0;
      cameraX = Math.max(0, Math.min(WORLD_WIDTH - WIDTH, player.x - WIDTH * 0.3));
    }
  }

  cameraX += (Math.max(0, Math.min(WORLD_WIDTH - WIDTH, player.x - WIDTH * 0.35)) - cameraX) * 0.12;
  if (player.x > 2960) finishGame(true);
}

function drawSky() {
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, "#080b25");
  sky.addColorStop(0.62, "#171342");
  sky.addColorStop(1, "#34134d");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.fillStyle = "#c3fcff";
  ctx.shadowColor = "#4ceaff";
  ctx.shadowBlur = 8;
  for (let i = 0; i < 24; i += 1) {
    const starX = ((i * 157 - cameraX * 0.08) % (WIDTH + 40) + WIDTH + 40) % (WIDTH + 40) - 20;
    const starY = 25 + (i * 89) % 270;
    const size = i % 5 === 0 ? 2 : 1;
    ctx.fillRect(starX, starY, size, size);
  }
  ctx.shadowBlur = 0;

  for (let i = 0; i < 6; i += 1) {
    const hillX = ((i * 240 - cameraX * 0.32) % (WIDTH + 300) + WIDTH + 300) % (WIDTH + 300) - 150;
    ctx.fillStyle = i % 2 ? "#17143d" : "#201442";
    ctx.strokeStyle = i % 2 ? "#bd48ff" : "#39e9ff";
    ctx.lineWidth = 2;
    ctx.shadowColor = ctx.strokeStyle;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(hillX - 130, 452);
    ctx.quadraticCurveTo(hillX, 245 + (i % 2) * 35, hillX + 150, 452);
    ctx.fill();
    ctx.stroke();
  }
  ctx.shadowBlur = 0;
}

function drawWorld() {
  for (const platform of platforms) {
    const x = platform.x - cameraX;
    if (x > WIDTH || x + platform.width < 0) continue;
    ctx.fillStyle = "#171633";
    ctx.fillRect(x, platform.y, platform.width, HEIGHT - platform.y);
    ctx.fillStyle = "#23dff5";
    ctx.shadowColor = "#23dff5";
    ctx.shadowBlur = 12;
    ctx.fillRect(x, platform.y, platform.width, 8);
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#c2ffff";
    ctx.fillRect(x, platform.y, platform.width, 2);
    ctx.fillStyle = "rgba(160, 91, 255, .48)";
    for (let tile = x + 16; tile < x + platform.width; tile += 34) {
      ctx.fillRect(tile, platform.y + 24, 12, 4);
    }
  }

  for (const coin of coins) {
    if (coin.collected) continue;
    const x = coin.x - cameraX;
    if (x < -20 || x > WIDTH + 20) continue;
    const pulse = Math.sin(animationFrame * 0.08 + coin.x) * 2;
    ctx.fillStyle = "rgba(255, 48, 210, .3)";
    ctx.shadowColor = "#ff43d4";
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.arc(x, coin.y, 13 + pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#ff59d7";
    ctx.beginPath();
    ctx.ellipse(x, coin.y, 7 + pulse * 0.25, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff0ff";
    ctx.fillRect(x - 2, coin.y - 6, 2, 5);
  }

  const goalX = 2990 - cameraX;
  ctx.fillStyle = "#d7fcff";
  ctx.shadowColor = "#45edff";
  ctx.shadowBlur = 12;
  ctx.fillRect(goalX, 278, 6, 174);
  ctx.fillStyle = "#ff43d4";
  ctx.beginPath();
  ctx.moveTo(goalX + 6, 280);
  ctx.lineTo(goalX + 53, 294);
  ctx.lineTo(goalX + 6, 311);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#d7fcff";
  ctx.fillRect(goalX - 8, 448, 22, 5);
}

function drawPlayer() {
  const x = player.x - cameraX;
  const y = player.y;
  const running = Math.abs(player.vx) > 0;
  const step = running && player.grounded ? Math.sin(animationFrame * 0.28) * 3 : 0;

  ctx.fillStyle = "rgba(7, 8, 28, .55)";
  ctx.beginPath();
  ctx.ellipse(x + player.width / 2, y + player.height + 3, 17, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#18e3f5";
  ctx.shadowColor = "#20eaff";
  ctx.shadowBlur = 12;
  ctx.fillRect(x + 4, y + 14, 20, 23);
  ctx.fillStyle = "#b8fbff";
  ctx.fillRect(x + 5, y + 3, 19, 17);
  ctx.fillStyle = "#ff4dcc";
  ctx.fillRect(x + 2, y + 1, 25, 7);
  ctx.fillRect(x + 6, y - 3, 15, 6);
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#171342";
  ctx.fillRect(x + 17, y + 9, 3, 4);
  ctx.fillStyle = "#a7faff";
  ctx.fillRect(x + 3, y + 36, 10, 4 + Math.max(0, step));
  ctx.fillRect(x + 16, y + 36, 10, 4 + Math.max(0, -step));
}

function draw() {
  animationFrame += 1;
  drawSky();
  drawWorld();
  drawPlayer();
}

function frame(timestamp) {
  if (timestamp - lastFrame > 16) {
    update();
    draw();
    lastFrame = timestamp;
  }
  requestAnimationFrame(frame);
}

document.addEventListener("keydown", (event) => {
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "Space"].includes(event.code)) event.preventDefault();
  const wasJumping = isPressed("Space", "ArrowUp", "w", "W", "jump");
  keys.add(event.key);
  keys.add(event.code);
  if (!wasJumping && isPressed("Space", "ArrowUp", "w", "W", "jump")) jump();
});
document.addEventListener("keyup", (event) => {
  keys.delete(event.key);
  keys.delete(event.code);
});
window.addEventListener("blur", () => {
  keys.clear();
  touchKeys.clear();
});

document.querySelectorAll("[data-control]").forEach((button) => {
  const control = button.dataset.control;
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    touchKeys.add(control);
    if (control === "jump") jump();
  });
  const release = () => touchKeys.delete(control);
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
});

restartButton.addEventListener("click", resetGame);
updateHud();
requestAnimationFrame(frame);
