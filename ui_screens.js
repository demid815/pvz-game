// PvZ Web Port 1.0.2 — Menu, Account, Almanac & Modal Screens
function drawPauseBlock(ctx, game, mx, my) {
  const pr = getPauseRects();
  const p = pr.panel;
  drawBevelPanel(ctx, p.x, p.y, p.w, p.h, THEME.modal_bg, THEME.gold, "#4c5262", 14, 2, 0.45);
  drawIcon(ctx, "pause", p.x + 26, p.y + 24, 16, THEME.gold);
  drawFittedText(ctx, t("paused"), "Trebuchet MS, sans-serif", 18, 12, THEME.gold, p.w - 52, p.x + p.w / 2 + 8, p.y + 24, "center", "middle", true);
  drawUiButton(ctx, pr.cont, t("continue"), "green", ptInRect(mx, my, pr.cont), false, "play", null, 10, "Segoe UI, sans-serif", 15);
  drawUiButton(ctx, pr.restart, t("restart"), "red", ptInRect(mx, my, pr.restart), false, "restart", null, 10, "Segoe UI, sans-serif", 15);
}

function drawMenu(ctx, state, inputText, errorMsg, indexTab, selectedIndexKey, hasModal, mx, my) {
  const noHov = !hasModal;
  if (state !== "index") {
    if (RAW_SPRITES.menu_bg) ctx.drawImage(RAW_SPRITES.menu_bg, 0, 0, SCREEN_W, SCREEN_H);
    else { ctx.fillStyle = "#288c3c"; ctx.fillRect(0, 0, SCREEN_W, SCREEN_H); }
  }

  if (state === "main") {
    drawFittedText(ctx, "PLANTS vs ZOMBIES", "Trebuchet MS, sans-serif", 29, 20, THEME.gold, 298, 360, 112, "center", "middle", true, "#28180a", 4);
    const subTxt = currentUserId
      ? `${t("your_user")}: ${currentUsername || currentUserId} | ${t("your_id")}: ${currentUserId}`
      : (isOutdatedClient ? t("guest_outdated") : t("guest_hint"));
    drawFittedText(ctx, subTxt, "Segoe UI, sans-serif", 14, 10, currentUserId ? THEME.cream : "#f5e1af", 304, 360, 180, "center", "middle", true, "#24160a", 3);

    if (currentUserId && SETTINGS.show_records) {
      ctx.fillStyle = "rgba(26,20,14,0.8)";
      roundRectPath(ctx, 16, 14, 260, 58, 12); ctx.fill();
      ctx.strokeStyle = THEME.wood_trim; ctx.lineWidth = 2; ctx.stroke();
      drawIcon(ctx, "trophy", 38, 32, 15, THEME.gold);
      ctx.font = "700 14px Segoe UI, sans-serif";
      ctx.fillStyle = THEME.cream; ctx.textAlign = "left"; ctx.textBaseline = "middle";
      ctx.fillText(`${t("records_waves")}: ${bestWave}`, 54, 31);
      drawIcon(ctx, "skull", 38, 54, 14, "#dce2ec");
      ctx.fillStyle = THEME.cream;
      ctx.fillText(`${t("records_kills")}: ${bestKills}`, 54, 54);
    }

    drawTiltedText(ctx, 834, 166, -8.6, t("menu_title"), 28, 18, "#eeece0", 315, "#1c1e26");

    const mr = getMainMenuRects(!!currentUserId);
    const pT = mr.play_tilt, lT = mr.levels_tilt, iT = mr.index_tilt;
    drawTiltedButton(ctx, pT.cx, pT.cy, pT.w, pT.h, pT.ang, t("play"), "green", noHov && pointInTiltedRect(mx, my, pT.cx, pT.cy, pT.w, pT.h, pT.ang), false, "play", null, 21);
    drawTiltedButton(ctx, lT.cx, lT.cy, lT.w, lT.h, lT.ang, t("levels"), "stone", false, true, null, t("soon"), 20);
    drawTiltedButton(ctx, iT.cx, iT.cy, iT.w, iT.h, iT.ang, t("index"), "amber", noHov && pointInTiltedRect(mx, my, iT.cx, iT.cy, iT.w, iT.h, iT.ang), false, "book", null, 21);

    if (!currentUserId) {
      drawUiButton(ctx, mr.create_acc, t("create_acc"), "green", noHov && ptInRect(mx, my, mr.create_acc), false, "plus", null, 12, "Segoe UI, sans-serif", 17);
      drawUiButton(ctx, mr.login, t("login"), "wood", noHov && ptInRect(mx, my, mr.login), false, "user", null, 12, "Segoe UI, sans-serif", 17);
    } else {
      drawUiButton(ctx, mr.logout, t("logout"), "red", noHov && ptInRect(mx, my, mr.logout), false, "exit", null, 10, "Segoe UI, sans-serif", 15);
    }
    drawUiButton(ctx, mr.settings, t("settings"), "wood", noHov && ptInRect(mx, my, mr.settings), false, "settings", null, 10, "Segoe UI, sans-serif", 15);
    drawUiButton(ctx, mr.music, t("music"), "wood", noHov && ptInRect(mx, my, mr.music), false, "music", null, 10, "Segoe UI, sans-serif", 15);

    if (errorMsg) {
      drawBevelPanel(ctx, 280, 14, 700, 40, THEME.red, THEME.cream, THEME.red_hi, 10, 2, 0.45);
      drawFittedText(ctx, errorMsg, "Segoe UI, sans-serif", 15, 10, THEME.cream, 680, 630, 34, "center", "middle", true);
    }
  } else if (state === "account_create" || state === "account_login") {
    ctx.fillStyle = "rgba(10,14,12,0.65)";
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
    const isC = state === "account_create";
    const form = (typeof inputText === "object" && inputText) ? inputText : { username: "", password: "", id: "", active: "username", show_pass: false };
    const ar = getAccountRects(isC), m = ar.modal;
    drawUiButton(ctx, ar.back, t("back"), "red", noHov && ptInRect(mx, my, ar.back), false, "back", null, 10, "Segoe UI, sans-serif", 16);
    drawBevelPanel(ctx, m.x, m.y, m.w, m.h, THEME.modal_bg, THEME.wood_trim, "#5a606e", 16, 3, 0.55);
    ctx.fillStyle = THEME.slate_dark;
    roundRectPath(ctx, m.x + 3, m.y + 3, m.w - 6, 54, 13); ctx.fill();
    ctx.strokeStyle = THEME.wood_trim; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(m.x + 12, m.y + 57); ctx.lineTo(m.x + m.w - 12, m.y + 57); ctx.stroke();

    drawIcon(ctx, isC ? "plus" : "user", m.x + 30, m.y + 30, 20, THEME.gold);
    drawTextOutline(ctx, isC ? t("create_title") : t("login_title"), "700 25px Trebuchet MS, sans-serif", THEME.gold, "#12141a", m.x + m.w / 2, m.y + 30, "center", "middle", 4);
    drawFittedText(ctx, isC ? t("create_hint_top") : t("login_hint_top"), "Segoe UI, sans-serif", 15, 10, THEME.cream, m.w - 48, m.x + m.w / 2, m.y + 82, "center", "middle", true);
    if (!isC) drawFittedText(ctx, t("login_hint_sub"), "Segoe UI, sans-serif", 13, 10, THEME.gold, m.w - 48, m.x + m.w / 2, m.y + 106, "center", "middle", false);

    function drawBoxChrome(r, lbl, val, activeKey, exact8) {
      const act = form.active === activeKey;
      ctx.font = "700 13px Segoe UI, sans-serif";
      ctx.fillStyle = act ? THEME.gold : THEME.cream;
      ctx.textAlign = "left"; ctx.textBaseline = "bottom";
      ctx.fillText(lbl, r.x, r.y - 5);
      drawBevelPanel(ctx, r.x, r.y, r.w, r.h, "#faf6ec", act ? THEME.gold : THEME.slate, null, 10, act ? 3 : 2, 0);
      const okLen = exact8 ? val.length === 8 : (val.length >= 4 && val.length <= 8);
      ctx.fillStyle = okLen ? THEME.green : THEME.slate;
      roundRectPath(ctx, r.x + r.w - 62, r.y + (r.h - 26) / 2, 52, 26, 7); ctx.fill();
      ctx.fillStyle = THEME.cream; ctx.font = "700 12px Segoe UI, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(`${val.length}/8`, r.x + r.w - 36, r.y + r.h / 2);
    }

    drawBoxChrome(ar.field_user, t("username_lbl"), form.username || "", "username", false);
    drawBoxChrome(ar.field_pass, t("password_lbl"), form.password || "", "password", false);
    drawUiButton(ctx, ar.toggle_pass, form.show_pass ? "abc" : "***", "slate", noHov && ptInRect(mx, my, ar.toggle_pass), false, null, null, 9, "Segoe UI, sans-serif", 13);

    let errY, ready;
    if (isC) {
      drawBoxChrome(ar.field_id, t("id_lbl"), form.id || "", "id", true);
      drawUiButton(ctx, ar.gen_id, "RND", "amber", noHov && ptInRect(mx, my, ar.gen_id), false, null, null, 9, "Segoe UI, sans-serif", 13);
      drawBevelPanel(ctx, m.x + 60, m.y + 346, m.w - 120, 58, "#243022", THEME.gold, null, 10, 1, 0);
      drawWrappedText(ctx, t("id_recovery_note"), "600 13px Segoe UI, sans-serif", THEME.gold, m.x + 74, m.y + 356, m.w - 148, 42, 18);
      errY = m.y + 416;
      ready = CRED_RE.test(form.username || "") && CRED_RE.test(form.password || "") && UID_RE.test(form.id || "");
    } else {
      drawUiButton(ctx, ar.forgot_btn, t("forgot_btn"), "slate", noHov && ptInRect(mx, my, ar.forgot_btn), false, "info", null, 9, "Segoe UI, sans-serif", 13);
      errY = m.y + 350;
      ready = CRED_RE.test(form.username || "") && CRED_RE.test(form.password || "");
    }

    if (errorMsg) {
      drawBevelPanel(ctx, m.x + 54, errY, m.w - 108, 36, "#822424", THEME.red_hi, null, 8, 1, 0);
      drawFittedText(ctx, errorMsg, "Segoe UI, sans-serif", 14, 10, THEME.cream, m.w - 124, m.x + m.w / 2, errY + 18, "center", "middle", true);
    }

    drawUiButton(ctx, ar.submit, t("confirm"), "green", noHov && ptInRect(mx, my, ar.submit), !ready, "check", null, 10, "Segoe UI, sans-serif", 16);
    drawUiButton(ctx, ar.cancel, t("back"), "slate", noHov && ptInRect(mx, my, ar.cancel), false, "close", null, 10, "Segoe UI, sans-serif", 15);
  } else if (state === "index") {
    ctx.fillStyle = "#243820"; ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
    ctx.fillStyle = "#3a2614"; roundRectPath(ctx, 14, 10, SCREEN_W - 28, SCREEN_H - 20, 18); ctx.fill();
    ctx.strokeStyle = THEME.wood_trim; ctx.lineWidth = 3; ctx.stroke();

    const ir = getIndexRects();
    drawUiButton(ctx, ir.back, t("back"), "red", noHov && ptInRect(mx, my, ir.back), false, "back", null, 10, "Segoe UI, sans-serif", 16);
    drawTextOutline(ctx, t("index"), "700 44px Trebuchet MS, sans-serif", THEME.gold, THEME.wood_dark, SCREEN_W / 2, 44, "center", "middle", 5);
    drawUiButton(ctx, ir.tab_plants, t("plants_tab"), indexTab === "plants" ? "green" : "slate", noHov && ptInRect(mx, my, ir.tab_plants), false, "sun", null, 10, "Segoe UI, sans-serif", 17);
    drawUiButton(ctx, ir.tab_zombies, t("zombies_tab"), indexTab === "zombies" ? "amber" : "slate", noHov && ptInRect(mx, my, ir.tab_zombies), false, "skull", null, 10, "Segoe UI, sans-serif", 17);

    const lp = ir.left_page, rp = ir.right_page;
    drawBevelPanel(ctx, lp.x, lp.y, lp.w, lp.h, THEME.parchment, THEME.parchment_border, "#faf2de", 14, 3, 0.35);
    drawBevelPanel(ctx, rp.x, rp.y, rp.w, rp.h, THEME.parchment_card, THEME.parchment_border, "#fffaec", 14, 3, 0.35);

    const lang = SETTINGS.language || "ru";
    const keys = indexTab === "plants"
      ? ["sunflower", "peashooter", "wallnut", "potato_mine", "snow_pea", "chomper"]
      : ["zombie", "zombie_cone", "zombie_bucket", "zombie_newspaper", "zombie_door", "zombie_gargantuar"];
    const unlockedSet = new Set(indexTab === "plants" ? unlockedPlants : unlockedZombies);
    if (!keys.includes(selectedIndexKey)) selectedIndexKey = keys[0];

    const dataMap = ALMANAC_DATA[indexTab];
    keys.forEach((key, idx) => {
      const c = ir.cards[idx], entry = dataMap[key], unl = unlockedSet.has(key), sel = selectedIndexKey === key;
      const hov = noHov && ptInRect(mx, my, c);
      const dy = sel ? -2 : (hov ? -1 : 0);
      if (sel || hov) {
        ctx.strokeStyle = sel ? THEME.gold : THEME.amber_hi;
        ctx.lineWidth = sel ? 3 : 2;
        roundRectPath(ctx, c.x - 3, c.y + dy - 3, c.w + 6, c.h + 6, 13); ctx.stroke();
      }
      drawBevelPanel(ctx, c.x, c.y + dy, c.w, c.h, unl ? "#fcf5e0" : "#464a54", unl ? THEME.wood_bg : "#2c3038", null, 11, 2, 0.22);
      const px = c.x + 10, py = c.y + dy + 10, pw = c.w - 20, ph = c.h - 62;
      if (unl) {
        ctx.fillStyle = indexTab === "plants" ? "#c6e2ae" : "#a8b2c2";
        roundRectPath(ctx, px, py, pw, ph, 8); ctx.fill();
        ctx.strokeStyle = THEME.parchment_border; ctx.lineWidth = 1; ctx.stroke();
        drawFittedSprite(ctx, CLEAN_ICONS[key] || RAW_SPRITES[key], px + pw / 2, py + ph / 2, pw - 16, ph - 14);
        if (indexTab === "plants") {
          ctx.fillStyle = THEME.wood_bg;
          roundRectPath(ctx, px + pw - 40, py + 5, 35, 20, 6); ctx.fill();
          ctx.fillStyle = THEME.gold; ctx.font = "700 12px Segoe UI, sans-serif";
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText(String(entry.cost), px + pw - 22.5, py + 15);
        }
        const nm = entry.name[lang] || entry.name.en;
        drawFittedText(ctx, nm, "Segoe UI, sans-serif", 15, 11, THEME.ink, c.w - 16, c.x + c.w / 2, c.y + dy + c.h - 24, "center", "middle", true);
      } else {
        ctx.fillStyle = "#2e323a"; roundRectPath(ctx, px, py, pw, ph, 8); ctx.fill();
        drawIcon(ctx, "lock", px + pw / 2, py + ph / 2 - 10, 30, THEME.muted);
        drawFittedText(ctx, t("unlock_wave").replace("{w}", entry.wave), "Segoe UI, sans-serif", 13, 10, THEME.gold, pw - 12, px + pw / 2, py + ph - 18, "center", "middle", true);
        drawFittedText(ctx, t("unknown"), "Segoe UI, sans-serif", 14, 11, THEME.muted, c.w - 16, c.x + c.w / 2, c.y + dy + c.h - 24, "center", "middle", true);
      }
    });

    const selEntry = dataMap[selectedIndexKey], selUnl = unlockedSet.has(selectedIndexKey);
    const pr = { x: rp.x + 24, y: rp.y + 22, w: rp.w - 48, h: 210 };
    if (selUnl) {
      ctx.fillStyle = indexTab === "plants" ? "#a4d686" : "#707a92";
      roundRectPath(ctx, pr.x, pr.y, pr.w, pr.h, 12); ctx.fill();
      ctx.strokeStyle = THEME.wood_bg; ctx.lineWidth = 3; ctx.stroke();
      drawFittedSprite(ctx, CLEAN_ICONS[selectedIndexKey] || RAW_SPRITES[selectedIndexKey], pr.x + pr.w / 2, pr.y + pr.h / 2, pr.w - 40, pr.h - 24);
    } else {
      ctx.fillStyle = "#343842"; roundRectPath(ctx, pr.x, pr.y, pr.w, pr.h, 12); ctx.fill();
      ctx.strokeStyle = "#5c6270"; ctx.lineWidth = 3; ctx.stroke();
      drawIcon(ctx, "lock", pr.x + pr.w / 2, pr.y + pr.h / 2, 52, THEME.muted);
    }

    const titleTxt = selUnl ? (selEntry.name[lang] || selEntry.name.en) : t("unknown");
    const bTxt = selUnl ? t("unlocked_lbl") : t("unlock_wave").replace("{w}", selEntry.wave);
    drawFittedText(ctx, titleTxt, "Trebuchet MS, sans-serif", 26, 17, THEME.ink, rp.w - 160, rp.x + 26, pr.y + pr.h + 30, "left", "middle", true);
    ctx.fillStyle = selUnl ? THEME.green : THEME.amber;
    roundRectPath(ctx, rp.x + rp.w - 134, pr.y + pr.h + 16, 110, 28, 14); ctx.fill();
    drawFittedText(ctx, bTxt, "Segoe UI, sans-serif", 13, 10, THEME.cream, 98, rp.x + rp.w - 79, pr.y + pr.h + 30, "center", "middle", true);

    const sy = pr.y + pr.h + 58;
    const stats = indexTab === "plants"
      ? [[t("cost_lbl"), selEntry.cost, "sun"], [t("hp_lbl"), selEntry.hp, "shield"], [t("cd_lbl"), selEntry.cd, "speed"], [t("wave_lbl"), selEntry.wave, "wave"]]
      : [[t("hp_lbl"), selEntry.hp, "shield"], [t("armor_lbl"), selEntry.armor, "lock"], [t("speed_lbl"), selEntry.speed, "speed"], [t("wave_lbl"), selEntry.wave, "wave"]];
    const sw = (rp.w - 60) / 2;
    stats.forEach(([slbl, sval, sic], si) => {
      const sc = si % 2, sr = Math.floor(si / 2);
      const sx = rp.x + 24 + sc * (sw + 12), syy = sy + sr * 50;
      drawBevelPanel(ctx, sx, syy, sw, 42, "#e2cea4", THEME.parchment_border, null, 8, 1, 0);
      drawIcon(ctx, sic, sx + 20, syy + 21, 16, THEME.wood_bg);
      ctx.font = "700 12px Segoe UI, sans-serif"; ctx.fillStyle = "#70522e"; ctx.textAlign = "left"; ctx.textBaseline = "top";
      ctx.fillText(slbl, sx + 36, syy + 4);
      ctx.font = "700 14px Segoe UI, sans-serif"; ctx.fillStyle = THEME.ink;
      ctx.fillText(selUnl ? String(sval) : "???", sx + 36, syy + 19);
    });

    const dbY = sy + 112, dbH = rp.y + rp.h - (dbY + 20);
    drawBevelPanel(ctx, rp.x + 24, dbY, rp.w - 48, dbH, "#e6d4ae", THEME.parchment_border, null, 10, 1, 0);
    const dTxt = selUnl ? (selEntry.desc[lang] || selEntry.desc.en) : t("unlock_wave").replace("{w}", selEntry.wave);
    drawWrappedText(ctx, dTxt, "15px Segoe UI, sans-serif", THEME.ink, rp.x + 36, dbY + 14, rp.w - 72, dbH - 24, 21);
  }

  if (SETTINGS.show_version) {
    ctx.font = "700 12px Segoe UI, sans-serif";
    const vw = ctx.measureText(VERSION_TEXT).width + 18;
    ctx.fillStyle = "rgba(16,20,24,0.72)";
    roundRectPath(ctx, 14, SCREEN_H - 34, vw, 24, 8); ctx.fill();
    ctx.fillStyle = THEME.cream; ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.fillText(VERSION_TEXT, 23, SCREEN_H - 22);
  }
}

function getMusicRects() {
  const ow = 640, oh = 520, ox = SCREEN_W / 2 - ow / 2, oy = SCREEN_H / 2 - oh / 2;
  return {
    ox, oy, ow, oh,
    listBox: { x: ox + 22, y: oy + 68, w: ow - 44, h: 240 },
    volRect: { x: ox + 28, y: oy + oh - 150, w: ow - 56, h: 22 },
    barRect: { x: ox + 28, y: oy + oh - 98, w: ow - 56, h: 22 },
    stopBtn: { x: ox + 28, y: oy + oh - 52, w: 165, h: 36 },
    offBtn: { x: ox + 208, y: oy + oh - 52, w: 165, h: 36 },
  };
}

function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function drawMusicWindow(ctx, game, mx, my) {
  const r = getMusicRects();
  const { closeBtn } = drawModalFrame(ctx, r.ow, r.oh, t("music"), "music", mx, my);
  const lb = r.listBox;
  drawBevelPanel(ctx, lb.x, lb.y, lb.w, lb.h, THEME.modal_card, "#525a6c", null, 12, 1, 0);
  MUSIC_TRACKS.forEach((trName, i) => {
    const tr = { x: lb.x + 10, y: lb.y + 10 + i * 37, w: lb.w - 20, h: 32 };
    const isCur = currentTrack === trName, hov = ptInRect(mx, my, tr);
    ctx.fillStyle = isCur ? THEME.green_dark : (hov ? "#424a5a" : "#343a46");
    roundRectPath(ctx, tr.x, tr.y, tr.w, tr.h, 8); ctx.fill();
    ctx.strokeStyle = isCur ? THEME.gold : (hov ? THEME.wood_trim : "#4e5666");
    ctx.lineWidth = isCur ? 2 : 1; ctx.stroke();
    drawIcon(ctx, "music", tr.x + 18, tr.y + 16, 14, isCur ? THEME.gold : THEME.muted);
    drawFittedText(ctx, trName.replace(/\.[^.]+$/, ""), "Segoe UI, sans-serif", 15, 11, THEME.cream, tr.w - 130, tr.x + 34, tr.y + 16, "left", "middle", true);
    if (isCur) {
      ctx.fillStyle = musicPaused ? THEME.amber : THEME.green;
      roundRectPath(ctx, tr.x + tr.w - 88, tr.y + 5, 80, 22, 11); ctx.fill();
      ctx.fillStyle = THEME.cream; ctx.font = "700 12px Segoe UI, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(musicPaused ? t("paused_now") : t("playing_now"), tr.x + tr.w - 48, tr.y + 16);
    }
  });

  ctx.font = "700 14px Segoe UI, sans-serif"; ctx.fillStyle = THEME.cream; ctx.textAlign = "left"; ctx.textBaseline = "bottom";
  ctx.fillText(`${t("volume")}: ${SETTINGS.music_volume}%`, r.volRect.x, r.volRect.y - 4);
  drawSliderBar(ctx, r.volRect, SETTINGS.music_volume / 100, ptInRect(mx, my, r.volRect) || game.draggingSlider === "music_vol", THEME.green_hi);

  const dur = isFinite(audioEl.duration) && audioEl.duration > 0 ? audioEl.duration : 0;
  const cur = currentTrack && dur > 0 ? audioEl.currentTime : 0;
  drawSliderBar(ctx, r.barRect, dur > 0 ? cur / dur : 0, ptInRect(mx, my, r.barRect) || game.draggingSlider === "music_seek", THEME.amber_hi);
  ctx.font = "700 12px Segoe UI, sans-serif";
  ctx.fillStyle = THEME.gold; ctx.textAlign = "left"; ctx.fillText(fmtTime(cur), r.barRect.x, r.barRect.y - 4);
  ctx.fillStyle = THEME.muted; ctx.textAlign = "right"; ctx.fillText(fmtTime(dur), r.barRect.x + r.barRect.w, r.barRect.y - 4);

  drawUiButton(ctx, r.stopBtn, musicPaused || !currentTrack ? t("play_btn") : t("stop"), musicPaused || !currentTrack ? "green" : "amber", ptInRect(mx, my, r.stopBtn), false, musicPaused || !currentTrack ? "play" : "pause", null, 10, "Segoe UI, sans-serif", 15);
  drawUiButton(ctx, r.offBtn, t("off"), "red", ptInRect(mx, my, r.offBtn), false, "close", null, 10, "Segoe UI, sans-serif", 15);
  game._musicClose = closeBtn;
}

function getSettingsWidgets() {
  const ow = 920, oh = 610, ox = SCREEN_W / 2 - ow / 2, oy = SCREEN_H / 2 - oh / 2;
  const colW = 428, c1x = ox + 24, c2x = ox + ow - 24 - colW;
  const cardGfx = { x: c1x, y: oy + 114, w: colW, h: 174 };
  const cardCtrl = { x: c1x, y: oy + 302, w: colW, h: 224 };
  const cardSave = { x: c2x, y: oy + 114, w: colW, h: 412 };
  const langW = Math.floor((cardSave.w - 36 - 16) / 3);
  return {
    ow, oh, ox, oy, cardGfx, cardCtrl, cardSave,
    hp: { x: ox + 24, y: oy + 68, w: 220, h: 34 },
    rs: { x: ox + ow - 254, y: oy + 68, w: 230, h: 34 },
    fullscreen: { x: cardGfx.x + cardGfx.w - 72, y: cardGfx.y + 52, w: 54, h: 26 },
    render_quality: { x: cardGfx.x + cardGfx.w - 224, y: cardGfx.y + 92, w: 206, h: 26 },
    show_fps: { x: cardGfx.x + cardGfx.w - 72, y: cardGfx.y + 132, w: 54, h: 26 },
    show_plant_hp: { x: cardCtrl.x + cardCtrl.w - 72, y: cardCtrl.y + 52, w: 54, h: 26 },
    show_zombie_hp: { x: cardCtrl.x + cardCtrl.w - 72, y: cardCtrl.y + 92, w: 54, h: 26 },
    game_speed: { x: cardCtrl.x + 16, y: cardCtrl.y + 166, w: 290, h: 24 },
    reset_progress: { x: cardSave.x + 18, y: cardSave.y + 54, w: cardSave.w - 36, h: 38 },
    lang_ru: { x: cardSave.x + 18, y: cardSave.y + 144, w: langW, h: 34 },
    lang_en: { x: cardSave.x + 18 + (langW + 8), y: cardSave.y + 144, w: langW, h: 34 },
    lang_be: { x: cardSave.x + 18 + (langW + 8) * 2, y: cardSave.y + 144, w: langW, h: 34 },
    show_version: { x: cardSave.x + cardSave.w - 72, y: cardSave.y + 202, w: 54, h: 26 },
    show_records: { x: cardSave.x + cardSave.w - 72, y: cardSave.y + 240, w: 54, h: 26 },
    sync_now: { x: cardSave.x + 18, y: cardSave.y + 292, w: (cardSave.w - 44) / 2, h: 36 },
    open_support: { x: cardSave.x + 26 + (cardSave.w - 44) / 2, y: cardSave.y + 292, w: (cardSave.w - 44) / 2, h: 36 },
    save: { x: ox + ow / 2 - 110, y: oy + oh - 62, w: 220, h: 44 },
  };
}

function drawSettingsWindow(ctx, game, mx, my) {
  const w = getSettingsWidgets();
  const { closeBtn } = drawModalFrame(ctx, w.ow, w.oh, t("settings"), "settings", mx, my);
  w.close = closeBtn;
  drawUiButton(ctx, w.hp, t("how_to_play"), "green", ptInRect(mx, my, w.hp), false, "info", null, 10, "Segoe UI, sans-serif", 15);
  drawUiButton(ctx, w.rs, t("reset_settings"), "amber", ptInRect(mx, my, w.rs), false, "restart", null, 10, "Segoe UI, sans-serif", 15);

  const drawCard = (c, title) => {
    drawBevelPanel(ctx, c.x, c.y, c.w, c.h, THEME.modal_card, "#545c6e", null, 12, 1, 0);
    ctx.font = "700 20px Trebuchet MS, sans-serif"; ctx.fillStyle = THEME.gold; ctx.textAlign = "left"; ctx.textBaseline = "top";
    ctx.fillText(title, c.x + 16, c.y + 12);
    ctx.strokeStyle = "#484e5e"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(c.x + 14, c.y + 40); ctx.lineTo(c.x + c.w - 14, c.y + 40); ctx.stroke();
  };
  drawCard(w.cardGfx, t("graphics"));
  drawCard(w.cardCtrl, t("controls"));
  drawCard(w.cardSave, t("saves"));

  ctx.font = "700 14px Segoe UI, sans-serif"; ctx.fillStyle = THEME.cream; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText(t("fullscreen"), w.cardGfx.x + 16, w.fullscreen.y + 13);
  drawToggleSwitch(ctx, w.fullscreen, SETTINGS.fullscreen, ptInRect(mx, my, w.fullscreen));
  ctx.fillText(t("render_quality"), w.cardGfx.x + 16, w.render_quality.y + 13);
  [["low", "LOW"], ["medium", "MED"], ["high", "HIGH"], ["super_high", "ULTRA"]].forEach(([opt, lbl], j) => {
    const bx = { x: w.render_quality.x + j * 52, y: w.render_quality.y, w: 50, h: 26 };
    const sel = SETTINGS.render_quality === opt, hov = ptInRect(mx, my, bx);
    ctx.fillStyle = sel ? THEME.green : (hov ? "#4e5666" : "#3a404e");
    roundRectPath(ctx, bx.x, bx.y, bx.w, bx.h, 6); ctx.fill();
    ctx.strokeStyle = sel ? THEME.gold : "#626a7c"; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = THEME.cream; ctx.font = "700 12px Segoe UI, sans-serif"; ctx.textAlign = "center";
    ctx.fillText(lbl, bx.x + 25, bx.y + 13);
  });
  ctx.font = "700 14px Segoe UI, sans-serif"; ctx.fillStyle = THEME.cream; ctx.textAlign = "left";
  ctx.fillText(t("show_fps"), w.cardGfx.x + 16, w.show_fps.y + 13);
  drawToggleSwitch(ctx, w.show_fps, SETTINGS.show_fps, ptInRect(mx, my, w.show_fps));

  ctx.fillText(t("show_plant_hp"), w.cardCtrl.x + 16, w.show_plant_hp.y + 13);
  drawToggleSwitch(ctx, w.show_plant_hp, SETTINGS.show_plant_hp, ptInRect(mx, my, w.show_plant_hp));
  ctx.fillText(t("show_zombie_hp"), w.cardCtrl.x + 16, w.show_zombie_hp.y + 13);
  drawToggleSwitch(ctx, w.show_zombie_hp, SETTINGS.show_zombie_hp, ptInRect(mx, my, w.show_zombie_hp));
  ctx.fillText(t("game_speed"), w.cardCtrl.x + 16, w.game_speed.y - 18);
  drawSliderBar(ctx, w.game_speed, (SETTINGS.game_speed - 0.5) / 1.5, ptInRect(mx, my, w.game_speed) || game.draggingSlider === "game_speed", THEME.green_hi);

  const ib = { x: w.cardCtrl.x + w.cardCtrl.w - 88, y: w.game_speed.y - 2, w: 70, h: 28 };
  ctx.fillStyle = "#181c22"; roundRectPath(ctx, ib.x, ib.y, ib.w, ib.h, 6); ctx.fill();
  ctx.strokeStyle = "#6a7282"; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = THEME.cream; ctx.textAlign = "center"; ctx.fillText(`${SETTINGS.game_speed.toFixed(2)}x`, ib.x + 35, ib.y + 14);

  drawUiButton(ctx, w.reset_progress, t("reset_progress"), "red", ptInRect(mx, my, w.reset_progress), false, "close", null, 10, "Segoe UI, sans-serif", 15);
  ctx.font = "700 18px Trebuchet MS, sans-serif"; ctx.fillStyle = THEME.gold; ctx.textAlign = "left";
  ctx.fillText(t("language_lbl"), w.cardSave.x + 18, w.cardSave.y + 122);
  [["ru", "РУС"], ["en", "ENG"], ["be", "БЕЛ"]].forEach(([lang, lbl]) => {
    const bx = w["lang_" + lang], sel = SETTINGS.language === lang, hov = ptInRect(mx, my, bx);
    ctx.fillStyle = sel ? THEME.green : (hov ? "#4e5666" : "#3a404e");
    roundRectPath(ctx, bx.x, bx.y, bx.w, bx.h, 8); ctx.fill();
    ctx.strokeStyle = sel ? THEME.gold : "#626a7c"; ctx.lineWidth = sel ? 2 : 1; ctx.stroke();
    ctx.fillStyle = THEME.cream; ctx.font = "700 14px Segoe UI, sans-serif"; ctx.textAlign = "center";
    ctx.fillText(lbl, bx.x + bx.w / 2, bx.y + 17);
  });

  ctx.font = "700 14px Segoe UI, sans-serif"; ctx.fillStyle = THEME.cream; ctx.textAlign = "left";
  ctx.fillText(t("show_version"), w.cardSave.x + 18, w.show_version.y + 13);
  drawToggleSwitch(ctx, w.show_version, SETTINGS.show_version, ptInRect(mx, my, w.show_version));
  ctx.fillText(t("show_records"), w.cardSave.x + 18, w.show_records.y + 13);
  drawToggleSwitch(ctx, w.show_records, SETTINGS.show_records, ptInRect(mx, my, w.show_records));

  drawUiButton(ctx, w.sync_now, t("sync_now"), "slate", ptInRect(mx, my, w.sync_now), !currentUserId, null, null, 8, "Segoe UI, sans-serif", 13);
  drawUiButton(ctx, w.open_support, t("open_support"), "amber", ptInRect(mx, my, w.open_support), false, null, null, 8, "Segoe UI, sans-serif", 13);
  if (syncStatusMsg && performance.now() < syncStatusUntil) {
    drawFittedText(ctx, syncStatusMsg, "Segoe UI, sans-serif", 13, 10, syncStatusColor, w.cardSave.w - 32, w.cardSave.x + w.cardSave.w / 2, w.cardSave.y + 350, "center", "middle", true);
  }
  drawUiButton(ctx, w.save, t("save"), "green", ptInRect(mx, my, w.save), false, "check", null, 12, "Segoe UI, sans-serif", 18);
  game._settingsWidgets = w;
}

function drawHowToPlay(ctx, game, mx, my) {
  const ow = 640, oh = 440, ox = SCREEN_W / 2 - ow / 2, oy = SCREEN_H / 2 - oh / 2;
  const { closeBtn } = drawModalFrame(ctx, ow, oh, t("how_to_play"), "info", mx, my);
  const badges = [["play", THEME.green], ["sun", THEME.amber], ["shield", THEME.wood_bg], ["speed", THEME.slate], ["pause", THEME.red]];
  t("how_to_play_text").forEach((line, idx) => {
    const ry = oy + 72 + idx * 60;
    drawBevelPanel(ctx, ox + 26, ry, ow - 52, 52, THEME.modal_card, "#50586a", null, 10, 1, 0);
    const [ic, bg] = badges[idx % badges.length];
    ctx.fillStyle = bg; roundRectPath(ctx, ox + 36, ry + 9, 34, 34, 8); ctx.fill();
    drawIcon(ctx, ic, ox + 53, ry + 26, 18, THEME.cream);
    drawFittedText(ctx, line, "Segoe UI, sans-serif", 16, 11, THEME.cream, ow - 120, ox + 82, ry + 26, "left", "middle", false);
  });
  const okBtn = { x: ox + ow / 2 - 90, y: oy + oh - 58, w: 180, h: 40 };
  drawUiButton(ctx, okBtn, t("close"), "green", ptInRect(mx, my, okBtn), false, "check", null, 10, "Segoe UI, sans-serif", 16);
  game._htpWidgets = { close: closeBtn, ok: okBtn };
}

function drawConfirmDialog(ctx, title, msg, yesStyle, noStyle, mx, my) {
  const ow = 490, oh = 195, ox = SCREEN_W / 2 - ow / 2, oy = SCREEN_H / 2 - oh / 2;
  const { closeBtn } = drawModalFrame(ctx, ow, oh, title, "info", mx, my);
  drawFittedText(ctx, msg, "Segoe UI, sans-serif", 17, 12, THEME.cream, ow - 48, ox + ow / 2, oy + 90, "center", "middle", true);
  const yes = { x: ox + 52, y: oy + oh - 62, w: 165, h: 42 };
  const no = { x: ox + ow - 217, y: oy + oh - 62, w: 165, h: 42 };
  drawUiButton(ctx, yes, t("yes"), yesStyle, ptInRect(mx, my, yes), false, "check", null, 10, "Segoe UI, sans-serif", 16);
  drawUiButton(ctx, no, t("no"), noStyle, ptInRect(mx, my, no), false, "close", null, 10, "Segoe UI, sans-serif", 16);
  return { yes, no, close: closeBtn };
}
