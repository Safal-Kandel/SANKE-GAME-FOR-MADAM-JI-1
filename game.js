/* =====================================================================
   SNAKE PARADISE — Core Game Engine (60 FPS Smooth Arcade Loop)
   Decoupled logic + fixed-timestep tick + continuous interpolated spline
   ===================================================================== */
(function () {
  const SP = (window.SnakeParadise = window.SnakeParadise || {});

  const DIRS = {
    up:    { x: 0,  y: -1, angle: -Math.PI / 2 },
    down:  { x: 0,  y: 1,  angle: Math.PI / 2 },
    left:  { x: -1, y: 0,  angle: Math.PI },
    right: { x: 1,  y: 0,  angle: 0 }
  };

  const OPPOSITE = { up: "down", down: "up", left: "right", right: "left" };

  function pickWeightedFruit() {
    const total = SP.FRUITS.reduce((s, f) => s + f.weight, 0);
    let r = Math.random() * total;
    for (const f of SP.FRUITS) {
      r -= f.weight;
      if (r <= 0) return f;
    }
    return SP.FRUITS[0];
  }

  class SnakeGame {
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.cb = callbacks || {};

      // Responsive grid dimensions (recalculated on resize/start)
      this.cols = 18;
      this.rows = 16;
      this.cellSize = 32;
      this.dpr = 1;

      // State machine: idle | countdown | playing | paused | dying | gameover
      this.state = "idle";
      this.time = 0;
      this.lastFrame = 0;
      this.rafId = null;

      // Run data
      this.mode = "classic";
      this.diffId = "medium";
      this.skin = SP.SKINS[0];
      this.env = SP.ENVIRONMENTS[0];
      this.showGrid = true;
      this.perfMode = false;

      this.snake = [];
      this.prevSnake = [];
      this.dir = "right";
      this.visualHeadAngle = 0;
      this.inputQueue = [];
      this.moveAccum = 0;
      this.growPending = 0;

      this.score = 0;
      this.fruitsCollected = 0;
      this.level = 1;
      this.maxLen = 3;
      this.powerUpsUsed = 0;
      this.combo = 0;
      this.comboTimer = 0;

      this.fruit = null;
      this.goldenFruit = null;
      this.powerUp = null;
      this.activePowerUps = { double: 0, slow: 0, shield: 0 };

      this.particles = [];
      this.popups = [];
      this.bulges = [];
      this.eatTimer = 0;
      this.deadTimer = 0;
      this.deathReason = "";
      this.deathIcon = "😵";
      this.shakeMag = 0;
      this.shieldCooldown = 0;
      this.pendingNewUnlocks = [];

      // Countdown state
      this.countdownStep = 3;
      this.countdownTimer = 0;
    }

    configure({ mode, diffId, skin, env, showGrid, perfMode }) {
      if (mode) this.mode = mode;
      if (diffId) this.diffId = diffId;
      if (skin) this.skin = skin;
      if (env) this.env = env;
      if (typeof showGrid === "boolean") this.showGrid = showGrid;
      if (typeof perfMode === "boolean") this.perfMode = perfMode;
    }

    computeBoardSize(availW, availH) {
      // Pick clean grid dimensions suited for portrait phones vs landscape/desktop
      const isPortrait = availH > availW * 1.12;
      const targetCols = isPortrait ? 14 : (availW > 700 ? 20 : 16);
      const targetRows = isPortrait ? 16 : (availH > 560 ? 16 : 12);

      const cols = this.state === "playing" || this.state === "paused" || this.state === "countdown"
        ? this.cols : targetCols;
      const rows = this.state === "playing" || this.state === "paused" || this.state === "countdown"
        ? this.rows : targetRows;

      this.cols = cols;
      this.rows = rows;

      const padding = 24;
      const maxCellW = Math.floor((availW - padding) / cols);
      const maxCellH = Math.floor((availH - padding) / rows);
      this.cellSize = Math.max(16, Math.min(44, Math.min(maxCellW, maxCellH)));

      const cssW = this.cols * this.cellSize;
      const cssH = this.rows * this.cellSize;
      this.dpr = Math.min(window.devicePixelRatio || 1, this.perfMode ? 1.25 : 2);

      this.canvas.style.width = `${cssW}px`;
      this.canvas.style.height = `${cssH}px`;
      this.canvas.width = Math.round(cssW * this.dpr);
      this.canvas.height = Math.round(cssH * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    startNewRun(availW, availH) {
      this.state = "idle"; // allow fresh grid sizing
      this.computeBoardSize(availW, availH);

      const startX = Math.floor(this.cols * 0.38);
      const startY = Math.floor(this.rows * 0.5);
      this.snake = [
        { x: startX, y: startY },
        { x: startX - 1, y: startY },
        { x: startX - 2, y: startY }
      ];
      this.prevSnake = this.snake.map((s) => ({ ...s }));
      this.dir = "right";
      this.visualHeadAngle = 0;
      this.inputQueue = [];
      this.moveAccum = 0;
      this.growPending = 0;

      this.score = 0;
      this.fruitsCollected = 0;
      this.level = 1;
      this.maxLen = this.snake.length;
      this.powerUpsUsed = 0;
      this.combo = 0;
      this.comboTimer = 0;

      this.goldenFruit = null;
      this.powerUp = null;
      this.activePowerUps = { double: 0, slow: 0, shield: 0 };
      this.particles = [];
      this.popups = [];
      this.bulges = [];
      this.eatTimer = 0;
      this.deadTimer = 0;
      this.shakeMag = 0;
      this.shieldCooldown = 0;
      this.pendingNewUnlocks = [];

      this.spawnFruit();

      // Begin snappy 3-2-1-GO countdown
      this.state = "countdown";
      this.countdownStep = 3;
      this.countdownTimer = 0.68;
      this.cb.onHudUpdate?.(this.getHudSnapshot());
      this.cb.onCountdown?.(3, false);
      SP.Audio.playCountdown(false);
    }

    startLoop() {
      if (this.rafId) return;
      this.lastFrame = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrame) / 1000));
        this.lastFrame = now;
        this.update(dt);
        this.render();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    stopLoop() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    pause() {
      if (this.state === "playing") {
        this.state = "paused";
        this.cb.onPauseChange?.(true);
      }
    }

    resume() {
      if (this.state === "paused") {
        this.state = "playing";
        this.lastFrame = performance.now();
        this.cb.onPauseChange?.(false);
      }
    }

    queueDirection(nextDir) {
      if (!DIRS[nextDir]) return;
      if (this.state !== "playing" && this.state !== "countdown") return;

      const lastPlanned = this.inputQueue.length > 0
        ? this.inputQueue[this.inputQueue.length - 1]
        : this.dir;

      if (nextDir === lastPlanned || nextDir === OPPOSITE[lastPlanned]) return;
      if (this.inputQueue.length < 2) {
        this.inputQueue.push(nextDir);
        if (this.state === "playing") {
          SP.Audio.playTurn();
          this.cb.onVibrate?.(8);
        }
      }
    }

    getCurrentSpeed() {
      const diff = SP.DIFFICULTIES[this.diffId] || SP.DIFFICULTIES.medium;
      let spd = Math.min(diff.maxSpeed, diff.baseSpeed + (this.level - 1) * diff.speedStep);
      if (this.activePowerUps.slow > 0) {
        spd *= 0.62;
      }
      return spd;
    }

    getHudSnapshot() {
      return {
        score: this.score,
        fruits: this.fruitsCollected,
        level: this.level,
        length: this.snake.length,
        combo: this.combo,
        activePowerUps: { ...this.activePowerUps },
        mode: this.mode,
        diffId: this.diffId
      };
    }

    isCellOccupied(x, y) {
      if (this.snake.some((s) => s.x === x && s.y === y)) return true;
      if (this.fruit && this.fruit.x === x && this.fruit.y === y) return true;
      if (this.goldenFruit && this.goldenFruit.x === x && this.goldenFruit.y === y) return true;
      if (this.powerUp && this.powerUp.x === x && this.powerUp.y === y) return true;
      return false;
    }

    findFreeCell() {
      const free = [];
      for (let y = 0; y < this.rows; y++) {
        for (let x = 0; x < this.cols; x++) {
          if (!this.isCellOccupied(x, y)) free.push({ x, y });
        }
      }
      if (!free.length) return null;
      return free[Math.floor(Math.random() * free.length)];
    }

    spawnFruit() {
      const cell = this.findFreeCell();
      if (!cell) return;
      const meta = pickWeightedFruit();
      this.fruit = { x: cell.x, y: cell.y, meta, spawnTime: this.time };
    }

    maybeSpawnBonus() {
      const diff = SP.DIFFICULTIES[this.diffId] || SP.DIFFICULTIES.medium;
      if (!this.goldenFruit && Math.random() < diff.goldenChance) {
        const cell = this.findFreeCell();
        if (cell) {
          this.goldenFruit = {
            x: cell.x,
            y: cell.y,
            meta: pickWeightedFruit(),
            life: 10.5,
            maxLife: 10.5
          };
          this.cb.onToast?.("✨ Golden Fruit appeared!");
        }
      } else if (!this.powerUp && Math.random() < diff.powerUpChance) {
        const cell = this.findFreeCell();
        if (cell) {
          const types = Object.keys(SP.POWERUPS);
          const typeId = types[Math.floor(Math.random() * types.length)];
          this.powerUp = {
            x: cell.x,
            y: cell.y,
            typeId,
            life: 11.5,
            maxLife: 11.5
          };
        }
      }
    }

    update(dt) {
      this.time += dt;

      // Update visual FX even during dying/gameover so particles finish naturally!
      this.updateParticles(dt);
      this.updatePopups(dt);
      // Smoothly interpolate cartoon head rotation around corners
      const targetAng = DIRS[this.dir].angle;
      let diffAng = targetAng - (this.visualHeadAngle ?? targetAng);
      while (diffAng > Math.PI) diffAng -= Math.PI * 2;
      while (diffAng < -Math.PI) diffAng += Math.PI * 2;
      this.visualHeadAngle = (this.visualHeadAngle ?? targetAng) + diffAng * Math.min(1, dt * 18);
      if (this.shakeMag > 0) this.shakeMag = Math.max(0, this.shakeMag - dt * 28);
      if (this.eatTimer > 0) this.eatTimer = Math.max(0, this.eatTimer - dt);
      if (this.shieldCooldown > 0) this.shieldCooldown = Math.max(0, this.shieldCooldown - dt);

      // Travel gulp bulges down the snake body
      this.bulges = this.bulges
        .map((b) => b + dt * 1.45)
        .filter((b) => b < 1.08);

      if (this.state === "countdown") {
        this.countdownTimer -= dt;
        if (this.countdownTimer <= 0) {
          this.countdownStep -= 1;
          if (this.countdownStep > 0) {
            this.countdownTimer = 0.65;
            this.cb.onCountdown?.(this.countdownStep, false);
            SP.Audio.playCountdown(false);
          } else if (this.countdownStep === 0) {
            this.countdownTimer = 0.42;
            this.cb.onCountdown?.("GO!", true);
            SP.Audio.playCountdown(true);
          } else {
            this.state = "playing";
            this.cb.onCountdownDone?.();
          }
        }
        return;
      }

      if (this.state === "dying") {
        this.deadTimer += dt;
        if (this.deadTimer >= 0.88) {
          this.finishGameOver();
        }
        return;
      }

      if (this.state !== "playing") return;

      // Combo timer
      if (this.comboTimer > 0) {
        this.comboTimer -= dt;
        if (this.comboTimer <= 0) {
          this.combo = 0;
          this.cb.onCombo?.(0);
        }
      }

      // Active power-up timers
      let puChanged = false;
      for (const k of ["double", "slow", "shield"]) {
        if (this.activePowerUps[k] > 0) {
          this.activePowerUps[k] = Math.max(0, this.activePowerUps[k] - dt);
          puChanged = true;
        }
      }
      if (puChanged) this.cb.onHudUpdate?.(this.getHudSnapshot());

      // Timed bonus items
      if (this.goldenFruit) {
        this.goldenFruit.life -= dt;
        if (this.goldenFruit.life <= 0) {
          this.spawnBurst(this.goldenFruit.x, this.goldenFruit.y, "#ffe066", 10);
          this.goldenFruit = null;
        }
      }
      if (this.powerUp) {
        this.powerUp.life -= dt;
        if (this.powerUp.life <= 0) {
          this.powerUp = null;
        }
      }

      // Fixed-timestep logical snake ticks
      const stepTime = 1 / this.getCurrentSpeed();
      this.moveAccum += dt;
      while (this.moveAccum >= stepTime && this.state === "playing") {
        this.moveAccum -= stepTime;
        this.stepSnake();
      }
    }

    stepSnake() {
      if (this.inputQueue.length > 0) {
        const next = this.inputQueue.shift();
        if (next !== OPPOSITE[this.dir]) this.dir = next;
      }

      const d = DIRS[this.dir];
      const head = this.snake[0];
      let nx = head.x + d.x;
      let ny = head.y + d.y;

      // Wall handling
      const hitWall = nx < 0 || ny < 0 || nx >= this.cols || ny >= this.rows;
      if (hitWall) {
        if (this.mode === "endless") {
          nx = (nx + this.cols) % this.cols;
          ny = (ny + this.rows) % this.rows;
        } else if (this.activePowerUps.shield > 0) {
          // Shield saves you! Turn safely perpendicular
          this.consumeShield(head.x, head.y);
          const turnOpts = (this.dir === "left" || this.dir === "right")
            ? (head.y > this.rows / 2 ? ["up", "down"] : ["down", "up"])
            : (head.x > this.cols / 2 ? ["left", "right"] : ["right", "left"]);
          const chosen = turnOpts.find((t) => {
            const tx = head.x + DIRS[t].x;
            const ty = head.y + DIRS[t].y;
            return tx >= 0 && ty >= 0 && tx < this.cols && ty < this.rows;
          }) || turnOpts[0];
          this.dir = chosen;
          nx = head.x + DIRS[chosen].x;
          ny = head.y + DIRS[chosen].y;
        } else {
          this.triggerDeath("Bonked into the wall!", "💥");
          return;
        }
      }

      // Self collision check (vacating tail tip is safe unless growing)
      const checkLen = this.growPending > 0 ? this.snake.length : this.snake.length - 1;
      const hitSelf = this.snake.slice(0, checkLen).some((s) => s.x === nx && s.y === ny);
      if (hitSelf) {
        if (this.activePowerUps.shield > 0 || this.shieldCooldown > 0) {
          if (this.shieldCooldown <= 0) this.consumeShield(nx, ny);
        } else {
          this.triggerDeath("Oops! Tangled your own tail!", "😵");
          return;
        }
      }

      // Commit move & snapshot previous positions for silky interpolation
      this.prevSnake = this.snake.map((s) => ({ ...s }));
      this.snake.unshift({ x: nx, y: ny });

      if (this.growPending > 0) {
        this.growPending -= 1;
        this.prevSnake.push({ ...this.prevSnake[this.prevSnake.length - 1] });
      } else {
        this.snake.pop();
      }

      if (this.snake.length > this.maxLen) this.maxLen = this.snake.length;

      // Check pickups!
      if (this.fruit && nx === this.fruit.x && ny === this.fruit.y) {
        this.handleEatFruit(this.fruit, false);
      } else if (this.goldenFruit && nx === this.goldenFruit.x && ny === this.goldenFruit.y) {
        this.handleEatFruit(this.goldenFruit, true);
      }

      if (this.powerUp && nx === this.powerUp.x && ny === this.powerUp.y) {
        this.handlePickupPowerUp(this.powerUp);
      }
    }

    consumeShield(x, y) {
      this.activePowerUps.shield = 0;
      this.shieldCooldown = 0.7;
      this.shakeMag = 7;
      SP.Audio.playShieldBreak();
      this.spawnBurst(x, y, "#7eff8c", 22);
      this.addPopup(x, y, "SHIELD SAVED!", "#96ff9b");
      this.cb.onVibrate?.([25, 25, 25]);
    }

    handleEatFruit(item, isGolden) {
      const diff = SP.DIFFICULTIES[this.diffId] || SP.DIFFICULTIES.medium;
      this.fruitsCollected += 1;
      this.growPending += isGolden ? 2 : 1;
      this.eatTimer = 0.28;
      this.bulges.push(0.02);

      // Combo system
      this.combo = this.comboTimer > 0 ? Math.min(8, this.combo + 1) : 1;
      this.comboTimer = 4.2;

      let pts = item.meta.points * diff.scoreMult;
      if (isGolden) pts *= 3;
      if (this.activePowerUps.double > 0) pts *= 2;
      if (this.combo >= 3) pts += (this.combo - 2) * 5;
      pts = Math.round(pts);

      this.score += pts;

      // Level progression
      const newLevel = 1 + Math.floor(this.fruitsCollected / diff.levelEveryFruits);
      if (newLevel > this.level) {
        this.level = newLevel;
        SP.Audio.playLevelUp();
        this.shakeMag = 5;
        this.addPopup(item.x, item.y - 0.8, `LEVEL ${this.level}!`, "#7eff8c", true);
        this.cb.onToast?.(`🚀 Level ${this.level}! Speeding up!`);
      }

      // Juicy explosion & sound
      const burstCol = isGolden ? "#ffe066" : item.meta.splash;
      this.spawnBurst(item.x, item.y, burstCol, isGolden ? 28 : 16);
      this.addPopup(item.x, item.y, isGolden ? `✨ +${pts}` : `+${pts}`, isGolden ? "#ffe066" : "#fff", isGolden);

      if (isGolden) {
        SP.Audio.playGolden();
        this.shakeMag = 8;
        this.cb.onVibrate?.([30, 20, 40]);
        this.goldenFruit = null;
      } else {
        SP.Audio.playEat(this.combo);
        this.cb.onVibrate?.(16);
        this.fruit = null;
        this.spawnFruit();
        this.maybeSpawnBonus();
      }

      // Track persistence & instant unlocks!
      const newly = SP.Storage.recordFruit(item.meta.id, isGolden);
      if (newly.length) {
        newly.forEach((n) => {
          this.pendingNewUnlocks.push(n);
          const label = n.kind === "skin"
            ? `🐍 Skin Unlocked: ${n.item.name}`
            : n.kind === "env"
            ? `${n.item.emoji} World Unlocked: ${n.item.name}`
            : `${n.item.icon} Badge: ${n.item.title}`;
          this.cb.onToast?.(label);
        });
      }

      if (this.combo >= 2) this.cb.onCombo?.(this.combo);
      this.cb.onHudUpdate?.(this.getHudSnapshot(), true);
    }

    handlePickupPowerUp(item) {
      const meta = SP.POWERUPS[item.typeId];
      this.powerUpsUsed += 1;
      this.activePowerUps[item.typeId] = meta.duration;
      this.powerUp = null;
      this.eatTimer = 0.24;
      SP.Audio.playPowerUp();
      this.spawnBurst(item.x, item.y, meta.color, 20);
      this.addPopup(item.x, item.y, `${meta.emoji} ${meta.name}`, meta.color, true);
      this.cb.onVibrate?.([20, 15, 25]);
      this.cb.onHudUpdate?.(this.getHudSnapshot());
    }

    triggerDeath(reason, icon) {
      if (this.state === "dying" || this.state === "gameover") return;
      this.state = "dying";
      this.deadTimer = 0;
      this.deathReason = reason;
      this.deathIcon = icon;
      this.shakeMag = 12;
      SP.Audio.playGameOver();
      this.cb.onVibrate?.([60, 40, 80]);

      const head = this.snake[0];
      this.spawnBurst(head.x, head.y, "#ff5c77", 24);
      this.spawnBurst(head.x, head.y, "#ffe066", 12);
    }

    finishGameOver() {
      this.state = "gameover";
      const result = SP.Storage.recordRun({
        score: this.score,
        mode: this.mode,
        diff: this.diffId,
        maxLen: this.maxLen,
        level: this.level,
        powerUps: this.powerUpsUsed
      });

      const allNew = [...this.pendingNewUnlocks, ...result.newly];
      // Deduplicate
      const seen = new Set();
      const uniqueUnlocks = allNew.filter((u) => {
        const k = `${u.kind}_${u.item.id}`;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      });

      if (result.isNewGlobalBest && this.score > 0) {
        this.spawnConfetti();
      }

      this.cb.onGameOver?.({
        score: this.score,
        best: Math.max(this.score, SP.Storage.get().stats.bestScore),
        modeBest: SP.Storage.getBest(this.mode, this.diffId),
        fruits: this.fruitsCollected,
        maxLen: this.maxLen,
        level: this.level,
        reason: this.deathReason,
        icon: this.deathIcon,
        isNewBest: result.isNewGlobalBest && this.score > 0,
        unlocks: uniqueUnlocks
      });
    }

    spawnBurst(gx, gy, color, count) {
      if (this.perfMode) count = Math.ceil(count * 0.55);
      const cx = (gx + 0.5) * this.cellSize;
      const cy = (gy + 0.5) * this.cellSize;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = (1.6 + Math.random() * 4.2) * (this.cellSize * 0.9);
        this.particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 20,
          r: 2.8 + Math.random() * (this.cellSize * 0.14),
          color: i % 4 === 0 ? "#ffffff" : color,
          life: 0.45 + Math.random() * 0.35,
          maxLife: 0.8,
          gravity: 160
        });
      }
    }

    spawnConfetti() {
      const cols = ["#ffe066", "#ff5c77", "#6fffe9", "#7bf15b", "#c084fc"];
      const w = this.cols * this.cellSize;
      for (let i = 0; i < 42; i++) {
        this.particles.push({
          x: Math.random() * w,
          y: -10,
          vx: (Math.random() - 0.5) * 140,
          vy: 60 + Math.random() * 140,
          r: 4 + Math.random() * 4,
          color: cols[i % cols.length],
          life: 1.8 + Math.random() * 0.9,
          maxLife: 2.7,
          gravity: 120
        });
      }
    }

    addPopup(gx, gy, text, color, big = false) {
      this.popups.push({
        x: (gx + 0.5) * this.cellSize,
        y: (gy + 0.35) * this.cellSize,
        text,
        color,
        big,
        life: big ? 1.05 : 0.78,
        maxLife: big ? 1.05 : 0.78
      });
    }

    updateParticles(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += p.gravity * dt;
        p.vx *= 0.96;
      }
    }

    updatePopups(dt) {
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const p = this.popups[i];
        p.life -= dt;
        p.y -= 36 * dt;
        if (p.life <= 0) this.popups.splice(i, 1);
      }
    }

    buildInterpolatedRuns() {
      const alpha = (this.state === "playing")
        ? Math.min(1, this.moveAccum * this.getCurrentSpeed())
        : 1;

      const cs = this.cellSize;
      const count = this.snake.length;
      if (count === 0) return [];

      // 1. Compute unwrapped continuous coordinates for the head
      const hCur = this.snake[0];
      const hPrev = this.prevSnake[0] || hCur;
      let hdx = hCur.x - hPrev.x;
      let hdy = hCur.y - hPrev.y;
      if (Math.abs(hdx) > 1) hdx = hdx > 0 ? hdx - this.cols : hdx + this.cols;
      if (Math.abs(hdy) > 1) hdy = hdy > 0 ? hdy - this.rows : hdy + this.rows;

      let hx = hPrev.x + hdx * alpha;
      let hy = hPrev.y + hdy * alpha;
      // Keep head anchor smoothly inside [0, cols) x [0, rows)
      hx = ((hx % this.cols) + this.cols) % this.cols;
      hy = ((hy % this.rows) + this.rows) % this.rows;

      // 2. Unwrap EVERY body segment continuously relative to the previous segment!
      //    This produces ONE unbroken polyline even when crossing Endless portal walls
      //    or corners — ZERO splitting, ZERO popping, ZERO gaps!
      const pts = [{ x: (hx + 0.5) * cs, y: (hy + 0.5) * cs }];
      let prevGridX = hx;
      let prevGridY = hy;

      for (let i = 1; i < count; i++) {
        const cur = this.snake[i];
        const prev = this.prevSnake[i] || cur;

        let dx = cur.x - prev.x;
        let dy = cur.y - prev.y;
        if (Math.abs(dx) > 1) dx = dx > 0 ? dx - this.cols : dx + this.cols;
        if (Math.abs(dy) > 1) dy = dy > 0 ? dy - this.rows : dy + this.rows;

        let gx = prev.x + dx * alpha;
        let gy = prev.y + dy * alpha;

        // Unwrap relative to prevGridX/Y so |gx - prevGridX| <= cols/2
        while (gx - prevGridX > this.cols * 0.5) gx -= this.cols;
        while (gx - prevGridX < -this.cols * 0.5) gx += this.cols;
        while (gy - prevGridY > this.rows * 0.5) gy -= this.rows;
        while (gy - prevGridY < -this.rows * 0.5) gy += this.rows;

        pts.push({ x: (gx + 0.5) * cs, y: (gy + 0.5) * cs });
        prevGridX = gx;
        prevGridY = gy;
      }

      return [pts];
    }

    render() {
      const ctx = this.ctx;
      const w = this.cols * this.cellSize;
      const h = this.rows * this.cellSize;

      ctx.save();
      if (this.shakeMag > 0.2) {
        const sx = (Math.random() - 0.5) * this.shakeMag;
        const sy = (Math.random() - 0.5) * this.shakeMag;
        ctx.translate(sx, sy);
      }

      // 1. Board tiles & world border styling
      SP.Art.drawBoard(ctx, this.cols, this.rows, this.cellSize, this.env, this.showGrid, this.mode, this.time);

      // 2. Active Fruits & Power-Ups
      if (this.fruit) {
        SP.Art.drawFruit(
          ctx,
          (this.fruit.x + 0.5) * this.cellSize,
          (this.fruit.y + 0.5) * this.cellSize,
          this.cellSize,
          this.fruit.meta.id,
          false,
          this.time,
          this.perfMode
        );
      }

      if (this.goldenFruit) {
        const gx = (this.goldenFruit.x + 0.5) * this.cellSize;
        const gy = (this.goldenFruit.y + 0.5) * this.cellSize;
        // Countdown ring around golden fruit
        const pct = Math.max(0, this.goldenFruit.life / this.goldenFruit.maxLife);
        ctx.save();
        ctx.strokeStyle = "rgba(255, 224, 90, 0.85)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(gx, gy, this.cellSize * 0.52, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
        ctx.stroke();
        ctx.restore();
        SP.Art.drawFruit(ctx, gx, gy, this.cellSize, this.goldenFruit.meta.id, true, this.time, this.perfMode);
      }

      if (this.powerUp) {
        SP.Art.drawPowerUp(
          ctx,
          (this.powerUp.x + 0.5) * this.cellSize,
          (this.powerUp.y + 0.5) * this.cellSize,
          this.cellSize,
          this.powerUp.typeId,
          this.time,
          this.powerUp.life / this.powerUp.maxLife
        );
      }

      // 3. Smooth Animated Cartoon Snake!
      if (this.snake.length > 0) {
        const runs = this.buildInterpolatedRuns();
        const headPos = runs[0]?.[0] || { x: 0, y: 0 };
        const lookItem = this.goldenFruit || this.fruit;
        const lookTarget = lookItem
          ? { x: (lookItem.x + 0.5) * this.cellSize, y: (lookItem.y + 0.5) * this.cellSize }
          : null;

        SP.Art.drawSnake(ctx, {
          runs,
          headPos,
          headAngle: this.visualHeadAngle ?? DIRS[this.dir].angle,
          cellSize: this.cellSize,
          skin: this.skin,
          time: this.time,
          lookTarget,
          eatTimer: this.eatTimer,
          bulges: this.bulges,
          dead: this.state === "dying" || this.state === "gameover",
          deadTimer: this.deadTimer,
          activePowerUps: this.activePowerUps,
          perfMode: this.perfMode,
          wrapWidth: this.mode === "endless" ? w : 0,
          wrapHeight: this.mode === "endless" ? h : 0
        });
      }

      // 4. Particles (fruit splash & confetti)
      this.particles.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (0.4 + 0.6 * (p.life / p.maxLife)), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // 5. Floating Score Popups
      this.popups.forEach((p) => {
        ctx.save();
        const a = Math.max(0, Math.min(1, (p.life / p.maxLife) * 1.4));
        ctx.globalAlpha = a;
        ctx.font = `900 ${Math.round(this.cellSize * (p.big ? 0.6 : 0.48))}px "Fredoka", "Nunito", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.strokeStyle = "rgba(0,0,0,0.65)";
        ctx.lineWidth = 4;
        ctx.strokeText(p.text, p.x, p.y);
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, p.x, p.y);
        ctx.restore();
      });

      ctx.restore();
    }
  }

  SP.SnakeGame = SnakeGame;
})();
