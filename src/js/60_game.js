/* ============================================================
 * Game state and rules
 * ============================================================ */
const MAX_SLOT = 9;
const Game = {
  state: 'menu', level: 1, cfg: levelCfg(1), t: 0,
  water: 0, waterShown: 0, slot: [], tiles: [], units: 0, reserved: 0, used: new Set(),
  freeze: 0, combo: 0, lastWordT: -99, fish: 0, savedOnce: false, spawnOff: false, endT: 0,
  words: 0, newWords: 0, best: '', adOpen: false, busy: false,
  cat: { x: 0, tx: 0, mood: 'idle', moodT: 0, walk: 0, dir: 1, blink: 0, blinkT: 2, hopT: 0, tilt: 0, look: null },

  unitW() { return (Lay.bx1 - Lay.bx0) / this.cfg.need; },
  catHome() { return Lay.bx0 - Lay.islW * 0.42; },
  catScale() { return clamp(W / 430, 0.72, 1.05) * 0.9; },

  start(level) {
    this.level = level; this.cfg = levelCfg(level);
    this.water = 0; this.waterShown = 0; this.slot = []; this.tiles = []; this.units = 0; this.reserved = 0; this.used = new Set();
    this.freeze = 0; this.combo = 0; this.lastWordT = -99; this.fish = 0; this.savedOnce = false; this.spawnOff = false;
    this.words = 0; this.newWords = 0; this.best = ''; this.busy = false;
    Letters.reset(); Fx.reset();
    this.cat.x = this.cat.tx = this.catHome(); this.setMood('idle'); this.cat.dir = 1;
    this.state = 'play';
    Save.d.played++; Save.save();
    UI.enterPlay();
  },

  setMood(m, dur = 0) { this.cat.mood = m; this.cat.moodT = dur; },

  /* ---------- picking letters ---------- */
  tap(x, y) {
    if (this.state !== 'play' || this.busy) return;
    const l = Letters.hit(x, y);
    if (!l) return;
    if (this.slot.length >= MAX_SLOT) { UI.toast('Kelime en fazla 9 harf olabilir'); return; }
    Letters.list.splice(Letters.list.indexOf(l), 1);
    this.slot.push(l);
    Sfx.tick(this.slot.length - 1); vibrate(8);
    Fx.burst(l.x, l.y, 6, 'conf', { min: 40, max: 140, col: l.col, smin: 2, smax: 4, life: 0.6 });
    this.cat.look = { x: clamp((l.x - this.cat.x) / 120, -2, 2), y: -1.6 };
    setTimeout(() => this.cat.look = null, 900);
    UI.renderSlots(true);
  },
  unpick(i) {
    if (this.busy || i < 0 || i >= this.slot.length) return;
    const l = this.slot.splice(i, 1)[0];
    Letters.giveBack(l, Math.max(70, l.y * 0.5));
    Sfx.untick(); UI.renderSlots();
  },
  clearSlot() {
    if (this.busy) return;
    while (this.slot.length) Letters.giveBack(this.slot.pop(), rand(60, 140));
    Sfx.untick(); UI.renderSlots();
  },

  /* ---------- confirming a word ---------- */
  confirm(fromCrab) {
    if (this.state !== 'play' || this.busy) return;
    const word = this.slot.map(l => l.ch).join('');
    if (word.length < 3) { UI.toast('En az 3 harf seç'); UI.slotShake(false); Sfx.bad(); return; }
    if (this.used.has(word)) { this.reject('Bu kelimeyi zaten kullandın'); return; }
    if (!VALID.has(word)) { this.reject('“' + trUp(word) + '” sözlükte yok'); return; }
    this.accept(word, fromCrab);
  },
  reject(msg) {
    UI.toast(msg); UI.slotShake(false); Sfx.bad(); vibrate(60);
    this.setMood('sad', 1.0); this.cat.tilt = 0;
    this.busy = true;
    setTimeout(() => { this.busy = false; this.clearSlot(); }, 420);
  },
  accept(word, fromCrab) {
    this.busy = true;
    this.used.add(word); this.words++;
    const letters = this.slot.slice();
    const len = letters.length, golds = letters.filter(l => l.gold).length;
    UI.slotShake(true);
    Sfx.good(len); vibrate(25);
    if (golds) setTimeout(() => Sfx.gold(), 200);
    // combo
    this.combo = this.t - this.lastWordT < 7 ? this.combo + 1 : 0;
    this.lastWordT = this.t;
    let fish = len + Math.max(0, len - 4) * 2 + golds * 3;
    if (this.combo) fish = Math.round(fish * (1 + Math.min(this.combo, 4) * 0.5));
    const isNew = !foundSet.has(word);
    if (isNew) { foundSet.add(word); Save.d.found.push(word); fish += 3; this.newWords++; }
    if (word.length > (Save.d.longest || '').length) Save.d.longest = word;
    if (word.length > this.best.length) this.best = word;
    this.fish += fish;
    // fly tiles from the slot to the bridge
    const uw = this.unitW(), rects = UI.slotRects();
    let u = this.reserved;
    letters.forEach((l, i) => {
      const w = l.gold ? 2 : 1, cu = u; u += w;
      const tx = Lay.bx0 + (cu + w / 2) * uw, ty = Lay.deckY + Lay.tileH / 2;
      const r = rects[i] || { x: W / 2, y: H - 60 };
      Fx.fly(l.ch, l.gold, r.x, r.y, Math.min(tx, Lay.bx1 - uw / 2), ty, i * 0.08, () => {
        this.tiles.push({ ch: l.ch, gold: l.gold, u: cu, w, born: this.t });
        this.units = Math.max(this.units, cu + w);
        Sfx.plank(); Fx.shake(2.5, 0.12);
        const px = Lay.bx0 + (cu + w / 2) * uw;
        Fx.burst(px, Lay.deckY, 5, 'paw', { up: true, min: 30, max: 110, col: 'rgba(120,70,30,.8)', g: 200, smin: 2, smax: 3, life: 0.8 });
        if (l.gold) Fx.burst(px, Lay.deckY, 10, 'star', { up: true, min: 60, max: 200, g: 300 });
      });
    });
    this.reserved = u;
    this.slot = [];
    UI.renderSlots();
    const landT = letters.length * 80 + 470;
    setTimeout(() => {
      this.busy = false;
      if (this.state !== 'play') return;
      Fx.shake(5, 0.22);
      Fx.burst(W / 2, Lay.deckY - 40, 26, 'conf', { up: true, min: 120, max: 360 });
      Fx.text('+' + fish, clamp(this.catTarget(), 40, W - 40), Lay.deckY - 70, '#ffd84a', 26);
      if (this.combo) Fx.text('KOMBO x' + (this.combo + 1) + '!', W / 2, Lay.seaTop - 60, '#ff9df0', 26);
      if (isNew) Fx.text('YENİ KELİME!', W / 2, Lay.seaTop - 30, '#7dffbe', 20);
      if (len >= 5) {
        this.water = Math.max(0, this.water - 0.22);
        Fx.text('SU ALÇALDI!', W / 2, Lay.seaTop + 10, '#bdf2ff', 24);
        Sfx.waterDown();
      }
      this.setMood('happy', 1.4); Sfx.meow(len >= 5 ? 'happy' : 'short');
      this.cat.hopT = 0.45;
      this.cat.tx = this.catTarget();
      UI.hud();
      if (this.units >= this.cfg.need) this.win();
    }, landT);
  },
  catTarget() { return Math.min(Lay.bx0 + this.units * this.unitW() - this.unitW() * 0.5, Lay.bx1 - 10); },

  /* ---------- water ---------- */
  letterSplash(l) {
    Fx.splash(l.x, waterY(this.waterShown));
    Sfx.splash();
    this.water = Math.min(1, this.water + this.cfg.rise);
    Fx.text('ŞLOP!', l.x, waterY(this.waterShown) - 26, '#e6fbff', 16, 0.8);
  },

  /* ---------- boosters ---------- */
  useBoost(k) {
    if (this.state !== 'play' || this.busy) return;
    if (Save.d.boost[k] <= 0) { UI.boostOffer(k); return; }
    if (k === 'ice' && this.freeze > 0) return;
    if (k === 'crab') {
      const w = this.findWord();
      if (!w) { UI.toast('Yengeç uygun kelime bulamadı 🦀'); return; }
      Save.d.boost.crab--; Save.save(); UI.boosts();
      this.crabBuild(w); return;
    }
    Save.d.boost[k]--; Save.save(); UI.boosts();
    if (k === 'sun') {
      this.water = Math.max(0, this.water - 0.38);
      Sfx.sun(); Fx.text('GÜNEŞ! ☀️', W / 2, Lay.seaTop - 40, '#ffe066', 28);
      for (let i = 0; i < 26; i++) Fx.parts.push({ x: rand(0, W), y: waterY(this.waterShown) - rand(0, 10), vx: rand(-10, 10), vy: rand(-70, -30), g: -10, life: rand(1, 1.8), age: 0, type: 'steam', s: rand(3, 6), rot: 0, vr: 0 });
      this.setMood('happy', 1.2);
    } else if (k === 'ice') {
      this.freeze = 5; Sfx.ice(); Fx.text('DONDURUCU! ❄️', W / 2, Lay.seaTop - 40, '#bdf2ff', 26);
    }
  },
  /** Longest common word buildable from sky + slot letters. */
  findWord() {
    const pool = Letters.list.concat(this.slot);
    const cnt = {}; pool.forEach(l => cnt[l.ch] = (cnt[l.ch] || 0) + 1);
    const ok = w => { const c = {}; for (const ch of w) { c[ch] = (c[ch] || 0) + 1; if (c[ch] > (cnt[ch] || 0)) return false; } return true; };
    let best = null;
    for (const w of SEEDS) if (w.length <= MAX_SLOT && !this.used.has(w) && (!best || w.length > best.length) && ok(w)) best = w;
    if (!best || best.length < 4) for (const w of VALID) if (w.length <= 7 && !this.used.has(w) && (!best || w.length > best.length) && ok(w)) best = w;
    return best;
  },
  crabBuild(word) {
    this.busy = true;
    // return the current slot to the sky, then take the needed letters
    while (this.slot.length) Letters.list.push(this.slot.pop());
    const picked = [];
    for (const ch of word) {
      const i = Letters.list.findIndex(l => l.ch === ch && !picked.includes(l));
      picked.push(Letters.list[i]);
    }
    picked.forEach(l => Letters.list.splice(Letters.list.indexOf(l), 1));
    Sfx.crab(); Fx.text('🦀 ' + trUp(word), W / 2, Lay.seaTop - 40, '#ffb3a0', 26);
    picked.forEach((l, i) => setTimeout(() => { this.slot.push(l); Sfx.tick(i); UI.renderSlots(true); }, 120 * i));
    setTimeout(() => { this.busy = false; this.confirm(true); }, 120 * picked.length + 350);
  },

  /* ---------- end of level ---------- */
  win() {
    this.state = 'winning'; this.spawnOff = true; this.endT = 0;
    Letters.list.forEach(l => Fx.burst(l.x, l.y, 8, 'conf', { min: 40, max: 160, col: l.col }));
    Letters.list.length = 0;
    // give slot letters back silently
    this.slot = []; UI.renderSlots();
    Sfx.win();
    this.cat.tx = Lay.bx1 + Lay.islW * 0.3;
  },
  lose() {
    this.state = 'losing'; this.endT = 0;
    this.setMood('wet'); Sfx.lose(); setTimeout(() => Sfx.meow('sad'), 500); vibrate(300);
    Fx.splash(this.cat.x, Lay.deckY);
    Save.d.lossStreak = (Save.d.lossStreak || 0) + 1; Save.save();
  },
  saveMe() {
    this.savedOnce = true; this.water = 0.3; this.state = 'play'; this.setMood('happy', 1.5);
    Letters.list.forEach(l => Fx.burst(l.x, l.y, 6, 'conf', { min: 40, max: 140, col: l.col }));
    Letters.list.length = 0; Letters.spawnT = 1.2;
    Sfx.waterDown(); Sfx.meow('happy');
    UI.enterPlay();
  },
  stars() { return this.waterShown < 0.45 ? 3 : this.waterShown < 0.75 ? 2 : 1; },
  finishWin() {
    this.state = 'win';
    const st = this.stars(), bonus = 10 + st * 5;
    this.fish += bonus;
    Save.d.fish += this.fish;
    Save.d.stars[this.level] = Math.max(Save.d.stars[this.level] || 0, st);
    if (this.level >= Save.d.unlocked) Save.d.unlocked = this.level + 1;
    Save.d.wins++; Save.d.lossStreak = 0; Save.d.winsSinceAd = (Save.d.winsSinceAd || 0) + 1;
    Save.save();
    UI.showWin(st, bonus);
  },

  update(dt) {
    this.t += dt;
    const c = this.cat;
    // blink
    c.blinkT -= dt; if (c.blinkT <= 0) { c.blink = 0.12; c.blinkT = rand(2, 4.5); }
    if (c.blink > 0) c.blink -= dt;
    if (c.moodT > 0) { c.moodT -= dt; if (c.moodT <= 0) c.mood = 'idle'; }
    if (c.hopT > 0) c.hopT -= dt;
    // walk toward target
    const dx = c.tx - c.x;
    if (Math.abs(dx) > 1) {
      const sp = this.state === 'winning' ? 120 : 160;
      c.x += Math.sign(dx) * Math.min(Math.abs(dx), sp * dt); c.walk += dt * 14; c.dir = Math.sign(dx);
    } else { c.walk = 0; if (this.state === 'play') c.dir = 1; }

    if (this.state === 'play') {
      if (this.freeze > 0) this.freeze -= dt;
      else this.water = Math.min(1, this.water + this.cfg.tide * dt);
      Letters.update(dt);
      if (c.moodT <= 0) c.mood = this.waterShown > 0.8 ? 'scared' : this.waterShown > 0.55 ? 'worried' : 'idle';
      if (this.waterShown >= 0.995 && this.water >= 1) this.lose();
    } else if (this.state === 'winning') {
      this.endT += dt;
      if (Math.abs(c.tx - c.x) <= 1 && c.mood !== 'eat') { this.setMood('eat'); Sfx.purr(1.4); Fx.burst(c.x, Lay.deckY - 40, 8, 'heart', { up: true, min: 40, max: 120, g: -30 }); }
      if (this.endT > 0.3 && Math.random() < dt * 8) Fx.burst(rand(0, W), -10, 3, 'conf', { min: 20, max: 80, g: 160, life: 2.2 });
      if (this.endT > 3.6) this.finishWin();
    } else if (this.state === 'losing') {
      this.endT += dt;
      if (this.endT > 1.6) { this.state = 'lose'; UI.showLose(); }
    }
    const ws = this.state === 'losing' || this.state === 'lose' ? 1.02 : this.water;
    this.waterShown += (ws - this.waterShown) * Math.min(1, dt * 2.2);
    Fx.update(dt);
    UI.hudTick();
  },

  draw(c) {
    const th = theme(), t = this.t, frozen = this.freeze > 0 && this.state === 'play';
    const o = Fx.offset();
    c.save(); c.translate(o.x, o.y);
    drawSky(c, t, th, W, H);
    if (this.state === 'play' || this.state === 'losing' || this.state === 'winning' || this.state === 'pause') Letters.draw(c, t, frozen);
    const wy = waterY(this.waterShown);
    drawIsland(c, -10, Lay.islW, Lay.deckY, H, th, 'L', t);
    drawIsland(c, W - Lay.islW, W + 10, Lay.deckY, H, th, 'R', t);
    drawSea(c, t, th, wy, W, H, frozen);
    // danger line
    if (this.state === 'play' && this.waterShown > 0.6) {
      c.strokeStyle = `rgba(255,80,80,${0.35 + 0.3 * Math.sin(t * 8)})`; c.setLineDash([8, 6]); c.lineWidth = 2;
      c.beginPath(); c.moveTo(0, Lay.deckY + 3); c.lineTo(W, Lay.deckY + 3); c.stroke(); c.setLineDash([]);
    }
    drawBridgeFrame(c, Math.min(1, this.units / this.cfg.need));
    const uw = this.unitW();
    for (const tl of this.tiles) {
      const x = Lay.bx0 + tl.u * uw;
      if (x >= Lay.bx1 - 1) continue;
      const w = Math.min(tl.w * uw, Lay.bx1 - x);
      const k = Math.min(1, (t - tl.born) / 0.25);
      drawTile(c, x, Lay.deckY - (1 - easeOut(k)) * 18, w, Lay.tileH, trUp(tl.ch), tl.gold);
    }
    const cat = this.cat, hop = cat.hopT > 0 ? Math.sin((1 - cat.hopT / 0.45) * Math.PI) * 18 : 0;
    const walkBob = cat.walk ? Math.abs(Math.sin(cat.walk)) * 3 : 0;
    drawCat(c, cat.x, Lay.deckY - hop - walkBob, { s: this.catScale(), dir: cat.dir, walk: cat.walk, mood: cat.mood, blink: cat.blink > 0, t, look: cat.look, tilt: cat.mood === 'sad' ? Math.sin(t * 18) * 0.12 : 0 });
    if (frozen) {
      c.fillStyle = 'rgba(190,235,255,.18)'; c.fillRect(0, 0, W, wy);
      c.fillStyle = 'rgba(255,255,255,.8)';
      for (let i = 0; i < 20; i++) { const x = (i * 71 + t * 20) % W, y = (i * 53 + t * 30) % wy; c.beginPath(); c.arc(x, y, 1.8, 0, 7); c.fill(); }
      c.font = "900 20px 'Trebuchet MS', Roboto"; c.textAlign = 'center'; c.fillStyle = '#fff'; c.strokeStyle = '#2f86b8'; c.lineWidth = 4;
      const s = '❄️ ' + Math.ceil(this.freeze); c.strokeText(s, W / 2, 86); c.fillText(s, W / 2, 86);
    }
    Fx.draw(c);
    c.restore();
  },
};
