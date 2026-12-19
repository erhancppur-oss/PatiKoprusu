/* ============================================================
 * Falling letter balloons.
 * Spawning is "seeded": hidden common words are shuffled into the
 * queue so a valid word is always possible, plus frequency-weighted
 * filler letters and a vowel guarantee.
 * ============================================================ */
const BALLOON_COLS = ['#ff6b6b', '#ffa94d', '#ffd43b', '#69db7c', '#4dabf7', '#9775fa', '#f783ac', '#38d9a9'];
const Letters = {
  list: [], queue: [], spawnT: 0, recentX: [],

  reset() { this.list.length = 0; this.queue.length = 0; this.spawnT = 0.4; this.recentX.length = 0; },

  seedWord(cfg, lvl) {
    const pool = Math.min(SEEDS.length, 700 + lvl * 120);
    for (let k = 0; k < 40; k++) {
      const w = SEEDS[Math.floor(Math.pow(Math.random(), 1.3) * pool)];
      if (w.length >= 3 && w.length <= cfg.seedMax) return w;
    }
    return 'kedi';
  },

  refill(cfg, lvl) {
    const w = this.seedWord(cfg, lvl);
    const chars = w.split('');
    chars.push(weighted(LETTER_FREQ));
    if (Math.random() < 0.5) chars.push(weighted(LETTER_FREQ));
    shuffle(chars).forEach(ch => this.queue.push({ ch, gold: false }));
  },

  nextLetter(cfg, lvl) {
    if (!this.queue.length) this.refill(cfg, lvl);
    let item = this.queue.shift();
    // vowel guarantee: keep at least 2 vowels in the sky
    const vowelsOnScreen = this.list.filter(l => VOWELS.has(l.ch)).length + Game.slot.filter(l => VOWELS.has(l.ch)).length;
    if (vowelsOnScreen < 2 && !VOWELS.has(item.ch)) {
      const i = this.queue.findIndex(q => VOWELS.has(q.ch));
      if (i >= 0) { this.queue.push(item); item = this.queue.splice(i, 1)[0]; }
      else { this.queue.unshift(item); item = { ch: pick(['a', 'e', 'i', 'a', 'e', 'ı', 'u', 'o']) }; }
    }
    item.gold = Math.random() < cfg.gold;
    return item;
  },

  spawn(cfg, lvl, item) {
    item = item || this.nextLetter(cfg, lvl);
    const r = clamp(W * 0.062, 21, 30);
    let x = 0;
    for (let k = 0; k < 12; k++) {
      x = rand(r + 6, W - r - 6);
      if (this.recentX.every(px => Math.abs(px - x) > r * 2.4)) break;
    }
    this.recentX.push(x); if (this.recentX.length > 3) this.recentX.shift();
    const top = 60;
    this.list.push({
      ch: item.ch, gold: item.gold, x, bx: x, y: -r - 10, r, vy: (waterY(Game.water) - top) / cfg.fall,
      ph: rand(0, 6), col: pick(BALLOON_COLS), born: Game.t, scale: 0,
    });
  },

  /** Puts a letter back into the sky (from the word slot). */
  giveBack(l, y) {
    const cfg = Game.cfg;
    this.list.push({ ch: l.ch, gold: l.gold, x: l.bx, bx: l.bx, y: y == null ? 70 : y, r: l.r, vy: l.vy || (waterY(Game.water) - 60) / cfg.fall, ph: rand(0, 6), col: l.col, born: Game.t, scale: 0.4 });
  },

  update(dt) {
    const g = Game;
    if (g.state !== 'play') return;
    if (!g.spawnOff) {
      this.spawnT -= dt;
      if (this.spawnT <= 0 && g.freeze <= 0) {
        this.spawn(g.cfg, g.level);
        this.spawnT = g.cfg.spawn * rand(0.8, 1.2) * (this.list.length > 9 ? 1.6 : 1);
      }
    }
    const wy = waterY(g.waterShown);
    for (let i = this.list.length - 1; i >= 0; i--) {
      const l = this.list[i];
      l.scale = Math.min(1, l.scale + dt * 4);
      if (g.freeze > 0) continue;
      l.y += l.vy * dt;
      l.x = clamp(l.bx + Math.sin(g.t * 1.6 + l.ph) * 10, l.r, W - l.r);
      if (l.y + l.r * 0.6 >= wy) {
        this.list.splice(i, 1);
        g.letterSplash(l);
      }
    }
  },

  hit(x, y) {
    let best = null, bd = 1e9;
    for (const l of this.list) {
      const d = Math.hypot(l.x - x, l.y - y);
      if (d < l.r + 16 && d < bd) { bd = d; best = l; }
    }
    return best;
  },

  draw(c, t, frozen) {
    for (const l of this.list) drawBalloon(c, l, t, frozen);
  },
};

function drawBalloon(c, l, t, frozen) {
  const r = l.r * easeOut(l.scale);
  if (r < 1) return;
  const x = l.x, y = l.y;
  // string
  c.strokeStyle = 'rgba(80,50,30,.5)'; c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(x, y + r); c.quadraticCurveTo(x + Math.sin(t * 3 + l.ph) * 5, y + r + 10, x, y + r + 18); c.stroke();
  if (l.gold) {
    const gl = c.createRadialGradient(x, y, r * 0.5, x, y, r * 1.9);
    gl.addColorStop(0, 'rgba(255,230,100,.7)'); gl.addColorStop(1, 'rgba(255,230,100,0)');
    c.fillStyle = gl; c.beginPath(); c.arc(x, y, r * 1.9, 0, 7); c.fill();
  }
  const col = frozen ? '#bfe9ff' : l.gold ? '#ffc93c' : l.col;
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.05);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, col); g.addColorStop(1, shade(col, -0.28));
  c.fillStyle = g;
  c.beginPath(); c.ellipse(x, y, r, r * 1.08, 0, 0, 7); c.fill();
  c.beginPath(); c.moveTo(x - 4, y + r * 1.06); c.lineTo(x + 4, y + r * 1.06); c.lineTo(x, y + r * 1.06 + 5); c.closePath(); c.fillStyle = shade(col, -0.28); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y, r, r * 1.08, 0, 0, 7); c.stroke();
  c.font = `900 ${r * 1.15}px 'Trebuchet MS', Roboto, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.85)'; c.strokeText(trUp(l.ch), x, y + r * 0.08);
  c.fillStyle = l.gold ? '#7a4a00' : '#3b1d08'; c.fillText(trUp(l.ch), x, y + r * 0.08);
  if (frozen) { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - r * 0.6, y - r * 0.2); c.lineTo(x - r * 0.2, y - r * 0.6); c.stroke(); }
  if (l.gold) { c.fillStyle = `rgba(255,255,255,${0.5 + 0.5 * Math.sin(t * 6 + l.ph)})`; star(c, x + r * 0.6, y - r * 0.7, r * 0.25); }
}

function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = v => Math.round(clamp(k < 0 ? v * (1 + k) : v + (255 - v) * k, 0, 255));
  return '#' + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1);
}
