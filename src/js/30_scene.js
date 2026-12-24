/* ============================================================
 * Scene: sky, clouds, sea, islands, bridge tiles
 * ============================================================ */
const Lay = { ctrlH: 130, seaTop: 0, deckY: 0, water0Y: 0, islW: 90, bx0: 0, bx1: 0, tileH: 22 };

function layout() {
  const c = $('controls'), mb = $('menuBottom');
  Lay.ctrlH = (c && !c.classList.contains('hidden')) ? c.offsetHeight : 0;
  if (typeof Game !== 'undefined' && Game.state === 'menu' && mb) Lay.ctrlH = mb.offsetHeight + 40;
  const bottom = H - Lay.ctrlH;
  const seaZone = clamp(H * 0.3, 170, 270);
  Lay.seaTop = bottom - seaZone;
  Lay.deckY = Lay.seaTop + seaZone * 0.3;
  Lay.water0Y = Lay.seaTop + seaZone * 0.8;
  Lay.islW = clamp(W * 0.19, 66, 130);
  Lay.bx0 = Lay.islW - 6; Lay.bx1 = W - Lay.islW + 6;
  Lay.tileH = clamp(W * 0.055, 18, 28);
}
resizeHooks.push(layout);

const starsBg = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random() * 0.6, r: rand(0.5, 1.7), p: rand(0, 6) }));

function theme() { return THEMES[Save.d.equip.theme] || THEMES.tropik; }


/** Water surface y for a level value 0..1 (1 = at the deck: Mırmır is wet). */
function waterY(level) { return lerp(Lay.water0Y, Lay.deckY + 2, level); }




function roundRect(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

