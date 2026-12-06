// PvZ Web Port 1.0.2 — Canvas UI System, Slanted Tombstone Menu, Almanac & Modals
const THEME = {
  wood_bg: "#764c26", wood_hi: "#9e6c3a", wood_dark: "#3e2410", wood_trim: "#d6aa6c",
  parchment: "#ecdcba", parchment_card: "#f8eed4", parchment_border: "#b09260",
  green: "#46aa40", green_hi: "#6ace5e", green_dark: "#286e24",
  stone: "#4a4e5c", stone_hi: "#666c7e", stone_dark: "#282a34",
  amber: "#da9026", amber_hi: "#f4b248", amber_dark: "#8a5410",
  red: "#c43834", red_hi: "#e0524c", red_dark: "#7c1e1c",
  slate: "#383e4a", slate_hi: "#4e5666", slate_dark: "#22262e",
  modal_bg: "#20242c", modal_card: "#2c313c", modal_border: "#b09460",
  gold: "#ffd640", cream: "#fcf6e4", muted: "#b0b6c2", ink: "#2c1e10",
};

const BTN_STYLES = {
  wood: [THEME.wood_bg, THEME.wood_hi, THEME.wood_dark, THEME.cream],
  green: [THEME.green, THEME.green_hi, THEME.green_dark, THEME.cream],
  stone: [THEME.stone, THEME.stone_hi, THEME.stone_dark, THEME.cream],
  amber: [THEME.amber, THEME.amber_hi, THEME.amber_dark, THEME.cream],
  red: [THEME.red, THEME.red_hi, THEME.red_dark, THEME.cream],
  slate: [THEME.slate, THEME.slate_hi, THEME.slate_dark, THEME.cream],
};

function ptInRect(x, y, r) {
  return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function pointInTiltedRect(mx, my, cx, cy, w, h, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180;
  const dx = mx - cx, dy = my - cy;
  const ca = Math.cos(rad), sa = Math.sin(rad);
  const lx = dx * ca - dy * sa;
  const ly = dx * sa + dy * ca;
  return Math.abs(lx) <= w / 2 && Math.abs(ly) <= h / 2;
}

function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawBevelPanel(ctx, x, y, w, h, fill, border, highlight = null, radius = 12, borderW = 2, shadowAlpha = 0.38) {
  if (shadowAlpha > 0) {
    ctx.save();
    ctx.fillStyle = `rgba(0,0,0,${shadowAlpha})`;
    roundRectPath(ctx, x + 2, y + 4, w, h, radius);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = fill;
  roundRectPath(ctx, x, y, w, h, radius);
  ctx.fill();
  if (highlight && h > 12) {
    ctx.save();
    ctx.globalAlpha = 0.24;
    ctx.fillStyle = highlight;
    roundRectPath(ctx, x + 3, y + 2, Math.max(1, w - 6), Math.max(4, Math.min(14, h / 3)), Math.max(2, radius - 3));
    ctx.fill();
    ctx.restore();
  }
  if (border && borderW > 0) {
    ctx.strokeStyle = border;
    ctx.lineWidth = borderW;
    roundRectPath(ctx, x, y, w, h, radius);
    ctx.stroke();
  }
}

function drawTextOutline(ctx, text, fontStr, fillCol, outCol, x, y, align = "center", baseline = "middle", lineW = 4) {
  ctx.font = fontStr;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  if (outCol && lineW > 0) {
    ctx.lineJoin = "round";
    ctx.strokeStyle = outCol;
    ctx.lineWidth = lineW;
    ctx.strokeText(text, x, y);
  }
  ctx.fillStyle = fillCol;
  ctx.fillText(text, x, y);
}

function drawFittedText(ctx, text, family, maxSz, minSz, fillCol, maxW, x, y, align = "center", baseline = "middle", bold = true, outCol = null, lineW = 3) {
  let chosen = minSz;
  for (let sz = maxSz; sz >= minSz; sz--) {
    ctx.font = `${bold ? "700 " : ""}${sz}px ${family}`;
    if (ctx.measureText(text).width <= maxW) { chosen = sz; break; }
  }
  const f = `${bold ? "700 " : ""}${chosen}px ${family}`;
  drawTextOutline(ctx, text, f, fillCol, outCol, x, y, align, baseline, outCol ? lineW : 0);
}

function drawWrappedText(ctx, text, fontStr, color, x, y, maxW, maxH, lineH = 22) {
  ctx.font = fontStr;
  ctx.fillStyle = color;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  const words = text.split(/\s+/);
  let cur = "", cy = y;
  for (const w of words) {
    const cand = cur ? cur + " " + w : w;
    if (ctx.measureText(cand).width <= maxW) cur = cand;
    else {
      if (cy + lineH > y + maxH) break;
      ctx.fillText(cur, x, cy);
      cy += lineH;
      cur = w;
    }
  }
  if (cur && cy + 14 <= y + maxH) ctx.fillText(cur, x, cy);
}

function drawIcon(ctx, kind, cx, cy, size, color) {
  const r = Math.max(4, size / 2);
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (kind === "play") {
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.5, cy - r * 0.72);
    ctx.lineTo(cx - r * 0.5, cy + r * 0.72);
    ctx.lineTo(cx + r * 0.8, cy);
    ctx.closePath(); ctx.fill();
  } else if (kind === "pause") {
    const bw = Math.max(3, r * 0.45), bh = r * 1.3;
    ctx.fillRect(cx - bw - 2, cy - bh / 2, bw, bh);
    ctx.fillRect(cx + 2, cy - bh / 2, bw, bh);
  } else if (kind === "close") {
    const d = r * 0.6;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx - d, cy - d); ctx.lineTo(cx + d, cy + d);
    ctx.moveTo(cx - d, cy + d); ctx.lineTo(cx + d, cy - d);
    ctx.stroke();
  } else if (kind === "music") {
    ctx.beginPath(); ctx.arc(cx - 4, cy + 4, Math.max(2.5, r * 0.34), 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 5, cy + 2, Math.max(2.5, r * 0.34), 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 1.5, cy + 4); ctx.lineTo(cx - 1.5, cy - r + 2);
    ctx.lineTo(cx + 7.5, cy - r); ctx.lineTo(cx + 7.5, cy + 2);
    ctx.stroke();
  } else if (kind === "settings") {
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.55, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.22, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.55);
      ctx.lineTo(cx + Math.cos(a) * r * 0.92, cy + Math.sin(a) * r * 0.92);
      ctx.stroke();
    }
  } else if (kind === "book") {
    const w = r * 1.5, h = r * 1.35;
    roundRectPath(ctx, cx - w / 2, cy - h / 2, w, h, 3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy - h / 2 + 2); ctx.lineTo(cx, cy + h / 2 - 2); ctx.stroke();
  } else if (kind === "trophy") {
    roundRectPath(ctx, cx - r * 0.5, cy - r * 0.7, r, r * 0.85, 3); ctx.fill();
    ctx.fillRect(cx - 1.5, cy, 3, r * 0.6);
    ctx.fillRect(cx - r * 0.45, cy + r * 0.55, r * 0.9, 2.5);
  } else if (kind === "skull") {
    const hr = Math.max(5, r * 0.72);
    ctx.beginPath(); ctx.arc(cx, cy - 1, hr, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(cx - r * 0.42, cy + 2, r * 0.84, r * 0.48);
    ctx.fillStyle = "#1c2028";
    const er = Math.max(1.4, hr * 0.26), ex = hr * 0.42;
    ctx.beginPath(); ctx.arc(cx - ex, cy - 1, er, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + ex, cy - 1, er, 0, Math.PI * 2); ctx.fill();
  } else if (kind === "lock") {
    const bw = r * 1.25, bh = r * 0.9;
    ctx.beginPath(); ctx.arc(cx, cy - 1, bw * 0.34, Math.PI, 0); ctx.stroke();
    roundRectPath(ctx, cx - bw / 2, cy - 1, bw, bh, 3); ctx.fill();
  } else if (kind === "info") {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy - r * 0.4, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx, cy - 1); ctx.lineTo(cx, cy + r * 0.5); ctx.stroke();
  } else if (kind === "wave") {
    ctx.beginPath(); ctx.moveTo(cx - r * 0.5, cy - r * 0.75); ctx.lineTo(cx - r * 0.5, cy + r * 0.75); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - r * 0.4, cy - r * 0.72); ctx.lineTo(cx + r * 0.75, cy - r * 0.35); ctx.lineTo(cx - r * 0.4, cy); ctx.closePath(); ctx.fill();
  } else if (kind === "check") {
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.6, cy); ctx.lineTo(cx - r * 0.12, cy + r * 0.52); ctx.lineTo(cx + r * 0.72, cy - r * 0.52);
    ctx.stroke();
  } else if (kind === "restart") {
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.7, 0.4, Math.PI * 1.8); ctx.stroke();
  } else if (kind === "back") {
    ctx.beginPath(); ctx.moveTo(cx + r * 0.6, cy); ctx.lineTo(cx - r * 0.5, cy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - r * 0.75, cy); ctx.lineTo(cx - r * 0.1, cy - 5); ctx.lineTo(cx - r * 0.1, cy + 5); ctx.closePath(); ctx.fill();
  } else if (kind === "exit") {
    roundRectPath(ctx, cx - r * 0.75, cy - r * 0.7, r * 0.85, r * 1.4, 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 1, cy); ctx.lineTo(cx + r * 0.8, cy); ctx.stroke();
  } else if (kind === "user") {
    ctx.beginPath(); ctx.arc(cx, cy - r * 0.32, r * 0.36, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy + r * 0.65, r * 0.62, Math.PI, 0); ctx.stroke();
  } else if (kind === "plus") {
    const d = r * 0.65;
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(cx - d, cy); ctx.lineTo(cx + d, cy); ctx.moveTo(cx, cy - d); ctx.lineTo(cx, cy + d); ctx.stroke();
  } else if (kind === "sun") {
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.52, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r * 0.68, cy + Math.sin(a) * r * 0.68);
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.stroke();
    }
  } else if (kind === "shield") {
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.6, cy - r * 0.65); ctx.lineTo(cx + r * 0.6, cy - r * 0.65);
    ctx.lineTo(cx + r * 0.6, cy); ctx.lineTo(cx, cy + r * 0.8); ctx.lineTo(cx - r * 0.6, cy);
    ctx.closePath(); ctx.stroke();
  } else if (kind === "speed") {
    ctx.beginPath(); ctx.moveTo(cx - r * 0.7, cy - r * 0.5); ctx.lineTo(cx, cy); ctx.lineTo(cx - r * 0.7, cy + r * 0.5); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx, cy - r * 0.5); ctx.lineTo(cx + r * 0.75, cy); ctx.lineTo(cx, cy + r * 0.5); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function drawUiButton(ctx, rect, text, style = "wood", hover = false, disabled = false, icon = null, badge = null, radius = 12, fontFam = "Segoe UI, sans-serif", maxF = 17, minF = 11) {
  let [base, hi, dark, txtCol] = BTN_STYLES[style] || BTN_STYLES.wood;
  if (disabled) { base = "#585a60"; hi = "#6a6c72"; dark = "#303238"; txtCol = "#bec2c8"; }
  const dy = (hover && !disabled) ? -1 : 0;
  const rx = rect.x, ry = rect.y + dy, rw = rect.w, rh = rect.h;
  const border = (hover && !disabled) ? THEME.gold : dark;
  drawBevelPanel(ctx, rx, ry, rw, rh, base, border, hi, radius, 2, 0.35);

  let cx = rx + rw / 2;
  let avail = rw - 20;
  if (icon) {
    drawIcon(ctx, icon, rx + 22, ry + rh / 2, Math.max(14, Math.min(20, rh - 16)), txtCol);
    cx = rx + 34 + (rw - 42) / 2;
    avail = rw - 48;
  }
  drawFittedText(ctx, text, fontFam, maxF, minF, txtCol, avail, cx, ry + rh / 2, "center", "middle", true, dark, 3);

  if (badge) {
    ctx.font = "700 11px Segoe UI, sans-serif";
    const tw = ctx.measureText(badge).width;
    const bw = tw + 14, bh = 20, bx = rx + rw - bw - 4, by = ry - 7;
    ctx.fillStyle = THEME.red;
    roundRectPath(ctx, bx, by, bw, bh, 8); ctx.fill();
    ctx.strokeStyle = THEME.cream; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = THEME.cream; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(badge, bx + bw / 2, by + bh / 2);
  }
}

function drawTiltedButton(ctx, cx, cy, w, h, angleDeg, text, style, hover, disabled, icon, badge, maxF = 21) {
  ctx.save();
  ctx.translate(cx, cy + (hover && !disabled ? -1 : 0));
  // Pygame negative rotozoom rotates clockwise in screen coords; canvas positive rotate is clockwise
  ctx.rotate((-angleDeg * Math.PI) / 180);
  drawUiButton(ctx, { x: -w / 2, y: -h / 2, w, h }, text, style, hover, disabled, icon, badge, 14, "Trebuchet MS, Segoe UI, sans-serif", maxF, 13);
  ctx.restore();
}

function drawTiltedText(ctx, cx, cy, angleDeg, text, maxF, minF, color, maxW, outCol) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((-angleDeg * Math.PI) / 180);
  drawFittedText(ctx, text, "Trebuchet MS, Segoe UI, sans-serif", maxF, minF, color, maxW, 0, 0, "center", "middle", true, outCol, 4);
  ctx.restore();
}

function drawToggleSwitch(ctx, r, state, hover = false) {
  ctx.fillStyle = state ? THEME.green : "#545862";
  roundRectPath(ctx, r.x, r.y, r.w, r.h, r.h / 2); ctx.fill();
  ctx.strokeStyle = hover ? THEME.gold : "#1c2026";
  ctx.lineWidth = 2; ctx.stroke();
  const rad = Math.max(6, r.h / 2 - 3);
  const kx = state ? (r.x + r.w - rad - 4) : (r.x + rad + 4);
  ctx.fillStyle = THEME.cream;
  ctx.beginPath(); ctx.arc(kx, r.y + r.h / 2, rad, 0, Math.PI * 2); ctx.fill();
}

function drawSliderBar(ctx, r, ratio, hover = false, fillCol = THEME.green_hi) {
  const rt = Math.max(0, Math.min(1, ratio));
  const ty = r.y + r.h / 2 - 5;
  ctx.fillStyle = "#1a1e24";
  roundRectPath(ctx, r.x, ty, r.w, 10, 5); ctx.fill();
  const fw = r.w * rt;
  if (fw > 2) {
    ctx.fillStyle = fillCol;
    roundRectPath(ctx, r.x, ty, fw, 10, 5); ctx.fill();
  }
  ctx.strokeStyle = "#828894"; ctx.lineWidth = 1;
  roundRectPath(ctx, r.x, ty, r.w, 10, 5); ctx.stroke();
  const kx = r.x + fw, ky = r.y + r.h / 2, kr = hover ? 9 : 8;
  ctx.fillStyle = hover ? THEME.gold : THEME.cream;
  ctx.beginPath(); ctx.arc(kx, ky, kr, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#282c34"; ctx.lineWidth = 2; ctx.stroke();
}

function drawModalFrame(ctx, ow, oh, title, icon, mx, my) {
  ctx.fillStyle = "rgba(10,14,12,0.66)";
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  const ox = SCREEN_W / 2 - ow / 2, oy = SCREEN_H / 2 - oh / 2;
  drawBevelPanel(ctx, ox, oy, ow, oh, THEME.modal_bg, THEME.modal_border, "#5a606e", 16, 3, 0.55);
  ctx.fillStyle = THEME.slate_dark;
  roundRectPath(ctx, ox + 3, oy + 3, ow - 6, 52, 13); ctx.fill();
  ctx.strokeStyle = THEME.modal_border; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(ox + 12, oy + 55); ctx.lineTo(ox + ow - 12, oy + 55); ctx.stroke();
  if (icon) drawIcon(ctx, icon, ox + 28, oy + 29, 20, THEME.gold);
  drawTextOutline(ctx, title, "700 25px Trebuchet MS, Segoe UI, sans-serif", THEME.gold, "#12141a", ox + ow / 2, oy + 29, "center", "middle", 4);
  const closeBtn = { x: ox + ow - 44, y: oy + 12, w: 32, h: 32 };
  const hov = ptInRect(mx, my, closeBtn);
  ctx.fillStyle = hov ? THEME.red_hi : THEME.red;
  roundRectPath(ctx, closeBtn.x, closeBtn.y, closeBtn.w, closeBtn.h, 8); ctx.fill();
  ctx.strokeStyle = hov ? THEME.gold : THEME.red_dark; ctx.lineWidth = 2; ctx.stroke();
  drawIcon(ctx, "close", closeBtn.x + 16, closeBtn.y + 16, 14, THEME.cream);
  return { ox, oy, closeBtn };
}

function drawFittedSprite(ctx, rawCanvas, cx, cy, maxW, maxH) {
  if (!rawCanvas) return;
  const rw = rawCanvas.width, rh = rawCanvas.height;
  if (!rw || !rh) return;
  const sc = Math.min(maxW / rw, maxH / rh);
  const nw = rw * sc, nh = rh * sc;
  ctx.drawImage(rawCanvas, cx - nw / 2, cy - nh / 2, nw, nh);
}

function drawLoadingFrame(ctx, prog) {
  const bg = RAW_SPRITES.loading;
  if (bg) ctx.drawImage(bg, 0, 0, SCREEN_W, SCREEN_H);
  else { ctx.fillStyle = "#142014"; ctx.fillRect(0, 0, SCREEN_W, SCREEN_H); }

  const grad = ctx.createLinearGradient(0, SCREEN_H - 140, 0, SCREEN_H);
  grad.addColorStop(0, "rgba(8,10,14,0)");
  grad.addColorStop(1, "rgba(8,10,14,0.85)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, SCREEN_H - 140, SCREEN_W, 140);

  const tips = t("loading_tips");
  ctx.font = "700 15px Segoe UI, sans-serif";
  let maxTw = 240;
  for (const ln of tips) maxTw = Math.max(maxTw, ctx.measureText(ln).width);
  const tipW = Math.max(320, maxTw + 76);
  const tipH = 24 + tips.length * 22;
  ctx.fillStyle = "rgba(16,20,24,0.78)";
  roundRectPath(ctx, 20, 18, tipW, tipH, 12); ctx.fill();
  ctx.strokeStyle = THEME.wood_trim; ctx.lineWidth = 2; ctx.stroke();
  drawIcon(ctx, "info", 42, 18 + tipH / 2, 18, THEME.gold);
  tips.forEach((ln, i) => {
    drawTextOutline(ctx, ln, "700 15px Segoe UI, sans-serif", THEME.cream, "#0c0e10", 60, 30 + i * 22, "left", "top", 2);
  });

  if (SETTINGS.show_version) {
    ctx.font = "700 14px Segoe UI, sans-serif";
    const vw = ctx.measureText(VERSION_TEXT).width + 22;
    ctx.fillStyle = "rgba(16,20,24,0.78)";
    roundRectPath(ctx, SCREEN_W - vw - 16, 18, vw, 30, 10); ctx.fill();
    ctx.strokeStyle = THEME.wood_trim; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = THEME.cream; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(VERSION_TEXT, SCREEN_W - 16 - vw / 2, 33);
  }

  const bw = 640, bh = 22, bx = 380, by = 628;
  drawBevelPanel(ctx, bx - 4, by - 4, bw + 8, bh + 8, "#302012", THEME.wood_trim, "#5a3e24", 14, 2, 0.45);
  ctx.fillStyle = "#18140e";
  roundRectPath(ctx, bx, by, bw, bh, 10); ctx.fill();
  const fw = Math.max(0, bw * (prog / 100));
  if (fw > 4) {
    ctx.fillStyle = THEME.green;
    roundRectPath(ctx, bx, by, fw, bh, 10); ctx.fill();
    ctx.fillStyle = THEME.green_hi;
    roundRectPath(ctx, bx + 2, by + 2, Math.max(1, fw - 4), bh / 2 - 1, 6); ctx.fill();
    ctx.fillStyle = THEME.gold;
    ctx.beginPath(); ctx.arc(bx + fw - 2, by + bh / 2, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = THEME.green_dark; ctx.lineWidth = 2; ctx.stroke();
  }
  drawTextOutline(ctx, `${Math.floor(prog)}%`, "700 14px Segoe UI, sans-serif", THEME.cream, "#0e160c", bx + bw / 2, by + bh / 2, "center", "middle", 3);
  drawTextOutline(ctx, t("author_text"), "700 17px Segoe UI, sans-serif", THEME.cream, "#000", bx + bw / 2, by + 44, "center", "middle", 3);
}

function getMainMenuRects(loggedIn) {
  return {
    play_tilt: { cx: 829, cy: 287, w: 342, h: 60, ang: -9.6 },
    levels_tilt: { cx: 824, cy: 381, w: 324, h: 57, ang: -11.6 },
    index_tilt: { cx: 819, cy: 464, w: 304, h: 55, ang: -11.8 },
    create_acc: { x: 204, y: 222, w: 310, h: 48 },
    login: { x: 204, y: 280, w: 310, h: 48 },
    logout: { x: 1134, y: 14, w: 130, h: 38 },
    settings: { x: 996, y: loggedIn ? 60 : 14, w: 130, h: 38 },
    music: { x: 1134, y: loggedIn ? 60 : 14, w: 130, h: 38 },
  };
}

function getPauseRects() {
  const panel = { x: 174, y: 218, w: 372, h: 110 };
  return {
    panel,
    cont: { x: panel.x + 14, y: panel.y + 48, w: 166, h: 46 },
    restart: { x: panel.x + 192, y: panel.y + 48, w: 166, h: 46 },
  };
}

function getAccountRects(isCreate = true) {
  if (isCreate) {
    const modal = { x: 290, y: 56, w: 700, h: 608 };
    return {
      modal,
      field_user: { x: modal.x + 60, y: modal.y + 132, w: modal.w - 120, h: 44 },
      field_pass: { x: modal.x + 60, y: modal.y + 210, w: modal.w - 182, h: 44 },
      toggle_pass: { x: modal.x + modal.w - 114, y: modal.y + 210, w: 54, h: 44 },
      field_id: { x: modal.x + 60, y: modal.y + 288, w: modal.w - 182, h: 44 },
      gen_id: { x: modal.x + modal.w - 114, y: modal.y + 288, w: 54, h: 44 },
      forgot_btn: { x: 0, y: 0, w: 0, h: 0 },
      submit: { x: modal.x + 60, y: modal.y + modal.h - 66, w: 280, h: 46 },
      cancel: { x: modal.x + modal.w - 230, y: modal.y + modal.h - 66, w: 170, h: 46 },
      back: { x: 24, y: 20, w: 140, h: 46 },
    };
  }
  const modal = { x: 310, y: 100, w: 660, h: 512 };
  return {
    modal,
    field_user: { x: modal.x + 60, y: modal.y + 150, w: modal.w - 120, h: 46 },
    field_pass: { x: modal.x + 60, y: modal.y + 232, w: modal.w - 182, h: 46 },
    toggle_pass: { x: modal.x + modal.w - 114, y: modal.y + 232, w: 54, h: 46 },
    field_id: { x: 0, y: 0, w: 0, h: 0 },
    gen_id: { x: 0, y: 0, w: 0, h: 0 },
    forgot_btn: { x: modal.x + 90, y: modal.y + 298, w: modal.w - 180, h: 38 },
    submit: { x: modal.x + 60, y: modal.y + modal.h - 66, w: 270, h: 46 },
    cancel: { x: modal.x + modal.w - 230, y: modal.y + modal.h - 66, w: 170, h: 46 },
    back: { x: 24, y: 20, w: 140, h: 46 },
  };
}

function getIndexRects() {
  const left_page = { x: 42, y: 144, w: 654, h: 536 };
  const right_page = { x: 714, y: 144, w: 524, h: 536 };
  const cards = [];
  for (let i = 0; i < 6; i++) {
    const col = i % 3, row = Math.floor(i / 3);
    cards.push({ x: left_page.x + 18 + col * 210, y: left_page.y + 18 + row * 254, w: 196, h: 240 });
  }
  return {
    back: { x: 24, y: 20, w: 140, h: 46 },
    tab_plants: { x: 42, y: 84, w: 220, h: 46 },
    tab_zombies: { x: 274, y: 84, w: 220, h: 46 },
    left_page, right_page, cards,
  };
}
