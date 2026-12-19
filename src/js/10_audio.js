/* ============================================================
 * Procedural audio (Web Audio API) - no sound files.
 * Wooden "tık" notes rising do-re-mi, "ŞLOP!" splash with bubbles,
 * happy chime, synthesized "Miyav!" and purr, marimba/ukulele music loop.
 * ============================================================ */
const Sfx = (() => {
  let ac = null, master = null, sfxBus = null, musicBus = null, noiseBuf = null;
  let musicTimer = null, nextBeat = 0, beatIdx = 0;

  function ensure() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ac = new AC();
      const comp = ac.createDynamicsCompressor();
      comp.threshold.value = -14; comp.ratio.value = 4;
      master = ac.createGain(); master.gain.value = 0.9;
      sfxBus = ac.createGain(); sfxBus.gain.value = Save.d.sfx ? 1 : 0;
      musicBus = ac.createGain(); musicBus.gain.value = Save.d.music ? 0.32 : 0;
      sfxBus.connect(master); musicBus.connect(master); master.connect(comp); comp.connect(ac.destination);
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      startMusic();
    }
    if (ac.state === 'suspended') ac.resume();
    return true;
  }
  function apply() {
    if (!ac) return;
    sfxBus.gain.setTargetAtTime(Save.d.sfx ? 1 : 0, ac.currentTime, 0.05);
    musicBus.gain.setTargetAtTime(Save.d.music ? 0.32 : 0, ac.currentTime, 0.1);
  }

  function tone(freq, dur, opt = {}) {
    if (!ac) return;
    const t = (opt.at || ac.currentTime) + (opt.delay || 0);
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = opt.type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (opt.to) o.frequency.exponentialRampToValueAtTime(Math.max(20, opt.to), t + (opt.slide || dur));
    const v = opt.vol == null ? 0.3 : opt.vol;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + (opt.attack || 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = o;
    if (opt.lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = opt.lp; node.connect(f); node = f; }
    node.connect(g); g.connect(opt.out || sfxBus);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dur, opt = {}) {
    if (!ac) return;
    const t = ac.currentTime + (opt.delay || 0);
    const s = ac.createBufferSource(); s.buffer = noiseBuf;
    const f = ac.createBiquadFilter();
    f.type = opt.filter || 'bandpass'; f.frequency.setValueAtTime(opt.freq || 1000, t); f.Q.value = opt.q || 1;
    if (opt.to) f.frequency.exponentialRampToValueAtTime(opt.to, t + dur);
    const g = ac.createGain(), v = opt.vol == null ? 0.3 : opt.vol;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + (opt.attack || 0.004));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(opt.out || sfxBus);
    s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
  }
  /** Marimba-ish mallet: sine + 4th harmonic, fast decay. */
  function mallet(freq, at, vol = 0.25, out) {
    tone(freq, 0.5, { at, vol, out, attack: 0.003 });
    tone(freq * 4, 0.12, { at, vol: vol * 0.25, out, attack: 0.002 });
  }
  /** Ukulele-ish pluck (filtered triangle). */
  function pluck(freq, at, vol = 0.12, out) {
    tone(freq, 0.35, { at, vol, out, type: 'triangle', lp: 2400, attack: 0.002 });
  }

  // C major pentatonic, two octaves: do re mi sol la do' re' mi' sol' la'
  const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5, 1568, 1760];

  /* ---------------- music: relaxed tropical loop, 104 bpm ---------------- */
  const CHORDS = [[261.63, 329.63, 392], [220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 293.66]]; // C Am F G
  const MEL = [0, 2, 4, 2, 3, 2, 0, -1, 1, 2, 3, 4, 3, 1, 2, -1, 4, 5, 4, 2, 3, 2, 1, -1, 0, 1, 2, 1, 0, -1, 0, -1];
  function startMusic() {
    nextBeat = ac.currentTime + 0.2;
    musicTimer = setInterval(scheduleMusic, 100);
  }
  function scheduleMusic() {
    if (!ac || document.hidden) return;
    const step = 60 / 104 / 2; // eighth notes
    while (nextBeat < ac.currentTime + 0.35) {
      const i = beatIdx % 64, bar = Math.floor(i / 8) % 4, ch = CHORDS[bar];
      // ukulele strum on 1, 3(and), 5, 7
      if (i % 8 === 0 || i % 8 === 3 || i % 8 === 4 || i % 8 === 6) ch.forEach((f, k) => pluck(f, nextBeat + k * 0.012, i % 8 === 0 ? 0.09 : 0.06, musicBus));
      if (i % 8 === 0) tone(ch[0] / 2, 0.5, { at: nextBeat, vol: 0.16, out: musicBus, lp: 400 });
      // marimba melody on even steps of the second half of the loop
      const m = MEL[(beatIdx >> 1) % MEL.length];
      if (beatIdx % 2 === 0 && m >= 0 && Math.floor(i / 32) === 1) mallet(PENTA[m], nextBeat, 0.11, musicBus);
      // soft shaker
      noiseAt(nextBeat, i % 2 ? 0.018 : 0.03);
      nextBeat += step; beatIdx++;
    }
  }
  function noiseAt(t, vol) {
    const s = ac.createBufferSource(); s.buffer = noiseBuf;
    const f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 6000;
    const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    s.connect(f); f.connect(g); g.connect(musicBus); s.start(t, Math.random()); s.stop(t + 0.08);
  }

  /** Synthesized cat voice: sawtooth through moving vowel formants (i → a → u). */
  function meow(kind = 'happy') {
    if (!ac) return;
    const t = ac.currentTime + 0.02;
    const dur = kind === 'sad' ? 0.95 : kind === 'short' ? 0.32 : 0.6;
    const base = kind === 'sad' ? 620 : kind === 'short' ? 820 : 720;
    const o = ac.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(base * 0.8, t);
    o.frequency.linearRampToValueAtTime(base * (kind === 'sad' ? 1.05 : 1.3), t + dur * 0.35);
    o.frequency.linearRampToValueAtTime(base * (kind === 'sad' ? 0.55 : 0.75), t + dur);
    const vib = ac.createOscillator(), vg = ac.createGain(); vib.frequency.value = kind === 'sad' ? 9 : 6; vg.gain.value = kind === 'sad' ? 22 : 10;
    vib.connect(vg); vg.connect(o.frequency); vib.start(t); vib.stop(t + dur + 0.1);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32, t + 0.06);
    g.gain.setValueAtTime(0.3, t + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const f1 = ac.createBiquadFilter(), f2 = ac.createBiquadFilter();
    f1.type = f2.type = 'bandpass'; f1.Q.value = 6; f2.Q.value = 8;
    f1.frequency.setValueAtTime(400, t); f1.frequency.linearRampToValueAtTime(950, t + dur * 0.4); f1.frequency.linearRampToValueAtTime(450, t + dur);
    f2.frequency.setValueAtTime(2300, t); f2.frequency.linearRampToValueAtTime(1500, t + dur * 0.4); f2.frequency.linearRampToValueAtTime(900, t + dur);
    const mix = ac.createGain(); mix.gain.value = 1.4;
    o.connect(f1); o.connect(f2); f1.connect(g); f2.connect(g); g.connect(mix); mix.connect(sfxBus);
    o.start(t); o.stop(t + dur + 0.1);
  }
  function purr(sec = 1.2) {
    if (!ac) return;
    const t = ac.currentTime;
    const s = ac.createBufferSource(); s.buffer = noiseBuf;
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 260;
    const g = ac.createGain(); g.gain.value = 0;
    const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 26; lg.gain.value = 0.22;
    lfo.connect(lg); lg.connect(g.gain);
    const env = ac.createGain(); env.gain.setValueAtTime(0.0001, t); env.gain.exponentialRampToValueAtTime(1, t + 0.15); env.gain.setValueAtTime(1, t + sec - 0.3); env.gain.exponentialRampToValueAtTime(0.0001, t + sec);
    s.connect(f); f.connect(g); g.connect(env); env.connect(sfxBus);
    s.start(t); s.stop(t + sec + 0.05); lfo.start(t); lfo.stop(t + sec + 0.05);
  }

  return {
    ensure, apply,
    tick(i) { mallet(PENTA[Math.min(i, PENTA.length - 1)], 0, 0.3); noise(0.03, { freq: 2500, q: 3, vol: 0.08 }); },
    untick() { tone(330, 0.12, { type: 'triangle', to: 220, vol: 0.18 }); },
    splash() {
      noise(0.28, { filter: 'lowpass', freq: 2200, to: 200, vol: 0.32 });
      tone(160, 0.18, { to: 60, vol: 0.28 });
      for (let i = 0; i < 3; i++) tone(rand(500, 900), 0.07, { delay: 0.08 + i * rand(0.04, 0.08), to: rand(1200, 1800), vol: 0.07 });
    },
    good(len) {
      [0, 2, 4, 5].forEach((n, k) => mallet(PENTA[n + Math.min(4, Math.max(0, len - 3))], ac ? ac.currentTime + k * 0.07 : 0, 0.26));
      tone(2093, 0.6, { delay: 0.3, vol: 0.08, type: 'triangle' });
    },
    bad() { tone(220, 0.16, { type: 'square', vol: 0.1, lp: 900 }); tone(180, 0.22, { type: 'square', vol: 0.1, lp: 900, delay: 0.13 }); },
    plank() { noise(0.09, { freq: 600, q: 2, vol: 0.3 }); tone(140, 0.12, { to: 90, vol: 0.25 }); },
    gold() { [1568, 2093, 2637].forEach((f, k) => tone(f, 0.3, { delay: k * 0.06, vol: 0.1, type: 'triangle' })); },
    waterDown() { noise(0.6, { filter: 'bandpass', freq: 400, to: 1800, q: 1.5, vol: 0.18 }); [0, 2, 4, 7].forEach((n, k) => mallet(PENTA[n], ac ? ac.currentTime + 0.15 + k * 0.06 : 0, 0.18)); },
    sun() { noise(1.2, { filter: 'bandpass', freq: 3000, to: 800, q: 0.8, vol: 0.2, attack: 0.3 }); tone(523, 0.8, { type: 'triangle', to: 1046, vol: 0.12 }); },
    ice() { for (let i = 0; i < 6; i++) tone(rand(2500, 4200), 0.25, { delay: i * 0.05, vol: 0.07, type: 'triangle' }); },
    crab() { for (let i = 0; i < 6; i++) noise(0.03, { delay: i * 0.08, freq: 3000, q: 5, vol: 0.15 }); },
    win() { [0, 2, 4, 5, 7, 9].forEach((n, k) => mallet(PENTA[n], ac ? ac.currentTime + k * 0.1 : 0, 0.28)); },
    lose() { [4, 3, 2, 0].forEach((n, k) => tone(PENTA[n] / 2, 0.35, { delay: k * 0.18, type: 'triangle', vol: 0.16 })); },
    coin() { tone(1318, 0.08, { vol: 0.12, type: 'square', lp: 3000 }); tone(1760, 0.2, { delay: 0.07, vol: 0.12, type: 'square', lp: 3000 }); },
    click() { tone(880, 0.05, { vol: 0.12, type: 'triangle' }); },
    pop() { tone(900, 0.08, { to: 300, vol: 0.15 }); },
    note(i) { mallet(PENTA[i % PENTA.length], 0, 0.2); },
    meow, purr,
  };
})();
