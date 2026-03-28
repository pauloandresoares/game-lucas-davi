class Input {
    constructor() {
        this.left = false;
        this.right = false;
        this.up = false;
        this.down = false;
        this.jumpPressed = false; // fires once
        this.jumpDown = false;    // held down state
        this.sprint = false;
        this.attackPressed = false;
        this.attackDown = false;
        this.enterPressed = false;
        this.escapePressed = false;
        this.menuUpPressed = false;
        this.menuDownPressed = false;

        this.keys = { left: false, right: false, up: false, down: false, jump: false, sprint: false, attack: false, enter: false, escape: false };
        this.pad = { left: false, right: false, up: false, down: false, jump: false, sprint: false, attack: false, enter: false, escape: false };
        this.prevCombinedJump = false;
        this.prevCombinedAttack = false;
        this.prevCombinedEnter = false;
        this.prevCombinedEscape = false;
        this.prevCombinedUp = false;
        this.prevCombinedDown = false;

        window.addEventListener('keydown', (e) => this.handle(e, true));
        window.addEventListener('keyup', (e) => this.handle(e, false));
    }

    handle(e, state) {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = state;
        if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = state;
        if (e.code === 'ArrowUp' || e.code === 'KeyW') this.keys.up = state;
        if (e.code === 'ArrowDown' || e.code === 'KeyS') this.keys.down = state;
        if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp' || e.code === 'KeyZ') {
            this.keys.jump = state;
        }
        if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyX') this.keys.sprint = state;
        if (e.code === 'KeyC' || e.code === 'ControlLeft' || e.code === 'ControlRight') this.keys.attack = state;
        if (e.key === 'Enter') this.keys.enter = state;
        if (e.key === 'Escape') {
            this.keys.escape = state;
            e.preventDefault();
        }
        this.syncStates();
    }

    updateGamepad() {
        const gp = navigator.getGamepads ? navigator.getGamepads()[0] : null;
        if (!gp) {
            this.pad = { left: false, right: false, up: false, down: false, jump: false, sprint: false, attack: false, enter: false, escape: false };
            this.syncStates();
            return;
        }

        const axisX = gp.axes[0] || 0;
        const axisY = gp.axes[1] || 0;
        this.pad.left = axisX < -0.35 || Boolean(gp.buttons[14]?.pressed);
        this.pad.right = axisX > 0.35 || Boolean(gp.buttons[15]?.pressed);
        this.pad.up = axisY < -0.35 || Boolean(gp.buttons[12]?.pressed);
        this.pad.down = axisY > 0.35 || Boolean(gp.buttons[13]?.pressed);
        this.pad.jump = Boolean(gp.buttons[0]?.pressed) || Boolean(gp.buttons[1]?.pressed);
        this.pad.sprint = Boolean(gp.buttons[2]?.pressed) || Boolean(gp.buttons[5]?.pressed) || Boolean(gp.buttons[7]?.pressed);
        this.pad.attack = Boolean(gp.buttons[3]?.pressed) || Boolean(gp.buttons[4]?.pressed);
        this.pad.enter = Boolean(gp.buttons[9]?.pressed);
        this.pad.escape = Boolean(gp.buttons[8]?.pressed);
        this.syncStates();
    }

    syncStates() {
        this.left = this.keys.left || this.pad.left;
        this.right = this.keys.right || this.pad.right;
        this.up = this.keys.up || this.pad.up;
        this.down = this.keys.down || this.pad.down;
        this.sprint = this.keys.sprint || this.pad.sprint;

        const combinedJump = this.keys.jump || this.pad.jump;
        const combinedAttack = this.keys.attack || this.pad.attack;
        const combinedEnter = this.keys.enter || this.pad.enter;
        const combinedEscape = this.keys.escape || this.pad.escape;
        const combinedUp = this.keys.up || this.pad.up;
        const combinedDown = this.keys.down || this.pad.down;

        if (combinedJump && !this.prevCombinedJump) this.jumpPressed = true;
        if (combinedAttack && !this.prevCombinedAttack) this.attackPressed = true;
        if (combinedEnter && !this.prevCombinedEnter) this.enterPressed = true;
        if (combinedEscape && !this.prevCombinedEscape) this.escapePressed = true;
        if (combinedUp && !this.prevCombinedUp) this.menuUpPressed = true;
        if (combinedDown && !this.prevCombinedDown) this.menuDownPressed = true;

        this.jumpDown = combinedJump;
        this.attackDown = combinedAttack;
        this.prevCombinedJump = combinedJump;
        this.prevCombinedAttack = combinedAttack;
        this.prevCombinedEnter = combinedEnter;
        this.prevCombinedEscape = combinedEscape;
        this.prevCombinedUp = combinedUp;
        this.prevCombinedDown = combinedDown;
    }
    
    consumeEnter() {
        if (this.enterPressed) {
            this.enterPressed = false;
            return true;
        }
        return false;
    }

    consumeJump() {
        if (this.jumpPressed) {
            this.jumpPressed = false;
            return true;
        }
        return false;
    }

    consumeAttack() {
        if (this.attackPressed) {
            this.attackPressed = false;
            return true;
        }
        return false;
    }

    consumeEscape() {
        if (this.escapePressed) {
            this.escapePressed = false;
            return true;
        }
        return false;
    }

    consumeMenuUp() {
        if (this.menuUpPressed) {
            this.menuUpPressed = false;
            return true;
        }
        return false;
    }

    consumeMenuDown() {
        if (this.menuDownPressed) {
            this.menuDownPressed = false;
            return true;
        }
        return false;
    }
}

class Camera {
    constructor(width, height) {
        this.x = 0;
        this.y = 0;
        this.w = width;
        this.h = height;
        this.targetX = 0;
    }

    follow(entity, mapWidth, mapHeight, dt) {
        // Center the camera on the entity horizontally
        this.targetX = entity.x - this.w / 2;
        
        // Smooth follow
        this.x += (this.targetX - this.x) * 5 * dt;

        // Clamp to map bounds
        if (this.x < 0) this.x = 0;
        if (this.x > mapWidth - this.w) this.x = mapWidth - this.w;
        
        // Keep y fixed unless falling very deep
        if (entity.y > this.h * 0.8) {
             this.y += (entity.y - this.h * 0.8 - this.y) * 5 * dt;
        } else {
             this.y += (0 - this.y) * 5 * dt;
        }
    }
}

class Physics {
    constructor(level) {
        this.level = level;
    }

    checkAABB(e1, e2) {
        return e1.x < e2.x + e2.w &&
               e1.x + e1.w > e2.x &&
               e1.y < e2.y + e2.h &&
               e1.y + e1.h > e2.y;
    }

    moveEntity(entity, dt) {
        // Move X
        entity.x += entity.vx * dt;
        this.handleTileCollision(entity, true);

        // Move Y
        entity.y += entity.vy * dt;
        entity.grounded = false;
        this.handleTileCollision(entity, false);
    }

    isSolid(tile) {
        return ['g', 'd', 'b', 'h'].includes(tile);
    }

    handleTileCollision(entity, isX) {
        let leftTile = Math.floor(entity.x / TILE_SIZE);
        let rightTile = Math.floor((entity.x + entity.w - 0.1) / TILE_SIZE);
        let topTile = Math.floor(entity.y / TILE_SIZE);
        let bottomTile = Math.floor((entity.y + entity.h - 0.1) / TILE_SIZE);

        for (let y = topTile; y <= bottomTile; y++) {
            for (let x = leftTile; x <= rightTile; x++) {
                let tile = this.level.getTile(x, y);
                if (this.isSolid(tile)) { 
                    if (isX) {
                        if (entity.vx > 0) { // Moving right
                            entity.x = x * TILE_SIZE - entity.w;
                            entity.vx = 0;
                        } else if (entity.vx < 0) { // Moving left
                            entity.x = (x + 1) * TILE_SIZE;
                            entity.vx = 0;
                        }
                    } else {
                        if (entity.vy > 0) { // Moving down
                            entity.y = y * TILE_SIZE - entity.h;
                            entity.vy = 0;
                            entity.grounded = true;
                        } else if (entity.vy < 0) { // Moving up
                            entity.y = (y + 1) * TILE_SIZE;
                            entity.vy = 0;
                        }
                    }
                }
            }
        }
    }
}
