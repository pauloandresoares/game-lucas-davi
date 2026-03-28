# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running the Game

This is a vanilla JS browser game with no build system. Open `index.html` directly in a browser:

```bash
# Any static file server works, e.g.:
python3 -m http.server 8080
# then open http://localhost:8080
```

There are no tests, no linter, no package.json, and no compilation step.

## Architecture

The game is a retro 2D platformer ("Lucas & Davi Bros") split across six plain JS files loaded in order via `index.html`:

| File | Responsibility |
|------|----------------|
| `audio.js` | `SoundFX` object — Web Audio API synth for all sound effects and BGM |
| `sprites.js` | `Sprites` object — procedurally draws all game art onto an off-screen canvas atlas, then extracts named `Image` objects via `Sprites.images[name]` |
| `level.js` | `TILE_SIZE` constant, `RAW_LEVEL_MAP`/`LEVEL_EXTENSION` ASCII map strings, `Level` class that parses them into `grid[][]` and `entities[]` |
| `entities.js` | All entity classes: `Entity` (base), `Player`, `Enemy`, `Coin`, `Powerup`, `HealItem`, `Rock`, `MovingPlatform`, `GoalMarker`, `Particle` |
| `engine.js` | `Input`, `Camera`, `Physics` classes |
| `main.js` | Game loop, state machine, HUD, settings, wires everything together |

There are no modules or imports — all classes/objects are global.

## Game State Machine

`gameState` in `main.js` drives everything:

```
START → CHAR_SELECT → LEVEL_INTRO → PLAYING → WIN / GAMEOVER
                                                   ↓
                                              CHAR_SELECT (restart)
```

Pause is handled by `isSettingsOpen()` check inside the `update()` loop rather than a separate state.

## Level Format

Levels are defined as ASCII string arrays in `level.js`. `RAW_LEVEL_MAP` is concatenated with `LEVEL_EXTENSION` to form the full level. Map characters:

- `g`/`d`/`b`/`h` — solid tiles (grass, dirt, brick, hard)
- `c` — coin, `w` — walking enemy, `f` — flying enemy
- `p` — shield powerup, `B`/`C`/`R` — heal items
- `o` — throwable rock, `m` — moving platform (span consecutive `m`s)
- `F` — goal flag, `#` — cloud decor, `*` — bush decor

The `Level.parseLevel()` method converts map characters into `this.grid[][]` (tile chars only) and `this.entities[]` (spawn descriptors). `buildLevelLayer()` in `main.js` pre-renders solid tiles to an off-screen canvas for efficient drawing.

## Sprite System

`Sprites.init()` paints pixel art onto a 1024×1024 atlas canvas using `drawStrMatrix()` (palette-keyed ASCII pixel matrices), then `Sprites.extract(x, y, w, h, name)` slices each sprite into a named `Image`. Sprites are not loaded from files — they are entirely generated at runtime. All sprite names follow patterns like `player_idle1`, `player_walk3`, `davi_jump1`, `enemy_walk1`, `coin_3`, `tile_grass`, etc.

`player_assets.js` contains the large pixel-art matrix definitions for Lucas and Davi's animation frames (fed into `Sprites.generatePlayer()` / `Sprites.generateDavi()`).

## Physics

`Physics.moveEntity()` does separate X then Y collision passes against the tile grid. `Physics.isSolid()` checks if a tile char is in `['g','d','b','h']`. AABB collision between entities is done in `main.js`'s `update()` loop via `Physics.checkAABB()`.

`Player` has arcade-feel constants: coyote time, jump buffering, variable gravity (fast fall + jump cut), wall sliding/jumping, double jump, squash & stretch via `scaleX`/`scaleY`.

## Settings

Settings (resolution, volume, fullscreen, scanlines, pixel smoothing) are persisted to `localStorage` under key `lucas-davi-adventure-settings`. `applyResolution()` also resizes the camera and triggers `resizeViewport()`, which CSS-scales the canvas to fit the window.
