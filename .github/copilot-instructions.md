# SKYBOUND Repository Instructions

説明は日本語で表示するように。

## Project overview

This is a small dependency-free side-scrolling browser game written in plain HTML, CSS, and JavaScript. It has no build step and no package manifest.

- `index.html` defines the game shell, HUD elements, canvas, restart overlay, and touch controls.
- `style.css` provides the page layout and responsive/touch styles.
- `game.js` owns all runtime behavior: input, physics, collision, coins, lives, camera, drawing, and reset/end-state handling.
- `README.md` currently contains only a repository placeholder and does not add setup or workflow requirements.

## Running and verification

Serve the repository root with any static HTTP server, for example:

```sh
python3 -m http.server 4173
```

Then open `http://localhost:4173/`.

There are no automated build, lint, or test commands in this repository. For changed behavior, manually verify in a browser at desktop and mobile widths:

- Keyboard movement and jump controls (`←`, `→`, `A`/`D`, `Space`, `W`, `ArrowUp`)
- Touch movement and jump controls
- Coin collection and HUD updates
- Life loss/reset behavior
- Win and game-over overlays
- Restart behavior

Use the browser console to check for JavaScript errors. Changes to `index.html` element IDs or `data-control` values must remain synchronized with selectors in `game.js`.

## Architecture and coordinate system

The page is an HTML shell around a fixed 960 x 540 canvas. `game.js` uses a 3100-pixel-wide world and a camera offset for horizontal scrolling.

The main loop is `requestAnimationFrame(frame)`:

1. `update()` handles input, movement, gravity, platform collision, coin collection, death, and win/loss state.
2. `draw()` renders the sky, world/platforms, coins, goal, and player at the current camera offset.

World coordinates are measured in canvas pixels, with `cameraX` translating world positions into canvas positions. The goal is at world x 2990 and wins when the player passes x 2960.

## Key implementation conventions

- Runtime state is kept in module-level variables and objects in `game.js`; there is no framework or state library.
- `gameState` is the source of truth for whether updates run: `playing`, `won`, or `lost`.
- `platforms` and `coins` are fixed world data arrays. Coins use an object with a `collected` flag and are reset in `resetGame()`.
- Movement uses separate keyboard and pointer/touch input sets, combined through `isPressed()`.
- Movement and collision use one update pass; platform landing is detected using the player's previous bottom position, then the player is snapped onto the platform.
- UI labels are DOM elements referenced once near the top of `game.js`; update HUD text through `updateHud()` rather than writing to the label elements elsewhere.
- `restartButton` resets game state through `resetGame()` and should remain connected to the existing end-state overlay.
- Responsive CSS changes at `max-width: 600px`; canvas touch controls are hidden by default and shown by that media query.
- Keep new UI text consistent with the existing Japanese user-facing copy and English technical identifiers.
