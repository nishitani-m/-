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
  sky.addColorStop(0, "#3455a4");
  sky.addColorStop(0.62, "#efa66b");
  sky.addColorStop(1, "#f78d64");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const sunX = 700 - cameraX * 0.04;
  const sunY = 244;
  ctx.fillStyle = "#ffd166";
  for (const [offset, width] of [[0, 32], [8, 48], [16, 64], [24, 72], [32, 72], [40, 64], [48, 48], [56, 32]]) {
    ctx.fillRect(sunX + (72 - width) / 2, sunY + offset, width, 8);
  }
  ctx.fillStyle = "#efa66b";
  ctx.fillRect(sunX + 4, sunY + 44, 64, 4);
  ctx.fillRect(sunX + 12, sunY + 56, 48, 4);

  ctx.fillStyle = "rgba(255, 248, 222, .82)";
  for (let i = 0; i < 7; i += 1) {
    const cloudX = ((i * 183 - cameraX * 0.18) % (WIDTH + 180) + WIDTH + 180) % (WIDTH + 180) - 90;
    const cloudY = 65 + (i % 3) * 58;
    ctx.beginPath();
    ctx.ellipse(cloudX, cloudY, 34, 13, 0, 0, Math.PI * 2);
    ctx.ellipse(cloudX + 24, cloudY - 7, 23, 17, 0, 0, Math.PI * 2);
    ctx.ellipse(cloudX + 45, cloudY, 29, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 6; i += 1) {
    const hillX = ((i * 240 - cameraX * 0.32) % (WIDTH + 300) + WIDTH + 300) % (WIDTH + 300) - 150;
    ctx.fillStyle = i % 2 ? "#338b79" : "#287765";
    ctx.beginPath();
    ctx.moveTo(hillX - 130, 452);
    ctx.quadraticCurveTo(hillX, 245 + (i % 2) * 35, hillX + 150, 452);
    ctx.fill();
  }
}

function drawWorld() {
  for (const platform of platforms) {
    const x = platform.x - cameraX;
    if (x > WIDTH || x + platform.width < 0) continue;
    ctx.fillStyle = "#ad7448";
    ctx.fillRect(x, platform.y, platform.width, HEIGHT - platform.y);
    ctx.fillStyle = "#55b96e";
    ctx.fillRect(x, platform.y, platform.width, 10);
    ctx.fillStyle = "#83dc83";
    ctx.fillRect(x, platform.y, platform.width, 3);
    ctx.fillStyle = "rgba(87, 49, 39, .2)";
    for (let tile = x + 16; tile < x + platform.width; tile += 34) {
      ctx.fillRect(tile, platform.y + 24, 12, 4);
    }
  }

  for (const coin of coins) {
    if (coin.collected) continue;
    const x = coin.x - cameraX;
    if (x < -20 || x > WIDTH + 20) continue;
    const pulse = Math.sin(animationFrame * 0.08 + coin.x) * 2;
    ctx.fillStyle = "rgba(255, 193, 64, .25)";
    ctx.beginPath();
    ctx.arc(x, coin.y, 13 + pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffd45c";
    ctx.beginPath();
    ctx.ellipse(x, coin.y, 7 + pulse * 0.25, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff0a8";
    ctx.fillRect(x - 2, coin.y - 6, 2, 5);
  }

  const goalX = 2990 - cameraX;
  ctx.fillStyle = "#fff3ce";
  ctx.fillRect(goalX, 278, 6, 174);
  ctx.fillStyle = "#ff7287";
  ctx.beginPath();
  ctx.moveTo(goalX + 6, 280);
  ctx.lineTo(goalX + 53, 294);
  ctx.lineTo(goalX + 6, 311);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#fff3ce";
  ctx.fillRect(goalX - 8, 448, 22, 5);
}

function drawPlayer() {
  const x = player.x - cameraX;
  const y = player.y;
  const running = Math.abs(player.vx) > 0;
  const step = running && player.grounded ? Math.sin(animationFrame * 0.28) * 3 : 0;

  ctx.fillStyle = "rgba(24, 47, 76, .16)";
  ctx.beginPath();
  ctx.ellipse(x + player.width / 2, y + player.height + 3, 17, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f5a45d";
  ctx.fillRect(x + 4, y + 14, 20, 23);
  ctx.fillStyle = "#ffcf81";
  ctx.fillRect(x + 5, y + 3, 19, 17);
  ctx.fillStyle = "#e87469";
  ctx.fillRect(x + 2, y + 1, 25, 7);
  ctx.fillRect(x + 6, y - 3, 15, 6);
  ctx.fillStyle = "#283657";
  ctx.fillRect(x + 17, y + 9, 3, 4);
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
