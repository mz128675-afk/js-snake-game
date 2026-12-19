# Snake Game

Classic Snake on a 20×20 canvas board — eat the apples 🍎, grow longer, and do not hit the walls or yourself. HTML, CSS and vanilla JavaScript, no libraries and no build step.

**Live demo:** https://mz128675-afk.github.io/js-snake-game/

## Features

- **Steer your way** — Arrow keys or `W` `A` `S` `D`, on-screen direction buttons, or swipe on the board on touch screens. Pressing an arrow key also starts the game.
- **Scoreboard** — Score (+10 per apple), snake length, and your **best score saved in `localStorage`**, so it survives a refresh.
- **Speed levels** — Slow, Normal (default) or Fast, and the snake gradually speeds up as your score climbs.
- **Pause & restart** — `Space` or the Pause button pauses/resumes; Restart starts a fresh snake. Game over shows your final score with a Play again button.
- **Fair rules** — you cannot reverse straight into yourself (turns are queued, so fast double-turns work), food never spawns on the snake, and moving into the cell your tail is leaving is allowed. Fill the whole board and you win 🏆.
- **Responsive + accessible** — the board scales to phone screens and game events are announced to screen readers.

## Tech used

- HTML5 canvas, CSS3 and vanilla JavaScript — no libraries, no build step
- `localStorage` for the saved best score

## How to run

Open `index.html` in any browser — no server or internet needed.

To check the game logic: `node test_game.js`

## Files

| File | What it is |
| --- | --- |
| `index.html` | Page structure — scoreboard, canvas board, controls, direction buttons |
| `style.css` | Dark green theme, board overlay, responsive layout |
| `script.js` | Game logic (pure helpers exported for tests) + page wiring |
| `test_game.js` | Node tests for movement, eating, turning, wall/self collisions and the tail rule |
| `README.md` | This file |

Built by Mirza Zubair as part of a daily portfolio project series (Project #33).
