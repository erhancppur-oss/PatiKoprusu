/* ============================================================
 * Sound: everything is modelled on the device (07_synth) - carved wood,
 * rubber and air for the balloons, bubbles for the sea, a real cat voice,
 * and a small beach band: ukulele, marimba, soft bass and shaker.
 * ============================================================ */
const { Dsp, Dsp: D, seg, grains, bubble, mallet, TAU } = SynthLib;
/** Plucked nylon string (Karplus-Strong) with a small wooden body. */
const nylon = (f, sec, br) => {
  const sr = D.sr, N = sr / f, n = Math.floor(N), fr = N - n, d = new Float32Array(n + 1), o = D.buf(sec); let l = 0;
  for (let i = 0; i <= n; i++) { l += ((Math.random() * 2 - 1) - l) * br; d[i] = l; }
  let p = 0, pv = 0; for (let i = 0; i < o.length; i++) { const a = d[p], b = d[(p + 1) % (n + 1)], v = a * (1 - fr) + b * fr; d[p] = (v * .5 + pv * .5) * .9965; pv = v; o[i] = v; p = (p + 1) % (n + 1); }
  const y = D.buf(sec); D.mix(y, o, .8); D.mix(y, D.bp(o, 420, 3), .5); D.mix(y, D.bp(o, 1050, 3), .3); return y;
};
const meowV = (L, pts, open, br) => D.norm(D.voice(L, (t) => seg(pts)(t) + Math.sin(t * TAU * 6.5) * 9 * Math.min(1, t * 4), [[seg(open), 5, 1], [seg([[0, 2300], [L * .3, 1750], [L, 1250]]), 7, .7], [3600, 7, .3]], seg([[0, 0], [L * .12, 1], [L * .6, .75], [L, 0]]), br), .85);
const PATI_SOUNDS = {
  // a balloon let go: rubber snap, breath of air, then the letter knocks like a marimba bar
  bar: [1, () => { const o = D.buf(1.0); mallet(o, 0, 523.25, 1, 0); D.modes(o, 0, [[523.25 * 2, .05, .12]]); return D.norm(o, .85); }, .22],
  pop: [4, (i) => { const o = D.buf(.22); D.noise(o, 0, .012, 2.0, 500, 9000, .0003, 5); D.modes(o, 0, [[310 + i * 45, .014, 1], [720 + i * 80, .008, .5]], 1, .8); D.noise(o, .008, .11, .35, 900, 6000, .006, 5); return D.norm(o, .8); }, .15],
  squeak: [3, (i) => { const o = D.buf(.16); let ph = 0; for (let k = 0; k < o.length; k++) { const t = k / D.sr; ph += (620 + i * 90 - t * 1600 + Math.sin(t * 700) * 40) / D.sr; o[k] = (2 * (ph - Math.floor(ph)) - 1) * Math.sin(Math.PI * Math.min(1, t / .16)); } return D.norm(D.bp(o, 1300, 3), .5); }, .1],
  // plank dropped on ropes: heavy pine knock, creak
  plank: [5, (i) => { const o = D.buf(.5), k = 1 + (i - 2) * .06; D.modes(o, 0, [[176 * k, .05, 1], [402 * k, .036, .7], [718 * k, .022, .5], [1290 * k, .012, .35], [2350 * k, .006, .2]], 1, .2); D.noise(o, 0, .01, 1.4, 700, 7000, .0004, 5); D.modes(o, .055, [[190 * k, .03, .3], [440 * k, .02, .2]]); for (let j = 0; j < 7; j++) D.modes(o, .11 + j * .017 + Math.random() * .005, [[610 + j * 22 + i * 30, .009, .09], [1420, .005, .05]]); return D.norm(o); }, .2],
  step: [5, (i) => { const o = D.buf(.12); D.modes(o, 0, [[260 + i * 30, .016, 1], [690 + i * 40, .009, .4]]); D.noise(o, 0, .02, .5, 200, 2600, .002, 5); return D.norm(o, .5); }, .1],
  // letter falls into the sea: slap, cavity, bubbles, falling drops
  splash: [4, (i) => { const o = D.buf(1.1); D.noise(o, 0, .09, 1.7, 180, 4200, .001, 4); D.noise(o, .03, .34, .7, 700, 6500, .02, 4); bubble(o, .035, 190 + i * 25, .05, 1.1, 1.3); bubble(o, .09, 330 + i * 30, .035, .6, 1.1); for (let k = 0; k < 13; k++) bubble(o, .12 + Math.random() * .5, 520 + Math.random() * 1700, .008 + Math.random() * .016, .30 * Math.random(), .7); for (let k = 0; k < 8; k++) D.noise(o, .25 + Math.random() * .55, .02, .22 * Math.random(), 1800, 9000, .001, 5); return D.norm(o, .9); }, .22],
  gurgle: [2, (i) => { const o = D.buf(1.2); for (let k = 0; k < 26; k++) bubble(o, k * .032 + Math.random() * .02, 260 + k * 24 + Math.random() * 160, .022, .5 * (1 - k / 34), .8); D.noise(o, 0, .9, .35, 200, 1800, .15, 2); return D.norm(o, .7); }, .25],
  drip: [4, (i) => { const o = D.buf(.3); D.modes(o, 0, [[2600 + i * 200, .003, .4]]); bubble(o, .006, 760 + i * 170, .022, 1, .9); return D.norm(o, .6); }, .35],
  glock: [1, () => { const o = D.buf(1.9); mallet(o, 0, 1046.5, 1, 1); return D.norm(o, .7); }, .4],
  glass: [3, (i) => { const o = D.buf(1.3), f = 2350 + i * 410; D.modes(o, 0, [[f, .30, 1], [f * 2.32, .16, .4], [f * 4.2, .06, .2]]); D.noise(o, 0, .004, .8, 3000, 14000); return D.norm(o, .55); }, .45],
  freeze: [1, () => { const o = D.buf(1.5); grains(o, 70, 0, .9, 2300, 8200, .01, .05, .5); D.noise(o, 0, .8, .5, 3000, 11000, .02, 3); for (let k = 0; k < 6; k++) D.modes(o, .05 + k * .09 + Math.random() * .03, [[900 + Math.random() * 900, .012, .7], [2600 + Math.random() * 900, .006, .4]]); return D.norm(o, .75); }, .35],
  steam: [1, () => { const o = D.buf(1.6), r = D.buf(1.6); for (let i = 0; i < r.length; i++) r[i] = (Math.random() * 2 - 1) * seg([[0, 0], [.3, 1], [.8, .6], [1.6, 0]])(i / D.sr); D.mix(o, D.bp(r, seg([[0, 5200], [.5, 3600], [1.6, 1500]]), .9), 1); return D.norm(o, .55); }, .25],
  claw: [4, (i) => { const o = D.buf(.09); D.modes(o, 0, [[1850 + i * 210, .006, 1], [3300 + i * 260, .004, .7], [840, .008, .5]]); D.noise(o, 0, .003, .8, 2000, 12000); return D.norm(o, .7); }, .12],
  coin: [4, (i) => { const o = D.buf(.7), f = [2480, 2710, 2960, 3240][i]; D.modes(o, 0, [[f, .11, 1], [f * 1.009, .09, .5], [f * 1.57, .08, .6], [f * 2.31, .05, .4]]); D.noise(o, 0, .003, .8, 3000, 14000); D.modes(o, .05, [[f * 1.02, .05, .3], [f * 1.61, .04, .2]]); return D.norm(o, .65); }, .2],
  tick: [3, (i) => { const o = D.buf(.09); D.modes(o, 0, [[1350 + i * 160, .008, 1], [2700, .004, .4], [640, .01, .5]]); return D.norm(o, .55); }, .1],
  low: [1, () => { const o = D.buf(.8); mallet(o, 0, 196, 1, 0); D.modes(o, 0, [[98, .12, .5]]); return D.norm(o, .8); }, .25],
  meow: [4, (i) => { const p = 1 + (i - 1.5) * .07; return meowV(.72 + i * .05, [[0, 520 * p], [.14, 860 * p], [.4, 760 * p], [.85, 480 * p]], [[0, 460], [.2, 1080], [.45, 980], [.8, 540]], .05); }, .3],
  mew: [3, (i) => meowV(.34, [[0, 720 + i * 50], [.1, 1010 + i * 40], [.34, 760]], [[0, 520], [.12, 1050], [.34, 700]], .05), .3],
  sad: [2, (i) => meowV(1.15, [[0, 560], [.25, 720 - i * 40], [.7, 560], [1.15, 330]], [[0, 420], [.3, 950], [.8, 760], [1.15, 420]], .07), .4],
  purr: [2, () => { const L = 2.0, o = D.buf(L), r = D.buf(L); for (let i = 0; i < r.length; i++) { const t = i / D.sr, inh = Math.sin(t / L * Math.PI * 2) > 0 ? 1 : .75, f = inh > .9 ? 26 : 23, x = (t * f) % 1; r[i] = (Math.random() * 2 - 1) * Math.exp(-x * 7) * inh; } D.mix(o, D.bp(r, 130, 2), 1.5); D.mix(o, D.bp(r, 330, 3), .7); D.mix(o, D.bp(r, 900, 3), .16); const e = seg([[0, 0], [.2, 1], [1.5, .9], [2, 0]]); for (let i = 0; i < o.length; i++) o[i] *= e(i / D.sr); return D.norm(o, .8); }, .06],
  sea: [1, () => { const L = 11, o = D.buf(L), r = D.buf(L); for (let i = 0; i < r.length; i++) { const t = i / D.sr / L * TAU, w = Math.pow(.5 + .5 * Math.sin(t * 2 - 1), 2) * .8 + Math.pow(.5 + .5 * Math.sin(t * 3 + 1), 3) * .5 + .18; r[i] = (Math.random() * 2 - 1) * w; } D.mix(o, D.bp(r, 420, 1), 1); D.mix(o, D.bp(r, 1500, .8), .5); for (let k = 0; k < 40; k++) bubble(o, Math.random() * (L - .3), 400 + Math.random() * 1300, .012, .05, .7); const x = D.sr * .9 | 0, n = o.length; for (let i = 0; i < x; i++) { const a = i / x; o[i] = o[i] * a + o[n - x + i] * (1 - a); } return D.norm(o.slice(0, n - x), .5); }, 0],
  uke: [2, () => D.norm(nylon(261.63, 1.3, .55), .8), .12],
  bass: [1, () => { const o = nylon(65.41, 1.1, .12); D.modes(o, 0, [[65.41, .3, .5]]); return D.norm(o, .85); }, .04],
  shake: [3, (i) => { const o = D.buf(.1); D.noise(o, 0, .06, 1, 4200, 13000, .012, 3); return D.norm(o, .5); }, .05],
};
const Sfx = (() => {
  const P = (n, o) => Synth.play(n, o), semi = (n) => Math.pow(2, n / 12);
  const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];              // from C5
  const bar = (i, vol = .5, delay = 0, dest) => P('bar', { rate: semi(PENTA[clamp(i, 0, 9)]), exact: true, vol, delay, dest });
  let on = 0, beat = 0, next = 0, sea = null;

  /* music: C  Am  F  G at 96 bpm; ukulele island strum, marimba tune, bass, shaker */
  const CH = [[0, 4, 7, 12], [-3, 0, 4, 9], [-7 + 12, 9, 12, 17], [-5 + 12, 11, 14, 19]], BASS = [0, -3, -7, -5];
  const MEL = [4, null, 7, 9, 7, null, 4, null, 9, null, 7, 4, 2, null, 0, null, 5, null, 9, 12, 9, null, 5, null, 7, null, 11, 14, 11, 7, 2, null];
  function music() {
    if (!Synth.ctx || document.hidden || Synth.ctx.state !== 'running') return;
    const now = Synth.ctx.currentTime, st = 60 / 96 / 2; if (next < now - .5) next = now + .1;
    while (next < now + .4) {
      const i = beat % 8, b = Math.floor(beat / 8) % 4, part = Math.floor(beat / 64) % 3, at = next - now + (i % 2 ? st * .12 : 0), M = Synth.mus;
      const strum = (up, v) => { const c = up ? CH[b].slice().reverse() : CH[b]; c.forEach((n, k) => P('uke', { rate: semi(n), exact: true, vol: v * (.85 + Math.random() * .3), delay: at + k * .014, dest: M, send: .05 })); };
      if (i === 0) strum(false, .30); else if (i === 3 || i === 6) strum(true, .18); else if (i === 4) strum(false, .22);
      if (i === 0 || i === 4) P('bass', { rate: semi(BASS[b] + (i ? 7 : 0)), exact: true, vol: .42, delay: at, dest: M, send: 0 });
      P('shake', { vol: i % 2 ? .05 : .09, delay: at, dest: M, send: 0 });
      const m = MEL[beat % 32]; if (part && m != null) P('bar', { rate: semi(m - (part === 2 ? 0 : 0)), exact: true, vol: .17, delay: at, dest: M, send: .18 });
      next += st; beat++;
    }
  }
  function loops() { if (sea) return; sea = P('sea', { vol: .10, loop: true, exact: true }); if (!sea) setTimeout(loops, 400); }
  return {
    ensure() {
      const first = !Synth.ctx;
      if (!Synth.init(PATI_SOUNDS, { first: ['tick', 'bar', 'pop', 'plank', 'uke', 'bass', 'shake', 'splash', 'mew', 'meow'], lib: { nylon, meowV }, room: { size: 1.2, bright: .5, wet: 1.0 } })) return false;
      if (first) { this.apply(); on = setInterval(music, 100); loops(); }
      return true;
    },
    apply() { if (!Synth.ctx) return; const t = Synth.ctx.currentTime; Synth.sfx.gain.setTargetAtTime(Save.d.sfx ? 1 : 0, t, .05); Synth.mus.gain.setTargetAtTime(Save.d.music ? .62 : 0, t, .1); },
    suspend() { Synth.suspend(); }, resume() { Synth.resume(); },
    tick(i) { P('pop', { vol: .32, rate: .9 + i * .03 }); bar(i, .5, .012); },
    untick() { P('squeak', { vol: .3 }); bar(0, .25, .03); },
    splash() { P('splash', { vol: .75 }); },
    good(len) { const b = Math.min(4, Math.max(0, len - 3)); [0, 2, 4, 5].forEach((n, k) => bar(n + b, .5, k * .075)); P('glock', { vol: .22, rate: semi(PENTA[b]), exact: true, delay: .3 }); },
    bad() { P('low', { vol: .55, exact: true, rate: 1 }); P('low', { vol: .5, exact: true, rate: .89, delay: .13 }); },
    plank() { P('plank', { vol: .7 }); },
    gold() { [7, 12, 16].forEach((n, k) => P('glock', { vol: .3, rate: semi(n), exact: true, delay: k * .06 })); P('coin', { vol: .3 }); },
    waterDown() { P('gurgle', { vol: .55 }); [0, 2, 4, 7].forEach((n, k) => bar(n, .32, .2 + k * .07)); },
    sun() { P('steam', { vol: .5 }); [0, 4, 7, 12].forEach((n, k) => P('glock', { vol: .16, rate: semi(n), exact: true, delay: .1 + k * .12 })); },
    ice() { P('freeze', { vol: .6 }); for (let i = 0; i < 4; i++) P('glass', { vol: .16, delay: .1 + i * .08 }); },
    crab() { for (let i = 0; i < 7; i++) P('claw', { vol: .4, delay: i * .075 + Math.random() * .02 }); },
    win() { [0, 2, 4, 5, 7, 9].forEach((n, k) => bar(n, .55, k * .1)); [0, 4, 7].forEach((n) => P('glock', { vol: .2, rate: semi(n), exact: true, delay: .62 })); CH[0].forEach((n, k) => P('uke', { rate: semi(n), exact: true, vol: .4, delay: .6 + k * .02 })); P('meow', { vol: .45, delay: .75 }); },
    lose() { [7, 4, 2, -3].forEach((n, k) => P('low', { vol: .5, rate: semi(n), exact: true, delay: k * .19 })); P('splash', { vol: .5 }); for (let i = 0; i < 4; i++) P('drip', { vol: .3, delay: .5 + i * .23 }); },
    coin() { P('coin', { vol: .5 }); P('coin', { vol: .3, delay: .07 }); },
    click() { P('tick', { vol: .5 }); }, pop() { P('pop', { vol: .5 }); }, note(i) { bar(i % 10, .45); }, step() { P('step', { vol: .22 }); },
    meow(kind = 'happy') { P(kind === 'sad' ? 'sad' : kind === 'short' ? 'mew' : 'meow', { vol: kind === 'short' ? .4 : .55 }); },
    purr(sec = 1.2) { P('purr', { vol: .6 }); },
  };
})();
