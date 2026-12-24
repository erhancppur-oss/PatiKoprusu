/* ============================================================
 * Mırmır the cat - procedural cartoon drawing with moods
 * mood: idle | worried | scared | happy | sad | wet | wink | eat
 * ============================================================ */
const FUR = '#f59a3c', FUR_D = '#d9772a', BELLY = '#fff3e0';

/**
 * Draws the cat with its feet at (x, y).
 * o: { s, dir, walk, mood, blink, tail, eq, t }
 */

function drop(c, x, y, r) { c.beginPath(); c.moveTo(x, y - r * 2); c.quadraticCurveTo(x + r * 1.2, y, x, y + r); c.quadraticCurveTo(x - r * 1.2, y, x, y - r * 2); c.fill(); }

function star(c, x, y, r) {
  c.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.closePath(); c.fill();
}

