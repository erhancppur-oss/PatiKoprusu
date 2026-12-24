/* ============================================================
 * Store-art staging (only with a #shot=... URL hash, never in normal play).
 * Used by headless Edge to render icon layers and screenshots.
 * ============================================================ */
(function () {
  const m = location.hash.match(/shot=(\w+)/);
  if (!m) return;
  const shot = m[1];
  window.__hold = true;
  try { localStorage.clear(); } catch (e) { }
  Save.d.fish = 1240; Save.d.howSeen = true; Save.d.unlocked = 7; Save.d.daily.date = new Date().toISOString().slice(0, 10);
  Save.d.stars = { 1: 3, 2: 3, 3: 2, 4: 3, 5: 3, 6: 2 };
  Save.d.boost = { sun: 2, ice: 1, crab: 3 };
  Save.d.found = SEEDS.slice(0, 137);
  AdManager.banner = () => { };
  UI.daily = () => { };
  UI.pause = () => { };
  Fx.update = () => { };
  const ba = (ch, fx, fy, gold, col) => ({ ch, gold: !!gold, x: fx * W, bx: fx * W, y: fy * H, r: clamp(W * 0.062, 21, 30), vy: 0, ph: Math.random() * 6, col: col || pick(BALLOON_COLS), born: 0, scale: 1 });
  const bridge = (word, startU) => Array.from(word).map((ch, i) => ({ ch, gold: false, u: startU + i, w: 1, born: -9 }));
  const confetti = n => { for (let i = 0; i < n; i++) Fx.parts.push({ x: rand(0, W), y: rand(0, H * 0.6), vx: 0, vy: 0, g: 0, life: 9, age: 0.1, type: 'conf', col: pick(BALLOON_COLS), s: rand(3, 6), rot: rand(0, 6), vr: 0 }); };

  function play(level, opts) {
    Game.start(level);
    Letters.list = opts.sky.map(a => ba(...a));
    Game.tiles = opts.tiles; Game.units = Game.reserved = opts.tiles.reduce((a, t) => Math.max(a, t.u + t.w), 0);
    Game.cat.x = Game.cat.tx = Game.catTarget();
    Game.water = Game.waterShown = opts.water;
    Game.slot = (opts.slot || []).map(ch => ba(ch, 0.5, 0.5));
    UI.renderSlots(); UI.hud();
    if (opts.mood) Game.setMood(opts.mood, 99);
    if (opts.freeze) Game.freeze = opts.freeze;
  }

  window.__stage = (() => {
    switch (shot) {
      case 'play':
        play(4, { water: 0.22, tiles: bridge('araba', 0).concat(bridge('çay', 5)), slot: ['k', 'e', 'd'],
          sky: [['i', 0.22, 0.22], ['m', 0.7, 0.14], ['a', 0.45, 0.33], ['l', 0.82, 0.37], ['s', 0.15, 0.45], ['u', 0.6, 0.5, true], ['r', 0.35, 0.6], ['e', 0.78, 0.6]] });
        break;
      case 'word':
        Save.d.equip.hat = 'hasir';
        play(6, { water: 0.18, mood: 'happy', tiles: bridge('balık', 0).concat(bridge('deniz', 5), bridge('kedi', 10)),
          sky: [['o', 0.2, 0.3], ['t', 0.75, 0.2], ['y', 0.5, 0.5]] });
        confetti(70);
        Fx.text('+21', Game.cat.x, Lay.deckY - 70, '#ffd84a', 30, 99);
        Fx.text('YENİ KELİME!', W / 2, Lay.seaTop - 70, '#7dffbe', 24, 99);
        Fx.text('SU ALÇALDI!', W / 2, Lay.seaTop - 30, '#bdf2ff', 26, 99);
        Fx.texts.forEach(t => { t.age = 0.3; t.life = 1.2; });
        Game.cat.hopT = 0.22;
        break;
      case 'danger':
        Save.d.equip.theme = 'gunbatimi'; Save.d.equip.eyes = 'yuvarlak';
        play(9, { water: 0.84, mood: 'scared', tiles: bridge('ev', 0).concat(bridge('top', 2)), slot: ['s', 'u'],
          sky: [['n', 0.25, 0.2], ['a', 0.6, 0.27, true], ['k', 0.38, 0.45], ['e', 0.8, 0.4], ['i', 0.15, 0.6], ['r', 0.55, 0.62]] });
        Fx.splash(W * 0.7, waterY(0.84));
        Fx.text('ŞLOP!', W * 0.7, waterY(0.84) - 28, '#e6fbff', 20, 99); Fx.texts.forEach(t => { t.age = 0.3; t.life = 1.2; });
        break;
      case 'ice':
        Save.d.equip.theme = 'buzul'; Save.d.equip.hat = 'kaptan'; Save.d.equip.neck = 'fular';
        play(11, { water: 0.4, freeze: 3.4, tiles: bridge('kar', 0).concat(bridge('buz', 3), bridge('ayı', 6)), slot: ['k', 'u', 'ş'],
          sky: [['l', 0.2, 0.25], ['a', 0.55, 0.18], ['o', 0.8, 0.3], ['t', 0.35, 0.42], ['m', 0.68, 0.5], ['e', 0.12, 0.55]] });
        Fx.text('DONDURUCU! ❄️', W / 2, Lay.seaTop - 60, '#bdf2ff', 28, 99); Fx.texts.forEach(t => { t.age = 0.3; t.life = 1.2; });
        break;
      case 'shop':
        Save.d.owned.hat.push('kovboy'); Save.d.equip.hat = 'kovboy'; Save.d.equip.eyes = 'gunes'; Save.d.equip.neck = 'papyon'; Save.d.equip.theme = 'gece';
        UI.menu(); UI.show('shop'); UI.shop();
        break;
      case 'win':
        Save.d.equip.theme = 'gunbatimi'; Save.d.equip.hat = 'tac';
        play(7, { water: 0.2, mood: 'eat', tiles: bridge('mırmırbalıkyedi', 0), sky: [] });
        Game.cat.x = Game.cat.tx = Lay.bx1 + Lay.islW * 0.3;
        Game.words = 5; Game.best = 'balıkçı'; Game.newWords = 3; Game.fish = 48;
        UI.showWin(3, 25);
        confetti(50);
        break;
      case 'about':
        About.open();
        About.layout(); About.phase = 'walk';
        { const n = 6; for (let i = 0; i <= n; i++) { About.path[i].tile.shown = true; About.path[i].tile.born = -9; }
          About.seg = n; About.segT = 0.4; About.update(0.001); }
        About.update = function () { this.t += 0.016; };
        break;
      case 'dbg':
        document.title = 'W=' + innerWidth + ' H=' + innerHeight + ' D=' + devicePixelRatio;
        $('toast').textContent = document.title; $('toast').classList.add('show');
        break;
      case 'menu':
        UI.menu();
        break;
      case 'icon_bg': case 'icon_fg':
        document.querySelectorAll('.screen,#hud,#controls').forEach(e => e.classList.add('hidden'));
        window.__iconLayer = shot;
        document.documentElement.style.background = document.body.style.background = 'transparent';
        break;
    }
  });

  /** Icon layers drawn full-canvas (page is opened at 1024x1024 css px... scaled by the capture). */
  window.__drawIcon = function (c) {
    const s = Math.min(W, H), th = THEMES.tropik;
    c.clearRect(0, 0, W, H);
    if (window.__iconLayer === 'icon_bg') {
      drawSky(c, 0.3, th, W, H);
      drawSea(c, 0.5, th, H * 0.74, W, H, false);
      // bridge of letter tiles: P A T İ
      const tw = s * 0.15, y = H * 0.66;
      Array.from('PATİ').forEach((ch, i) => drawTile(c, W / 2 - tw * 2 + i * tw, y, tw, tw * 0.8, ch, i === 3));
    } else {
      drawCat(c, W / 2, H * 0.665, { s: s / 125, dir: 1, mood: 'happy', t: 0.2, eq: { hat: 'bere', eyes: 'none', neck: 'none' } });
    }
  };
})();
