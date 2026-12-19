/* ============================================================
 * Mırmır the cat - procedural cartoon drawing with moods
 * mood: idle | worried | scared | happy | sad | wet | wink | eat
 * ============================================================ */
const FUR = '#f59a3c', FUR_D = '#d9772a', BELLY = '#fff3e0';

/**
 * Draws the cat with its feet at (x, y).
 * o: { s, dir, walk, mood, blink, tail, eq, t }
 */
function drawCat(c, x, y, o) {
  const s = o.s || 1, dir = o.dir || 1, t = o.t || 0, mood = o.mood || 'idle';
  const eq = o.eq || Save.d.equip;
  const wet = mood === 'wet', scared = mood === 'scared';
  c.save();
  c.translate(x + (wet ? Math.sin(t * 60) * 1.2 : 0), y);
  c.scale(s, s);
  const fur = wet ? '#c9824a' : FUR, furD = wet ? '#a8622a' : FUR_D;

  // shadow
  c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(0, 1, 17, 4, 0, 0, 7); c.fill();

  // tail
  const wag = mood === 'happy' ? Math.sin(t * 14) * 0.5 : wet ? -0.2 : Math.sin(t * 3) * 0.25;
  c.save(); c.translate(-dir * 11, -12); c.rotate(-dir * (0.6 + wag));
  c.strokeStyle = furD; c.lineCap = 'round'; c.lineWidth = scared ? 10 : 7;
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-dir * 10, -14, -dir * 4, -28); c.stroke();
  c.strokeStyle = fur; c.lineWidth = scared ? 7 : 4.5; c.stroke();
  c.restore();

  // feet
  const ph = o.walk || 0, lift = o.walk ? 3 : 0;
  c.fillStyle = BELLY; c.strokeStyle = furD; c.lineWidth = 1.5;
  for (const k of [-1, 1]) {
    const up = Math.max(0, Math.sin(ph + (k > 0 ? Math.PI : 0))) * lift;
    c.beginPath(); c.ellipse(k * 7 + dir * 1, -3 - up, 5.5, 3.8, 0, 0, 7); c.fill(); c.stroke();
  }
  // body
  c.fillStyle = fur;
  if (scared) spiky(c, 0, -17, 16, 17, 18, 3); else { c.beginPath(); c.ellipse(0, -17, 14.5, 15, 0, 0, 7); c.fill(); }
  c.fillStyle = BELLY; c.beginPath(); c.ellipse(dir * 1.5, -14, 8.5, 10, 0, 0, 7); c.fill();

  // neck accessory (drawn before head)
  drawNeck(c, eq.neck, t);

  // head
  const hy = -44 + (mood === 'happy' ? Math.sin(t * 10) * 1 : 0);
  c.save(); c.translate(0, hy); c.rotate((o.tilt || 0) + (mood === 'sad' || wet ? 0.08 * dir : 0));
  // ears
  for (const k of [-1, 1]) {
    const droop = wet || mood === 'sad' ? 0.5 : 0;
    c.save(); c.translate(k * 12, -12); c.rotate(k * (0.25 + droop));
    c.fillStyle = fur; c.beginPath(); c.moveTo(-7, 4); c.lineTo(0, -13); c.lineTo(7, 4); c.closePath(); c.fill();
    c.fillStyle = '#ffb3b3'; c.beginPath(); c.moveTo(-3.5, 2); c.lineTo(0, -7); c.lineTo(3.5, 2); c.closePath(); c.fill();
    c.restore();
  }
  c.fillStyle = fur;
  if (scared) spiky(c, 0, 0, 22, 18.5, 22, 2.5); else { c.beginPath(); c.ellipse(0, 0, 21.5, 18.5, 0, 0, 7); c.fill(); }
  // stripes
  c.strokeStyle = furD; c.lineWidth = 2.2; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-5, -17); c.lineTo(-4, -11); c.moveTo(0, -18.5); c.lineTo(0, -12); c.moveTo(5, -17); c.lineTo(4, -11);
  c.moveTo(-21, -2); c.lineTo(-15, -1); c.moveTo(21, -2); c.lineTo(15, -1); c.stroke();
  // muzzle
  c.fillStyle = BELLY; c.beginPath(); c.ellipse(dir * 1.5 - 4.5, 6, 6.5, 5, 0, 0, 7); c.ellipse(dir * 1.5 + 4.5, 6, 6.5, 5, 0, 0, 7); c.fill();
  // cheeks
  c.fillStyle = 'rgba(255,120,120,.35)'; c.beginPath(); c.arc(-13, 5, 4, 0, 7); c.arc(13, 5, 4, 0, 7); c.fill();
  // eyes
  const ex = dir * 1.8;
  drawEyes(c, ex, -2, mood, o.blink, t, dir, o.look);
  // nose + mouth
  c.fillStyle = '#ff7a8a'; c.beginPath(); c.moveTo(ex - 2.6, 2.5); c.lineTo(ex + 2.6, 2.5); c.lineTo(ex, 5); c.closePath(); c.fill();
  c.strokeStyle = '#5a2a10'; c.lineWidth = 1.4;
  if (mood === 'happy' || mood === 'eat' || mood === 'wink') {
    c.fillStyle = '#c0392b'; c.beginPath(); c.moveTo(ex - 4, 6.5); c.quadraticCurveTo(ex, 13, ex + 4, 6.5); c.closePath(); c.fill();
    c.fillStyle = '#ff8a9a'; c.beginPath(); c.ellipse(ex, 10, 2, 1.4, 0, 0, 7); c.fill();
  } else if (mood === 'sad' || wet || mood === 'worried' || scared) {
    c.beginPath(); c.arc(ex, 10.5, 3, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
  } else {
    c.beginPath(); c.moveTo(ex, 5); c.quadraticCurveTo(ex - 1.5, 8, ex - 4, 7); c.moveTo(ex, 5); c.quadraticCurveTo(ex + 1.5, 8, ex + 4, 7); c.stroke();
  }
  // whiskers
  c.strokeStyle = 'rgba(90,42,16,.6)'; c.lineWidth = 1;
  c.beginPath();
  for (const k of [-1, 1]) { c.moveTo(ex + k * 8, 5); c.lineTo(ex + k * 20, 2); c.moveTo(ex + k * 8, 7); c.lineTo(ex + k * 20, 8); }
  c.stroke();
  drawGlasses(c, eq.eyes, ex, -2);
  drawHat(c, eq.hat, t);
  c.restore();

  // sweat / drips / hearts
  if (mood === 'worried' || scared) {
    c.fillStyle = '#8fd8ff';
    const k = (t * 1.5) % 1;
    c.globalAlpha = 1 - k; drop(c, 22, -56 + k * 14, 3.2); c.globalAlpha = 1;
  }
  if (wet) {
    c.fillStyle = '#6fc8f0';
    for (let i = 0; i < 3; i++) { const k = (t * 1.2 + i * 0.33) % 1; c.globalAlpha = 1 - k; drop(c, -14 + i * 14, -20 + k * 22, 2.4); }
    c.globalAlpha = 1;
  }
  c.restore();
}

function spiky(c, cx, cy, rx, ry, n, amp) {
  c.beginPath();
  for (let i = 0; i <= n * 2; i++) {
    const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1 + amp / rx;
    const px = cx + Math.cos(a) * rx * r, py = cy + Math.sin(a) * ry * r;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fill();
}
function drop(c, x, y, r) { c.beginPath(); c.moveTo(x, y - r * 2); c.quadraticCurveTo(x + r * 1.2, y, x, y + r); c.quadraticCurveTo(x - r * 1.2, y, x, y - r * 2); c.fill(); }

function drawEyes(c, ex, ey, mood, blink, t, dir, look) {
  c.lineCap = 'round';
  for (const k of [-1, 1]) {
    const x = ex + k * 8, y = ey;
    const closed = blink || (mood === 'wink' && k === 1);
    if (mood === 'happy' || mood === 'eat') {
      c.strokeStyle = '#2a1a10'; c.lineWidth = 2.6; c.beginPath(); c.arc(x, y + 1.5, 4, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); continue;
    }
    if (closed) {
      c.strokeStyle = '#2a1a10'; c.lineWidth = 2.6; c.beginPath();
      if (mood === 'wink') c.arc(x, y - 1, 4, Math.PI * 0.15, Math.PI * 0.85); else { c.moveTo(x - 4, y); c.lineTo(x + 4, y); }
      c.stroke(); continue;
    }
    const big = mood === 'worried' || mood === 'scared';
    const rx = big ? 5.6 : 4.6, ry = big ? 6.8 : 5.6;
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill();
    c.strokeStyle = '#2a1a10'; c.lineWidth = 1.2; c.stroke();
    const lx = look ? look.x : dir * 1.2, ly = look ? look.y : 0.5;
    const pr = big ? 2.3 : 3.2;
    c.fillStyle = mood === 'wet' || mood === 'sad' ? '#3a2a20' : '#2a1a10';
    c.beginPath(); c.ellipse(x + lx, y + ly, pr, pr * 1.15, 0, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x + lx - 1.2, y + ly - 1.5, pr * 0.42, 0, 7); c.fill();
    if (mood === 'wet' || mood === 'sad') { // droopy lids
      c.fillStyle = FUR_D; c.beginPath(); c.ellipse(x, y - ry * 0.55, rx + 0.8, ry * 0.55, 0, Math.PI, 0); c.fill();
    }
  }
  if (mood === 'wink') { // little sparkle next to the winking eye
    c.fillStyle = '#ffd84a'; star(c, ex + 18, ey - 9, 4.5);
  }
}
function star(c, x, y, r) {
  c.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.closePath(); c.fill();
}

function drawHat(c, id, t) {
  c.lineWidth = 1.5; c.strokeStyle = 'rgba(0,0,0,.35)';
  switch (id) {
    case 'bere':
      c.fillStyle = '#e74c3c'; c.beginPath(); c.ellipse(4, -17, 15, 6.5, 0.18, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#c0392b'; c.beginPath(); c.arc(6, -23.5, 2.6, 0, 7); c.fill(); break;
    case 'hasir':
      c.fillStyle = '#f2cf7a'; c.beginPath(); c.ellipse(0, -15, 27, 6, 0, 0, 7); c.fill(); c.stroke();
      c.beginPath(); c.ellipse(0, -20, 13, 9, 0, Math.PI, 0); c.fill(); c.stroke();
      c.fillStyle = '#e74c3c'; c.fillRect(-13, -20, 26, 3.5); break;
    case 'kaptan':
      c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, -22, 17, 8, 0, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#1f3a6b'; c.fillRect(-15, -19, 30, 5); c.beginPath(); c.ellipse(0, -13.5, 16, 3.5, 0, 0, Math.PI); c.fill();
      c.fillStyle = '#ffc93c'; c.beginPath(); c.arc(0, -20, 3, 0, 7); c.fill(); break;
    case 'parti':
      c.fillStyle = '#7a5cff'; c.beginPath(); c.moveTo(-10, -15); c.lineTo(3, -44); c.lineTo(12, -15); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#ffc93c'; c.beginPath(); c.arc(-3, -24, 2, 0, 7); c.arc(5, -30, 2, 0, 7); c.arc(4, -20, 2, 0, 7); c.fill();
      c.fillStyle = '#ff6b9d'; c.beginPath(); c.arc(3, -45, 3.5, 0, 7); c.fill(); break;
    case 'kovboy':
      c.fillStyle = '#8a5a2b'; c.beginPath(); c.moveTo(-28, -18); c.quadraticCurveTo(0, -8, 28, -18); c.quadraticCurveTo(0, -12, -28, -18); c.fill();
      c.beginPath(); c.moveTo(-26, -17); c.quadraticCurveTo(0, -10, 26, -17); c.lineTo(22, -14); c.quadraticCurveTo(0, -6, -22, -14); c.fill();
      c.beginPath(); c.moveTo(-13, -16); c.quadraticCurveTo(-14, -34, -4, -32); c.quadraticCurveTo(0, -28, 4, -32); c.quadraticCurveTo(14, -34, 13, -16); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#5a3416'; c.fillRect(-13, -20, 26, 3); break;
    case 'tac':
      c.fillStyle = '#ffc93c'; c.beginPath(); c.moveTo(-13, -14); c.lineTo(-15, -30); c.lineTo(-7, -22); c.lineTo(0, -34); c.lineTo(7, -22); c.lineTo(15, -30); c.lineTo(13, -14); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#e74c3c'; c.beginPath(); c.arc(0, -19, 2.5, 0, 7); c.fill(); c.fillStyle = '#3fd6a0'; c.beginPath(); c.arc(-8, -18, 2, 0, 7); c.arc(8, -18, 2, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,' + (0.5 + 0.5 * Math.sin(t * 4)) + ')'; star(c, 10, -32, 3); break;
  }
}
function drawGlasses(c, id, ex, ey) {
  if (!id || id === 'none') return;
  c.lineWidth = 1.6; c.strokeStyle = '#222';
  const L = ex - 8, R = ex + 8;
  if (id === 'gunes') {
    c.fillStyle = 'rgba(20,20,30,.9)'; for (const x of [L, R]) { roundRect(c, x - 6.5, ey - 5, 13, 10, 3); c.fill(); }
    c.beginPath(); c.moveTo(L + 6, ey - 2); c.lineTo(R - 6, ey - 2); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(L - 4, ey - 3, 3, 2); c.fillRect(R - 4, ey - 3, 3, 2);
  } else if (id === 'yuvarlak') {
    c.strokeStyle = '#6b3d17'; c.lineWidth = 2; for (const x of [L, R]) { c.beginPath(); c.arc(x, ey, 6.5, 0, 7); c.stroke(); }
    c.beginPath(); c.moveTo(L + 6.5, ey); c.lineTo(R - 6.5, ey); c.stroke();
  } else if (id === 'kalp') {
    c.fillStyle = 'rgba(255,60,120,.85)';
    for (const x of [L, R]) { c.beginPath(); c.moveTo(x, ey + 6); c.bezierCurveTo(x - 10, ey - 1, x - 5, ey - 9, x, ey - 3); c.bezierCurveTo(x + 5, ey - 9, x + 10, ey - 1, x, ey + 6); c.fill(); }
    c.strokeStyle = '#c2185b'; c.beginPath(); c.moveTo(L + 5, ey - 2); c.lineTo(R - 5, ey - 2); c.stroke();
  } else if (id === 'dalgic') {
    c.fillStyle = 'rgba(150,230,255,.45)'; c.strokeStyle = '#ff8a3c'; c.lineWidth = 3;
    roundRect(c, ex - 17, ey - 8, 34, 15, 6); c.fill(); c.stroke();
    c.strokeStyle = '#333'; c.lineWidth = 2; c.beginPath(); c.moveTo(-21, ey - 1); c.lineTo(-17, ey - 1); c.moveTo(17, ey - 1); c.lineTo(21, ey - 1); c.stroke();
  }
}
function drawNeck(c, id, t) {
  if (!id || id === 'none') return;
  c.lineWidth = 1.5; c.strokeStyle = 'rgba(0,0,0,.3)';
  if (id === 'simit') {
    for (let i = 0; i < 8; i++) {
      c.fillStyle = i % 2 ? '#fff' : '#e74c3c';
      c.beginPath(); c.ellipse(0, -24, 19, 7, 0, i * Math.PI / 4, (i + 1) * Math.PI / 4); c.lineTo(0, -24); c.fill();
    }
    c.fillStyle = FUR; c.beginPath(); c.ellipse(0, -24, 11, 3.5, 0, 0, 7); c.fill();
  } else if (id === 'papyon') {
    c.fillStyle = '#7a5cff'; c.beginPath(); c.moveTo(0, -27); c.lineTo(-9, -32); c.lineTo(-9, -22); c.closePath(); c.moveTo(0, -27); c.lineTo(9, -32); c.lineTo(9, -22); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.arc(0, -27, 2.6, 0, 7); c.fill();
  } else if (id === 'fular') {
    c.fillStyle = '#e74c3c'; c.beginPath(); c.ellipse(0, -28, 13, 4.5, 0, 0, 7); c.fill();
    c.beginPath(); c.moveTo(4, -27); c.lineTo(12 + Math.sin(t * 5) * 2, -16); c.lineTo(6, -16); c.closePath(); c.fill();
  } else if (id === 'can') {
    c.fillStyle = '#3f8fe0'; c.beginPath(); c.ellipse(0, -28, 12, 3.5, 0, 0, 7); c.fill();
    c.fillStyle = '#ffc93c'; c.beginPath(); c.arc(0, -24, 3.6, 0, 7); c.fill(); c.stroke();
  }
}
