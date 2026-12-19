'use strict';
/* ============================================================
 * Pati Köprüsü - core: canvas, helpers, Turkish text, save data
 * ============================================================ */
const VERSION = '1.0.0';
const $ = id => document.getElementById(id);
const cv = $('game');
const ctx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1;
const resizeHooks = [];

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, location.hash.indexOf('shot=') >= 0 ? 3 : 2);
  W = window.innerWidth; H = window.innerHeight;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  cv.style.width = W + 'px'; cv.style.height = H + 'px';
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  resizeHooks.forEach(f => f());
}
window.addEventListener('resize', resize);

const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function weighted(weights) {
  let sum = 0; for (const k in weights) sum += weights[k];
  let r = Math.random() * sum;
  for (const k in weights) { r -= weights[k]; if (r <= 0) return k; }
  return Object.keys(weights)[0];
}

/* ---- Turkish casing (i/İ, ı/I) ---- */
const trUp = s => s.replace(/i/g, 'İ').replace(/ı/g, 'I').toUpperCase();
const trLow = s => s.replace(/I/g, 'ı').replace(/İ/g, 'i').toLowerCase();

/* ---- dictionary ---- */
const VALID = new Set(WORDS.valid);
const SEEDS = WORDS.seeds;            // frequency-ranked common lemmas (3-7 letters)
const VOWELS = new Set('aeıioöuü');
/** Turkish letter frequencies (%), measured on the seed words. */
const LETTER_FREQ = { a: 14, e: 8.8, k: 6.9, i: 6.5, r: 5.9, n: 5.2, l: 5.2, m: 4.6, t: 4.6, s: 4.1, 'ı': 3.5, u: 3.1, y: 3.1, d: 2.8, o: 2.6, b: 2.3, 'ü': 2.1, z: 2, 'ş': 1.9, h: 1.6, 'ç': 1.6, g: 1.5, p: 1.3, c: 1.3, v: 1.1, 'ö': 1, f: .9, 'ğ': .5, j: .15 };

/* ---------------- persistent save ---------------- */
const SAVE_KEY = 'patikoprusu_save_v1';
const Save = {
  d: {
    fish: 60, unlocked: 1, stars: {}, played: 0, wins: 0, lossStreak: 0, winsSinceAd: 0,
    boost: { sun: 1, ice: 1, crab: 1 },
    owned: { hat: ['bere'], eyes: ['none'], neck: ['none'], theme: ['tropik'] },
    equip: { hat: 'bere', eyes: 'none', neck: 'none', theme: 'tropik' },
    found: [], longest: '', sfx: true, music: true, vib: true, howSeen: false,
    daily: { date: '', streak: 0 },
  },
  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) { const o = JSON.parse(raw); for (const k in o) this.d[k] = o[k]; }
    } catch (e) { /* first run or private mode */ }
  },
  save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.d)); } catch (e) { } },
};
Save.load();
const foundSet = new Set(Save.d.found);

function vibrate(ms) {
  if (!Save.d.vib) return;
  try { if (window.Android && Android.vibrate) Android.vibrate(ms); else if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { }
}
