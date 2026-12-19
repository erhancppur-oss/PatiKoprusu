/* ============================================================
 * Levels, island themes and shop catalogue
 * ============================================================ */
/** Endless levels; difficulty ramps up and plateaus around level 25. */
function levelCfg(L) {
  return {
    need: Math.min(9 + L, 20),                         // letters needed to finish the bridge
    fall: Math.max(5.6, 10 - L * 0.17),                // seconds a letter needs to reach the sea
    spawn: Math.max(0.72, 1.3 - L * 0.024),            // seconds between letters
    rise: Math.min(0.065, 0.038 + L * 0.0013),          // water rise per letter in the sea (0..1)
    tide: L >= 10 ? Math.min(0.006, (L - 9) * 0.0005) : 0, // slow constant rise per second
    seedMax: L < 4 ? 4 : L < 10 ? 5 : 6,               // longest hidden seed word
    gold: 0.06,
  };
}

const THEMES = {
  tropik: { name: 'Tropik Ada', ic: '🌴', price: 0, sky: ['#5ec4f0', '#bdeaff', '#fff4d6'], sea: ['#2fc3d6', '#0e7fa8', '#075a7a'], sand: '#f6d48b', sandD: '#d9a65a', grass: '#5cc96b', cloud: '#ffffff', deco: 'palm', sun: '#ffe066' },
  gunbatimi: { name: 'Gün Batımı', ic: '🌅', price: 400, sky: ['#ff8a5c', '#ffb36b', '#ffe0a0'], sea: ['#e88a6b', '#9b4f7a', '#4a2f6b'], sand: '#f2b980', sandD: '#c98652', grass: '#7cab54', cloud: '#ffd2b8', deco: 'palm', sun: '#ff6b3d' },
  buzul: { name: 'Buzul', ic: '❄️', price: 600, sky: ['#9fd8f5', '#dff3ff', '#ffffff'], sea: ['#6fc3e0', '#2f86b8', '#1b5a85'], sand: '#f2fbff', sandD: '#a8d4ea', grass: '#ffffff', cloud: '#ffffff', deco: 'ice', sun: '#fff7c4' },
  gece: { name: 'Yıldızlı Gece', ic: '🌙', price: 800, sky: ['#0f1a46', '#2a3a7a', '#5a5aa0'], sea: ['#2a4f8a', '#16305e', '#0b1a3a'], sand: '#c9b48a', sandD: '#8a7650', grass: '#3f7a5a', cloud: '#5a6aa8', deco: 'palm', sun: '#fff3c4', night: true },
};

const SHOP = {
  hat: { tab: 'Şapka', items: [
    { id: 'none', name: 'Şapkasız', ic: '🚫', price: 0 },
    { id: 'bere', name: 'Kırmızı Bere', ic: '🔴', price: 0 },
    { id: 'hasir', name: 'Hasır Şapka', ic: '👒', price: 150 },
    { id: 'kaptan', name: 'Kaptan Şapkası', ic: '⚓', price: 250 },
    { id: 'parti', name: 'Parti Külahı', ic: '🥳', price: 200 },
    { id: 'kovboy', name: 'Kovboy Şapkası', ic: '🤠', price: 350 },
    { id: 'tac', name: 'Altın Taç', ic: '👑', price: 900 },
  ] },
  eyes: { tab: 'Gözlük', items: [
    { id: 'none', name: 'Gözlüksüz', ic: '🚫', price: 0 },
    { id: 'gunes', name: 'Güneş Gözlüğü', ic: '🕶️', price: 180 },
    { id: 'yuvarlak', name: 'Yuvarlak Gözlük', ic: '👓', price: 140 },
    { id: 'kalp', name: 'Kalp Gözlük', ic: '💖', price: 260 },
    { id: 'dalgic', name: 'Dalgıç Maskesi', ic: '🤿', price: 320 },
  ] },
  neck: { tab: 'Aksesuar', items: [
    { id: 'none', name: 'Yok', ic: '🚫', price: 0 },
    { id: 'simit', name: 'Can Simidi', ic: '🛟', price: 220 },
    { id: 'papyon', name: 'Papyon', ic: '🎀', price: 120 },
    { id: 'fular', name: 'Kırmızı Fular', ic: '🧣', price: 160 },
    { id: 'can', name: 'Çıngıraklı Tasma', ic: '🔔', price: 200 },
  ] },
  theme: { tab: 'Ada', items: Object.keys(THEMES).map(k => ({ id: k, name: THEMES[k].name, ic: THEMES[k].ic, price: THEMES[k].price })) },
};

const BOOST_PRICE = { sun: 60, ice: 40, crab: 80 };
