"use strict";
// Run with: node test_game.js
const assert = require("assert");
const { createState, queueDirection, step, placeFood } = require("./script.js");

let passed = 0;
function test(name, fn) { fn(); passed++; console.log("ok - " + name); }

test("starts with a 3-long snake moving right", () => {
  const s = createState(() => 0);
  assert.strictEqual(s.snake.length, 3);
  assert.deepStrictEqual(s.snake[0], { x: 10, y: 10 });
  assert.strictEqual(s.direction, "right");
  assert.strictEqual(s.score, 0);
  assert.ok(s.alive);
});

test("food never spawns on the snake", () => {
  const s = createState(() => 0.5);
  assert.ok(!s.snake.some((p) => p.x === s.food.x && p.y === s.food.y));
  assert.strictEqual(placeFood([{ x: 0, y: 0 }], 1, () => 0), null);
});

test("moving without food keeps the same length", () => {
  const s = createState(() => 0);
  s.food = { x: 0, y: 0 };
  step(s);
  assert.deepStrictEqual(s.snake[0], { x: 11, y: 10 });
  assert.strictEqual(s.snake.length, 3);
});

test("eating food scores 10 and grows by one", () => {
  const s = createState(() => 0);
  s.food = { x: 11, y: 10 };
  step(s, () => 0);
  assert.strictEqual(s.score, 10);
  assert.strictEqual(s.snake.length, 4);
  assert.ok(s.food);
});

test("reversing direction is rejected, turning is queued", () => {
  const s = createState(() => 0);
  assert.strictEqual(queueDirection(s, "left"), false);
  assert.strictEqual(queueDirection(s, "up"), true);
  assert.strictEqual(queueDirection(s, "down"), false);
  s.food = { x: 0, y: 0 };
  step(s);
  assert.strictEqual(s.direction, "up");
  assert.deepStrictEqual(s.snake[0], { x: 10, y: 9 });
});

test("hitting a wall ends the game", () => {
  const s = createState(() => 0);
  s.snake = [{ x: 19, y: 10 }, { x: 18, y: 10 }, { x: 17, y: 10 }];
  s.food = { x: 0, y: 0 };
  step(s);
  assert.strictEqual(s.alive, false);
});

test("hitting itself ends the game", () => {
  const s = createState(() => 0);
  s.snake = [{ x: 5, y: 5 }, { x: 5, y: 6 }, { x: 6, y: 6 }, { x: 6, y: 5 }, { x: 6, y: 4 }];
  s.direction = "right";
  s.food = { x: 0, y: 0 };
  step(s);
  assert.strictEqual(s.alive, false);
});

test("moving into the vacating tail cell is allowed", () => {
  const s = createState(() => 0);
  s.snake = [{ x: 5, y: 5 }, { x: 5, y: 6 }, { x: 6, y: 6 }, { x: 6, y: 5 }];
  s.direction = "right";
  s.food = { x: 0, y: 0 };
  step(s);
  assert.ok(s.alive);
  assert.deepStrictEqual(s.snake[0], { x: 6, y: 5 });
});

console.log("\n" + passed + " tests passed");
