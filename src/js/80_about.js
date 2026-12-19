/* ============================================================
 * About screen: "MAXIMASOFT" built from
 * the same wooden letter tiles as the bridge. Nothing is written at
 * first: each letter appears under Mırmır's paw as it walks from one
 * end to the other.
 * ============================================================ */
const About = {
  on: false, t: 0, rows: ['MAXIMASOFT'], tiles: [], path: [], seg: 0, segT: 0,
  phase: 'tiles', phaseT: 0, cat: null, ctx: null, w: 0, h: 0, ts: 30,

  open() {
    UI.show('about');
    $('aboutVer').innerHTML = `<b>Pati Köprüsü: Kelime Oyunu</b> · sürüm ${VERSION}`;
    const c = $('aboutCv'); this.ctx = c.getContext('2d');
    this.on = true; this.restart();
    c.onpointerdown = () => { if (this.phase === 'done') this.restart(); };
  },
  close() { this.on = false; },

  layout() {
    const c = $('aboutCv'), d = Math.min(window.devicePixelRatio || 1, 2);
    this.w = W; this.h = H;
    c.width = W * d; c.height = H * d; this.ctx.setTransform(d, 0, 0, d, 0, 0);
    const longest = Math.max(...this.rows.map(r => r.length));
    this.ts = Math.min(48, (W * 0.82) / longest);
    const infoH = $('aboutInfo').offsetHeight || 160;
    const avail = H - infoH - 70;
    const gap = Math.max(this.ts * 2.4, Math.min(this.ts * 3.6, (avail - this.ts) / 3));
    const n = this.rows.length, top = 70 + Math.max(this.ts * 2.2, (avail - gap * (n - 1) - this.ts) / 2 + this.ts);
    this.tiles = []; this.path = [];
    this.rows.forEach((row, r) => {
      const chars = Array.from(row), x0 = (W - chars.length * this.ts) / 2, y = top + r * gap;
      const pts = chars.map((ch, i) => {
        const tile = { ch, x: x0 + i * this.ts, y, born: 0, shown: false, dip: 0, idx: this.tiles.length };
        this.tiles.push(tile);
        return { x: tile.x + this.ts / 2, y, tile };
      });
      if (r % 2 === 1) pts.reverse();
      this.path.push(...pts);
    });
    this.catS = this.ts / 28;
  },
  restart() {
    this.layout();
    this.t = 0; this.phase = 'enter'; this.phaseT = 0; this.seg = 0; this.segT = 0;
    this.tiles.forEach(tl => { tl.shown = false; tl.born = 0; });
    const p0 = this.path[0];
    this.cat = { x: p0.x - this.ts * 1.6, y: p0.y, dir: 1, walk: 0, mood: 'idle', hop: 0 };
  },

  update(dt) {
    if (!this.on) return;
    this.t += dt; this.phaseT += dt;
    const cat = this.cat;
    if (this.phase === 'enter') {
      // walk in from the left edge; the first letter appears just before the first step
      cat.x += 95 * this.catS * dt; cat.walk += dt * 14;
      if (!this.path[0].tile.shown && cat.x > this.path[0].x - this.ts * 0.9) this.reveal(0);
      if (cat.x >= this.path[0].x) { cat.x = this.path[0].x; this.phase = 'walk'; this.phaseT = 0; this.step(0); this.reveal(1); }
    } else if (this.phase === 'walk') {
      const a = this.path[this.seg], b = this.path[this.seg + 1];
      const hopSeg = Math.abs(a.y - b.y) > 1;
      const dur = hopSeg ? 0.6 : (this.ts / (80 * this.catS));
      this.segT += dt / dur;
      const k = Math.min(1, this.segT);
      cat.x = lerp(a.x, b.x, hopSeg ? easeInOut(k) : k);
      cat.y = lerp(a.y, b.y, k) - (hopSeg ? Math.sin(k * Math.PI) * this.ts * 1.4 : Math.abs(Math.sin(k * Math.PI)) * 2);
      if (hopSeg) { cat.dir = b.x >= a.x ? 1 : -1; cat.walk = 0; } else { cat.dir = b.x > a.x ? 1 : -1; cat.walk += dt * 14; }
      if (k >= 1) {
        this.seg++; this.segT = 0; this.step(this.seg);
        if (this.seg >= this.path.length - 1) { this.phase = 'done'; this.phaseT = 0; cat.walk = 0; cat.mood = 'happy'; Sfx.meow('short'); }
        else this.reveal(this.seg + 1); // the next letter appears under the coming step
      }
    } else if (this.phase === 'done') {
      if (this.phaseT > 1.6) cat.mood = 'idle';
    }
    this.tiles.forEach(tl => tl.dip = Math.max(0, tl.dip - dt * 3));
    Fx.update(dt);
  },
  /** Letter i of the path pops up out of nowhere, right where Mırmır is about to step. */
  reveal(i) {
    const p = this.path[i]; if (!p || p.tile.shown) return;
    p.tile.shown = true; p.tile.born = this.t;
    Sfx.note(i % 10);
    Fx.burst(p.x, p.y + this.ts * 0.4, 5, 'star', { up: true, min: 30, max: 90, g: 200, smin: 1.5, smax: 2.5, life: 0.6 });
  },
  step(i) {
    const p = this.path[i]; if (!p) return;
    p.tile.dip = 1; Sfx.tick(i % 10);
    Fx.burst(p.x, p.y, 2, 'paw', { up: true, min: 20, max: 50, col: 'rgba(120,70,30,.7)', g: 120, smin: 2, smax: 3, life: 0.7 });
  },

  draw() {
    if (!this.on) return;
    const c = this.ctx, th = theme();
    drawSky(c, this.t, th, this.w, this.h);
    drawSea(c, this.t, th, this.h * 0.9, this.w, this.h, false);
    c.font = `900 ${Math.min(34, W * 0.08)}px 'Trebuchet MS', Roboto`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineWidth = 6; c.strokeStyle = '#6b3d17'; c.strokeText('Hakkında', W / 2, 44); c.fillStyle = '#fff'; c.fillText('Hakkında', W / 2, 44);
    for (const tl of this.tiles) {
      if (!tl.shown) continue;
      const k = Math.min(1, (this.t - tl.born) / 0.22), sc = 0.3 + 0.7 * easeOut(k), sz = this.ts * sc;
      drawTile(c, tl.x + (this.ts - sz) / 2, tl.y + (this.ts * 0.92 - sz * 0.92) / 2 + tl.dip * 4, sz, sz * 0.92, tl.ch, false, Math.min(1, k * 2));
    }
    const cat = this.cat;
    drawCat(c, cat.x, cat.y, { s: this.catS, eq: { hat: 'none', eyes: 'none', neck: 'none' }, dir: cat.dir, walk: cat.walk, mood: cat.mood, t: this.t, blink: Math.sin(this.t * 1.3) > 0.985 });
    Fx.draw(c);
  },
};
