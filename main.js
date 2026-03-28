const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const gameContainer = document.getElementById('game-container');
const settingsOverlay = document.getElementById('settings-overlay');
const settingsPanel = document.getElementById('settings-panel');
const settingsTitle = document.getElementById('settings-title');
const scoreVal = document.getElementById('scoreVal');
const coinsVal = document.getElementById('coinsVal');
const livesVal = document.getElementById('livesVal');
const resolutionSelect = document.getElementById('resolution-select');
const fullscreenToggle = document.getElementById('fullscreen-toggle');
const volumeRange = document.getElementById('volume-range');
const scanlinesToggle = document.getElementById('scanlines-toggle');
const smoothingToggle = document.getElementById('smoothing-toggle');
const startGameBtn = document.getElementById('start-game-btn');
const openOptionsBtn = document.getElementById('open-options-btn');
const titlePressStart = document.getElementById('title-press-start');
const titleMenuPanel = document.getElementById('title-menu-panel');
const titleLucasSprite = document.getElementById('title-lucas-sprite');
const titleDaviSprite = document.getElementById('title-davi-sprite');
const titleCoinA = document.getElementById('title-coin-a');
const titleCoinB = document.getElementById('title-coin-b');
const titleCoinC = document.getElementById('title-coin-c');
const titleBush = document.getElementById('title-bush');
const titleCloudA = document.getElementById('title-cloud-a');
const titleCloudB = document.getElementById('title-cloud-b');
const titleCloudC = document.getElementById('title-cloud-c');
const titleCloudD = document.getElementById('title-cloud-d');
const titleStagePlatform = document.getElementById('title-stage-platform');
const resumeGameBtn = document.getElementById('resume-game-btn');
const returnTitleBtn = document.getElementById('return-title-btn');

const input = new Input();
const camera = new Camera(canvas.width, canvas.height);

const SETTINGS_KEY = 'lucas-davi-adventure-settings';
const DEFAULT_SETTINGS = {
    resolution: '800x480',
    fullscreen: false,
    volume: 70,
    scanlines: false,
    smoothing: false
};
const RESOLUTION_PRESETS = {
    '640x360': { width: 640, height: 360 },
    '800x480': { width: 800, height: 480 },
    '960x540': { width: 960, height: 540 },
    '1280x720': { width: 1280, height: 720 }
};

let level;
let physics;
let player;
let entities = [];
let particles = [];
let goalMarker = null;
let levelLayerCanvas = null;
let groundPatternCanvas = null;
let groundPattern = null;
const MAX_LIVES = 3;

let score = 0;
let coins = 0;
let lives = MAX_LIVES;

let gameState = 'START'; 
let lastTime = 0;
let settingsContext = 'start';
let titleMenuOpen = false;
let titleMenuSelection = 'start';
let titleRunnerTime = 0;
let titleLucasFrameIndex = -1;
let titleDaviFrameIndex = -1;
let titleCoinFrameIndex = -1;

let selectedChar = 'lucas';
let settings = loadSettings();

function loadSettings() {
    try {
        const raw = localStorage.getItem(SETTINGS_KEY);
        if (!raw) return { ...DEFAULT_SETTINGS };

        const parsed = JSON.parse(raw);
        const resolution = RESOLUTION_PRESETS[parsed.resolution] ? parsed.resolution : DEFAULT_SETTINGS.resolution;
        return {
            resolution,
            fullscreen: Boolean(parsed.fullscreen),
            volume: Number.isFinite(parsed.volume) ? Math.max(0, Math.min(100, parsed.volume)) : DEFAULT_SETTINGS.volume,
            scanlines: Boolean(parsed.scanlines),
            smoothing: Boolean(parsed.smoothing)
        };
    } catch (e) {
        console.warn('Failed to load settings, using defaults.', e);
        return { ...DEFAULT_SETTINGS };
    }
}

function saveSettings() {
    try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (e) {
        console.warn('Failed to save settings.', e);
    }
}

function applyResolution(resolutionKey) {
    const preset = RESOLUTION_PRESETS[resolutionKey] || RESOLUTION_PRESETS[DEFAULT_SETTINGS.resolution];

    settings.resolution = resolutionKey in RESOLUTION_PRESETS ? resolutionKey : DEFAULT_SETTINGS.resolution;
    canvas.width = preset.width;
    canvas.height = preset.height;
    camera.w = preset.width;
    camera.h = preset.height;
    camera.renderOffsetY = Math.round(Math.max(0, canvas.height - 480) * 0.35);
    resizeViewport();
}

function applyVolume(volume) {
    settings.volume = Math.max(0, Math.min(100, volume));
    SoundFX.setVolume(settings.volume / 100);
}

function applyScanlines(enabled) {
    settings.scanlines = enabled;
    gameContainer.classList.toggle('scanlines-on', enabled);
}

function applySmoothing(enabled) {
    settings.smoothing = enabled;
    ctx.imageSmoothingEnabled = enabled;
    canvas.style.imageRendering = enabled ? 'auto' : 'pixelated';
}

async function applyFullscreen(enabled) {
    settings.fullscreen = enabled;

    if (enabled) {
        if (!document.fullscreenElement) {
            try {
                await gameContainer.requestFullscreen();
            } catch (e) {
                settings.fullscreen = false;
                fullscreenToggle.checked = false;
                console.warn('Fullscreen request failed.', e);
            }
        }
    } else if (document.fullscreenElement) {
        try {
            await document.exitFullscreen();
        } catch (e) {
            console.warn('Exiting fullscreen failed.', e);
        }
    }
}

function resizeViewport() {
    const padding = 32;
    const maxWidth = Math.max(320, window.innerWidth - padding);
    const maxHeight = Math.max(240, window.innerHeight - padding);
    const scale = Math.min(maxWidth / canvas.width, maxHeight / canvas.height);
    const width = Math.floor(canvas.width * scale);
    const height = Math.floor(canvas.height * scale);

    gameContainer.style.width = `${width}px`;
    gameContainer.style.height = `${height}px`;
}

function toggleSettings(forceOpen) {
    const shouldOpen = typeof forceOpen === 'boolean' ? forceOpen : settingsPanel.classList.contains('hidden');
    const wasOpen = !settingsPanel.classList.contains('hidden');
    settingsOverlay.classList.toggle('hidden', !shouldOpen);
    settingsPanel.classList.toggle('hidden', !shouldOpen);
    resumeGameBtn.classList.toggle('hidden', settingsContext !== 'pause');
    returnTitleBtn.classList.toggle('hidden', settingsContext !== 'pause');

    if (shouldOpen && !wasOpen) {
        settingsPanel.classList.remove('panel-pixel-opening');
        void settingsPanel.offsetWidth;
        settingsPanel.classList.add('panel-pixel-opening');
    } else if (!shouldOpen) {
        settingsPanel.classList.remove('panel-pixel-opening');
    }
}

function isSettingsOpen() {
    return !settingsPanel.classList.contains('hidden');
}

function showScreen(screenId) {
    ['screen-start', 'screen-char-select', 'screen-gameover', 'screen-win'].forEach((id) => {
        document.getElementById(id).classList.toggle('hidden', id !== screenId);
    });
}

function returnToTitle() {
    SoundFX.stopBGM();
    toggleSettings(false);
    document.getElementById('hud').classList.add('hidden');
    document.getElementById('level-intro').classList.add('hidden');
    document.getElementById('level-intro').classList.remove('animate');
    score = 0;
    coins = 0;
    lives = MAX_LIVES;
    level = undefined;
    physics = undefined;
    player = undefined;
    entities = [];
    particles = [];
    goalMarker = null;
    camera.x = 0;
    camera.y = 0;
    updateHUD();
    showScreen('screen-start');
    gameState = 'START';
    setTitleMenuOpen(false);
}

function beginCharacterSelect() {
    showScreen('screen-char-select');
    gameState = 'CHAR_SELECT';
    SoundFX.playTone(660, 'square', 0.1);
}

function updateTitleMenuUI() {
    titlePressStart.classList.toggle('hidden', titleMenuOpen);
    titleMenuPanel.classList.toggle('hidden', !titleMenuOpen);
    startGameBtn.classList.toggle('selected', titleMenuSelection === 'start');
    openOptionsBtn.classList.toggle('selected', titleMenuSelection === 'options');
}

function setTitleMenuOpen(open) {
    const wasOpen = titleMenuOpen;
    titleMenuOpen = open;
    if (!open) {
        titleMenuSelection = 'start';
    }
    updateTitleMenuUI();

    if (open && !wasOpen) {
        titleMenuPanel.classList.remove('start-card-opening');
        void titleMenuPanel.offsetWidth;
        titleMenuPanel.classList.add('start-card-opening');
    } else if (!open) {
        titleMenuPanel.classList.remove('start-card-opening');
    }
}

function activateTitleSelection() {
    if (titleMenuSelection === 'start') {
        beginCharacterSelect();
    } else {
        openStartOptions();
    }
}

function setTitleMenuSelection(selection) {
    if (titleMenuSelection === selection) return;
    titleMenuSelection = selection;
    updateTitleMenuUI();
    SoundFX.playTone(titleMenuSelection === 'start' ? 540 : 680, 'square', 0.05);
}

function navigateTitleMenu(direction) {
    const nextSelection = direction < 0 ? 'start' : 'options';
    setTitleMenuSelection(nextSelection);
}

function handleTitleAdvance() {
    if (isSettingsOpen() || gameState !== 'START') return;

    if (!titleMenuOpen) {
        setTitleMenuOpen(true);
        SoundFX.playTone(740, 'square', 0.08);
        return;
    }

    activateTitleSelection();
}

function buildTitleStagePlatform() {
    if (!titleStagePlatform || !Sprites.ready) return;
    titleStagePlatform.innerHTML = '';

    const columns = 8;
    const tileNames = [];
    for (let index = 0; index < columns; index++) tileNames.push('tile_grass');
    for (let index = 0; index < columns; index++) tileNames.push('tile_dirt');

    tileNames.forEach((name, index) => {
        const tile = document.createElement('img');
        tile.src = Sprites.images[name].src;
        tile.alt = '';
        tile.className = 'title-stage-tile';
        tile.style.left = `${(index % columns) * 32}px`;
        tile.style.top = `${index < columns ? 0 : 32}px`;
        titleStagePlatform.appendChild(tile);
    });
}

function openStartOptions() {
    settingsContext = 'start';
    settingsTitle.innerText = 'OPTIONS';
    toggleSettings(true);
}

function openPauseMenu() {
    settingsContext = 'pause';
    settingsTitle.innerText = 'PAUSE';
    toggleSettings(true);
}

function selectChar(char) {
    selectedChar = char;
    document.getElementById('opt-lucas').classList.remove('active');
    document.getElementById('opt-davi').classList.remove('active');
    document.getElementById('opt-' + char).classList.add('active');
    
    // Play a distinct select sound
    const freq = char === 'lucas' ? 440 : 523; // A4 for Lucas, C5 for Davi
    SoundFX.playTone(freq, 'square', 0.1); 
}

function init() {
    resolutionSelect.value = settings.resolution;
    fullscreenToggle.checked = settings.fullscreen;
    volumeRange.value = settings.volume;
    scanlinesToggle.checked = settings.scanlines;
    smoothingToggle.checked = settings.smoothing;
    applyResolution(settings.resolution);
    applyVolume(settings.volume);
    applyScanlines(settings.scanlines);
    applySmoothing(settings.smoothing);
    saveSettings();
    updateHUD();
    buildGroundPattern();
    setTitleMenuOpen(false);
    requestAnimationFrame(loop);
}

function buildGroundPattern() {
    groundPatternCanvas = document.createElement('canvas');
    groundPatternCanvas.width = 40;
    groundPatternCanvas.height = 40;

    const patternCtx = groundPatternCanvas.getContext('2d');
    patternCtx.clearRect(0, 0, 40, 40);
    patternCtx.fillStyle = 'rgba(71, 42, 22, 0.45)';
    patternCtx.fillRect(8, 8, 4, 4);
    patternCtx.fillRect(24, 20, 4, 4);
    groundPattern = ctx.createPattern(groundPatternCanvas, 'repeat');
}

function buildLevelLayer() {
    if (!level || !Sprites.ready) return;

    levelLayerCanvas = document.createElement('canvas');
    levelLayerCanvas.width = level.width;
    levelLayerCanvas.height = level.height;
    const layerCtx = levelLayerCanvas.getContext('2d');

    const tileMap = {
        'g': 'tile_grass',
        'd': 'tile_dirt',
        'b': 'tile_brick',
        'h': 'tile_hard'
    };

    for (let y = 0; y < level.grid.length; y++) {
        for (let x = 0; x < level.grid[y].length; x++) {
            const char = level.grid[y][x];
            const spriteName = tileMap[char];
            if (!spriteName) continue;

            const img = Sprites.images[spriteName];
            if (img) {
                layerCtx.drawImage(img, x * TILE_SIZE, y * TILE_SIZE);
            }
        }
    }
}

function isNearCamera(entity, margin = 96) {
    const screenOffsetY = camera.renderOffsetY || 0;
    const width = entity.w ?? 4;
    const height = entity.h ?? 4;
    const left = entity.x - camera.x;
    const top = entity.y - camera.y + screenOffsetY;
    return (
        left + width >= -margin &&
        left <= canvas.width + margin &&
        top + height >= -margin &&
        top <= canvas.height + margin
    );
}

function resetLevel() {
    try {
        level = new Level();
        physics = new Physics(level);
        player = new Player(100, 100, selectedChar);
        entities = [...level.entities.map(e => {
            if (e.type === 'coin') return new Coin(e.x, e.y);
            if (e.type === 'powerup') return new Powerup(e.x, e.y);
            if (e.type.startsWith('heal_')) return new HealItem(e.x, e.y, e.type);
            if (e.type === 'rock') return new Rock(e.x, e.y);
            if (e.type === 'moving_platform') return new MovingPlatform(e.x, e.y, e.width);
            if (e.type === 'goal') return new GoalMarker(e.x, e.y);
            return new Enemy(e.x, e.y, e.type);
        })];
        goalMarker = entities.find((entity) => entity instanceof GoalMarker) || null;
        particles = [];
        buildLevelLayer();
    } catch (e) {
        console.error("Failed to reset level:", e);
    }
}

function spawnParticles(x, y, color, count=10) {
    for(let i=0; i<count; i++) {
        particles.push(new Particle(x, y, color));
    }
}

function loop(timestamp) {
    const dt = Math.min((timestamp - lastTime) / 1000, 0.1);
    lastTime = timestamp;

    update(dt);
    draw();

    requestAnimationFrame(loop);
}

function update(dt) {
    input.updateGamepad();
    if (gameState === 'START' && Sprites.ready) {
        titleRunnerTime += dt;
        const lucasFrames = ['player_walk1', 'player_walk3', 'player_walk5', 'player_walk7', 'player_jump1', 'player_walk6'];
        const daviFrames = ['davi_walk1', 'davi_walk3', 'davi_walk5', 'davi_walk7', 'davi_jump1', 'davi_idle1'];
        const coinFrames = ['coin_1', 'coin_2', 'coin_3', 'coin_4', 'coin_5', 'coin_6'];
        const nextLucasFrameIndex = Math.floor(titleRunnerTime * 9) % lucasFrames.length;
        const nextDaviFrameIndex = Math.floor(titleRunnerTime * 8) % daviFrames.length;
        const nextCoinFrameIndex = Math.floor(titleRunnerTime * 10) % coinFrames.length;

        if (nextLucasFrameIndex !== titleLucasFrameIndex) {
            titleLucasFrameIndex = nextLucasFrameIndex;
            const lucasFrame = Sprites.images[lucasFrames[titleLucasFrameIndex]] || Sprites.images.player_idle1;
            if (titleLucasSprite && lucasFrame) titleLucasSprite.src = lucasFrame.src;
        }

        if (nextDaviFrameIndex !== titleDaviFrameIndex) {
            titleDaviFrameIndex = nextDaviFrameIndex;
            const daviFrame = Sprites.images[daviFrames[titleDaviFrameIndex]] || Sprites.images.davi_idle1;
            if (titleDaviSprite && daviFrame) titleDaviSprite.src = daviFrame.src;
        }

        if (nextCoinFrameIndex !== titleCoinFrameIndex) {
            titleCoinFrameIndex = nextCoinFrameIndex;
            const coinFrame = Sprites.images[coinFrames[titleCoinFrameIndex]] || Sprites.images.coin_1;
            if (titleCoinA && coinFrame) titleCoinA.src = coinFrame.src;
            if (titleCoinB && coinFrame) titleCoinB.src = coinFrame.src;
            if (titleCoinC && coinFrame) titleCoinC.src = coinFrame.src;
        }
    }

    if (input.consumeEscape()) {
        if (isSettingsOpen()) {
            toggleSettings(false);
        } else if (gameState === 'PLAYING') {
            openPauseMenu();
        }
    }

    if (isSettingsOpen()) {
        return;
    }

    if (gameState === 'START') {
        if (input.consumeEnter()) {
            handleTitleAdvance();
        }

        if (titleMenuOpen) {
            if (input.consumeMenuUp() || input.left) {
                navigateTitleMenu(-1);
                input.left = false;
            } else if (input.consumeMenuDown() || input.right) {
                navigateTitleMenu(1);
                input.right = false;
            }
        }
    } else if (gameState === 'CHAR_SELECT') {
        if (input.left || input.right) {
            const next = input.left ? 'lucas' : 'davi';
            if (selectedChar !== next) {
                selectChar(next);
                input.left = input.right = false; // consume input
            }
        }
        if (input.consumeEnter()) {
            document.getElementById('screen-char-select').classList.add('hidden');
            showLevelIntro();
        }
    } else if (gameState === 'LEVEL_INTRO') {
        // State managed by showLevelIntro timer
    } else if (gameState === 'PLAYING') {
        player.update(dt, input, physics, spawnParticles, entities);
        for (const e of entities) {
            if (!(e instanceof MovingPlatform)) continue;
            const prevBottom = (player.prevY ?? player.y) + player.h;
            const currBottom = player.y + player.h;
            const withinX = player.x + player.w > e.x && player.x < e.x + e.w;
            const landedOnTop = prevBottom <= e.y + 6 && currBottom >= e.y && player.vy >= 0;

            if (withinX && landedOnTop) {
                player.y = e.y - player.h;
                player.vy = 0;
                player.grounded = true;
                player.x += e.deltaX;
            }
        }
        camera.follow(player, level.width, level.height, dt);

        if (player.fellInPit) {
            SoundFX.hit();
            lives--;
            player.fellInPit = false;
            updateHUD();
            if (lives <= 0) {
                gameOver();
            } else {
                resetLevel(); 
            }
        }

        if (goalMarker && physics.checkAABB(player, goalMarker)) {
            document.getElementById('screen-win').classList.remove('hidden');
            document.getElementById('winScoreVal').innerText = score;
            gameState = 'WIN';
            SoundFX.coin(); 
            goalMarker = null;
        }

        for (let i = entities.length - 1; i >= 0; i--) {
            let e = entities[i];
            const activeEntity = isNearCamera(e, 160);
            if (activeEntity) {
                if (e instanceof Rock) {
                    e.update(dt, physics, entities, spawnParticles);
                } else {
                    e.update(dt, physics);
                }
            }
            
            if (activeEntity && physics.checkAABB(player, e)) {
                if (e instanceof Rock) {
                    // Rocks are handled via pickup/throw logic and should not damage the player.
                } else if (e instanceof Coin) {
                    SoundFX.coin();
                    e.dead = true;
                    coins++;
                    score += 100;
                    animateHUDItem('coinsVal');
                    animateHUDItem('scoreVal');
                    spawnParticles(e.x + 12, e.y + 12, '#ffea4d', 8);
                } else if (e instanceof Powerup) {
                    SoundFX.powerup();
                    e.dead = true;
                    player.getShield();
                    score += 500;
                    animateHUDItem('scoreVal');
                    spawnParticles(player.x + player.w/2, player.y + player.h/2, '#4dc6ff', 15);
                } else if (e instanceof HealItem) {
                    e.dead = true;
                    if (lives < MAX_LIVES) {
                        lives++;
                        SoundFX.powerup();
                        updateHUD();
                        spawnParticles(e.x + 12, e.y + 12, '#ff7a7a', 12);
                    } else {
                        SoundFX.coin();
                        score += 150;
                        animateHUDItem('scoreVal');
                        spawnParticles(e.x + 12, e.y + 12, '#ffd36b', 8);
                    }
                } else if (e instanceof Enemy) {
                    if (player.tryAttackEnemy(e, spawnParticles)) {
                        score += 250;
                        animateHUDItem('scoreVal');
                    } else if (player.vy > 0 && player.y + player.h < e.y + e.h * 0.75) {
                        SoundFX.stomp();
                        if (input.jumpDown) {
                            player.vy = player.jumpForce * 1.1; 
                        } else {
                            player.vy = player.jumpForce * 0.6; 
                        }
                        
                        e.dead = true;
                        score += 200;
                        animateHUDItem('scoreVal');
                        spawnParticles(e.x + 12, e.y + 12, '#ffffff');
                    } else if (player.invincibleTimer <= 0) {
                        if (player.hasShield) {
                            player.loseShield();
                        } else {
                            SoundFX.hit();
                            lives--;
                            updateHUD();
                            spawnParticles(player.x + player.w/2, player.y + player.h/2, '#ff6b6b', 12);
                            if (lives <= 0) {
                                gameOver();
                            } else {
                                player.takeHit(e.x + e.w / 2);
                            }
                        }
                    }
                }
            }

            if (e.dead) {
                entities.splice(i, 1);
            }
        }

        for (let i = particles.length - 1; i >= 0; i--) {
            particles[i].update(dt);
            if (particles[i].life <= 0) {
                particles.splice(i, 1);
            }
        }

    } else if (gameState === 'GAMEOVER' || gameState === 'WIN') {
        if (input.consumeEnter()) {
            document.getElementById('hud').classList.add('hidden');
            showScreen('screen-char-select');
            score = 0;
            coins = 0;
            lives = MAX_LIVES;
            updateHUD();
            gameState = 'CHAR_SELECT';
        }
    }
}

function showLevelIntro() {
    gameState = 'LEVEL_INTRO';
    const intro = document.getElementById('level-intro');
    intro.classList.remove('hidden');
    
    SoundFX.playTone(880, 'square', 0.05);
    setTimeout(() => SoundFX.playTone(1320, 'square', 0.05), 100);
    setTimeout(() => SoundFX.playTone(1760, 'square', 0.1), 200);

    setTimeout(() => {
        intro.classList.add('animate');
    }, 100);

    setTimeout(() => {
        intro.classList.remove('animate');
        setTimeout(() => {
            intro.classList.add('hidden');
            document.getElementById('hud').classList.remove('hidden');
            resetLevel();
            gameState = 'PLAYING';
            SoundFX.startBGM();
        }, 800);
    }, 2500);
}

function gameOver() {
    document.getElementById('screen-gameover').classList.remove('hidden');
    document.getElementById('finalScoreVal').innerText = score;
    gameState = 'GAMEOVER';
}

function updateHUD() {
    scoreVal.innerText = score;
    coinsVal.innerText = coins;
    livesVal.innerHTML = Array.from({ length: MAX_LIVES }, (_, index) =>
        `<span class="heart-icon ${index < lives ? 'full' : 'empty'}"></span>`
    ).join('');
}

function animateHUDItem(id) {
    updateHUD();
    const el = document.getElementById(id);
    el.classList.remove('pop');
    void el.offsetWidth; 
    el.classList.add('pop');
}

function draw() {
    let grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, '#1a3359'); 
    grad.addColorStop(0.5, '#407ab3'); 
    grad.addColorStop(1, '#81bced'); 
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const pxMountX = camera.x * 0.1;
    ctx.fillStyle = '#24456b'; 
    for (let i = 0; i < 6; i++) {
        let mx = ((i * 400 - pxMountX) % 2400 + 2400) % 2400 - 200;
        ctx.beginPath();
        ctx.moveTo(mx, canvas.height);
        ctx.lineTo(mx + 200, canvas.height - 250 - (i%2)*80);
        ctx.lineTo(mx + 400, canvas.height);
        ctx.fill();
    }

    const pxHillX = camera.x * 0.15;
    ctx.fillStyle = '#2c5950'; 
    for (let i = 0; i < 8; i++) {
        let hx = ((i * 250 - pxHillX) % 2000 + 2000) % 2000 - 150;
        ctx.beginPath();
        ctx.moveTo(hx, canvas.height);
        ctx.lineTo(hx + 125, canvas.height - 120 - (i%3)*30);
        ctx.lineTo(hx + 250, canvas.height);
        ctx.fill();
    }

    if (gameState === 'PLAYING' && level && level.grid && level.grid.length > 0) {
        const screenOffsetY = camera.renderOffsetY || 0;
        level.decorations.forEach(dec => {
            let px = dec.x - camera.x * dec.parallax;
            let py = dec.y - camera.y * dec.parallax + screenOffsetY;
            const img = Sprites.images[dec.type];
            if (img) ctx.drawImage(img, px, py);
        });

        if (levelLayerCanvas) {
            const sourceX = Math.max(0, Math.floor(camera.x));
            const sourceY = Math.max(0, Math.floor(camera.y));
            const sourceWidth = Math.min(levelLayerCanvas.width - sourceX, canvas.width);
            const sourceHeight = Math.min(levelLayerCanvas.height - sourceY, canvas.height - screenOffsetY);

            if (sourceWidth > 0 && sourceHeight > 0) {
                ctx.drawImage(
                    levelLayerCanvas,
                    sourceX,
                    sourceY,
                    sourceWidth,
                    sourceHeight,
                    0,
                    screenOffsetY,
                    sourceWidth,
                    sourceHeight
                );
            }
        }

        const groundBaseY = Math.floor((level.grid.length - 1) * TILE_SIZE - camera.y + screenOffsetY);
        if (groundBaseY < canvas.height) {
            ctx.fillStyle = '#6a4326';
            ctx.fillRect(0, groundBaseY, canvas.width, canvas.height - groundBaseY);
            if (groundPattern) {
                ctx.fillStyle = groundPattern;
                ctx.fillRect(0, groundBaseY, canvas.width, canvas.height - groundBaseY);
            }
        }

        entities.forEach((e) => {
            if (isNearCamera(e, 96)) e.draw(ctx, camera);
        });
        particles.forEach((p) => {
            if (isNearCamera(p, 32)) p.draw(ctx, camera);
        });
        player.draw(ctx, camera);
    }
}

window.addEventListener('load', () => {
    // Initial UI state
    document.getElementById('screen-start').classList.remove('hidden');
    
    // Critical: Initialize sprites first
    if (!Sprites.ready) Sprites.init();

    const checkReady = setInterval(() => {
        if (Sprites.ready && Sprites.images['player_idle1'] && Sprites.images['davi_idle1']) {
            clearInterval(checkReady);

            const lImg = document.getElementById('img-lucas');
            const dImg = document.getElementById('img-davi');
            if (lImg) lImg.src = Sprites.images['player_idle1'].src;
            if (dImg) dImg.src = Sprites.images['davi_idle1'].src;
            if (titleLucasSprite) titleLucasSprite.src = Sprites.images['player_walk1'].src;
            if (titleDaviSprite) titleDaviSprite.src = Sprites.images['davi_walk1'].src;
            if (titleCoinA) titleCoinA.src = Sprites.images['coin_1'].src;
            if (titleCoinB) titleCoinB.src = Sprites.images['coin_1'].src;
            if (titleCoinC) titleCoinC.src = Sprites.images['coin_1'].src;
            if (titleBush) titleBush.src = Sprites.images['dec_bush'].src;
            if (titleCloudA) titleCloudA.src = Sprites.images['dec_cloud'].src;
            if (titleCloudB) titleCloudB.src = Sprites.images['dec_cloud'].src;
            if (titleCloudC) titleCloudC.src = Sprites.images['dec_cloud'].src;
            if (titleCloudD) titleCloudD.src = Sprites.images['dec_cloud'].src;
            buildTitleStagePlatform();
        }
    }, 100);
    
    // Audio resume and interaction listeners
    const unlockAudio = () => {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        if (isSettingsOpen()) return;
    };
    
    // Allow clicking the title screen to advance
    document.getElementById('screen-start').style.pointerEvents = 'auto';
    document.getElementById('screen-start').addEventListener('click', unlockAudio);
    titlePressStart.addEventListener('click', (e) => {
        e.stopPropagation();
        unlockAudio();
        handleTitleAdvance();
    });

    startGameBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        setTitleMenuOpen(true);
        titleMenuSelection = 'start';
        updateTitleMenuUI();
        beginCharacterSelect();
    });
    openOptionsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        setTitleMenuOpen(true);
        titleMenuSelection = 'options';
        updateTitleMenuUI();
        openStartOptions();
    });
    startGameBtn.addEventListener('mouseenter', () => {
        if (gameState === 'START' && titleMenuOpen) setTitleMenuSelection('start');
    });
    openOptionsBtn.addEventListener('mouseenter', () => {
        if (gameState === 'START' && titleMenuOpen) setTitleMenuSelection('options');
    });
    startGameBtn.addEventListener('focus', () => {
        if (gameState === 'START' && titleMenuOpen) setTitleMenuSelection('start');
    });
    openOptionsBtn.addEventListener('focus', () => {
        if (gameState === 'START' && titleMenuOpen) setTitleMenuSelection('options');
    });
    resumeGameBtn.addEventListener('click', () => toggleSettings(false));

    resolutionSelect.addEventListener('change', (e) => {
        applyResolution(e.target.value);
        saveSettings();
    });

    fullscreenToggle.addEventListener('change', async (e) => {
        await applyFullscreen(e.target.checked);
        saveSettings();
    });

    volumeRange.addEventListener('input', (e) => {
        applyVolume(Number(e.target.value));
        saveSettings();
    });

    scanlinesToggle.addEventListener('change', (e) => {
        applyScanlines(e.target.checked);
        saveSettings();
    });

    smoothingToggle.addEventListener('change', (e) => {
        applySmoothing(e.target.checked);
        saveSettings();
    });

    returnTitleBtn.addEventListener('click', () => {
        returnToTitle();
    });

    window.addEventListener('resize', resizeViewport);

    document.addEventListener('fullscreenchange', () => {
        settings.fullscreen = Boolean(document.fullscreenElement);
        fullscreenToggle.checked = settings.fullscreen;
        resizeViewport();
        saveSettings();
    });

    document.addEventListener('click', (e) => {
        if (settingsPanel.classList.contains('hidden')) return;
        if (settingsPanel.contains(e.target)) return;
        toggleSettings(false);
    });

    init();
});
