// PvZ Web Port 1.0.2 — Game Engine, Entities, HUD, Touch/Mouse & Loop
function getCellAt(mx, my) {
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      if (mx >= X_LINES[c] && mx <= X_LINES[c + 1] && my >= Y_LINES[r] && my <= Y_LINES[r + 1]) {
        return [r, c];
      }
    }
  }
  return null;
}

function cellCenter(r, c) {
  return [(X_LINES[c] + X_LINES[c + 1]) / 2, (Y_LINES[r] + Y_LINES[r + 1]) / 2];
}

function drawHpBar(ctx, bx, by, bw, bh, hp, maxHp, overrideCol = null) {
  const ratio = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
  ctx.fillStyle = "#12161a";
  roundRectPath(ctx, bx - 1, by - 1, bw + 2, bh + 2, 4); ctx.fill();
  const fw = bw * ratio;
  if (fw > 0.5) {
    ctx.fillStyle = overrideCol || (ratio > 0.55 ? "#4ccc54" : (ratio > 0.25 ? "#f4c434" : "#e0443e"));
    roundRectPath(ctx, bx, by, fw, bh, 3); ctx.fill();
  }
  ctx.strokeStyle = "#0c0e12"; ctx.lineWidth = 1;
  roundRectPath(ctx, bx - 1, by - 1, bw + 2, bh + 2, 4); ctx.stroke();
}

function drawSpriteCentered(ctx, key, cx, cy, dw, dh, angle = 0, slowed = false) {
  const sp = RAW_SPRITES[key];
  if (!sp) return false;
  ctx.save();
  ctx.translate(cx, cy);
  if (angle) ctx.rotate(angle);
  if (slowed) ctx.filter = "hue-rotate(150deg) saturate(1.4) brightness(1.05)";
  ctx.drawImage(sp, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();
  return true;
}

class Explosion {
  constructor(x, y) { this.x = x; this.y = y; this.timer = 20; this.maxTimer = 20; }
  update() { this.timer -= 1; }
  draw(ctx) {
    if (this.timer <= 0) return;
    const radius = 80 * (1 - this.timer / this.maxTimer);
    const alpha = Math.max(0, this.timer / this.maxTimer);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#ff6400";
    ctx.beginPath(); ctx.arc(this.x, this.y, radius, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffff00";
    ctx.beginPath(); ctx.arc(this.x, this.y, radius * 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

class Lawnmower {
  constructor(row) {
    this.row = row; this.x = X_LINES[0] - 30;
    this.y = (Y_LINES[row] + Y_LINES[row + 1]) / 2;
    this.active = false; this.used = false; this.speed = 15;
  }
  update(g) {
    if (!this.active) return;
    this.x += this.speed;
    for (const z of g.zombies) {
      if (z.row === this.row && !z.dying) { z.hp = 0; z.dying = true; z.deathTimer = 0; }
    }
    if (this.x > SCREEN_W) { this.active = false; this.used = true; }
  }
  draw(ctx) {
    if (!this.used) {
      if (!drawSpriteCentered(ctx, "lawnmower", this.x, this.y, 60, 60)) {
        ctx.fillStyle = "#dc3c3c"; ctx.fillRect(this.x - 20, this.y - 10, 40, 20);
      }
    }
  }
}

class Plant {
  constructor(row, col, kind) {
    this.row = row; this.col = col; this.kind = kind;
    this.maxHp = kind === "wallnut" ? 2000 : 300;
    this.hp = this.maxHp;
    [this.x, this.y] = cellCenter(row, col);
    this.cooldown = 0;
    this.sunTimer = kind === "sunflower" ? 1440 : 0;
    this.bob = Math.random() * 6.28;
    this.armTimer = kind === "potato_mine" ? 900 : 0;
    this.chewTimer = 0; this.biteAnim = 0; this.biteCooldown = 0; this.isMine = false;
  }
  update(g) {
    if (this.kind !== "potato_mine") this.bob += 0.08;
    if (this.biteAnim > 0) this.biteAnim -= 1;
    if (this.biteCooldown > 0) this.biteCooldown -= 1;
    if (this.kind === "sunflower") {
      this.sunTimer -= 1;
      if (this.sunTimer <= 0) {
        g.sun += 50;
        g.suns.push(new Sun(this.x + (Math.random() * 20 - 10), this.y));
        this.sunTimer = 1440;
      }
    } else if (this.kind === "peashooter" || this.kind === "snow_pea") {
      this.cooldown -= 1;
      if (this.cooldown <= 0) {
        for (const z of g.zombies) {
          if (z.row === this.row && z.x > this.x && !z.dying) {
            g.peas.push(new Pea(this.x + 20, this.y - 6, this.row, this.kind === "snow_pea"));
            this.cooldown = 85; break;
          }
        }
      }
    } else if (this.kind === "potato_mine") {
      if (this.armTimer > 0) { this.armTimer -= 1; this.isMine = false; }
      else this.isMine = true;
    } else if (this.kind === "chomper") {
      if (this.chewTimer > 0) this.chewTimer -= 1;
      else {
        const reach = this.x + 160;
        for (const z of g.zombies) {
          if (z.row === this.row && !z.dying && z.x > this.x && z.x <= reach) {
            if (z.zt === "gargantuar") {
              if (this.biteCooldown <= 0) {
                z.hp -= 40; this.biteAnim = 15; this.biteCooldown = 90;
                if (z.hp <= 0) { z.dying = true; z.deathTimer = 0; g.kills += 1; g.syncBestKills(); }
              }
            } else {
              z.hp = 0; z.dying = true; z.deathTimer = 0; this.chewTimer = 900; g.kills += 1; g.syncBestKills();
            }
            break;
          }
        }
      }
    }
  }
  draw(ctx) {
    if (this.kind === "potato_mine" && this.armTimer <= 0) {
      const pulse = Math.sin(performance.now() * 0.01) * 5;
      drawSpriteCentered(ctx, "potato_mine", this.x, this.y, 60 + pulse, 60 + pulse);
      if (SETTINGS.show_plant_hp && this.hp < this.maxHp) drawHpBar(ctx, this.x - 30, this.y - 50, 60, 6, this.hp, this.maxHp);
      return;
    }
    const oy = Math.sin(this.bob) * 3;
    const cy = this.y + oy;
    if (this.kind === "sunflower") drawSpriteCentered(ctx, "sunflower", this.x, cy, 60, 60);
    else if (this.kind === "peashooter") drawSpriteCentered(ctx, "peashooter", this.x, cy, 65, 65);
    else if (this.kind === "snow_pea") drawSpriteCentered(ctx, "snow_pea", this.x, cy, 95, 80);
    else if (this.kind === "wallnut") drawSpriteCentered(ctx, this.hp < this.maxHp * 0.5 ? "wallnut_broken" : "wallnut", this.x, cy, 85, 75);
    else if (this.kind === "potato_mine") drawSpriteCentered(ctx, this.armTimer > 0 ? "potato_mine_armed" : "potato_mine", this.x, cy, this.armTimer > 0 ? 110 : 60, this.armTimer > 0 ? 110 : 60);
    else if (this.kind === "chomper") {
      if (this.biteAnim > 0) drawSpriteCentered(ctx, "chomper", this.x, cy, 120, 120, (25 * Math.sin(this.biteAnim * 0.4) * Math.PI) / 180);
      else if (this.chewTimer > 0) drawSpriteCentered(ctx, RAW_SPRITES.chomper_eating ? "chomper_eating" : "chomper", this.x, cy, 120, 120);
      else drawSpriteCentered(ctx, "chomper", this.x, cy, 120, 120);
    }
    if (SETTINGS.show_plant_hp && this.hp < this.maxHp) drawHpBar(ctx, this.x - 30, this.y - 50, 60, 6, this.hp, this.maxHp);
  }
}

class Pea {
  constructor(x, y, row, isSnow = false) {
    this.x = x; this.y = y; this.row = row; this.speed = 10; this.damage = 20; this.isSnow = isSnow;
  }
  update() { this.x += this.speed; }
  draw(ctx) {
    const cx = this.x, cy = this.y;
    if (this.isSnow) {
      ctx.fillStyle = "rgba(120,220,255,0.38)";
      roundRectPath(ctx, cx - 16, cy - 4, 14, 8, 4); ctx.fill();
      ctx.fillStyle = "#184e88"; ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#5ed0ff"; ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#e6faff"; ctx.beginPath(); ctx.arc(cx - 2, cy - 3, 3, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = "#1a5a1a"; ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#68d648"; ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#e1ffbe"; ctx.beginPath(); ctx.arc(cx - 2, cy - 3, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
}

class Zombie {
  constructor(row, zt = "normal") {
    this.row = row; this.zt = zt; this.x = SCREEN_W - 30;
    this.y = cellCenter(row, 0)[1];
    this.walk = 0; this.eating = false; this.dying = false; this.deathTimer = 0;
    this.attackTimer = 0; this.speed = 0.33; this.slowTimer = 0;
    this.enraged = false; this.hasDoor = false; this.doorHp = 0; this.newspaperHp = 0;
    if (zt === "normal") { this.maxHp = 270; this.spriteKey = "zombie"; }
    else if (zt === "cone") { this.maxHp = 560; this.spriteKey = "zombie_cone"; }
    else if (zt === "bucket") { this.maxHp = 800; this.spriteKey = "zombie_bucket"; }
    else if (zt === "gargantuar") { this.maxHp = 1500; this.speed = 0.25; this.spriteKey = "zombie_gargantuar"; }
    else if (zt === "newspaper") { this.maxHp = 270; this.spriteKey = "zombie_newspaper"; this.newspaperHp = 150; }
    else if (zt === "door") { this.maxHp = 270; this.spriteKey = "zombie_door"; this.hasDoor = true; this.doorHp = 550; }
    this.hp = this.maxHp;
  }
  update(g, dt) {
    if (this.dying) { this.deathTimer += 1; return; }
    if (this.slowTimer > 0) this.slowTimer -= 1;
    if (this.zt === "newspaper" && !this.enraged && this.newspaperHp <= 0) {
      this.enraged = true; this.attackTimer = 0; this.spriteKey = "zombie_newspaper_angry";
    }
    if (this.hasDoor && this.doorHp <= 0) { this.hasDoor = false; this.spriteKey = "zombie"; }
    if (this.x < X_LINES[0] - 10) {
      const mower = g.lawnmowers[this.row];
      if (!mower.used) { if (!mower.active) mower.active = true; return; }
      g.state = "lose"; return;
    }
    this.walk += 0.15;
    let target = null;
    const hitbox = this.zt === "gargantuar" ? 100 : 80;
    for (const p of g.plants) {
      if (p.row === this.row && Math.abs(p.x - this.x) < hitbox && p.x < this.x) {
        if (p.isMine) continue;
        target = p; break;
      }
    }
    if (target) {
      this.eating = true;
      if (this.zt === "gargantuar") {
        if (this.attackTimer <= 0) { target.hp = 0; this.attackTimer = 120; g.shakeScreen = 4; }
        else this.attackTimer -= 1;
      } else {
        target.hp -= (this.enraged ? 100 : 66.67) * dt;
      }
      if (target.hp <= 0) g.plants = g.plants.filter(pl => pl !== target);
      return;
    }
    this.eating = false;
    let spd = this.speed * (this.slowTimer > 0 ? 0.5 : 1);
    if (this.enraged) spd *= 3.5;
    this.x -= spd;
  }
  draw(ctx) {
    const dw = this.zt === "gargantuar" ? 160 : (this.spriteKey === "zombie_door" ? 110 : 60);
    const dh = this.zt === "gargantuar" ? 240 : 100;
    if (this.dying) {
      const alpha = Math.max(0, 1 - (this.deathTimer * 0.425) / 255);
      const ang = (Math.min(90, this.deathTimer * 8) * Math.PI) / 180;
      ctx.save(); ctx.globalAlpha = alpha;
      drawSpriteCentered(ctx, this.spriteKey, this.x, this.y, dw, dh, ang, false);
      ctx.restore();
      return;
    }
    const oy = !this.eating ? Math.sin(this.walk) * 4 : 0;
    const cy = this.zt === "gargantuar" ? (this.y + oy - 40) : (this.y + oy);
    drawSpriteCentered(ctx, this.spriteKey, this.x, cy, dw, dh, 0, this.slowTimer > 0);
    if (SETTINGS.show_zombie_hp) {
      const bx = this.x - 22, by = this.y - (this.zt === "gargantuar" ? 142 : 62), bw = 44;
      drawHpBar(ctx, bx, by, bw, 6, this.hp, this.maxHp);
      if (this.hasDoor && this.doorHp > 0) drawHpBar(ctx, bx, by - 9, bw, 4, this.doorHp, 550, "#a5b2c4");
      if (this.zt === "newspaper" && this.newspaperHp > 0) drawHpBar(ctx, bx, by - 9, bw, 4, this.newspaperHp, 150, "#f2eedc");
    }
  }
}

class Sun {
  constructor(x, y) { this.x = x; this.y = y; this.vy = 1.5; this.life = 700; }
  update() { this.y += this.vy; this.life -= 1; }
  draw(ctx) {
    ctx.save();
    ctx.fillStyle = "rgba(255,230,90,0.22)";
    ctx.beginPath(); ctx.arc(this.x, this.y, 35, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,245,150,0.32)";
    ctx.beginPath(); ctx.arc(this.x, this.y, 24, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    drawSpriteCentered(ctx, "sun", this.x, this.y, 50, 50);
  }
}

function getGameHudRects() {
  const lbls = CARD_LABELS[SETTINGS.language] || CARD_LABELS.en;
  const order = [["sunflower", 50], ["peashooter", 100], ["wallnut", 50], ["potato_mine", 25], ["snow_pea", 175], ["chomper", 150]];
  const cards = order.map(([name, cost], i) => ({
    name, cost, label: lbls[name], rect: { x: 176 + i * 108, y: 14, w: 100, h: 74 },
  }));
  return {
    tray: { x: 12, y: 8, w: 922, h: 86 },
    sun: { x: 20, y: 14, w: 146, h: 74 },
    cards,
    shovel: { x: 830, y: 14, w: 92, h: 74 },
    music: { x: 944, y: 10, w: 102, h: 38 },
    settings: { x: 1052, y: 10, w: 104, h: 38 },
    menu: { x: 1162, y: 10, w: 106, h: 38 },
    status: { x: 944, y: 54, w: 324, h: 34 },
    end_restart: { x: SCREEN_W / 2 - 190, y: SCREEN_H / 2 + 56, w: 180, h: 48 },
    end_menu: { x: SCREEN_W / 2 + 10, y: SCREEN_H / 2 + 56, w: 180, h: 48 },
  };
}

class Game {
  constructor() {
    this.consoleActive = false; this.consoleInput = ""; this.adminMode = false;
    this.selectedTool = null; this.spawnGhost = null; this.shakeScreen = 0;
    this.musicMenuOpen = false; this.paused = false; this.settingsOpen = false;
    this.settingsConfirmExit = false; this.confirmResetProgress = false; this.howToPlayOpen = false;
    this.wasPausedBeforeSettings = false; this.draggingSlider = null;
    this.frameAccumulator = 0; this.fps = 60;
    this.reset();
  }
  reset() {
    this.sun = 150; this.plants = []; this.zombies = []; this.peas = []; this.suns = []; this.explosions = [];
    this.selected = null; this.selectedTool = null; this.state = "playing"; this.kills = 0; this.wave = 0;
    this.waveTimer = 300; this.waveMessageTimer = 0; this.spawnTimer = 0; this.zombiesToSpawn = 0;
    this.lastWaveTotal = 2; this.gargsSpawnedThisWave = 0; this.gargsRandSpawned = 0; this.shakeScreen = 0;
    this.lawnmowers = Array.from({ length: GRID_ROWS }, (_, r) => new Lawnmower(r));
    this.cooldowns = { sunflower: 0, peashooter: 0, wallnut: 0, snow_pea: 0, chomper: 0, potato_mine: 0 };
    this.unlockedInRun = ["sunflower", "peashooter", "wallnut"];
    this.musicMenuOpen = false; this.paused = false; this.settingsOpen = false;
    this.settingsConfirmExit = false; this.confirmResetProgress = false; this.howToPlayOpen = false;
    this.draggingSlider = null;
  }
  hasOpenModal() {
    return this.musicMenuOpen || this.settingsOpen || this.settingsConfirmExit || this.confirmResetProgress || this.howToPlayOpen;
  }
  syncBestKills() {
    if (!currentUserId || !currentToken || isOutdatedClient) return;
    if (this.kills > bestKills) {
      bestKills = this.kills;
      saveCloudProgress(false, false);
    }
  }
  executeCommand(cmd) {
    const parts = cmd.trim().toLowerCase().split(/\s+/);
    if (!parts[0]) return;
    const action = parts[0];
    if (action === "/resetall") {
      bestWave = 0; bestKills = 0;
      if (currentUserId && currentToken) saveCloudProgress(true, false);
      this.consoleInput = ""; return;
    }
    if (action === "/admin2775") { this.adminMode = true; this.consoleInput = ""; return; }
    if (!this.adminMode) { this.consoleInput = ""; return; }
    if (action === "/sun" && parts[1]) { const v = parseInt(parts[1], 10); if (!isNaN(v)) this.sun += v; }
    else if (action === "/killall") { this.zombies.forEach(z => { z.dying = true; z.deathTimer = 0; }); }
    else if (action === "/plantsall") { this.plants = []; }
    else if (action === "/skip") { this.zombies = []; this.zombiesToSpawn = 0; this.waveTimer = 0; this.startWave(); }
    else if (action === "/spawn" && parts[1]) {
      const m = { "зомби": "zombie", zombie: "zombie", "конус": "zombie_cone", cone: "zombie_cone", "ведро": "zombie_bucket", bucket: "zombie_bucket", "гаргантюа": "zombie_gargantuar", gargantuar: "zombie_gargantuar", "газета": "zombie_newspaper", newspaper: "zombie_newspaper", "дверь": "zombie_door", door: "zombie_door" };
      if (m[parts[1]]) this.spawnGhost = m[parts[1]];
    }
    this.consoleInput = "";
  }
  addPlant(row, col) {
    if (row < 0 || row >= GRID_ROWS || col < 0 || col >= GRID_COLS) return;
    const existing = this.plants.find(p => p.row === row && p.col === col);
    if (existing) {
      if (this.selectedTool === "shovel") {
        this.plants = this.plants.filter(p => p !== existing);
        this.selectedTool = null;
      }
      return;
    }
    if (this.selectedTool === "shovel" || !this.selected) return;
    if (this.cooldowns[this.selected] > 0 || !this.unlockedInRun.includes(this.selected)) return;
    const cost = PLANT_COSTS[this.selected];
    if (this.sun >= cost) {
      this.plants.push(new Plant(row, col, this.selected));
      this.sun -= cost;
      this.cooldowns[this.selected] = PLANT_MAX_CD[this.selected];
    }
  }
  startWave() {
    this.wave += 1;
    this.zombiesToSpawn = this.wave * 2;
    this.lastWaveTotal = Math.max(1, this.zombiesToSpawn);
    this.spawnTimer = 0; this.waveMessageTimer = 120; this.waveTimer = 300;
    this.gargsSpawnedThisWave = 0; this.gargsRandSpawned = 0;
    if (this.wave >= 2 && !this.unlockedInRun.includes("potato_mine")) this.unlockedInRun.push("potato_mine");
    if (this.wave >= 4 && !this.unlockedInRun.includes("snow_pea")) this.unlockedInRun.push("snow_pea");
    if (this.wave >= 6 && !this.unlockedInRun.includes("chomper")) this.unlockedInRun.push("chomper");
    if (this.wave >= 2 && !unlockedPlants.includes("potato_mine")) unlockedPlants.push("potato_mine");
    if (this.wave >= 4 && !unlockedPlants.includes("snow_pea")) unlockedPlants.push("snow_pea");
    if (this.wave >= 6 && !unlockedPlants.includes("chomper")) unlockedPlants.push("chomper");
    if (this.wave >= 3 && !unlockedZombies.includes("zombie_cone")) unlockedZombies.push("zombie_cone");
    if (this.wave >= 4 && !unlockedZombies.includes("zombie_newspaper")) unlockedZombies.push("zombie_newspaper");
    if (this.wave >= 5 && !unlockedZombies.includes("zombie_bucket")) unlockedZombies.push("zombie_bucket");
    if (this.wave >= 6 && !unlockedZombies.includes("zombie_door")) unlockedZombies.push("zombie_door");
    if (this.wave >= 7 && !unlockedZombies.includes("zombie_gargantuar")) unlockedZombies.push("zombie_gargantuar");
    if (currentUserId && currentToken && !isOutdatedClient) {
      if (this.wave > bestWave) bestWave = this.wave;
      saveCloudProgress(false, false);
    }
  }
  update(dt) {
    if (this.state !== "playing") return;
    if (this.shakeScreen > 0) this.shakeScreen -= 1;
    for (const m of this.lawnmowers) m.update(this);
    for (const k of Object.keys(this.cooldowns)) if (this.cooldowns[k] > 0) this.cooldowns[k] -= 1;
    for (const exp of this.explosions) exp.update();
    this.explosions = this.explosions.filter(e => e.timer > 0);

    for (const p of [...this.plants]) {
      if (p.kind === "potato_mine" && p.armTimer <= 0) {
        for (const z of this.zombies) {
          if (z.dying) continue;
          if (Math.abs(p.x - z.x) < 55 && Math.abs(p.y - z.y) < 80) {
            if (z.zt === "gargantuar") {
              z.hp -= 900;
              if (z.hp <= 0) { z.dying = true; z.deathTimer = 0; this.kills += 1; this.syncBestKills(); }
            } else {
              z.hp = 0; z.dying = true; z.deathTimer = 0; this.kills += 1; this.syncBestKills();
            }
            this.explosions.push(new Explosion(p.x, p.y));
            this.plants = this.plants.filter(pl => pl !== p);
            break;
          }
        }
      }
    }

    if (this.zombiesToSpawn <= 0 && this.zombies.length === 0) {
      this.waveTimer -= 1;
      if (this.waveTimer <= 0) this.startWave();
    } else if (this.zombiesToSpawn > 0) {
      this.spawnTimer -= 1;
      if (this.spawnTimer <= 0) {
        let zt = "normal";
        if (this.wave > 0 && this.wave % 10 === 0 && this.gargsSpawnedThisWave < Math.floor(this.wave / 10)) {
          zt = "gargantuar"; this.gargsSpawnedThisWave += 1;
        } else {
          if (this.wave >= 3 && Math.random() < 0.3) zt = "cone";
          if (this.wave >= 5 && Math.random() < 0.3) zt = "bucket";
          if (this.wave >= 4 && Math.random() < 0.2) zt = "newspaper";
          if (this.wave >= 6 && Math.random() < 0.2) zt = "door";
          if (this.wave >= 7 && Math.random() < 0.1 && (this.wave >= 15 || this.gargsRandSpawned < 2)) {
            zt = "gargantuar"; this.gargsRandSpawned += 1;
          }
        }
        this.zombies.push(new Zombie(Math.floor(Math.random() * GRID_ROWS), zt));
        this.zombiesToSpawn -= 1;
        this.spawnTimer = 40 + Math.floor(Math.random() * 61);
      }
    }
    if (this.waveMessageTimer > 0) this.waveMessageTimer -= 1;
    if (Math.random() < 0.002) this.suns.push(new Sun(250 + Math.random() * 800, 150));
    [...this.plants].sort((a, b) => b.x - a.x).forEach(p => p.update(this));

    for (const pea of [...this.peas]) {
      pea.update();
      let hit = false;
      for (const z of this.zombies) {
        if (!z.dying && z.row === pea.row && pea.x > z.x - 40 && pea.x < z.x + 40) {
          if (z.hasDoor && z.doorHp > 0) {
            z.doorHp -= pea.damage;
            if (z.doorHp < 0) { z.hp += z.doorHp; z.doorHp = 0; }
          } else if (z.zt === "newspaper" && z.newspaperHp > 0) {
            z.newspaperHp -= pea.damage;
            if (z.newspaperHp < 0) { z.hp += z.newspaperHp; z.newspaperHp = 0; }
          } else z.hp -= pea.damage;
          if (pea.isSnow) z.slowTimer = 180;
          hit = true;
          if (z.hp <= 0) { z.dying = true; z.deathTimer = 0; this.kills += 1; this.syncBestKills(); }
          break;
        }
      }
      if (hit || pea.x > SCREEN_W) this.peas = this.peas.filter(x => x !== pea);
    }

    for (const z of this.zombies) z.update(this, dt);
    this.zombies = this.zombies.filter(z => !(z.dying && z.deathTimer > 600));
    for (const s of this.suns) s.update();
    this.suns = this.suns.filter(s => s.life > 0 && s.y <= SCREEN_H);
  }
  drawLawnPreview(ctx, mx, my) {
    if (this.state !== "playing" || this.hasOpenModal() || this.consoleActive || this.spawnGhost) return;
    const cell = getCellAt(mx, my);
    if (!cell) return;
    const [r, c] = cell;
    const cx = X_LINES[c], cy = Y_LINES[r], cw = X_LINES[c + 1] - cx, ch = Y_LINES[r + 1] - cy;
    const occ = this.plants.some(p => p.row === r && p.col === c);
    if (this.selectedTool === "shovel") {
      ctx.fillStyle = occ ? "rgba(225,65,55,0.36)" : "rgba(255,255,255,0.14)";
      roundRectPath(ctx, cx, cy, cw, ch, 6); ctx.fill();
      if (occ) { ctx.strokeStyle = THEME.red_hi; ctx.lineWidth = 3; ctx.stroke(); }
      return;
    }
    if (this.selected && this.unlockedInRun.includes(this.selected) && this.cooldowns[this.selected] === 0) {
      ctx.fillStyle = "rgba(255,255,220,0.08)";
      ctx.fillRect(X_LINES[0], cy, X_LINES[X_LINES.length - 1] - X_LINES[0], ch);
      ctx.fillRect(cx, Y_LINES[0], cw, Y_LINES[Y_LINES.length - 1] - Y_LINES[0]);
      const canPlant = !occ && this.sun >= PLANT_COSTS[this.selected];
      ctx.fillStyle = canPlant ? "rgba(90,230,90,0.3)" : "rgba(230,75,65,0.32)";
      roundRectPath(ctx, cx, cy, cw, ch, 6); ctx.fill();
      ctx.strokeStyle = canPlant ? THEME.green_hi : THEME.red_hi; ctx.lineWidth = 2; ctx.stroke();
      if (canPlant) {
        const [px, py] = cellCenter(r, c);
        ctx.save(); ctx.globalAlpha = 0.56;
        drawSpriteCentered(ctx, this.selected, px, py, 64, 64);
        ctx.restore();
      }
    }
  }
  draw(ctx, mx, my) {
    const sx = this.shakeScreen > 0 ? (Math.random() * 2 - 1) * this.shakeScreen : 0;
    const sy = this.shakeScreen > 0 ? (Math.random() * 2 - 1) * this.shakeScreen : 0;
    if (RAW_SPRITES.background) ctx.drawImage(RAW_SPRITES.background, sx, sy, SCREEN_W, SCREEN_H);
    else { ctx.fillStyle = "#64c864"; ctx.fillRect(0, 0, SCREEN_W, SCREEN_H); }

    this.drawLawnPreview(ctx, mx, my);
    this.lawnmowers.forEach(m => m.draw(ctx));
    this.plants.forEach(p => p.draw(ctx));
    this.peas.forEach(p => p.draw(ctx));
    this.zombies.filter(z => !z.dying).forEach(z => z.draw(ctx));
    this.zombies.filter(z => z.dying).forEach(z => z.draw(ctx));
    this.explosions.forEach(e => e.draw(ctx));
    this.suns.forEach(s => s.draw(ctx));

    const hud = getGameHudRects(), noModal = !this.hasOpenModal();
    drawBevelPanel(ctx, hud.tray.x, hud.tray.y, hud.tray.w, hud.tray.h, THEME.wood_bg, THEME.wood_dark, THEME.wood_hi, 14, 3, 0.42);
    ctx.strokeStyle = THEME.wood_trim; ctx.lineWidth = 1;
    roundRectPath(ctx, hud.tray.x + 2, hud.tray.y + 2, hud.tray.w - 4, hud.tray.h - 4, 12); ctx.stroke();

    const sb = hud.sun;
    drawBevelPanel(ctx, sb.x, sb.y, sb.w, sb.h, "#4e3218", "#2e1c0c", null, 10, 2, 0);
    ctx.fillStyle = "#f8e094"; roundRectPath(ctx, sb.x + 3, sb.y + 3, sb.w - 6, sb.h - 6, 8); ctx.fill();
    drawFittedSprite(ctx, CLEAN_ICONS.sun || RAW_SPRITES.sun, sb.x + 32, sb.y + sb.h / 2 - 4, 42, 42);
    drawFittedText(ctx, String(this.sun), "Trebuchet MS, sans-serif", 24, 15, THEME.ink, 72, sb.x + 98, sb.y + sb.h / 2 - 8, "center", "middle", true, "#fff8d2", 2);
    ctx.font = "700 12px Segoe UI, sans-serif"; ctx.fillStyle = "#6c4418"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(t("sun_lbl"), sb.x + sb.w / 2, sb.y + sb.h - 11);

    hud.cards.forEach(({ name, cost, label, rect }, idx) => {
      const isSel = this.selected === name && !this.selectedTool;
      const unl = this.unlockedInRun.includes(name);
      const cd = this.cooldowns[name] || 0;
      const aff = this.sun >= cost;
      const hov = noModal && ptInRect(mx, my, rect);
      const dy = isSel ? -3 : (hov && unl && cd === 0 ? -1 : 0);
      const cr = { x: rect.x, y: rect.y + dy, w: rect.w, h: rect.h };

      if (isSel || (hov && unl && cd === 0)) {
        ctx.strokeStyle = isSel ? THEME.gold : "#f5e68c"; ctx.lineWidth = isSel ? 3 : 2;
        roundRectPath(ctx, cr.x - 3, cr.y - 3, cr.w + 6, cr.h + 6, 10); ctx.stroke();
      }
      ctx.fillStyle = THEME.parchment_card; roundRectPath(ctx, cr.x, cr.y, cr.w, cr.h, 8); ctx.fill();
      ctx.fillStyle = "#d2e8bc"; roundRectPath(ctx, cr.x + 4, cr.y + 4, cr.w - 8, cr.h - 24, 5); ctx.fill();
      ctx.strokeStyle = "#56381c"; ctx.lineWidth = 2; roundRectPath(ctx, cr.x, cr.y, cr.w, cr.h, 8); ctx.stroke();

      drawFittedSprite(ctx, CLEAN_ICONS[name] || RAW_SPRITES[name], cr.x + cr.w / 2 - 4, cr.y + 30, 52, 42);

      ctx.fillStyle = "#342618"; roundRectPath(ctx, cr.x + 4, cr.y + 4, 16, 15, 4); ctx.fill();
      ctx.fillStyle = THEME.cream; ctx.font = "700 10px Segoe UI, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(String(idx + 1), cr.x + 12, cr.y + 11.5);

      ctx.fillStyle = (unl && !aff) ? "#b4322d" : "#4c361c";
      roundRectPath(ctx, cr.x + cr.w - 34, cr.y + 4, 30, 16, 5); ctx.fill();
      ctx.fillStyle = aff ? THEME.gold : "#ffd2d2"; ctx.font = "700 11px Segoe UI, sans-serif";
      ctx.fillText(String(cost), cr.x + cr.w - 19, cr.y + 12);

      ctx.fillStyle = "#4e361e"; roundRectPath(ctx, cr.x + 3, cr.y + cr.h - 19, cr.w - 6, 16, 5); ctx.fill();
      drawFittedText(ctx, label, "Segoe UI, sans-serif", 11, 9, THEME.cream, cr.w - 12, cr.x + cr.w / 2, cr.y + cr.h - 11, "center", "middle", true);

      if (unl && !aff && cd <= 0) {
        ctx.fillStyle = "rgba(12,14,18,0.44)";
        roundRectPath(ctx, cr.x, cr.y, cr.w, cr.h, 8); ctx.fill();
      }
      if (cd > 0 && unl) {
        const chH = Math.max(2, (cr.h - 4) * (cd / PLANT_MAX_CD[name]));
        ctx.fillStyle = "rgba(10,14,18,0.65)";
        roundRectPath(ctx, cr.x + 2, cr.y + 2, cr.w - 4, chH, 6); ctx.fill();
        drawTextOutline(ctx, `${(cd / 60).toFixed(1)}s`, "700 14px Segoe UI, sans-serif", THEME.cream, "#0c0e12", cr.x + cr.w / 2, cr.y + cr.h / 2 - 4, "center", "middle", 3);
      }
      if (!unl) {
        ctx.fillStyle = "rgba(14,16,22,0.8)";
        roundRectPath(ctx, cr.x, cr.y, cr.w, cr.h, 8); ctx.fill();
        drawIcon(ctx, "lock", cr.x + cr.w / 2, cr.y + 24, 18, THEME.muted);
        const req = name === "potato_mine" ? 2 : (name === "snow_pea" ? 4 : 6);
        drawFittedText(ctx, t("unlock_wave").replace("{w}", req), "Segoe UI, sans-serif", 12, 9, THEME.gold, cr.w - 8, cr.x + cr.w / 2, cr.y + 54, "center", "middle", true, "#000", 2);
      }
    });

    const sh = hud.shovel, shSel = this.selectedTool === "shovel", shHov = noModal && ptInRect(mx, my, sh);
    const shY = sh.y + (shSel ? -3 : (shHov ? -1 : 0));
    if (shSel || shHov) {
      ctx.strokeStyle = shSel ? THEME.gold : "#f5e68c"; ctx.lineWidth = shSel ? 3 : 2;
      roundRectPath(ctx, sh.x - 3, shY - 3, sh.w + 6, sh.h + 6, 10); ctx.stroke();
    }
    drawBevelPanel(ctx, sh.x, shY, sh.w, sh.h, shSel ? "#605636" : "#424856", "#222630", "#6e7688", 9, 2, 0);
    drawFittedSprite(ctx, CLEAN_ICONS.shovel || RAW_SPRITES.shovel, sh.x + sh.w / 2, shY + 30, 42, 42);
    ctx.fillStyle = "#222630"; roundRectPath(ctx, sh.x + 4, shY + 4, 16, 15, 4); ctx.fill();
    ctx.fillStyle = THEME.cream; ctx.font = "700 10px Segoe UI, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("7", sh.x + 12, shY + 11.5);
    drawFittedText(ctx, t("shovel"), "Segoe UI, sans-serif", 12, 9, THEME.cream, sh.w - 8, sh.x + sh.w / 2, shY + sh.h - 11, "center", "middle", true, "#000", 2);

    drawUiButton(ctx, hud.music, t("music"), "wood", noModal && ptInRect(mx, my, hud.music), false, "music", null, 10, "Segoe UI, sans-serif", 14, 10);
    drawUiButton(ctx, hud.settings, t("settings"), "wood", noModal && ptInRect(mx, my, hud.settings), false, "settings", null, 10, "Segoe UI, sans-serif", 14, 10);
    drawUiButton(ctx, hud.menu, t("menu_btn"), "red", noModal && ptInRect(mx, my, hud.menu), false, "pause", null, 10, "Segoe UI, sans-serif", 14, 10);

    const st = hud.status;
    ctx.fillStyle = "rgba(18,24,28,0.8)"; roundRectPath(ctx, st.x, st.y, st.w, st.h, 10); ctx.fill();
    ctx.strokeStyle = THEME.wood_trim; ctx.lineWidth = 2; ctx.stroke();
    drawIcon(ctx, "wave", st.x + 16, st.y + 17, 14, THEME.gold);
    ctx.font = "700 14px Segoe UI, sans-serif"; ctx.fillStyle = THEME.cream; ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.fillText(`${t("wave_lbl")}: ${this.wave}`, st.x + 28, st.y + 17);

    const aliveZ = this.zombies.filter(z => !z.dying).length;
    const rem = this.zombiesToSpawn + aliveZ;
    const isBreak = this.wave === 0 || (this.zombiesToSpawn <= 0 && this.zombies.length === 0);
    const wRatio = Math.max(0, Math.min(1, isBreak ? (1 - this.waveTimer / 300) : (1 - rem / Math.max(1, this.lastWaveTotal))));
    ctx.fillStyle = "#262c36"; roundRectPath(ctx, st.x + 112, st.y + 12, 104, 10, 5); ctx.fill();
    if (wRatio > 0.02) {
      ctx.fillStyle = isBreak ? THEME.amber_hi : THEME.green_hi;
      roundRectPath(ctx, st.x + 112, st.y + 12, 104 * wRatio, 10, 5); ctx.fill();
    }
    ctx.strokeStyle = "#78808e"; ctx.lineWidth = 1; roundRectPath(ctx, st.x + 112, st.y + 12, 104, 10, 5); ctx.stroke();
    drawIcon(ctx, "skull", st.x + 232, st.y + 17, 14, "#e6eaf0");
    ctx.fillStyle = THEME.gold; ctx.fillText(String(this.kills), st.x + 246, st.y + 17);

    if (SETTINGS.show_fps) {
      ctx.fillStyle = "rgba(16,20,24,0.75)"; roundRectPath(ctx, SCREEN_W - 98, 94, 86, 24, 8); ctx.fill();
      ctx.strokeStyle = "#5a606c"; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = this.fps >= 55 ? THEME.green_hi : (this.fps >= 30 ? THEME.gold : THEME.red_hi);
      ctx.font = "700 12px Segoe UI, sans-serif"; ctx.textAlign = "center";
      ctx.fillText(`FPS: ${this.fps}`, SCREEN_W - 55, 106);
    }

    if (SETTINGS.show_version) {
      ctx.font = "700 12px Segoe UI, sans-serif";
      const vw = ctx.measureText(VERSION_TEXT).width + 18;
      ctx.fillStyle = "rgba(16,20,24,0.72)"; roundRectPath(ctx, 12, SCREEN_H - 32, vw, 24, 8); ctx.fill();
      ctx.fillStyle = THEME.cream; ctx.textAlign = "left"; ctx.fillText(VERSION_TEXT, 21, SCREEN_H - 20);
    }

    if (this.waveMessageTimer > 0) {
      const al = Math.min(1, this.waveMessageTimer / 42);
      ctx.save(); ctx.globalAlpha = al;
      ctx.fillStyle = "rgba(20,10,10,0.74)"; ctx.fillRect(0, SCREEN_H / 2 - 54, SCREEN_W, 108);
      ctx.fillStyle = THEME.gold; ctx.fillRect(0, SCREEN_H / 2 - 54, SCREEN_W, 3); ctx.fillRect(0, SCREEN_H / 2 + 51, SCREEN_W, 3);
      drawTextOutline(ctx, t("wave_announce").replace("{w}", this.wave), "700 56px Trebuchet MS, sans-serif", THEME.gold, "#460e0e", SCREEN_W / 2, SCREEN_H / 2, "center", "middle", 6);
      ctx.restore();
    }

    if (this.consoleActive) {
      if (this.adminMode) {
        const cmds = [
          ["Спавн зомби", "/spawn зомби"], ["Спавн конус", "/spawn конус"], ["Спавн ведро", "/spawn ведро"],
          ["Спавн гаргантюа", "/spawn гаргантюа"], ["Спавн газета", "/spawn газета"], ["Спавн дверь", "/spawn дверь"],
          ["+9999 солнца", "/sun 9999"], ["Убить всех", "/killall"], ["Убрать растения", "/plantsall"],
          ["Пропустить волну", "/skip"], ["Сброс рекордов", "/resetall"],
        ];
        ctx.fillStyle = "rgba(18,22,28,0.88)";
        roundRectPath(ctx, 14, 100, 236, cmds.length * 30 + 12, 10); ctx.fill();
        ctx.strokeStyle = THEME.green; ctx.lineWidth = 1; ctx.stroke();
        cmds.forEach(([txt], i) => {
          const br = { x: 20, y: 106 + i * 30, w: 224, h: 26 }, hov = ptInRect(mx, my, br);
          ctx.fillStyle = hov ? "#3a5c3e" : "#2a303a"; roundRectPath(ctx, br.x, br.y, br.w, br.h, 6); ctx.fill();
          ctx.strokeStyle = hov ? THEME.green_hi : "#586070"; ctx.lineWidth = 1; ctx.stroke();
          ctx.fillStyle = THEME.cream; ctx.font = "700 12px Segoe UI, sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
          ctx.fillText(txt, br.x + 8, br.y + 13);
        });
      }
      ctx.fillStyle = "rgba(12,16,20,0.92)"; ctx.fillRect(0, SCREEN_H - 44, SCREEN_W, 44);
      ctx.strokeStyle = THEME.green_hi; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, SCREEN_H - 44); ctx.lineTo(SCREEN_W, SCREEN_H - 44); ctx.stroke();
      ctx.fillStyle = "#6ef578"; ctx.font = "700 18px Consolas, monospace"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
      ctx.fillText("> " + this.consoleInput + "|", 16, SCREEN_H - 22);
    }

    if (this.spawnGhost) {
      ctx.save(); ctx.globalAlpha = 0.6;
      drawSpriteCentered(ctx, this.spawnGhost, mx, my, 80, 100);
      ctx.restore();
    }

    if (this.state === "lose" || this.state === "win") {
      ctx.fillStyle = "rgba(10,14,12,0.7)"; ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
      const mw = 540, mh = 270, mx0 = SCREEN_W / 2 - mw / 2, my0 = SCREEN_H / 2 - mh / 2;
      drawBevelPanel(ctx, mx0, my0, mw, mh, THEME.modal_bg, this.state === "lose" ? THEME.red_hi : THEME.gold, "#5a606e", 18, 3, 0.55);
      drawFittedText(ctx, this.state === "lose" ? t("zombies_ate") : t("you_win"), "Trebuchet MS, sans-serif", 32, 20, this.state === "lose" ? THEME.red_hi : THEME.gold, mw - 40, SCREEN_W / 2, my0 + 54, "center", "middle", true, "#100c0c", 4);
      drawBevelPanel(ctx, mx0 + 40, my0 + 98, mw - 80, 58, THEME.modal_card, "#586072", null, 10, 1, 0);
      drawIcon(ctx, "wave", mx0 + 72, my0 + 127, 18, THEME.gold);
      ctx.font = "700 17px Segoe UI, sans-serif"; ctx.fillStyle = THEME.cream; ctx.textAlign = "left"; ctx.textBaseline = "middle";
      ctx.fillText(`${t("wave_lbl")}: ${this.wave}`, mx0 + 88, my0 + 127);
      drawIcon(ctx, "skull", SCREEN_W / 2 + 30, my0 + 127, 18, "#e1e6f0");
      ctx.fillStyle = THEME.cream; ctx.fillText(`${t("kills_lbl")}: ${this.kills}`, SCREEN_W / 2 + 46, my0 + 127);
      drawUiButton(ctx, hud.end_restart, t("play_again"), "green", ptInRect(mx, my, hud.end_restart), false, "restart", null, 12, "Segoe UI, sans-serif", 16);
      drawUiButton(ctx, hud.end_menu, t("to_menu"), "slate", ptInRect(mx, my, hud.end_menu), false, "back", null, 12, "Segoe UI, sans-serif", 16);
    }
  }
}

// Main controller, Canvas scaling for PC & Phone, Pointer & Keyboard handlers
(async function startPvZWeb() {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  function fitCanvas() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const ww = window.innerWidth, wh = window.innerHeight;
    const scale = Math.min(ww / SCREEN_W, wh / SCREEN_H);
    const cssW = Math.floor(SCREEN_W * scale);
    const cssH = Math.floor(SCREEN_H * scale);
    const wrap = document.getElementById("canvasWrap");
    if (wrap) {
      wrap.style.width = cssW + "px";
      wrap.style.height = cssH + "px";
    }
    canvas.style.width = cssW + "px";
    canvas.style.height = cssH + "px";
    canvas.width = Math.floor(SCREEN_W * dpr);
    canvas.height = Math.floor(SCREEN_H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", fitCanvas);
  fitCanvas();

  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return [((clientX - rect.left) / rect.width) * SCREEN_W, ((clientY - rect.top) / rect.height) * SCREEN_H];
  }

  const game = new Game();
  let menuState = "loading";
  const accForm = { username: "", password: "", id: newRandom8DigitId(), active: "username", show_pass: false };
  let errorMsg = "";
  let indexTab = "plants";
  let selectedIndexKey = "sunflower";
  let mx = -1, my = -1;
  let lastPointerType = "mouse";

  const authOverlay = document.getElementById("authOverlay");
  const authUser = document.getElementById("authUser");
  const authPass = document.getElementById("authPass");
  const authId = document.getElementById("authId");

  function syncAuthOverlay() {
    const show = (menuState === "account_create" || menuState === "account_login") && !game.hasOpenModal();
    authOverlay.style.display = show ? "block" : "none";
    if (!show) return;
    const isC = menuState === "account_create";
    const ar = getAccountRects(isC);
    const place = (el, r) => {
      el.style.left = (r.x / SCREEN_W * 100) + "%";
      el.style.top = (r.y / SCREEN_H * 100) + "%";
      el.style.width = (r.w / SCREEN_W * 100) + "%";
      el.style.height = (r.h / SCREEN_H * 100) + "%";
      const cw = canvas.getBoundingClientRect().width || 1280;
      el.style.fontSize = Math.max(12, Math.round(20 * (cw / SCREEN_W))) + "px";
    };
    place(authUser, ar.field_user);
    place(authPass, ar.field_pass);
    authPass.type = accForm.show_pass ? "text" : "password";
    if (document.activeElement !== authUser && authUser.value !== accForm.username) authUser.value = accForm.username;
    if (document.activeElement !== authPass && authPass.value !== accForm.password) authPass.value = accForm.password;
    authId.style.display = isC ? "block" : "none";
    if (isC) {
      place(authId, ar.field_id);
      if (document.activeElement !== authId && authId.value !== accForm.id) authId.value = accForm.id;
    }
  }

  authUser.addEventListener("focus", () => { accForm.active = "username"; });
  authPass.addEventListener("focus", () => { accForm.active = "password"; });
  authId.addEventListener("focus", () => { accForm.active = "id"; });
  authUser.addEventListener("input", () => {
    const v = authUser.value.replace(/[^A-Za-z0-9_]/g, "").slice(0, 8);
    if (authUser.value !== v) authUser.value = v;
    accForm.username = v;
  });
  authPass.addEventListener("input", () => {
    const v = authPass.value.replace(/[^A-Za-z0-9_]/g, "").slice(0, 8);
    if (authPass.value !== v) authPass.value = v;
    accForm.password = v;
  });
  authId.addEventListener("input", () => {
    const v = authId.value.replace(/\D/g, "").slice(0, 8);
    if (authId.value !== v) authId.value = v;
    accForm.id = v;
  });
  [authUser, authPass, authId].forEach(el => {
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); submitAccount(); }
    });
  });

  document.getElementById("btnConsole").addEventListener("click", () => {
    if (menuState === "game") {
      if (!game.consoleActive) {
        const cmd = prompt("Консоль (например /admin2775, /sun 9999, /skip):");
        if (cmd) game.executeCommand(cmd);
      } else {
        game.consoleActive = false;
      }
    }
  });

  document.getElementById("btnFullscreen").addEventListener("click", async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        if (screen.orientation && screen.orientation.lock) {
          screen.orientation.lock("landscape").catch(() => {});
        }
      } else {
        await document.exitFullscreen();
      }
    } catch (_) {}
  });

  let submittingAcc = false;
  async function submitAccount() {
    if (submittingAcc) return;
    const u = accForm.username.trim();
    const pw = accForm.password;
    const uid = accForm.id.trim();
    if (!CRED_RE.test(u)) { errorMsg = t("err_user_fmt"); return; }
    if (!CRED_RE.test(pw)) { errorMsg = t("err_pass_fmt"); return; }
    if (menuState === "account_create" && !UID_RE.test(uid)) { errorMsg = t("err_id_len"); return; }

    submittingAcc = true;
    try {
      if (menuState === "account_create") {
        const { status, data } = await cloudFetch("POST", "/api/register", { version: APP_VERSION, username: u, password: pw, id: uid });
        if (status === 426) { isOutdatedClient = true; logoutCloud(); menuState = "main"; errorMsg = t("err_old_ver"); return; }
        if ((status === 200 || status === 201) && data && data.ok) {
          applyCloudProfile(data, true);
          menuState = "main"; errorMsg = "";
          authUser.blur(); authPass.blur(); authId.blur();
        } else errorMsg = (data && data.message) || t("err_id_taken");
      } else if (menuState === "account_login") {
        const { status, data } = await cloudFetch("POST", "/api/login", { version: APP_VERSION, username: u, password: pw });
        if (status === 426) { isOutdatedClient = true; logoutCloud(); menuState = "main"; errorMsg = t("err_old_ver"); return; }
        if (status === 200 && data && data.ok) {
          applyCloudProfile(data, true);
          menuState = "main"; errorMsg = "";
          authUser.blur(); authPass.blur();
        } else errorMsg = (data && data.message) || t("err_id_not_found");
      }
    } finally {
      submittingAcc = false;
    }
  }

  function handleSliderDrag(lx) {
    if (game.draggingSlider === "music_vol") {
      const r = getMusicRects().volRect;
      SETTINGS.music_volume = Math.round(Math.max(0, Math.min(1, (lx - r.x) / r.w)) * 100);
      audioEl.volume = SETTINGS.music_volume / 100;
      return true;
    }
    if (game.draggingSlider === "music_seek" && isFinite(audioEl.duration) && audioEl.duration > 0) {
      const r = getMusicRects().barRect;
      audioEl.currentTime = Math.max(0, Math.min(1, (lx - r.x) / r.w)) * audioEl.duration;
      return true;
    }
    if (game.draggingSlider === "game_speed") {
      const sr = getSettingsWidgets().game_speed;
      const ratio = Math.max(0, Math.min(1, (lx - sr.x) / sr.w));
      SETTINGS.game_speed = Math.round((0.5 + ratio * 1.5) * 100) / 100;
      return true;
    }
    return false;
  }

  function handleModalClick(lx, ly) {
    if (game.musicMenuOpen) {
      const r = getMusicRects();
      if (game._musicClose && ptInRect(lx, ly, game._musicClose)) { game.musicMenuOpen = false; return true; }
      for (let i = 0; i < MUSIC_TRACKS.length; i++) {
        const tr = { x: r.listBox.x + 10, y: r.listBox.y + 10 + i * 37, w: r.listBox.w - 20, h: 32 };
        if (ptInRect(lx, ly, tr)) { playTrack(MUSIC_TRACKS[i]); return true; }
      }
      if (ptInRect(lx, ly, { x: r.volRect.x, y: r.volRect.y - 8, w: r.volRect.w, h: r.volRect.h + 16 })) {
        game.draggingSlider = "music_vol"; handleSliderDrag(lx); return true;
      }
      if (ptInRect(lx, ly, { x: r.barRect.x, y: r.barRect.y - 8, w: r.barRect.w, h: r.barRect.h + 16 })) {
        game.draggingSlider = "music_seek"; handleSliderDrag(lx); return true;
      }
      if (ptInRect(lx, ly, r.stopBtn)) { toggleMusicPause(); return true; }
      if (ptInRect(lx, ly, r.offBtn)) { stopMusic(); return true; }
      return true;
    }
    if (game.settingsConfirmExit && game._confirmW) {
      const cw = game._confirmW;
      if (ptInRect(lx, ly, cw.yes)) {
        saveUserSettings(currentUserId); game.settingsOpen = false; game.settingsConfirmExit = false;
        game.paused = game.wasPausedBeforeSettings; return true;
      }
      if (ptInRect(lx, ly, cw.no)) {
        game.settingsOpen = false; game.settingsConfirmExit = false;
        game.paused = game.wasPausedBeforeSettings; return true;
      }
      if (ptInRect(lx, ly, cw.close)) { game.settingsConfirmExit = false; return true; }
      return true;
    }
    if (game.confirmResetProgress && game._resetW) {
      const rw = game._resetW;
      if (ptInRect(lx, ly, rw.yes)) {
        bestWave = 0; bestKills = 0;
        unlockedPlants = ["sunflower", "peashooter", "wallnut"];
        unlockedZombies = ["zombie"];
        if (currentUserId && currentToken) saveCloudProgress(true, false);
        game.confirmResetProgress = false; return true;
      }
      if (ptInRect(lx, ly, rw.no) || ptInRect(lx, ly, rw.close)) { game.confirmResetProgress = false; return true; }
      return true;
    }
    if (game.howToPlayOpen && game._htpWidgets) {
      const hw = game._htpWidgets;
      if (ptInRect(lx, ly, hw.close) || ptInRect(lx, ly, hw.ok)) game.howToPlayOpen = false;
      return true;
    }
    if (game.settingsOpen && game._settingsWidgets) {
      const w = game._settingsWidgets;
      if (ptInRect(lx, ly, w.close)) { game.settingsConfirmExit = true; return true; }
      if (ptInRect(lx, ly, w.hp)) { game.howToPlayOpen = true; return true; }
      if (ptInRect(lx, ly, w.rs)) { SETTINGS = { ...DEFAULT_SETTINGS }; return true; }
      if (ptInRect(lx, ly, w.fullscreen)) {
        SETTINGS.fullscreen = !SETTINGS.fullscreen;
        if (SETTINGS.fullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
        else if (!SETTINGS.fullscreen && document.fullscreenElement) document.exitFullscreen().catch(() => {});
        return true;
      }
      if (ptInRect(lx, ly, w.render_quality)) {
        const idx = Math.floor((lx - w.render_quality.x) / 52);
        const opts = [["low", 30], ["medium", 60], ["high", 120], ["super_high", 170]];
        if (opts[idx]) { SETTINGS.render_quality = opts[idx][0]; SETTINGS.fps_limit = opts[idx][1]; }
        return true;
      }
      if (ptInRect(lx, ly, w.show_fps)) { SETTINGS.show_fps = !SETTINGS.show_fps; return true; }
      if (ptInRect(lx, ly, w.show_plant_hp)) { SETTINGS.show_plant_hp = !SETTINGS.show_plant_hp; return true; }
      if (ptInRect(lx, ly, w.show_zombie_hp)) { SETTINGS.show_zombie_hp = !SETTINGS.show_zombie_hp; return true; }
      if (ptInRect(lx, ly, { x: w.game_speed.x, y: w.game_speed.y - 8, w: w.game_speed.w, h: w.game_speed.h + 16 })) {
        game.draggingSlider = "game_speed"; handleSliderDrag(lx); return true;
      }
      if (ptInRect(lx, ly, w.reset_progress)) { game.confirmResetProgress = true; return true; }
      if (ptInRect(lx, ly, w.lang_ru)) { SETTINGS.language = "ru"; return true; }
      if (ptInRect(lx, ly, w.lang_en)) { SETTINGS.language = "en"; return true; }
      if (ptInRect(lx, ly, w.lang_be)) { SETTINGS.language = "be"; return true; }
      if (ptInRect(lx, ly, w.show_version)) { SETTINGS.show_version = !SETTINGS.show_version; return true; }
      if (ptInRect(lx, ly, w.show_records)) { SETTINGS.show_records = !SETTINGS.show_records; return true; }
      if (ptInRect(lx, ly, w.sync_now)) {
        if (!currentUserId) setSyncStatus(t("sync_need_acc"), true);
        else { saveCloudProgress(false, true).then(ok => setSyncStatus(ok ? t("sync_copied") : t("err_offline"), !ok)); }
        return true;
      }
      if (ptInRect(lx, ly, w.open_support)) { window.open("index.html#support", "_blank", "noopener"); return true; }
      if (ptInRect(lx, ly, w.save)) {
        saveUserSettings(currentUserId); game.settingsOpen = false; game.settingsConfirmExit = false;
        game.paused = game.wasPausedBeforeSettings; return true;
      }
      return true;
    }
    return false;
  }

  canvas.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    lastPointerType = e.pointerType || "mouse";
    [mx, my] = toLogical(e.clientX, e.clientY);
    if (menuState === "loading") return;
    if (handleModalClick(mx, my)) return;

    if (menuState === "game") {
      const hud = getGameHudRects();
      if (game.state === "lose" || game.state === "win") {
        if (ptInRect(mx, my, hud.end_restart)) { game.reset(); return; }
        if (ptInRect(mx, my, hud.end_menu)) { game.reset(); menuState = "main"; updateBestScores(); return; }
        return;
      }
      if (ptInRect(mx, my, hud.music)) { game.musicMenuOpen = true; return; }
      if (ptInRect(mx, my, hud.settings)) { game.wasPausedBeforeSettings = game.paused; game.settingsOpen = true; return; }
      if (ptInRect(mx, my, hud.menu)) { game.paused = true; menuState = "main"; return; }

      const sunRadius = lastPointerType === "touch" ? 54 : 36;
      for (let i = 0; i < game.suns.length; i++) {
        const s = game.suns[i];
        if (Math.abs(s.x - mx) < sunRadius && Math.abs(s.y - my) < sunRadius) {
          game.sun += 50; game.suns.splice(i, 1); return;
        }
      }
      for (const c of hud.cards) {
        if (ptInRect(mx, my, c.rect)) {
          if (game.cooldowns[c.name] <= 0 && game.unlockedInRun.includes(c.name)) {
            game.selected = game.selected === c.name ? null : c.name;
            game.selectedTool = null;
          }
          return;
        }
      }
      if (ptInRect(mx, my, hud.shovel)) {
        game.selectedTool = game.selectedTool === "shovel" ? null : "shovel";
        game.selected = null; return;
      }
      const cell = getCellAt(mx, my);
      if (game.spawnGhost) {
        if (cell) {
          if (game.spawnGhost.includes("zombie")) {
            let zt = game.spawnGhost.replace("zombie_", ""); if (zt === "zombie") zt = "normal";
            game.zombies.push(new Zombie(cell[0], zt));
          } else if (!game.plants.some(p => p.row === cell[0] && p.col === cell[1])) {
            game.plants.push(new Plant(cell[0], cell[1], game.spawnGhost));
          }
        }
        game.spawnGhost = null; return;
      }
      if (game.consoleActive && game.adminMode) {
        const cmds = ["/spawn зомби", "/spawn конус", "/spawn ведро", "/spawn гаргантюа", "/spawn газета", "/spawn дверь", "/sun 9999", "/killall", "/plantsall", "/skip", "/resetall"];
        for (let i = 0; i < cmds.length; i++) {
          if (ptInRect(mx, my, { x: 20, y: 106 + i * 30, w: 224, h: 26 })) { game.executeCommand(cmds[i]); return; }
        }
      }
      if (cell && (game.selectedTool === "shovel" || game.selected)) game.addPlant(cell[0], cell[1]);
    } else if (menuState === "main") {
      if (game.paused && (currentUserId || isOutdatedClient)) {
        const pr = getPauseRects();
        if (ptInRect(mx, my, pr.cont)) { game.paused = false; menuState = "game"; return; }
        if (ptInRect(mx, my, pr.restart)) { game.paused = false; return; }
      }
      const mr = getMainMenuRects(!!currentUserId);
      const pT = mr.play_tilt, iT = mr.index_tilt;
      if (pointInTiltedRect(mx, my, pT.cx, pT.cy, pT.w, pT.h, pT.ang)) {
        if (currentUserId || isOutdatedClient) {
          game.reset(); game.paused = false; menuState = "game"; errorMsg = "";
        }
        else errorMsg = t("err_need_acc");
      } else if (pointInTiltedRect(mx, my, iT.cx, iT.cy, iT.w, iT.h, iT.ang)) {
        menuState = "index"; indexTab = "plants"; selectedIndexKey = "sunflower"; errorMsg = "";
      } else if (!currentUserId && ptInRect(mx, my, mr.create_acc)) {
        checkCloudVersion().then(ok => {
          if (!ok) { errorMsg = t("err_old_ver"); return; }
          accForm.username = ""; accForm.password = ""; accForm.id = newRandom8DigitId(); accForm.active = "username"; accForm.show_pass = false;
          authUser.value = ""; authPass.value = ""; authId.value = accForm.id;
          menuState = "account_create"; errorMsg = "";
        });
      } else if (!currentUserId && ptInRect(mx, my, mr.login)) {
        checkCloudVersion().then(ok => {
          if (!ok) { errorMsg = t("err_old_ver"); return; }
          accForm.username = ""; accForm.password = ""; accForm.id = ""; accForm.active = "username"; accForm.show_pass = false;
          authUser.value = ""; authPass.value = ""; authId.value = "";
          menuState = "account_login"; errorMsg = "";
        });
      } else if (currentUserId && ptInRect(mx, my, mr.logout)) {
        logoutCloud(); game.paused = false;
      } else if (ptInRect(mx, my, mr.music)) {
        game.musicMenuOpen = true;
      } else if (ptInRect(mx, my, mr.settings)) {
        game.wasPausedBeforeSettings = game.paused; game.settingsOpen = true;
      }
    } else if (menuState === "account_create" || menuState === "account_login") {
      const isC = menuState === "account_create";
      const ar = getAccountRects(isC);
      if (ptInRect(mx, my, ar.back) || ptInRect(mx, my, ar.cancel)) {
        menuState = "main"; errorMsg = ""; authUser.blur(); authPass.blur(); authId.blur(); return;
      }
      if (ptInRect(mx, my, ar.field_user)) { accForm.active = "username"; authUser.focus(); return; }
      if (ptInRect(mx, my, ar.field_pass)) { accForm.active = "password"; authPass.focus(); return; }
      if (ptInRect(mx, my, ar.toggle_pass)) { accForm.show_pass = !accForm.show_pass; return; }
      if (isC && ptInRect(mx, my, ar.field_id)) { accForm.active = "id"; authId.focus(); return; }
      if (isC && ptInRect(mx, my, ar.gen_id)) { accForm.id = newRandom8DigitId(); authId.value = accForm.id; return; }
      if (!isC && ptInRect(mx, my, ar.forgot_btn)) { window.open("index.html#support", "_blank", "noopener"); return; }
      if (ptInRect(mx, my, ar.submit)) { submitAccount(); return; }
    } else if (menuState === "index") {
      const ir = getIndexRects();
      if (ptInRect(mx, my, ir.back)) { menuState = "main"; return; }
      if (ptInRect(mx, my, ir.tab_plants)) { indexTab = "plants"; selectedIndexKey = "sunflower"; return; }
      if (ptInRect(mx, my, ir.tab_zombies)) { indexTab = "zombies"; selectedIndexKey = "zombie"; return; }
      const keys = indexTab === "plants"
        ? ["sunflower", "peashooter", "wallnut", "potato_mine", "snow_pea", "chomper"]
        : ["zombie", "zombie_cone", "zombie_bucket", "zombie_newspaper", "zombie_door", "zombie_gargantuar"];
      ir.cards.forEach((cr, idx) => { if (ptInRect(mx, my, cr)) selectedIndexKey = keys[idx]; });
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    lastPointerType = e.pointerType || "mouse";
    [mx, my] = toLogical(e.clientX, e.clientY);
    if (game.draggingSlider) handleSliderDrag(mx);
  });
  window.addEventListener("pointerup", () => { game.draggingSlider = null; });

  window.addEventListener("keydown", (e) => {
    if (menuState === "loading") return;
    if (menuState === "game") {
      if (e.key === "Escape") {
        if (game.howToPlayOpen) game.howToPlayOpen = false;
        else if (game.confirmResetProgress) game.confirmResetProgress = false;
        else if (game.settingsConfirmExit) game.settingsConfirmExit = false;
        else if (game.settingsOpen) game.settingsConfirmExit = true;
        else if (game.musicMenuOpen) game.musicMenuOpen = false;
        else if (game.consoleActive) game.consoleActive = false;
        else { game.paused = true; menuState = "main"; updateBestScores(); }
        return;
      }
      if (e.key === "`" || e.key === "~" || e.key === "ё" || e.key === "Ё") {
        game.consoleActive = !game.consoleActive; game.consoleInput = ""; return;
      }
      if (game.consoleActive) {
        if (e.key === "Enter") game.executeCommand(game.consoleInput);
        else if (e.key === "Backspace") game.consoleInput = game.consoleInput.slice(0, -1);
        else if (e.key.length === 1) game.consoleInput += e.key;
        return;
      }
      if (e.key === "r" || e.key === "R" || e.key === "к" || e.key === "К") game.reset();
      else if (e.key === "1") { game.selected = "sunflower"; game.selectedTool = null; }
      else if (e.key === "2") { game.selected = "peashooter"; game.selectedTool = null; }
      else if (e.key === "3") { game.selected = "wallnut"; game.selectedTool = null; }
      else if (e.key === "4") { game.selected = "potato_mine"; game.selectedTool = null; }
      else if (e.key === "5") { game.selected = "snow_pea"; game.selectedTool = null; }
      else if (e.key === "6") { game.selected = "chomper"; game.selectedTool = null; }
      else if (e.key === "7") { game.selected = null; game.selectedTool = "shovel"; }
    } else {
      if (e.key === "Escape") {
        if (game.howToPlayOpen) { game.howToPlayOpen = false; return; }
        if (game.confirmResetProgress) { game.confirmResetProgress = false; return; }
        if (game.settingsConfirmExit) { game.settingsConfirmExit = false; return; }
        if (game.settingsOpen) { game.settingsConfirmExit = true; return; }
        if (game.musicMenuOpen) { game.musicMenuOpen = false; return; }
        if (menuState !== "main") { menuState = "main"; errorMsg = ""; authUser.blur(); authPass.blur(); authId.blur(); return; }
      }
    }
  });

  // Start asset loading + minimum 5-second loading screen + cloud session restore
  let assetsReady = false;
  preloadAssets().then(() => { assetsReady = true; });
  restoreCloudSession();

  const loadStart = performance.now();
  let lastTs = performance.now();
  let fpsTimer = performance.now(), frames = 0;

  function tick(now) {
    const dtSec = Math.min(0.1, (now - lastTs) / 1000);
    lastTs = now;
    frames++;
    if (now - fpsTimer >= 500) {
      game.fps = Math.round((frames * 1000) / (now - fpsTimer));
      frames = 0; fpsTimer = now;
    }

    if (menuState === "loading") {
      authOverlay.style.display = "none";
      const elapsed = now - loadStart;
      const prog = Math.min(100, (elapsed / 5000) * 100);
      drawLoadingFrame(ctx, prog);
      if (elapsed >= 5000 && assetsReady) menuState = "main";
      requestAnimationFrame(tick);
      return;
    }

    const targetTicks = 60 * (SETTINGS.game_speed || 1.0);
    if (menuState === "game" && !game.paused) {
      game.frameAccumulator += dtSec;
      const step = 1 / targetTicks;
      while (game.frameAccumulator >= step) {
        game.update(step);
        game.frameAccumulator -= step;
      }
    } else {
      game.frameAccumulator = 0;
    }

    if (menuState === "game") {
      game.draw(ctx, mx, my);
    } else {
      drawMenu(ctx, menuState, accForm, errorMsg, indexTab, selectedIndexKey, game.hasOpenModal(), mx, my);
      if (game.paused && menuState === "main" && (currentUserId || isOutdatedClient)) drawPauseBlock(ctx, game, mx, my);
    }
    syncAuthOverlay();

    if (game.musicMenuOpen) drawMusicWindow(ctx, game, mx, my);
    if (game.settingsOpen) drawSettingsWindow(ctx, game, mx, my);
    if (game.settingsConfirmExit) game._confirmW = drawConfirmDialog(ctx, t("settings"), t("are_you_sure_exit"), "green", "red", mx, my);
    if (game.confirmResetProgress) game._resetW = drawConfirmDialog(ctx, t("reset_progress"), t("are_you_sure_reset_progress"), "red", "green", mx, my);
    if (game.howToPlayOpen) drawHowToPlay(ctx, game, mx, my);

    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
