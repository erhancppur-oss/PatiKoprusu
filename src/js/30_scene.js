/* ============================================================
 * Scene: sky, clouds, sea, islands, bridge tiles
 * ============================================================ */
const Lay = { ctrlH: 130, seaTop: 0, deckY: 0, water0Y: 0, islW: 90, bx0: 0, bx1: 0, tileH: 22 };

function layout() {
  const c = $('controls'), mb = $('menuBottom');
  Lay.ctrlH = (c && !c.classList.contains('hidden')) ? c.offsetHeight : 0;
  if (typeof Game !== 'undefined' && Game.state === 'menu' && mb) Lay.ctrlH = mb.offsetHeight + 40;
  const bottom = H - Lay.ctrlH;
  const seaZone = clamp(H * 0.3, 170, 270);
  Lay.seaTop = bottom - seaZone;
  Lay.deckY = Lay.seaTop + seaZone * 0.3;
  Lay.water0Y = Lay.seaTop + seaZone * 0.8;
  Lay.islW = clamp(W * 0.19, 66, 130);
  Lay.bx0 = Lay.islW - 6; Lay.bx1 = W - Lay.islW + 6;
  Lay.tileH = clamp(W * 0.055, 18, 28);
}
resizeHooks.push(layout);

const clouds = [];
function initClouds() {
  clouds.length = 0;
  for (let i = 0; i < 6; i++) clouds.push({ x: rand(0, 1), y: rand(0.08, 0.42), s: rand(0.6, 1.3), v: rand(0.004, 0.012) });
}
initClouds();
const starsBg = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random() * 0.6, r: rand(0.5, 1.7), p: rand(0, 6) }));

function theme() { return THEMES[Save.d.equip.theme] || THEMES.tropik; }

function drawSky(c, t, th, w, h) {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, th.sky[0]); g.addColorStop(0.6, th.sky[1]); g.addColorStop(1, th.sky[2]);
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  if (th.night) {
    for (const s of starsBg) { c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2 + s.p); c.fillStyle = '#fff'; c.beginPath(); c.arc(s.x * w, s.y * h, s.r, 0, 7); c.fill(); }
    c.globalAlpha = 1;
  }
  // sun / moon
  const sx = w * 0.8, sy = h * 0.2, sr = Math.min(w, h) * 0.07;
  const sg = c.createRadialGradient(sx, sy, sr * 0.3, sx, sy, sr * 2.6);
  sg.addColorStop(0, th.sun); sg.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = sg; c.beginPath(); c.arc(sx, sy, sr * 2.6, 0, 7); c.fill();
  c.fillStyle = th.sun; c.beginPath(); c.arc(sx, sy, sr, 0, 7); c.fill();
  if (th.night) { c.fillStyle = th.sky[0]; c.beginPath(); c.arc(sx + sr * 0.45, sy - sr * 0.2, sr * 0.85, 0, 7); c.fill(); }
  // clouds
  for (const cl of clouds) {
    const x = ((cl.x + t * cl.v) % 1.3) * w * 1.3 / 1.3 - w * 0.15, y = cl.y * h;
    drawCloud(c, ((cl.x + t * cl.v) % 1.3) * w - 0.15 * w, y, 34 * cl.s, th.cloud, th.night ? 0.5 : 0.92);
  }
}
function drawCloud(c, x, y, r, col, a) {
  c.globalAlpha = a; c.fillStyle = col;
  c.beginPath();
  c.arc(x, y, r, 0, 7); c.arc(x + r * 0.9, y - r * 0.35, r * 0.8, 0, 7); c.arc(x + r * 1.8, y, r * 0.75, 0, 7); c.arc(x + r * 0.9, y + r * 0.2, r * 0.8, 0, 7);
  c.fill(); c.globalAlpha = 1;
}

/** Water surface y for a level value 0..1 (1 = at the deck: Mırmır is wet). */
function waterY(level) { return lerp(Lay.water0Y, Lay.deckY + 2, level); }

function drawSea(c, t, th, wy, w, h, frozen) {
  const g = c.createLinearGradient(0, wy, 0, h);
  g.addColorStop(0, frozen ? '#bfefff' : th.sea[0]); g.addColorStop(0.35, frozen ? '#7fc8e8' : th.sea[1]); g.addColorStop(1, th.sea[2]);
  c.fillStyle = g;
  c.beginPath(); c.moveTo(0, h);
  for (let x = 0; x <= w + 8; x += 8) c.lineTo(x, wy + Math.sin(x * 0.035 + t * 2.2) * 3 + Math.sin(x * 0.011 - t * 1.3) * 2.5);
  c.lineTo(w, h); c.closePath(); c.fill();
  // foam line
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.beginPath();
  for (let x = 0; x <= w + 8; x += 8) { const y = wy + Math.sin(x * 0.035 + t * 2.2) * 3 + Math.sin(x * 0.011 - t * 1.3) * 2.5; x ? c.lineTo(x, y) : c.moveTo(x, y); }
  c.stroke();
  // sparkles
  c.fillStyle = 'rgba(255,255,255,.55)';
  for (let i = 0; i < 9; i++) {
    const x = ((i * 97 + t * 14) % (w + 40)) - 20, y = wy + 14 + (i * 37 % 60);
    if (y < h) { c.fillRect(x, y, 10 + (i % 3) * 5, 2); }
  }
}

function drawPalm(c, x, y, s, t, th) {
  c.strokeStyle = '#8a5a2b'; c.lineWidth = 6 * s; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 10 * s, y - 40 * s, x + 4 * s, y - 70 * s); c.stroke();
  const tx = x + 4 * s, ty = y - 70 * s;
  c.fillStyle = th.night ? '#2f6a4a' : '#3fb35a';
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.62 + Math.sin(t * 1.5 + i) * 0.05;
    c.save(); c.translate(tx, ty); c.rotate(a);
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(22 * s, -10 * s, 40 * s, 6 * s); c.quadraticCurveTo(20 * s, 2 * s, 0, 0); c.fill();
    c.restore();
  }
  c.fillStyle = '#7a4a1e'; c.beginPath(); c.arc(tx - 3 * s, ty + 4 * s, 4 * s, 0, 7); c.arc(tx + 4 * s, ty + 5 * s, 4 * s, 0, 7); c.fill();
}

function drawIsland(c, x0, x1, top, bottom, th, side, t) {
  const w = x1 - x0;
  c.fillStyle = th.sandD;
  c.beginPath(); c.moveTo(x0 - 20, bottom);
  c.lineTo(x0 - 10, top + 30); c.quadraticCurveTo(x0, top, x0 + w * 0.3, top); c.lineTo(x1 - w * 0.3, top); c.quadraticCurveTo(x1, top, x1 + 10, top + 30);
  c.lineTo(x1 + 20, bottom); c.closePath(); c.fill();
  c.fillStyle = th.sand;
  c.beginPath(); c.moveTo(x0 - 6, top + 26); c.quadraticCurveTo(x0 + 4, top, x0 + w * 0.3, top); c.lineTo(x1 - w * 0.3, top); c.quadraticCurveTo(x1 - 4, top, x1 + 6, top + 26); c.lineTo(x1 + 4, top + 40); c.lineTo(x0 - 4, top + 40); c.closePath(); c.fill();
  c.fillStyle = th.grass;
  c.beginPath(); c.ellipse((x0 + x1) / 2, top + 2, w * 0.42, 6, 0, 0, 7); c.fill();
  // rocks
  c.fillStyle = 'rgba(0,0,0,.12)';
  c.beginPath(); c.ellipse(x0 + w * 0.3, top + 50, 10, 6, 0, 0, 7); c.ellipse(x1 - w * 0.25, top + 70, 13, 7, 0, 0, 7); c.fill();
  if (th.deco === 'palm') {
    if (side === 'L') drawPalm(c, x0 + w * 0.28, top + 2, 0.8, t, th);
    else drawPalm(c, x1 - w * 0.3, top + 2, 0.95, t + 1, th);
  } else {
    // ice: snowman on the left, igloo on the right
    c.fillStyle = '#fff'; c.strokeStyle = '#a8d4ea'; c.lineWidth = 2;
    if (side === 'L') { c.beginPath(); c.arc(x0 + w * 0.25, top - 10, 11, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(x0 + w * 0.25, top - 27, 8, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#ff8a3c'; c.fillRect(x0 + w * 0.25, top - 28, 7, 2.5); }
    else { c.beginPath(); c.arc(x1 - w * 0.32, top, 22, Math.PI, 0); c.fill(); c.stroke(); c.fillStyle = '#5a8fb0'; c.beginPath(); c.arc(x1 - w * 0.32 - 10, top, 7, Math.PI, 0); c.fill(); }
  }
  if (side === 'R') drawFishBasket(c, x0 + w * 0.42, top, t);
}
function drawFishBasket(c, x, y, t) {
  c.fillStyle = '#b8743a'; c.strokeStyle = '#6b3d17'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(x - 16, y - 18); c.lineTo(x + 16, y - 18); c.lineTo(x + 12, y); c.lineTo(x - 12, y); c.closePath(); c.fill(); c.stroke();
  for (let i = 0; i < 3; i++) {
    c.save(); c.translate(x - 8 + i * 8, y - 20 - (i === 1 ? 4 : 0)); c.rotate(-0.9 + i * 0.6 + Math.sin(t * 3 + i) * 0.06);
    drawFish(c, 0, 0, 9, i === 1 ? '#ffb347' : '#8fd3ff'); c.restore();
  }
}
function drawFish(c, x, y, s, col) {
  c.fillStyle = col;
  c.beginPath(); c.ellipse(x, y, s, s * 0.55, 0, 0, 7); c.fill();
  c.beginPath(); c.moveTo(x - s * 0.8, y); c.lineTo(x - s * 1.5, y - s * 0.55); c.lineTo(x - s * 1.5, y + s * 0.55); c.closePath(); c.fill();
  c.fillStyle = '#2a1a10'; c.beginPath(); c.arc(x + s * 0.5, y - s * 0.12, s * 0.13, 0, 7); c.fill();
}

/** A wooden bridge tile with a carved letter. */
function drawTile(c, x, y, w, h, ch, gold, alpha = 1) {
  c.globalAlpha = alpha;
  const r = Math.min(5, w * 0.2);
  c.fillStyle = 'rgba(0,0,0,.25)'; roundRect(c, x + 1, y + 3, w - 2, h, r); c.fill();
  const g = c.createLinearGradient(0, y, 0, y + h);
  if (gold) { g.addColorStop(0, '#fff3a0'); g.addColorStop(1, '#f0a818'); } else { g.addColorStop(0, '#e9b373'); g.addColorStop(1, '#a8652c'); }
  c.fillStyle = g; roundRect(c, x + 1, y, w - 2, h, r); c.fill();
  c.strokeStyle = gold ? '#a36a00' : '#6b3d17'; c.lineWidth = 1.5; c.stroke();
  // grain
  c.strokeStyle = gold ? 'rgba(255,255,255,.5)' : 'rgba(80,40,10,.25)'; c.lineWidth = 1;
  c.beginPath(); c.moveTo(x + 3, y + h * 0.3); c.lineTo(x + w - 4, y + h * 0.28); c.stroke();
  if (ch) {
    const fs = Math.min(h * 0.78, w * 0.78);
    c.font = `900 ${fs}px 'Trebuchet MS', Roboto, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = gold ? '#6b3d00' : '#3b1d08';
    c.fillText(ch, x + w / 2, y + h * 0.56);
  }
  c.globalAlpha = 1;
}
function roundRect(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

/** Ropes and posts of the bridge. built: 0..1 progress. */
function drawBridgeFrame(c, built) {
  const y = Lay.deckY, x0 = Lay.bx0, x1 = Lay.bx1;
  c.strokeStyle = '#7a4a1e'; c.lineWidth = 2.5;
  const ex = lerp(x0, x1, built);
  c.beginPath(); c.moveTo(x0, y - 26); c.quadraticCurveTo((x0 + ex) / 2, y - 14, ex, y - 26 + (built < 1 ? 0 : 0)); if (built > 0.01) c.stroke();
  c.fillStyle = '#7a4a1e';
  c.fillRect(x0 - 3, y - 30, 5, 34); c.fillRect(x1 - 2, y - 30, 5, 34);
  c.beginPath(); c.arc(x0 - 0.5, y - 31, 4, 0, 7); c.arc(x1 + 0.5, y - 31, 4, 0, 7); c.fill();
}
