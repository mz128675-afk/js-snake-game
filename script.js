"use strict";

// Pure game logic (also exported for Node tests in test_game.js).
const GRID = 20;
const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};
const OPPOSITE = { up: "down", down: "up", left: "right", right: "left" };

function placeFood(snake, grid, rng) {
  const free = [];
  for (let y = 0; y < grid; y++) {
    for (let x = 0; x < grid; x++) {
      if (!snake.some((part) => part.x === x && part.y === y)) free.push({ x, y });
    }
  }
  if (!free.length) return null;
  const random = typeof rng === "function" ? rng : Math.random;
  return free[Math.min(free.length - 1, Math.floor(random() * free.length))];
}

function createState(rng) {
  const snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
  return {
    grid: GRID,
    snake,
    direction: "right",
    queue: [],
    food: placeFood(snake, GRID, rng),
    score: 0,
    alive: true,
    won: false,
  };
}

function queueDirection(state, name) {
  if (!DIRECTIONS[name] || !state.alive) return false;
  const last = state.queue.length ? state.queue[state.queue.length - 1] : state.direction;
  if (name === last || name === OPPOSITE[last] || state.queue.length >= 2) return false;
  state.queue.push(name);
  return true;
}

function step(state, rng) {
  if (!state.alive) return state;
  if (state.queue.length) state.direction = state.queue.shift();
  const move = DIRECTIONS[state.direction];
  const head = { x: state.snake[0].x + move.x, y: state.snake[0].y + move.y };

  if (head.x < 0 || head.y < 0 || head.x >= state.grid || head.y >= state.grid) {
    state.alive = false;
    return state;
  }
  const eating = state.food && head.x === state.food.x && head.y === state.food.y;
  const bodyToCheck = eating ? state.snake : state.snake.slice(0, -1);
  if (bodyToCheck.some((part) => part.x === head.x && part.y === head.y)) {
    state.alive = false;
    return state;
  }
  state.snake.unshift(head);
  if (eating) {
    state.score += 10;
    state.food = placeFood(state.snake, state.grid, rng);
    if (!state.food) { state.alive = false; state.won = true; }
  } else {
    state.snake.pop();
  }
  return state;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { GRID, DIRECTIONS, OPPOSITE, placeFood, createState, queueDirection, step };
}

// Page wiring (browser only).
if (typeof document !== "undefined") {
  const canvas = document.getElementById("board");
  const ctx = canvas.getContext("2d");
  const scoreEl = document.getElementById("score");
  const bestEl = document.getElementById("best");
  const lengthEl = document.getElementById("length");
  const statusEl = document.getElementById("status");
  const overlay = document.getElementById("overlay");
  const overlayText = document.getElementById("overlayText");
  const startBtn = document.getElementById("startBtn");
  const pauseBtn = document.getElementById("pauseBtn");
  const restartBtn = document.getElementById("restartBtn");
  const speedEl = document.getElementById("speed");
  const CELL = canvas.width / GRID;
  const BEST_KEY = "js-snake-game-best";

  let state = createState();
  let timer = null;
  let best = 0;
  try { best = Number(localStorage.getItem(BEST_KEY)) || 0; } catch (e) { best = 0; }

  function draw() {
    ctx.fillStyle = "#071f12";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "rgba(134, 239, 172, 0.08)";
    for (let i = 1; i < GRID; i++) {
      ctx.beginPath(); ctx.moveTo(i * CELL, 0); ctx.lineTo(i * CELL, canvas.height); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * CELL); ctx.lineTo(canvas.width, i * CELL); ctx.stroke();
    }
    if (state.food) {
      ctx.font = CELL + "px serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🍎", state.food.x * CELL + CELL / 2, state.food.y * CELL + CELL / 2 + 1);
    }
    state.snake.forEach((part, index) => {
      ctx.fillStyle = index === 0 ? "#4ade80" : "#22c55e";
      ctx.beginPath();
      ctx.roundRect(part.x * CELL + 1.5, part.y * CELL + 1.5, CELL - 3, CELL - 3, 5);
      ctx.fill();
    });
    scoreEl.textContent = state.score;
    bestEl.textContent = Math.max(best, state.score);
    lengthEl.textContent = state.snake.length;
  }

  function showOverlay(text) { overlayText.textContent = text; overlay.classList.remove("hidden"); }
  function hideOverlay() { overlay.classList.add("hidden"); }
  function intervalMs() { return Math.max(65, Number(speedEl.value) - Math.floor(state.score / 50) * 8); }

  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
  function startTimer() {
    stopTimer();
    timer = setInterval(tick, intervalMs());
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    pauseBtn.textContent = "⏸ Pause";
    hideOverlay();
  }

  function gameOver() {
    stopTimer();
    if (state.score > best) {
      best = state.score;
      try { localStorage.setItem(BEST_KEY, String(best)); } catch (e) {}
    }
    const message = state.won ? "You filled the whole board — you win! 🏆" : "Game over! Score: " + state.score;
    statusEl.textContent = message + " Press Restart to play again.";
    showOverlay(message);
    startBtn.disabled = false;
    startBtn.textContent = "▶ Play again";
    pauseBtn.disabled = true;
    draw();
  }

  function tick() {
    const before = state.score;
    step(state);
    if (!state.alive) { gameOver(); return; }
    if (state.score !== before) {
      statusEl.textContent = "Yum! +10 points. Score: " + state.score;
      startTimer(); // apply the slightly faster speed
    }
    draw();
  }

  function reset() {
    stopTimer();
    state = createState();
    startBtn.disabled = false;
    startBtn.textContent = "▶ Start";
    pauseBtn.disabled = true;
    pauseBtn.textContent = "⏸ Pause";
    statusEl.textContent = "Ready when you are.";
    showOverlay("Press Start or an arrow key to play");
    draw();
  }

  function start() {
    if (!state.alive) state = createState();
    statusEl.textContent = "Good luck! Use the arrow keys to steer.";
    draw();
    startTimer();
  }

  function togglePause() {
    if (timer) {
      stopTimer();
      pauseBtn.textContent = "▶ Resume";
      statusEl.textContent = "Paused.";
      showOverlay("Paused — press Resume or Space");
    } else if (state.alive) {
      statusEl.textContent = "Back to it!";
      startTimer();
    }
  }

  function steer(name) {
    if (!state.alive) return;
    if (!timer && pauseBtn.textContent.indexOf("Resume") === -1) start();
    queueDirection(state, name);
  }

  startBtn.addEventListener("click", start);
  pauseBtn.addEventListener("click", togglePause);
  restartBtn.addEventListener("click", reset);
  speedEl.addEventListener("change", () => { if (timer) startTimer(); });
  document.querySelectorAll("[data-dir]").forEach((button) => {
    button.addEventListener("click", () => steer(button.dataset.dir));
  });

  const KEYS = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right", W: "up", S: "down", A: "left", D: "right" };
  document.addEventListener("keydown", (event) => {
    if (event.key === " ") { event.preventDefault(); if (!pauseBtn.disabled) togglePause(); return; }
    const name = KEYS[event.key];
    if (name) { event.preventDefault(); steer(name); }
  });

  let touchStart = null;
  canvas.addEventListener("touchstart", (event) => {
    touchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  }, { passive: true });
  canvas.addEventListener("touchend", (event) => {
    if (!touchStart) return;
    const dx = event.changedTouches[0].clientX - touchStart.x;
    const dy = event.changedTouches[0].clientY - touchStart.y;
    touchStart = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    steer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
  }, { passive: true });

  draw();
}
