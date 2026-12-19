/* ============================================================
 * Juice: particles (confetti, paw prints, splashes, hearts, steam),
 * floating texts, screen shake, flying letters
 * ============================================================ */
const Fx = {
  parts: [], texts: [], flyers: [], shakeT: 0, shakeA: 0,
  reset() { this.parts.length = 0; this.texts.length = 0; this.flyers.length = 0; this.shakeT = 0; },
  shake(a = 6, t = 0.3) { this.shakeA = Math.max(this.shakeA, a); this.shakeT = Math.max(this.shakeT, t); },
  burst(x, y, n, type, opt = {}) {
    for (let i = 0; i < n; i++) {
      const a = opt.up ? rand(-Math.PI * 0.95, -Math.PI * 0.05) : rand(0, Math.PI * 2), sp = rand(opt.min || 60, opt.max || 260);
      this.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: rand(0.6, 1.2) * (opt.life || 1), age: 0, type,
        col: opt.col || pick(BALLOON_COLS), s: rand(opt.smin || 3, opt.smax || 6), rot: rand(0, 6), vr: rand(-8, 8), g: opt.g == null ? 420 : opt.g });
    }
  },
  splash(x, y, col) {
    this.burst(x, y, 12, 'drop', { up: true, min: 80, max: 220, col: '#e6fbff', g: 700, smin: 2, smax: 4.5, life: 0.8 });
    this.parts.push({ x, y, type: 'ring', age: 0, life: 0.6, s: 6, col: '#ffffff' });
  },
  text(txt, x, y, col = '#fff', size = 24, life = 1.2) { this.texts.push({ txt, x, y, col, size, life, age: 0 }); },
  /** A letter tile flying from (x0,y0) to (x1,y1); onLand runs when it arrives. */
  fly(ch, gold, x0, y0, x1, y1, delay, onLand) { this.flyers.push({ ch, gold, x0, y0, x1, y1, age: -delay, dur: 0.45, onLand }); },

  update(dt) {
    if (this.shakeT > 0) { this.shakeT -= dt; if (this.shakeT <= 0) this.shakeA = 0; }
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i]; p.age += dt;
      if (p.age >= p.life) { this.parts.splice(i, 1); continue; }
      if (p.vx != null) { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.99; p.rot += p.vr * dt; }
    }
    for (let i = this.texts.length - 1; i >= 0; i--) { const t = this.texts[i]; t.age += dt; t.y -= 34 * dt; if (t.age >= t.life) this.texts.splice(i, 1); }
    for (let i = this.flyers.length - 1; i >= 0; i--) {
      const f = this.flyers[i]; f.age += dt;
      if (f.age >= f.dur) { this.flyers.splice(i, 1); if (f.onLand) f.onLand(); }
    }
  },
  offset() { return this.shakeT > 0 ? { x: rand(-1, 1) * this.shakeA, y: rand(-1, 1) * this.shakeA } : { x: 0, y: 0 }; },

  draw(c) {
    for (const p of this.parts) {
      const k = 1 - p.age / p.life;
      c.globalAlpha = Math.min(1, k * 1.6);
      if (p.type === 'conf') { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.col; c.fillRect(-p.s, -p.s * 0.45, p.s * 2, p.s * 0.9); c.restore(); }
      else if (p.type === 'drop') { c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.s * k + 0.5, 0, 7); c.fill(); }
      else if (p.type === 'paw') { c.fillStyle = p.col; paw(c, p.x, p.y, p.s * 1.6, p.rot); }
      else if (p.type === 'heart') { c.fillStyle = '#ff5c8a'; heart(c, p.x, p.y, p.s * 1.4); }
      else if (p.type === 'star') { c.fillStyle = '#ffd84a'; star(c, p.x, p.y, p.s * 1.4); }
      else if (p.type === 'steam') { c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(p.x, p.y, p.s * (2 - k) * 2, 0, 7); c.fill(); }
      else if (p.type === 'ring') { c.strokeStyle = 'rgba(255,255,255,' + k + ')'; c.lineWidth = 2; c.beginPath(); c.ellipse(p.x, p.y, 6 + (1 - k) * 30, 2 + (1 - k) * 7, 0, 0, 7); c.stroke(); }
    }
    c.globalAlpha = 1;
    for (const f of this.flyers) {
      if (f.age < 0) continue;
      const k = easeInOut(f.age / f.dur);
      const x = lerp(f.x0, f.x1, k), y = lerp(f.y0, f.y1, k) - Math.sin(k * Math.PI) * 60;
      const s = lerp(34, Lay.tileH * 1.1, k);
      drawTile(c, x - s / 2, y - s / 2, s, s, trUp(f.ch), f.gold);
    }
    for (const t of this.texts) {
      const k = t.age / t.life;
      c.globalAlpha = k < 0.75 ? 1 : 1 - (k - 0.75) * 4;
      const sc = k < 0.15 ? easeOut(k / 0.15) : 1;
      c.font = `900 ${t.size * sc}px 'Trebuchet MS', Roboto, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 5; c.strokeStyle = 'rgba(60,30,10,.85)'; c.strokeText(t.txt, t.x, t.y);
      c.fillStyle = t.col; c.fillText(t.txt, t.x, t.y);
    }
    c.globalAlpha = 1;
  },
};
function paw(c, x, y, s, rot) {
  c.save(); c.translate(x, y); c.rotate(rot);
  c.beginPath(); c.ellipse(0, s * 0.3, s * 0.55, s * 0.45, 0, 0, 7); c.fill();
  for (let i = 0; i < 4; i++) { const a = -Math.PI / 2 + (i - 1.5) * 0.55; c.beginPath(); c.arc(Math.cos(a) * s * 0.75, Math.sin(a) * s * 0.75 + s * 0.15, s * 0.22, 0, 7); c.fill(); }
  c.restore();
}
function heart(c, x, y, s) {
  c.beginPath(); c.moveTo(x, y + s * 0.8); c.bezierCurveTo(x - s * 1.4, y - s * 0.1, x - s * 0.6, y - s * 1.1, x, y - s * 0.35); c.bezierCurveTo(x + s * 0.6, y - s * 1.1, x + s * 1.4, y - s * 0.1, x, y + s * 0.8); c.fill();
}
