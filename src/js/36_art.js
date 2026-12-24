/* ============================================================
 * Path-traced art (src/img, rendered with _kit): sky, islands, bridge,
 * balloons and Mırmır, assembled so every piece can still move.
 * ============================================================ */
const ART = ['tropik', 'gunbatimi', 'buzul', 'gece'].flatMap(k => ['sky_' + k, 'isl_' + k]).concat(
  ['idle', 'blink', 'happy', 'worried', 'scared', 'sad', 'wink'].map(k => 'head_' + k), ['cat_body', 'cat_foot', 'cat_tail'],
  ['bere', 'hasir', 'kaptan', 'parti', 'kovboy', 'tac'].map(k => 'hat_' + k), ['gunes', 'yuvarlak', 'kalp', 'dalgic'].map(k => 'eyes_' + k), ['simit', 'papyon', 'fular', 'can'].map(k => 'neck_' + k),
  [0, 1, 2, 3, 4, 5, 6, 7, 'gold', 'ice'].map(k => 'bal_' + k), ['plank', 'plank_gold', 'post', 'palm', 'snowman', 'igloo', 'basket', 'fish_a', 'fish_b']);
const themeKey = th => Object.keys(THEMES).find(k => THEMES[k] === th) || 'tropik';

/** Ray-marched sky; it drifts slowly and the stars twinkle. */
function drawSky(c, t, th, w, h) {
  const im = Img.get('sky_' + themeKey(th)); if (!im) { c.fillStyle = th.sky[1]; c.fillRect(0, 0, w, h); return; }
  const k = Math.max(w * 1.14 / im.width, h * 1.02 / im.height), dw = im.width * k, dh = im.height * k;
  c.drawImage(im, (w - dw) / 2 + Math.sin(t * .022) * (dw - w) * .48, -h * .01, dw, dh);
  if (th.night) for (const s of starsBg) {
    const a = .5 + .5 * Math.sin(t * 2 + s.p * 3); if (a < .3) continue;
    c.globalAlpha = a * .8; c.fillStyle = '#fff'; c.beginPath(); c.arc(s.x * w, s.y * h * .8, s.r * .6, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
}
const waveAt = (x, t) => Math.sin(x * .035 + t * 2.2) * 2.6 + Math.sin(x * .011 - t * 1.3) * 2.6 + Math.sin(x * .083 + t * 3.1) * .8;

/** Water volume: see-through at the surface, deep below. The post layer adds reflections, glints and foam. */
function drawSea(c, t, th, wy, w, h, frozen) {
  const rgb = hx => { const n = parseInt(hx.slice(1), 16); return (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255); };
  const a = frozen ? '196,236,250' : rgb(th.sea[0]), b = frozen ? '120,190,222' : rgb(th.sea[1]), d = rgb(th.sea[2]);
  const back = c.createLinearGradient(0, wy - 6, 0, wy + 60); // far water behind the front wave
  back.addColorStop(0, `rgba(${b},.55)`); back.addColorStop(1, `rgba(${b},0)`);
  const g = c.createLinearGradient(0, wy, 0, h);
  g.addColorStop(0, `rgba(${a},.50)`); g.addColorStop(.22, `rgba(${b},.78)`); g.addColorStop(1, `rgba(${d},.98)`);
  c.fillStyle = g; c.beginPath(); c.moveTo(0, h);
  for (let x = 0; x <= w + 8; x += 6) c.lineTo(x, wy + waveAt(x, t));
  c.lineTo(w, h); c.closePath(); c.fill();
  // light shafts sinking into the water
  c.save(); c.clip(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) {
    const x = ((i * .19 + .05 + Math.sin(t * .12 + i * 1.7) * .05) % 1) * w, ww = 14 + (i * 37 % 26), al = (.05 + .04 * Math.sin(t * .8 + i * 2)) * (th.night ? .5 : 1);
    const s = c.createLinearGradient(0, wy, 0, wy + (h - wy) * .85); s.addColorStop(0, `rgba(255,255,240,${al})`); s.addColorStop(1, 'rgba(255,255,240,0)');
    c.fillStyle = s; c.beginPath(); c.moveTo(x, wy); c.lineTo(x + ww, wy); c.lineTo(x + ww * 2.2 - 40, h); c.lineTo(x - 40 - ww, h); c.closePath(); c.fill();
  }
  c.restore();
  // foam lip
  for (const [lw, al, dy] of [[5, .22, 2.5], [1.8, .85, 0]]) {
    c.strokeStyle = `rgba(255,255,255,${th.night ? al * .6 : al})`; c.lineWidth = lw; c.beginPath();
    for (let x = 0; x <= w + 8; x += 6) { const y = wy + waveAt(x, t) + dy; x ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.stroke();
  }
}

function sway(c, im, x, y, w, h, a) { if (!im) return; c.save(); c.translate(x, y); c.rotate(a); c.drawImage(im, -w / 2, -h, w, h); c.restore(); }
/** Island pillar: its grass line sits at `top`, between x0 and x1. */
function drawIsland(c, x0, x1, top, bottom, th, side, t) {
  const im = Img.get('isl_' + themeKey(th)), w = x1 - x0, cx = (x0 + x1) / 2;
  const iw = w * 13 / 9.7, ih = iw * 24 / 13;                 // the grass is 9.7 of the sprite's 13 units wide
  const y0 = top - ih * (1.05 / 24) + iw * .012;
  const night = th.night ? .62 : 1;
  const dk = n => th.night ? Img.tint(n, [150, 165, 215]) : Img.get(n);
  if (th.deco === 'palm') { const s = w * (side === 'L' ? 1.45 : 1.62), px = side === 'L' ? x0 + w * .22 : x1 - w * .20; sway(c, dk('palm'), px + s * .03, top + 3, s, s * 1.04, Math.sin(t * .9 + (side === 'L' ? 0 : 1)) * .018); }
  if (im) {
    c.drawImage(im, cx - iw / 2, y0, iw, ih);
    if (y0 + ih < bottom) c.drawImage(im, 0, im.height * .8, im.width, im.height * .2, cx - iw / 2, y0 + ih - 1, iw, bottom - y0 - ih + 2);
  }
  if (th.deco !== 'palm') {
    if (side === 'L') sway(c, Img.get('snowman'), x0 + w * .24, top + 5, w * .52, w * .65, 0);
    else sway(c, Img.get('igloo'), x1 - w * .20, top + 7, w * 1.0, w * .575, 0);
  }
  if (side === 'R') drawFishBasket(c, x0 + w * .36, top + 4, t, w * .52, th);
}
function drawFishBasket(c, x, y, t, w = 44, th = null) { const im = th && th.night ? Img.tint('basket', [170, 180, 220]) : Img.get('basket'); sway(c, im, x, y + w * .03, w, w * 4.2 / 4.4, Math.sin(t * 2.2) * .02); }
function drawFish(c, x, y, s, col) { Img.at(c, col === '#ffb347' ? 'fish_a' : 'fish_b', x - s * .15, y, s * 2.75, s * 1.59); }

/** A wooden plank with a carved letter. */
const plankCut = {};
function plankSprite(gold, ratio) { // 3-slice so that wide planks keep their ends
  const im = Img.get(gold ? 'plank_gold' : 'plank'); if (!im) return null;
  const r = Math.round(clamp(ratio, .5, 3) * 10) / 10, k = gold + '_' + r; if (plankCut[k]) return plankCut[k];
  const ix = im.width * (4 - 3.9) / 8, iy = im.height * .035, iw = im.width - ix * 2, ih = im.height * .965 - iy, h = 96, w = Math.round(h * r), cv2 = document.createElement('canvas'); cv2.width = w; cv2.height = h;
  const g = cv2.getContext('2d'), e = Math.min(w / 2, ih * .30 * h / ih), es = ih * .30;
  g.drawImage(im, ix, iy, es, ih, 0, 0, e, h); g.drawImage(im, ix + iw - es, iy, es, ih, w - e, 0, e, h); const mid = w - e * 2; if (mid > 0) g.drawImage(im, ix + es, iy, Math.min(iw - es * 2, mid * ih / h), ih, e - .5, 0, mid + 1, h);
  return (plankCut[k] = cv2);
}
function drawTile(c, x, y, w, h, ch, gold, alpha = 1) {
  c.globalAlpha = alpha;
  const im = plankSprite(!!gold, w / h);
  c.fillStyle = 'rgba(20,10,0,.28)'; roundRect(c, x + 1.5, y + 3.5, w - 2, h, 3); c.fill();
  if (im) c.drawImage(im, x + .3, y, w - .6, h);
  if (ch) { // burnt in: dark letter, lit lower lip
    const fs = Math.min(h * .84, w * .84);
    c.font = `900 ${fs}px 'Trebuchet MS', Roboto, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const tx = x + w / 2, ty = y + h * .56;
    c.fillStyle = gold ? 'rgba(255,250,215,.85)' : 'rgba(255,226,180,.6)'; c.fillText(ch, tx + fs * .02, ty + fs * .055);
    c.fillStyle = gold ? '#5a2f00' : '#2a1204'; c.fillText(ch, tx, ty);
  }
  c.globalAlpha = 1;
}
/** Twisted ropes, posts and hangers. built: 0..1 progress. */
function rope(c, pts, w) {
  const path = () => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); };
  c.lineCap = 'round'; c.lineJoin = 'round';
  path(); c.strokeStyle = '#5a3a18'; c.lineWidth = w; c.stroke();
  path(); c.strokeStyle = '#c79a5c'; c.lineWidth = w * .66; c.stroke();
  c.setLineDash([w * .7, w * .75]); path(); c.strokeStyle = '#f0d3a0'; c.lineWidth = w * .42; c.stroke(); c.setLineDash([]);
}
function drawBridgeFrame(c, built) {
  const y = Lay.deckY, x0 = Lay.bx0, x1 = Lay.bx1, ex = lerp(x0, x1, built), H0 = Lay.tileH * 1.55, n = 18;
  if (built > .01) {
    const pts = [], y2 = built < 1 ? y - Lay.tileH * .5 : y - H0;
    for (let i = 0; i <= n; i++) { const k = i / n; pts.push([lerp(x0, ex, k), lerp(y - H0, y2, k) + Math.sin(k * Math.PI) * 11 * built]); }
    for (let i = 2; i < n; i += 3) { c.strokeStyle = '#7a5228'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(pts[i][0], pts[i][1]); c.lineTo(pts[i][0], y + 3); c.stroke(); }
    rope(c, pts, 4.2);
  }
  const pw = Lay.tileH * .72, ph = pw * 5 / 1.4, im = theme().night ? Img.tint('post', [170, 180, 220]) : Img.get('post');
  if (im) { c.drawImage(im, x0 - pw / 2 - 2, y + Lay.tileH * .75 - ph, pw, ph); c.drawImage(im, x1 - pw / 2 + 2, y + Lay.tileH * .75 - ph, pw, ph); }
}

/** Latex balloon with its letter. */

function drawBalloon(c, l, t, frozen) {
  const r = l.r * easeOut(l.scale); if (r < 1) return;
  const x = l.x, y = l.y, sw = Math.sin(t * 1.6 + l.ph) * .07;
  c.strokeStyle = 'rgba(250,245,235,.75)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(x, y + r * 1.2);
  c.bezierCurveTo(x + Math.sin(t * 3 + l.ph) * 5, y + r + 12, x - Math.sin(t * 2.4 + l.ph) * 6, y + r + 20, x + Math.sin(t * 2 + l.ph) * 3, y + r + 30); c.stroke();
  if (l.gold) { const gl = c.createRadialGradient(x, y, r * .5, x, y, r * 1.9); gl.addColorStop(0, 'rgba(255,225,110,.6)'); gl.addColorStop(1, 'rgba(255,225,110,0)'); c.fillStyle = gl; c.beginPath(); c.arc(x, y, r * 1.9, 0, 7); c.fill(); }
  const key = frozen ? 'ice' : l.gold ? 'gold' : Math.max(0, BALLOON_COLS.indexOf(l.col));
  c.save(); c.translate(x, y); c.rotate(sw);
  Img.at(c, frozen ? Img.tint('bal_ice', [150, 208, 246]) : 'bal_' + key, 0, r * .12, r * 2.5, r * 2.7);
  const fs = r * 1.18, ch = trUp(l.ch);
  c.font = `900 ${fs}px 'Trebuchet MS', Roboto, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.lineWidth = r * .20; c.strokeStyle = frozen ? 'rgba(10,50,95,.8)' : 'rgba(45,18,8,.55)'; c.strokeText(ch, 0, r * .10);
  c.fillStyle = '#fff'; c.fillText(ch, 0, r * .08); c.restore();
  if (l.gold) { c.fillStyle = `rgba(255,255,255,${.5 + .5 * Math.sin(t * 6 + l.ph)})`; star(c, x + r * .6, y - r * .7, r * .25); }
}

/* ---------------- Mırmır: head, body, feet and tail are separate renders ---------------- */
/** Draws the cat with its feet at (x, y). o: { s, dir, walk, mood, blink, tilt, look, eq, t } */
function drawCat(c, x, y, o) {
  const s = o.s || 1, dir = o.dir || 1, t = o.t || 0, mood = o.mood || 'idle', eq = o.eq || Save.d.equip;
  const wet = mood === 'wet', scared = mood === 'scared', happy = mood === 'happy' || mood === 'eat', sad = mood === 'sad' || wet;
  const P = (n, cx, cy, w, h) => Img.at(c, wet ? Img.tint(n, [158, 150, 158]) || n : n, cx, cy, w, h);
  const br = Math.sin(t * 2.4) * .012;
  c.save(); c.translate(x + (wet ? Math.sin(t * 60) * 1.2 : 0), y); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.24)'; c.beginPath(); c.ellipse(0, 1, 17, 3.6, 0, 0, 7); c.fill();
  // tail behind the body
  const wag = happy ? Math.sin(t * 14) * .45 : wet ? -.5 : Math.sin(t * 2.6) * .20 + Math.sin(t * 1.1) * .1, tk = scared ? 1.35 : 1;
  c.save(); c.translate(-dir * 9, -9); c.scale(-dir, 1); c.rotate(.42 + wag); c.scale(tk, 1); P('cat_tail', 4.5, -15, 30, 40); c.restore();
  // feet step under the body
  const ph = o.walk || 0, lift = o.walk ? 3.4 : 0;
  const foot = k => { const a = ph + (k > 0 ? Math.PI : 0); P('cat_foot', k * 6.8 + dir + Math.cos(a) * (o.walk ? 2.6 : 0), -3.6 - Math.max(0, Math.sin(a)) * lift, 17, 11); };
  c.save(); c.translate(0, -2 - (o.walk ? Math.abs(Math.sin(ph)) * .8 : 0)); c.scale(1 - br * .6, 1 + br); P('cat_body', 0, -17, 50, 44); c.restore();
  foot(-1); foot(1);
  if (eq.neck && eq.neck !== 'none') P('neck_' + eq.neck, 0, -25, 50, 30);
  // head
  const hy = -46 + (happy ? Math.sin(t * 10) * 1.2 : Math.sin(t * 2.4 - .6) * .4), lk = o.look || { x: 0, y: 0 };
  c.save(); c.translate(dir * 1.2 + lk.x * .8, hy + lk.y * .5); c.rotate((o.tilt || 0) + (sad ? .08 * dir : Math.sin(t * .9) * .025) + lk.x * .03 * (o.look ? 1 : 0));
  const face = happy ? 'happy' : scared ? 'scared' : sad ? 'sad' : mood === 'wink' ? 'wink' : mood === 'worried' ? 'worried' : o.blink ? 'blink' : 'idle';
  P('head_' + (o.blink && mood === 'worried' ? 'blink' : face), 0, -2.5, 70, 60);
  if (eq.eyes && eq.eyes !== 'none') P('eyes_' + eq.eyes, 0, -1.2, eq.eyes === 'dalgic' ? 56 : 51, eq.eyes === 'dalgic' ? 28 : 25.5);
  if (eq.hat && eq.hat !== 'none') P('hat_' + eq.hat, 0, -24, 70, 52);
  if (mood === 'wink') { c.fillStyle = '#ffd84a'; star(c, 22, -13, 4.5); }
  c.restore();
  if (mood === 'worried' || scared) { const k = (t * 1.5) % 1; waterDrop(c, 23, -58 + k * 14, 3.2, 1 - k); }
  if (wet) for (let i = 0; i < 4; i++) { const k = (t * 1.2 + i * .27) % 1; waterDrop(c, -16 + i * 10.5, -24 + k * 24, 2.4, 1 - k); }
  c.restore();
}
function waterDrop(c, x, y, r, a = 1) {
  c.globalAlpha = a; const g = c.createRadialGradient(x - r * .3, y - r * .2, r * .1, x, y, r * 1.6); g.addColorStop(0, '#ffffff'); g.addColorStop(.35, '#b8ecff'); g.addColorStop(1, '#3a9fd8'); c.fillStyle = g; drop(c, x, y, r);
  c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(x - r * .35, y - r * .1, r * .28, 0, 7); c.fill(); c.globalAlpha = 1;
}

/* ---------------- post layer: real water ---------------- */
const SEA = {
  bloom: .24, thr: .80, sat: 1.10, vig: .20, grain: .012,
  // P0: surface y (0 bottom..1 top), on, frozen, aspect(h/w)   P1: deep colour, night
  glsl: `
float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float surf(float x){float X=x*P[2].x,t0=P[2].z;return P[0].x-(sin(X*.035+t0*2.2)*2.6+sin(X*.011-t0*1.3)*2.6+sin(X*.083+t0*3.1)*.8)/P[2].y;}
vec2 warp(vec2 u){float d=surf(u.x)-u.y;if(P[0].y<.5||d<0.||P[0].z>.5)return u;float k=smoothstep(0.,.04,d)*(1.-smoothstep(.1,.5,d)*.5);
 u.x+=(n2(vec2(u.x*16.,u.y*30.*P[0].w-t*1.6))-.5)*.022*k;u.y+=(n2(vec2(u.x*14.+7.,u.y*26.*P[0].w+t*1.2))-.5)*.010*k;return u;}
vec3 light(vec2 u,vec3 c){if(P[0].y<.5)return c;float s=surf(u.x),d=s-u.y;
 if(d<0.){return c+vec3(.10,.13,.14)*smoothstep(-.05,0.,d)*n2(vec2(u.x*9.+t*.5,t*.7))*(1.-P[1].w*.6);}
 float D=d*P[0].w;                                   // depth in widths
 float per=1./(D*3.+.16);                            // ripples widen towards the viewer
 vec2 q=vec2((u.x-.5)*per*2.2+t*.10,per*3.4+t*.55);
 float a=n2(q*3.),b=n2(q*7.+4.),e=n2(vec2(q.x*3.+.35,q.y*3.)),w=(a*.65+b*.35)-.5;
 float fr=mix(.62,.16,smoothstep(0.,.34,D));          // grazing light near the horizon line
 vec2 m=vec2(u.x+w*.10*(.3+D*2.),s+d*1.15+w*.07+.004);
 vec3 r=min(texture2D(T,clamp(m,.002,.998)).rgb,vec3(.86));
 if(P[0].z>.5){c=mix(c,r,.30);c+=vec3(.16,.22,.26)*smoothstep(.62,.7,n2(u*vec2(18.,18.*P[0].w)))*.5;return c;}
 c=mix(c,r,fr);
 float gl=smoothstep(.74,.92,a*.6+b*.5+max(0.,a-e)*1.4)*smoothstep(.5,.02,D);c+=mix(vec3(1.,.97,.86),vec3(.6,.72,1.),P[1].w)*gl*(.75-.35*P[1].w);
 float ca=1.-abs(n2(u*vec2(22.,22.*P[0].w)+t*vec2(.5,.35))-n2(u*vec2(22.,22.*P[0].w)-t*vec2(.4,.3)+9.));c+=vec3(.55,.8,.75)*pow(ca,14.)*.16*smoothstep(.02,.2,D)*(1.-P[1].w*.6);
 float fo=smoothstep(.022,.0,D)*smoothstep(.42,.62,n2(vec2(u.x*46.+t*.8,t*1.3))+.25*n2(vec2(u.x*150.,t*2.)));c=mix(c,vec3(1.),fo*.7);
 return c;}
`,
  params(P) {
    const th = theme(); P[0] = 1 - waterY(Game.waterShown) / H; P[1] = About.on ? 0 : 1; P[2] = Game.freeze > 0 && Game.state === 'play' ? 1 : 0; P[3] = H / W;
    P[7] = th.night ? 1 : 0; P[8] = W; P[9] = H; P[10] = Game.t;
  },
};
