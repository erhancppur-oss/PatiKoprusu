/* ============================================================
 * DOM user interface: menu, HUD, word slots, cards, shop, settings
 * ============================================================ */
const SCREENS = ['menu', 'levels', 'settings', 'how', 'pause', 'win', 'lose', 'shop', 'about', 'offer'];
const UI = {
  toastT: 0, shopTab: 'hat', preview: null,

  show(id) {
    SCREENS.forEach(s => { const e = $(s); if (e) e.classList.toggle('hidden', s !== id); });
    const inMenu = ['menu', 'levels', 'settings', 'shop'].includes(id);
    AdManager.banner(inMenu);
  },
  toast(msg, ms = 1600) {
    const t = $('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(this.toastT); this.toastT = setTimeout(() => t.classList.remove('show'), ms);
  },

  /** One-time purchase button and the video icons follow the ownership. */
  ads() {
    const own = NoAds.owned();
    $('bNoAds').textContent = NoAds.label(); $('bNoAds').classList.toggle('hidden', own); $('sNoAds').textContent = own ? NoAds.short() : NoAds.label();
    $('dblBtn').textContent = own ? "🐟 Balıkları 2'ye katla" : "📺 Balıkları 2'ye katla";
    $('saveBtn').innerHTML = own ? '💧 Suyu boşalt<small>ve kaldığın yerden devam et</small>' : '📺 Reklam izle, suyu boşalt<small>ve kaldığın yerden devam et</small>';
  },

  /* ---------- menu ---------- */
  menu() {
    Game.state = 'menu'; Game.tiles = []; Game.units = 0; Game.water = 0.15; Game.cfg = levelCfg(Math.max(1, Save.d.unlocked));
    Game.cat.x = Game.cat.tx = Game.catHome(); Game.setMood('idle'); Letters.reset(); Fx.reset();
    $('hud').classList.add('hidden'); $('controls').classList.add('hidden');
    this.show('menu'); layout();
    // decorative half-built bridge spelling PATİ
    Game.cfg = Object.assign({}, Game.cfg, { need: 10 });
    Game.tiles = Array.from('pati').map((ch, i) => ({ ch, gold: i === 3, u: i, w: 1, born: -9 }));
    Game.units = 4; Game.cat.x = Game.cat.tx = Game.catHome();
    this.ads();
    const lv = Save.d.unlocked;
    $('playSub').textContent = 'Bölüm ' + lv;
    $('menuStats').innerHTML = `<span><span class="fish"></span>${Save.d.fish}</span><span>📖 ${Save.d.found.length} kelime</span><span>⭐ ${Object.values(Save.d.stars).reduce((a, b) => a + b, 0)}</span>`;
    this.daily();
  },
  daily() {
    const today = new Date().toISOString().slice(0, 10), d = Save.d.daily;
    if (d.date === today) return;
    const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    d.streak = d.date === y ? Math.min(7, d.streak + 1) : 1;
    d.date = today;
    const gift = 20 + (d.streak - 1) * 10;
    Save.d.fish += gift; Save.save();
    setTimeout(() => { this.toast(`🎁 Günlük ödül: +${gift} balık (${d.streak}. gün)`, 2600); Sfx.coin(); this.menuStatsRefresh(); }, 500);
  },
  menuStatsRefresh() { if (Game.state === 'menu') $('menuStats').querySelector('span').innerHTML = `<span class="fish"></span>${Save.d.fish}`; },

  levels() {
    const g = $('lvGrid'); g.innerHTML = '';
    const max = Math.max(Save.d.unlocked + 4, 20);
    for (let i = 1; i <= max; i++) {
      const b = document.createElement('button');
      const st = Save.d.stars[i] || 0, open = i <= Save.d.unlocked;
      b.className = open ? (i === Save.d.unlocked ? 'cur' : '') : 'lock';
      b.innerHTML = open ? `${i}<small>${'★'.repeat(st)}${'☆'.repeat(3 - st)}</small>` : `🔒`;
      if (open) b.onclick = () => { Sfx.click(); this.startLevel(i); };
      g.appendChild(b);
    }
    this.show('levels');
    const cur = g.querySelector('.cur'); if (cur) cur.scrollIntoView({ block: 'center' });
  },

  startLevel(l) {
    if (!Save.d.howSeen) { this.pendingLevel = l; this.show('how'); return; }
    Game.start(l);
  },

  /* ---------- play ---------- */
  enterPlay() {
    this.show(null);
    $('hud').classList.remove('hidden'); $('controls').classList.remove('hidden');
    layout();
    Game.cat.x = Game.state === 'play' && Game.units ? Game.catTarget() : Game.cat.x;
    if (!Game.units) Game.cat.x = Game.cat.tx = Game.catHome();
    this.renderSlots(); this.boosts(); this.hud();
  },
  hud() {
    $('lvTag').textContent = 'Bölüm ' + Game.level;
    $('hudFish').textContent = Save.d.fish + Game.fish;
    $('bridgeBar').firstElementChild.style.width = Math.min(100, Game.units / Game.cfg.need * 100) + '%';
  },
  hudTick() { },
  renderSlots(popLast) {
    const s = $('slots'); s.innerHTML = ''; s.classList.remove('ok', 'bad');
    if (!Game.slot.length) { s.innerHTML = '<span class="hint">Balonlara dokun, kelime kur</span>'; }
    Game.slot.forEach((l, i) => {
      const t = document.createElement('div');
      t.className = 'tile' + (l.gold ? ' gold' : '') + (popLast && i === Game.slot.length - 1 ? ' pop' : '');
      t.textContent = trUp(l.ch);
      t.onpointerdown = e => { e.preventDefault(); Game.unpick(i); };
      s.appendChild(t);
    });
    $('okBtn').disabled = Game.slot.length < 3;
  },
  slotShake(ok) {
    const s = $('slots'); s.classList.remove('shake', 'pop'); void s.offsetWidth;
    s.classList.add(ok ? 'ok' : 'bad', ok ? 'pop' : 'shake');
  },
  slotRects() {
    return Array.from($('slots').querySelectorAll('.tile')).map(t => { const r = t.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  },
  boosts() {
    const map = { sun: 'bSun', ice: 'bIce', crab: 'bCrab' };
    for (const k in map) {
      const b = $(map[k]).querySelector('b'), n = Save.d.boost[k];
      b.textContent = n > 0 ? n : '+'; b.className = n > 0 ? '' : 'tv';
    }
  },
  boostOffer(k) {
    const names = { sun: ['☀️', 'Güneş', 'Suyu buharlaştırıp alçaltır.'], ice: ['❄️', 'Dondurucu', 'Harfleri 5 saniye durdurur.'], crab: ['🦀', 'Yengeç', 'Ekrandaki harflerden kelimeyi senin yerine kurar.'] };
    const [ic, nm, desc] = names[k], price = BOOST_PRICE[k];
    let o = $('offer');
    if (!o) { o = document.createElement('div'); o.id = 'offer'; o.className = 'screen hidden'; document.body.insertBefore(o, $('toast')); }
    o.innerHTML = `<div class="card"><h2>${ic} ${nm} bitti!</h2><p>${desc}</p>
      <button class="btn" id="ofBuy" ${Save.d.fish < price ? 'disabled' : ''}><span class="fish"></span>${price} balıkla al</button>
      <button class="btn purple" id="ofAd" ${AdManager.rewardedReady() ? '' : 'disabled'}>${NoAds.owned() ? '🎁 1 tane bedava' : '📺 Reklam izle, 1 tane bedava'}</button>
      <button class="btn white" id="ofNo">Vazgeç</button></div>`;
    this.pause(true); this.show('offer');
    $('ofBuy').onclick = () => { Save.d.fish -= price; Save.d.boost[k]++; Save.save(); Sfx.coin(); this.resume(); this.hud(); };
    $('ofAd').onclick = () => AdManager.showRewarded('boost_' + k, ok => { if (ok) { Save.d.boost[k]++; Save.save(); Sfx.coin(); this.toast(`${ic} +1 ${nm}`); } this.resume(); });
    $('ofNo').onclick = () => this.resume();
  },

  pause(silent) {
    if (Game.state !== 'play') return;
    Game.state = 'pause';
    if (!silent) this.show('pause');
  },
  resume() {
    if (Game.state !== 'pause') return;
    Game.state = 'play'; this.enterPlay();
  },

  /* ---------- end cards ---------- */
  showWin(st, bonus) {
    $('hud').classList.add('hidden'); $('controls').classList.add('hidden');
    $('winTitle').textContent = pick(['Mırmır Kurtuldu!', 'Harika Köprü!', 'Patiler Kuru!', 'Mırrr, Teşekkürler!']);
    $('winStars').innerHTML = [0, 1, 2].map(i => `<i class="${i < st ? 'on' : ''}" style="animation-delay:${0.2 + i * 0.25}s">★</i>`).join('');
    $('winRows').innerHTML = `<div class="kv"><span>Kurulan kelime</span><span>${Game.words}</span></div>` +
      (Game.best ? `<div class="kv"><span>En uzun</span><span>${trUp(Game.best)}</span></div>` : '') +
      (Game.newWords ? `<div class="kv newword"><span>Yeni kelime</span><span>+${Game.newWords}</span></div>` : '') +
      `<div class="kv"><span>Bölüm bonusu</span><span>+${bonus}</span></div>`;
    $('winFish').textContent = Game.fish;
    const d = $('dblBtn'); d.disabled = !AdManager.rewardedReady(); d.classList.remove('hidden');
    $('nextBtn').textContent = 'Bölüm ' + (Game.level + 1);
    this.show('win');
    [0, 1, 2].forEach(i => i < st && setTimeout(() => Sfx.note(4 + i * 2), 250 + i * 250));
  },
  showLose() {
    $('hud').classList.add('hidden'); $('controls').classList.add('hidden');
    $('loseTxt').textContent = pick(['Su patilerine ulaştı... Brrr! 💧', 'Mırmır sırılsıklam! Bir daha deneyelim mi?', 'Miyav... Kediler suyu hiç sevmez! 🙀']);
    $('saveBtn').classList.toggle('hidden', Game.savedOnce);
    $('saveBtn').disabled = !AdManager.rewardedReady();
    this.show('lose');
  },
  /** Interstitial between screens, by the rules in 50_ads.js. */
  maybeInterstitial(after) {
    const d = Save.d;
    let due = null;
    if (d.unlocked > 3 && d.winsSinceAd >= 3) due = 'every 3 wins';
    else if (d.unlocked > 3 && d.lossStreak >= 2) due = '2 losses in a row';
    if (!due) { after(); return; }
    d.winsSinceAd = 0; if (d.lossStreak >= 2) d.lossStreak = 0; Save.save();
    AdManager.interstitial(due, after);
  },

  /* ---------- shop ---------- */
  shop() {
    this.preview = null;
    const tabs = $('shopTabs'); tabs.innerHTML = '';
    for (const k in SHOP) {
      const b = document.createElement('button'); b.textContent = SHOP[k].tab; b.className = k === this.shopTab ? 'on' : '';
      b.onclick = () => { this.shopTab = k; this.preview = null; Sfx.click(); this.shop(); };
      tabs.appendChild(b);
    }
    const boostTab = document.createElement('button'); boostTab.textContent = 'Güç'; boostTab.className = this.shopTab === 'boost' ? 'on' : '';
    boostTab.onclick = () => { this.shopTab = 'boost'; Sfx.click(); this.shop(); };
    tabs.appendChild(boostTab);
    const list = $('shopList'); list.innerHTML = '';
    $('shopCard').querySelector('h2').innerHTML = `Mağaza <small style="font-size:17px">· <span class="fish"></span>${Save.d.fish}</small>`;
    if (this.shopTab === 'boost') {
      const info = { sun: ['☀️', 'Güneş', 'Suyu alçaltır'], ice: ['❄️', 'Dondurucu', 'Harfleri 5 sn durdurur'], crab: ['🦀', 'Yengeç', 'Kelimeyi senin yerine kurar'] };
      for (const k in info) {
        const it = document.createElement('div'); it.className = 'item';
        it.innerHTML = `<div class="ic">${info[k][0]}</div><div class="nm">${info[k][1]} <small>${info[k][2]} · Elinde: ${Save.d.boost[k]}</small></div>`;
        const b = document.createElement('button'); b.innerHTML = `<span class="fish"></span>${BOOST_PRICE[k]}`;
        if (Save.d.fish < BOOST_PRICE[k]) b.classList.add('poor');
        b.onclick = () => { if (Save.d.fish < BOOST_PRICE[k]) { this.toast('Yeterli balık yok 🐟'); return; } Save.d.fish -= BOOST_PRICE[k]; Save.d.boost[k]++; Save.save(); Sfx.coin(); this.shop(); };
        it.appendChild(b); list.appendChild(it);
      }
      this.drawPreview(); return;
    }
    const cat = this.shopTab;
    for (const item of SHOP[cat].items) {
      const owned = Save.d.owned[cat].includes(item.id) || item.price === 0, using = Save.d.equip[cat] === item.id;
      const it = document.createElement('div'); it.className = 'item';
      it.innerHTML = `<div class="ic">${item.ic}</div><div class="nm">${item.name}</div>`;
      const b = document.createElement('button');
      if (using) { b.textContent = 'Kullanılıyor'; b.className = 'using'; }
      else if (owned) { b.textContent = 'Kullan'; b.className = 'eq'; }
      else { b.innerHTML = `<span class="fish"></span>${item.price}`; if (Save.d.fish < item.price) b.classList.add('poor'); }
      b.onclick = () => {
        if (using) return;
        if (owned) { Save.d.equip[cat] = item.id; Save.save(); Sfx.click(); Sfx.meow('short'); this.shop(); return; }
        if (Save.d.fish < item.price) { this.preview = { cat, id: item.id }; this.drawPreview(); this.toast('Yeterli balık yok 🐟 (önizleme)'); return; }
        Save.d.fish -= item.price; Save.d.owned[cat].push(item.id); Save.d.equip[cat] = item.id; Save.save();
        Sfx.coin(); Sfx.purr(1); this.toast(item.name + ' alındı! 🎉'); this.shop();
      };
      it.onclick = e => { if (e.target === b) return; this.preview = { cat, id: item.id }; this.drawPreview(); };
      it.appendChild(b); list.appendChild(it);
    }
    this.drawPreview();
  },
  drawPreview() {
    const cvp = $('shopPreview'), r = cvp.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    if (!r.width) return;
    cvp.width = r.width * d; cvp.height = r.height * d;
    const c = cvp.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0);
    const eq = Object.assign({}, Save.d.equip);
    if (this.preview) eq[this.preview.cat] = this.preview.id;
    const th = THEMES[eq.theme] || THEMES.tropik;
    const w = r.width, h = r.height;
    drawSky(c, Game.t, th, w, h);
    drawIsland(c, w * 0.18, w * 0.82, h * 0.78, h + 40, th, 'L', Game.t);
    drawSea(c, Game.t, th, h * 0.9, w, h, false);
    drawCat(c, w * 0.52, h * 0.78, { s: 1.25, dir: 1, mood: 'happy', t: Game.t, eq });
  },

  settings() {
    const set = (id, v) => { $(id).textContent = v ? 'Açık' : 'Kapalı'; $(id).classList.toggle('on', v); };
    this.ads();
    set('tSfx', Save.d.sfx); set('tMusic', Save.d.music); set('tVib', Save.d.vib);
    $('privBtn').classList.toggle('hidden', !AdManager.privacyRequired());
    this.show('settings');
  },
};

/* ---------- wiring ---------- */
function bindUI() {
  NoAds.setLang(() => 'tr');
  NoAds.onChange(own => { UI.ads(); if (own) AdManager.banner(false); });
  const on = (id, f) => { $(id).onclick = e => { Sfx.ensure(); f(e); }; };
  on('playBtn', () => { Sfx.click(); UI.startLevel(Save.d.unlocked); });
  on('lvBtn', () => { Sfx.click(); UI.levels(); });
  on('bNoAds', () => { Sfx.click(); NoAds.open(); });
  on('sNoAds', () => { Sfx.click(); NoAds.open(); });
  on('lvBack', () => UI.menu());
  on('shopBtn', () => { Sfx.click(); UI.shopTab = 'hat'; UI.show('shop'); UI.shop(); });
  on('shopBack', () => UI.menu());
  on('setBtn', () => { Sfx.click(); UI.settings(); });
  on('setBack', () => UI.menu());
  on('aboutBtn', () => { Sfx.click(); About.open(); });
  on('aboutBack', () => { About.close(); UI.menu(); });
  on('tSfx', () => { Save.d.sfx = !Save.d.sfx; Save.save(); Sfx.apply(); UI.settings(); Sfx.click(); });
  on('tMusic', () => { Save.d.music = !Save.d.music; Save.save(); Sfx.apply(); UI.settings(); });
  on('tVib', () => { Save.d.vib = !Save.d.vib; Save.save(); vibrate(40); UI.settings(); });
  on('howBtn2', () => { UI.pendingLevel = null; UI.show('how'); });
  on('howOk', () => { Save.d.howSeen = true; Save.save(); if (UI.pendingLevel) { const l = UI.pendingLevel; UI.pendingLevel = null; Game.start(l); } else UI.menu(); });
  on('privBtn', () => AdManager.showPrivacy());
  on('privPolicy', () => window.open('https://erhancppur-oss.github.io/PatiKoprusu/privacy.html', '_blank'));
  on('pauseBtn', () => { Sfx.click(); UI.pause(); });
  on('resumeBtn', () => UI.resume());
  on('restartBtn', () => Game.start(Game.level));
  on('quitBtn', () => UI.menu());
  on('okBtn', () => Game.confirm());
  on('bSun', () => Game.useBoost('sun'));
  on('bIce', () => Game.useBoost('ice'));
  on('bCrab', () => Game.useBoost('crab'));
  // SİL: tap = last letter, long press = clear
  let delT = 0, longDone = false;
  $('delBtn').onpointerdown = e => { e.preventDefault(); Sfx.ensure(); longDone = false; delT = setTimeout(() => { longDone = true; Game.clearSlot(); }, 450); };
  $('delBtn').onpointerup = () => { clearTimeout(delT); if (!longDone) Game.unpick(Game.slot.length - 1); };
  $('delBtn').onpointerleave = () => clearTimeout(delT);
  on('dblBtn', () => AdManager.showRewarded('double', ok => {
    if (!ok) return;
    Save.d.fish += Game.fish; Save.save(); Game.fish *= 2; $('winFish').textContent = Game.fish; $('dblBtn').classList.add('hidden'); Sfx.coin(); UI.toast('Balıklar 2 katına çıktı! 🐟🐟');
  }));
  on('nextBtn', () => UI.maybeInterstitial(() => Game.start(Game.level + 1)));
  on('winMenu', () => UI.maybeInterstitial(() => UI.menu()));
  on('saveBtn', () => AdManager.showRewarded('save_me', ok => { if (ok) Game.saveMe(); }));
  on('retryBtn', () => UI.maybeInterstitial(() => Game.start(Game.level)));
  on('loseMenu', () => UI.maybeInterstitial(() => UI.menu()));

  // letter taps on the canvas
  cv.addEventListener('pointerdown', e => { Sfx.ensure(); Game.tap(e.clientX, e.clientY); });
  // keyboard (desktop): letters pick, Enter confirms, Backspace deletes
  window.addEventListener('keydown', e => {
    if (Game.state !== 'play') return;
    if (e.key === 'Enter') Game.confirm();
    else if (e.key === 'Backspace') Game.unpick(Game.slot.length - 1);
    else if (e.key.length === 1) {
      const ch = trLow(e.key), l = Letters.list.filter(x => x.ch === ch).sort((a, b) => b.y - a.y)[0];
      if (l) Game.tap(l.x, l.y);
    }
  });
}
