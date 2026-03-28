# Retro Platformer Project Overview

A classic retro-style platformer game built with Vanilla JavaScript and HTML5 Canvas. The project features a custom physics engine, procedural sprite generation, and synthesized audio.

## Project Structure

- `index.html`: The entry point. Sets up the game canvas, UI layers (HUD, Start, Game Over, Win screens), and loads all script files.
- `main.js`: Contains the core game loop (`update` and `draw`), state management (`START`, `PLAYING`, `GAMEOVER`, `WIN`), and high-level rendering logic including parallax backgrounds.
- `engine.js`: Implements foundational game systems:
    - `Input`: Handles keyboard events for movement and actions.
    - `Camera`: Manages the view window with smooth entity following and map clamping.
    - `Physics`: Implements AABB collision detection and tile-based collision resolution.
- `entities.js`: Defines the game objects:
    - `Player`: Complex movement logic including coyote time, jump buffering, and power-up states.
    - `Enemy`: Walking and flying enemy behaviors.
    - `Coin` & `Powerup`: Collectible items.
    - `Particle`: Simple visual effects for feedback.
- `level.js`: Contains the ASCII-based `LEVEL_MAP` and the `Level` class for parsing tiles and entities.
- `sprites.js`: Procedurally generates game assets by drawing pixel matrices to internal canvases. Includes a utility to download the generated spritesheet.
- `audio.js`: Synthesizes all sound effects and background music (BGM) using the Web Audio API.
- `style.css`: Provides the layout and retro-themed styling for the UI.

## Technologies

- **Language:** Vanilla JavaScript (ES6+)
- **Rendering:** HTML5 Canvas API
- **Audio:** Web Audio API
- **Styling:** CSS3 with "Press Start 2P" Google Font
- **Assets:** Procedurally generated in-code (no external image files required except for `assets/player.png` placeholder).

## Building and Running

### Development
This project does not require a build step. You can run it directly in a modern web browser.

1.  Open `index.html` in your browser.
2.  **Recommended:** Use a local development server to avoid potential CORS issues and for live-reloading:
    ```bash
    # Using Node.js (npx)
    npx serve .
    
    # Using Python
    python3 -m http.server
    ```

### Controls
- **Arrows / A D:** Move
- **Z / Space / W / Up:** Jump (supports double jump and wall jump)
- **X / Shift:** Sprint
- **C / Ctrl:** Punch, grab rock, throw held rock
- **Gamepad A / B:** Jump
- **Gamepad Y / LB:** Punch, grab rock, throw held rock
- **Enter:** Start/Restart game

## Development Conventions

- **Modular Logic:** Logic is separated into functional files (engine, entities, level). Maintain this separation when adding new features.
- **Game Feel:** The `Player` class in `entities.js` includes several "game feel" parameters (acceleration, friction, coyote time). Adjust these to fine-tune movement.
- **ASCII Maps:** Levels are defined in `level.js` using a character-based grid. Adding new tile types requires updating the `LEVEL_MAP` legend and the `parseLevel` method.
- **Procedural Assets:** New sprites should be defined in `sprites.js` using the `drawStrMatrix` utility to keep the project self-contained and retro-consistent.
- **Audio Synthesis:** Avoid adding external MP3/WAV files. Use the `SoundFX` object in `audio.js` to synthesize new sounds.

## TODOs / Future Enhancements
- [ ] Implement multiple levels and level transitions.
- [ ] Add more enemy varieties and boss encounters.
- [ ] Implement a level editor.
- [ ] Save high scores to local storage.
