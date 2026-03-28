class Entity {
    constructor(x, y, w, h) {
        this.x = x;
        this.y = y;
        this.w = w;
        this.h = h;
        this.vx = 0;
        this.vy = 0;
        this.dead = false;
    }
}

class Player extends Entity {
    constructor(x, y, charType = 'lucas') {
        const height = charType === 'lucas' ? 24 : 20;
        super(x, y, 20, height); 
        this.charType = charType;
        
        // Physics constants (Arcade style)
        this.accel = 900;
        this.airAccel = 600;      // Less control in air
        this.friction = 0.80;     // Ground friction
        this.airFriction = 0.96;  // Air friction
        this.skidMultiplier = 2.5;// Fast turnaround
        
        this.maxSpeed = 150;      // Walk speed
        this.sprintSpeed = 280;   // Dash speed
        
        this.jumpForce = -450;    // Increased jump height
        this.baseGravity = 1200;
        this.fallGravityMult = 1.4; // Fall faster
        this.jumpCutMult = 2.0;     // Release button = fall faster
        this.maxFallSpeed = 650;
        
        // Advanced Game Feel Timers
        this.coyoteTime = 0.1;
        this.coyoteTimer = 0;
        this.jumpBufferTime = 0.1;
        this.jumpBufferTimer = 0;
        
        this.grounded = false;
        this.wasGrounded = false;
        this.facingRight = true;
        this.state = 'idle'; // idle, walk, jump, fall
        this.invincibleTimer = 0;
        this.touchingWallLeft = false;
        this.touchingWallRight = false;
        this.wallSliding = false;
        this.wallJumpLockTimer = 0;
        this.wallJumpLockDuration = 0.14;
        this.wallJumpPush = 220;
        this.wallSlideFallSpeed = 170;
        this.wallSlideGrace = 0.08;
        this.wallSlideTimer = 0;
        this.attackTimer = 0;
        this.attackDuration = 0.16;
        this.attackCooldown = 0;
        this.attackCooldownDuration = 0.08;
        this.attackFrame = 1;
        this.attackConnected = false;
        this.heldItem = null;
        
        // Animation
        this.animTimer = 0;
        this.walkFrame = 1;
        
        // Double jump
        this.jumpsLeft = 2;
        this.maxJumps = 2;
        
        // Visuals
        this.scaleX = 1.0;
        this.scaleY = 1.0;
        
        // Powerups
        this.hasShield = false;
    }

    getShield() {
        this.hasShield = true;
    }

    loseShield() {
        this.hasShield = false;
        this.invincibleTimer = 2.0;
        SoundFX.powerdown();
    }

    takeHit(sourceX) {
        this.invincibleTimer = 2.0;
        this.vy = -220;
        this.vx = this.x < sourceX ? -180 : 180;
        this.grounded = false;
        this.scaleX = 1.25;
        this.scaleY = 0.75;
    }

    isAttacking() {
        return this.attackTimer > 0;
    }

    isHoldingItem() {
        return Boolean(this.heldItem);
    }

    startAttack() {
        this.attackTimer = this.attackDuration;
        this.attackCooldown = this.attackCooldownDuration;
        this.attackConnected = false;
        this.attackFrame = 1;
        this.animTimer = 0;
        this.scaleX = 1.18;
        this.scaleY = 0.88;
        SoundFX.playTone(this.charType === 'lucas' ? 240 : 280, 'square', 0.04, 0.035);
    }

    getAttackHitbox() {
        if (!this.isAttacking()) return null;

        const width = this.charType === 'lucas' ? 34 : 32;
        const height = this.charType === 'lucas' ? 19 : 17;
        const y = this.y + 2;
        const x = this.facingRight ? this.x + this.w : this.x - width;
        return { x, y, w: width, h: height };
    }

    getHeldItemAnchor() {
        const x = this.facingRight ? this.x + this.w + 4 : this.x - 16;
        const y = this.y - 10;
        return { x, y };
    }

    findPickupCandidate(entities) {
        let best = null;
        let bestDistance = Infinity;
        for (const entity of entities) {
            if (!(entity instanceof Rock) || entity.dead || entity.carried || entity.thrown) continue;
            const dx = (entity.x + entity.w / 2) - (this.x + this.w / 2);
            const dy = (entity.y + entity.h / 2) - (this.y + this.h / 2);
            const distance = Math.hypot(dx, dy);
            if (distance < 28 && distance < bestDistance) {
                best = entity;
                bestDistance = distance;
            }
        }
        return best;
    }

    pickupItem(item) {
        this.heldItem = item;
        item.carried = true;
        item.thrown = false;
        item.vx = 0;
        item.vy = 0;
        const anchor = this.getHeldItemAnchor();
        item.x = anchor.x;
        item.y = anchor.y;
        SoundFX.playTone(380, 'square', 0.05, 0.04);
    }

    throwHeldItem() {
        if (!this.heldItem) return;
        const item = this.heldItem;
        item.carried = false;
        item.thrown = true;
        item.throwDirection = this.facingRight ? 1 : -1;
        item.vx = item.throwSpeed * item.throwDirection;
        item.vy = -110;
        const anchor = this.getHeldItemAnchor();
        item.x = anchor.x;
        item.y = anchor.y;
        this.heldItem = null;
        SoundFX.playTone(300, 'square', 0.05, 0.05);
    }

    tryAttackEnemy(enemy, spawnParticles) {
        if (!this.isAttacking() || enemy.dead || enemy.punchedOut) return false;

        const hitbox = this.getAttackHitbox();
        if (!hitbox) return false;

        const overlaps =
            hitbox.x < enemy.x + enemy.w &&
            hitbox.x + hitbox.w > enemy.x &&
            hitbox.y < enemy.y + enemy.h &&
            hitbox.y + hitbox.h > enemy.y;

        if (!overlaps) return false;

        enemy.takePunch(this.facingRight ? 1 : -1);
        this.attackConnected = true;
        this.vx += this.facingRight ? -18 : 18;
        spawnParticles(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, '#ffd36b', 12);
        SoundFX.punch();
        return true;
    }

    updateWallContact(physics) {
        const sampleTop = Math.floor((this.y + 2) / TILE_SIZE);
        const sampleBottom = Math.floor((this.y + this.h - 2) / TILE_SIZE);
        const leftTile = Math.floor((this.x - 1) / TILE_SIZE);
        const rightTile = Math.floor((this.x + this.w) / TILE_SIZE);

        this.touchingWallLeft = false;
        this.touchingWallRight = false;

        for (let tileY = sampleTop; tileY <= sampleBottom; tileY++) {
            if (physics.isSolid(physics.level.getTile(leftTile, tileY))) this.touchingWallLeft = true;
            if (physics.isSolid(physics.level.getTile(rightTile, tileY))) this.touchingWallRight = true;
        }
    }

    update(dt, input, physics, spawnParticles, entities) {
        this.prevX = this.x;
        this.prevY = this.y;
        this.wasGrounded = this.grounded;
        if (this.invincibleTimer > 0) this.invincibleTimer -= dt;
        if (this.wallJumpLockTimer > 0) this.wallJumpLockTimer -= dt;
        if (this.attackCooldown > 0) this.attackCooldown -= dt;
        if (this.attackTimer > 0) {
            this.attackTimer -= dt;
            const attackProgress = 1 - this.attackTimer / this.attackDuration;
            if (attackProgress < 0.33) {
                this.attackFrame = 1;
            } else if (attackProgress < 0.66) {
                this.attackFrame = 2;
            } else {
                this.attackFrame = 3;
            }
        }

        // Visual Squash & Stretch Recovery
        this.scaleX += (1.0 - this.scaleX) * 15 * dt;
        this.scaleY += (1.0 - this.scaleY) * 15 * dt;

        let targetSpeed = input.sprint ? this.sprintSpeed : this.maxSpeed;
        let currentAccel = this.grounded ? this.accel : this.airAccel;

        // Horizontal Movement
        if (this.wallJumpLockTimer <= 0 && input.left) {
            let mult = (this.vx > 0 && this.grounded) ? this.skidMultiplier : 1;
            this.vx -= currentAccel * mult * dt;
            this.facingRight = false;
        } else if (this.wallJumpLockTimer <= 0 && input.right) {
            let mult = (this.vx < 0 && this.grounded) ? this.skidMultiplier : 1;
            this.vx += currentAccel * mult * dt;
            this.facingRight = true;
        }

        // Horizontal Friction
        if (!input.left && !input.right) {
            if (this.grounded) {
                this.vx *= this.friction;
            } else {
                this.vx *= this.airFriction;
            }
        }

        // Clamp Speed
        if (this.vx > targetSpeed) this.vx -= currentAccel * 2 * dt; // Decelerate to max speed
        if (this.vx < -targetSpeed) this.vx += currentAccel * 2 * dt;
        if (Math.abs(this.vx) < 5) this.vx = 0;

        // Determine State
        if (this.grounded) {
            this.coyoteTimer = this.coyoteTime;
            this.jumpsLeft = this.maxJumps; // Refill jumps on ground continuously
            if (this.vx !== 0 && (input.left || input.right)) {
                this.state = 'walk';
            } else {
                this.state = 'idle';
            }
        } else {
            this.coyoteTimer -= dt;
            if (this.coyoteTimer <= 0 && this.jumpsLeft === this.maxJumps) {
                this.jumpsLeft = 1; // Falling off a ledge without jumping leaves 1 air jump
            }
            if (this.vy < 0) {
                this.state = 'jump';
            } else {
                this.state = 'fall';
            }
        }

        // Jump Buffering & Double Jump
        let jumpInput = input.consumeJump();
        const attackInput = input.consumeAttack();

        if (attackInput) {
            if (this.isHoldingItem()) {
                this.throwHeldItem();
            } else {
                const pickupCandidate = this.findPickupCandidate(entities);
                if (pickupCandidate) {
                    this.pickupItem(pickupCandidate);
                } else if (this.attackCooldown <= 0 && !this.isAttacking()) {
                    this.startAttack();
                }
            }
        }
        
        if (jumpInput) {
            if (this.wallSliding) {
                const jumpingFromLeftWall = this.touchingWallLeft && !this.touchingWallRight;
                this.vy = this.jumpForce * 0.92;
                this.vx = jumpingFromLeftWall ? this.wallJumpPush : -this.wallJumpPush;
                this.wallJumpLockTimer = this.wallJumpLockDuration;
                this.wallSlideTimer = 0;
                this.wallSliding = false;
                this.grounded = false;
                this.jumpsLeft = Math.max(this.jumpsLeft, 1);
                this.facingRight = jumpingFromLeftWall;

                this.scaleX = 0.74;
                this.scaleY = 1.26;
                SoundFX.jump();
                spawnParticles(this.x + this.w / 2, this.y + this.h * 0.7, '#c4efff', 5);
            } else if (this.coyoteTimer > 0) {
                // Primary Jump
                this.vy = this.jumpForce;
                this.coyoteTimer = 0;
                this.grounded = false;
                this.jumpsLeft = 1; // Used 1 jump
                
                this.scaleX = 0.7;
                this.scaleY = 1.3;
                SoundFX.jump();
                spawnParticles(this.x + this.w/2, this.y + this.h, '#d1d1d1', 3);
            } else if (this.jumpsLeft > 0) {
                // Double Jump
                this.vy = this.jumpForce * 0.9;
                this.jumpsLeft--;
                
                this.scaleX = 0.7;
                this.scaleY = 1.3;
                SoundFX.jump();
                spawnParticles(this.x + this.w/2, this.y + this.h, '#ffffff', 6);
            } else {
                // Buffer Jump
                this.jumpBufferTimer = this.jumpBufferTime;
            }
        } else {
            this.jumpBufferTimer -= dt;
        }

        // Execute Buffered Jump
        if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
            this.vy = this.jumpForce;
            this.jumpBufferTimer = 0;
            this.coyoteTimer = 0;
            this.grounded = false;
            this.jumpsLeft = 1;
            
            this.scaleX = 0.7;
            this.scaleY = 1.3;
            SoundFX.jump();
            spawnParticles(this.x + this.w/2, this.y + this.h, '#d1d1d1', 3);
        }

        // Variable Gravity
        let applyGravity = this.baseGravity;

        if (this.vy > 0) {
            // Falling
            applyGravity *= this.fallGravityMult;
        } else if (this.vy < 0 && !input.jumpDown) {
            // Jump cut
            applyGravity *= this.jumpCutMult;
        }

        this.vy += applyGravity * dt;
        if (this.vy > this.maxFallSpeed) this.vy = this.maxFallSpeed;

        // Move and Collide
        physics.moveEntity(this, dt);
        this.updateWallContact(physics);

        const pressingIntoWall =
            (this.touchingWallLeft && input.left) ||
            (this.touchingWallRight && input.right);

        if (!this.grounded && this.vy > 0 && pressingIntoWall) {
            this.wallSlideTimer = this.wallSlideGrace;
        } else {
            this.wallSlideTimer -= dt;
        }

        this.wallSliding = !this.grounded && this.wallSlideTimer > 0 && (this.touchingWallLeft || this.touchingWallRight);
        if (this.wallSliding && this.vy > this.wallSlideFallSpeed) {
            this.vy = this.wallSlideFallSpeed;
        }

        if (!this.wasGrounded && this.grounded) {
            // Landed
            this.jumpsLeft = this.maxJumps;
            this.wallSliding = false;
            this.wallSlideTimer = 0;
            this.scaleX = 1.3;
            this.scaleY = 0.7;
            spawnParticles(this.x + this.w/2, this.y + this.h, '#d1d1d1', 5);
        }

        if (this.y > 800) {
            this.fellInPit = true; 
        }

        if (this.heldItem) {
            const anchor = this.getHeldItemAnchor();
            this.heldItem.x = anchor.x;
            this.heldItem.y = anchor.y;
        }

        // Animation
        if (this.isAttacking()) {
            this.state = this.grounded ? 'attack' : 'attack_air';
        } else if (this.wallSliding) {
            this.state = 'wall';
            this.walkFrame = 1;
        } else if (this.state === 'walk') {
            this.animTimer += Math.abs(this.vx) * dt;
            if (this.animTimer > 20) {
                this.animTimer = 0;
                this.walkFrame++;
                if (this.walkFrame > 8) this.walkFrame = 1;
            }
        } else if (this.state === 'idle') {
            this.walkFrame = 1;
            this.animTimer += dt * 5; 
            if (this.animTimer > 1) {
                this.animTimer = 0;
                this.idleFrame = (this.idleFrame || 1) + 1;
                if (this.idleFrame > 4) this.idleFrame = 1;
            }
        } else {
            this.walkFrame = 1;
        }
    }

    draw(ctx, camera) {
        if (this.invincibleTimer > 0 && Math.floor(Date.now() / 50) % 2 === 0) return; // fast blink
        const screenOffsetY = camera.renderOffsetY || 0;

        let prefix = this.charType === 'lucas' ? 'player_' : 'davi_';
        let spriteName = prefix + 'idle' + (this.idleFrame || 1);
        if (this.state === 'walk') {
            spriteName = prefix + 'walk' + this.walkFrame;
        } else if (this.state === 'attack' || this.state === 'attack_air') {
            spriteName = prefix + 'punch' + this.attackFrame;
        } else if (this.state === 'jump') {
            spriteName = prefix + 'jump1';
        } else if (this.state === 'fall') {
            spriteName = prefix + 'fall1';
        } else if (this.state === 'wall') {
            spriteName = prefix + 'jump1';
        }

        const img = Sprites.images[spriteName] || Sprites.images[prefix + 'idle1'] || Sprites.images['player_idle1'];
        
        if (img) {
            const spriteOffsetY = this.charType === 'lucas' ? -38 : -36;
            ctx.save();
            ctx.translate(Math.floor(this.x - camera.x + this.w/2), Math.floor(this.y - camera.y + this.h + screenOffsetY));
            ctx.scale(this.scaleX, this.scaleY);
            if (!this.facingRight) ctx.scale(-1, 1);
            
            // Each character uses a slightly different baseline so the feet sit on the hitbox floor.
            ctx.drawImage(img, -24, spriteOffsetY); 
            ctx.restore();
        }

        if (this.hasShield) {
            ctx.beginPath();
            // Center visually on the 48x48 sprite (which extends upward from this.y + this.h)
            ctx.arc(Math.floor(this.x - camera.x + this.w/2), Math.floor(this.y - camera.y + screenOffsetY), 26, 0, Math.PI*2);
            ctx.fillStyle = 'rgba(100, 200, 255, 0.3)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(150, 220, 255, 0.8)';
            ctx.lineWidth = 2;
            ctx.stroke();
        }
    }
}

class Enemy extends Entity {
    constructor(x, y, type) {
        // Tighter hitbox for combat precision: narrower width and offset height to make top stomps easier
        super(x + 4, y + 10, 24, 22); 
        this.type = type; // 'enemy_walk', 'enemy_fly'
        this.vx = -45; // slightly faster
        this.gravity = 1000;
        this.grounded = false;
        
        this.animTimer = 0;
        this.frame = 1;
        this.punchedOut = false;
        this.punchTimer = 0;
        this.punchDuration = 0.22;
        this.punchSpeed = 320;
        this.punchDirection = -1;
        
        this.startY = this.y;
        this.flyTime = Math.random() * Math.PI * 2;
    }

    takePunch(direction) {
        if (this.punchedOut || this.dead) return;
        this.punchedOut = true;
        this.punchTimer = this.punchDuration;
        this.punchDirection = direction;
        this.vx = this.punchSpeed * direction;
        this.vy = -40;
    }

    update(dt, physics) {
        if (this.punchedOut) {
            this.punchTimer -= dt;
            const oldX = this.x;
            const oldY = this.y;
            physics.moveEntity(this, dt);

            if (this.x === oldX) {
                this.vx = 0;
            }
            if (this.y === oldY && this.vy > 0) {
                this.vy = 0;
            }

            if (this.punchTimer <= 0 || this.vx === 0) {
                this.dead = true;
            }
            return;
        }

        if (this.type === 'enemy_walk') {
            this.vy += this.gravity * dt;
            let oldX = this.x;
            physics.moveEntity(this, dt);
            
            if (this.x === oldX && this.vx !== 0) {
                this.vx *= -1; // wall bounce
            }
            
            this.animTimer += dt * 5;
        } else if (this.type === 'enemy_fly') {
            this.flyTime += dt * 3;
            this.y = this.startY + Math.sin(this.flyTime) * 40; // wider curve
            this.x += this.vx * dt;
            this.animTimer += dt * 8;
        }

        if (this.animTimer > 1) {
            this.animTimer = 0;
            this.frame = this.frame === 1 ? 2 : 1;
        }

        if (this.y > 800) this.dead = true;
    }

    draw(ctx, camera) {
        const screenOffsetY = camera.renderOffsetY || 0;
        let spriteName = this.type + this.frame;
        // fallback if missing
        if (!Sprites.images[spriteName]) spriteName = this.type + '1';

        const img = Sprites.images[spriteName];
        if (img) {
            const spriteOffsetY = this.type === 'enemy_walk' ? -28 : -32;
            ctx.save();
            // Enemy sprites are 32x32. Draw centered horizontally, aligned to bottom of 24x22 hitbox.
            ctx.translate(Math.floor(this.x - camera.x + this.w/2), Math.floor(this.y - camera.y + this.h + screenOffsetY));
            if (this.vx > 0) {
                ctx.scale(-1, 1); // flip sprite if moving right
            }
            if (this.punchedOut) {
                ctx.scale(1.14, 0.86);
            }
            // Overlapping slightly at the bottom usually feels better physically
            ctx.drawImage(img, -16, spriteOffsetY);
            ctx.restore();
        }
    }
}

class Coin extends Entity {
    constructor(x, y) {
        super(x + 4, y + 4, 24, 24); 
        this.startY = this.y;
        this.time = Math.random() * Math.PI * 2;
        this.frame = 1;
        this.animTimer = 0;
    }

    update(dt) {
        this.time += dt * 5;
        this.y = this.startY + Math.sin(this.time) * 4;
        
        this.animTimer += dt * 10;
        if (this.animTimer > 1) {
            this.animTimer = 0;
            this.frame++;
            if (this.frame > 6) this.frame = 1;
        }
    }

    draw(ctx, camera) {
        const screenOffsetY = camera.renderOffsetY || 0;
        const img = Sprites.images['coin_' + this.frame];
        if (img) {
            ctx.drawImage(img, Math.floor(this.x - camera.x - 4), Math.floor(this.y - camera.y - 4 + screenOffsetY));
        }
    }
}

class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 100;
        this.vy = (Math.random() - 1.0) * 120;
        this.life = 1;
        this.color = color;
    }
    update(dt) {
        this.vy += 300 * dt; // gravity
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.life -= dt * 3;
    }
    draw(ctx, camera) {
        const screenOffsetY = camera.renderOffsetY || 0;
        ctx.fillStyle = this.color;
        ctx.globalAlpha = Math.max(0, this.life);
        ctx.fillRect(Math.floor(this.x - camera.x), Math.floor(this.y - camera.y + screenOffsetY), 4, 4);
        ctx.globalAlpha = 1.0;
    }
}

class Rock extends Entity {
    constructor(x, y) {
        super(x + 6, y + 10, 20, 18);
        this.gravity = 1100;
        this.carried = false;
        this.thrown = false;
        this.throwDirection = 1;
        this.throwSpeed = 280;
        this.time = Math.random() * Math.PI * 2;
    }

    update(dt, physics, entities, spawnParticles) {
        if (this.carried) return;

        if (!this.thrown) {
            this.vy += this.gravity * dt;
            physics.moveEntity(this, dt);
            if (this.y > 800) this.dead = true;
            return;
        }

        this.vy += this.gravity * dt * 0.6;
        const oldX = this.x;
        physics.moveEntity(this, dt);

        for (const entity of entities) {
            if (!(entity instanceof Enemy) || entity.dead || entity.punchedOut) continue;
            if (
                this.x < entity.x + entity.w &&
                this.x + this.w > entity.x &&
                this.y < entity.y + entity.h &&
                this.y + this.h > entity.y
            ) {
                entity.takePunch(this.throwDirection);
                spawnParticles(this.x + this.w / 2, this.y + this.h / 2, '#cfcfcf', 10);
                SoundFX.punch();
                this.dead = true;
                return;
            }
        }

        if (this.x === oldX) {
            spawnParticles(this.x + this.w / 2, this.y + this.h / 2, '#cfcfcf', 8);
            SoundFX.hit();
            this.dead = true;
        }

        if (this.y > 800) this.dead = true;
    }

    draw(ctx, camera) {
        const screenOffsetY = camera.renderOffsetY || 0;
        const img = Sprites.images.rock_1;
        if (img) {
            ctx.drawImage(img, Math.floor(this.x - camera.x - 6), Math.floor(this.y - camera.y - 8 + screenOffsetY));
        }
    }
}

class Powerup extends Entity {
    constructor(x, y) {
        super(x + 4, y + 4, 24, 24); 
        this.startY = this.y;
        this.time = Math.random() * Math.PI * 2;
        this.animTimer = 0;
    }

    update(dt) {
        this.time += dt * 3;
        this.y = this.startY + Math.sin(this.time) * 6; // gentle levitation
        this.animTimer += dt * 5;
    }

    draw(ctx, camera) {
        const screenOffsetY = camera.renderOffsetY || 0;
        const img = Sprites.images['powerup_1'];
        if (img) {
            ctx.save();
            ctx.globalAlpha = 0.8 + Math.sin(this.time * 2) * 0.2; // pulse
            ctx.drawImage(img, Math.floor(this.x - camera.x - 4), Math.floor(this.y - camera.y - 4 + screenOffsetY));
            ctx.restore();
        }
    }
}

class HealItem extends Entity {
    constructor(x, y, type) {
        super(x + 4, y + 4, 24, 24);
        this.type = type;
        this.startY = this.y;
        this.time = Math.random() * Math.PI * 2;
    }

    update(dt) {
        this.time += dt * 2.5;
        this.y = this.startY + Math.sin(this.time) * 5;
    }

    draw(ctx, camera) {
        const screenOffsetY = camera.renderOffsetY || 0;
        const spriteMap = {
            heal_broccoli: 'heal_broccoli',
            heal_carrot: 'heal_carrot',
            heal_meal: 'heal_meal'
        };
        const img = Sprites.images[spriteMap[this.type]];
        if (img) {
            ctx.drawImage(img, Math.floor(this.x - camera.x - 4), Math.floor(this.y - camera.y - 4 + screenOffsetY));
        }
    }
}

class MovingPlatform extends Entity {
    constructor(x, y, width) {
        super(x, y, width, TILE_SIZE);
        this.startX = x;
        this.range = 96;
        this.speed = 1.2;
        this.phase = (x / TILE_SIZE) * 0.4;
        this.deltaX = 0;
    }

    update(dt) {
        const prevX = this.x;
        const t = performance.now() / 1000;
        this.x = this.startX + Math.sin(t * this.speed + this.phase) * this.range;
        this.deltaX = this.x - prevX;
    }

    draw(ctx, camera) {
        const screenOffsetY = camera.renderOffsetY || 0;
        const img = Sprites.images['tile_brick'];
        if (!img) return;

        for (let offset = 0; offset < this.w; offset += TILE_SIZE) {
            ctx.drawImage(
                img,
                Math.floor(this.x - camera.x + offset),
                Math.floor(this.y - camera.y + screenOffsetY)
            );
        }
    }
}

class GoalMarker extends Entity {
    constructor(x, y) {
        super(x + 8, y - 32, 16, 64);
        this.animTimer = Math.random() * 0.4;
        this.frame = 1;
    }

    update(dt) {
        this.animTimer += dt;
        if (this.animTimer >= 0.28) {
            this.animTimer = 0;
            this.frame = this.frame === 1 ? 2 : 1;
        }
    }

    draw(ctx, camera) {
        const screenOffsetY = camera.renderOffsetY || 0;
        const img = Sprites.images[`goal_flag_${this.frame}`] || Sprites.images.goal_flag_1;
        if (!img) return;

        ctx.drawImage(
            img,
            Math.floor(this.x - camera.x - 8),
            Math.floor(this.y - camera.y + screenOffsetY)
        );
    }
}
