/* ============================================================
 * Main loop and lifecycle
 * ============================================================ */
let lastT = performance.now();
function frame(now) {
  const rdt = (now - lastT) / 1000, dt = Math.min(0.05, rdt); lastT = now;
  if (About.on) { About.update(dt); About.draw(); }
  else {
    if (window.__hold) Game.t += dt;
    else if (Game.state !== 'pause' && !Game.adOpen) Game.update(dt);
    if (window.__iconLayer) window.__drawIcon(ctx); else Game.draw(ctx);
    if (!$('shop').classList.contains('hidden')) UI.drawPreview();
    Post.frame(now / 1000 % 1000, rdt);
  }
  requestAnimationFrame(frame);
}

window.__onPause = () => { Sfx.suspend(); if (Game.state === 'play') UI.pause(); };
window.__onResume = () => { Sfx.resume(); };
/** Android back button: returns true when the game handled it. */
window.__back = () => {
  if (NoAds.isOpen) { NoAds.close(); return true; }
  if (About.on) { About.close(); UI.menu(); return true; }
  const open = SCREENS.find(s => $(s) && !$(s).classList.contains('hidden'));
  if (Game.state === 'play') { UI.pause(); return true; }
  if (open === 'pause' || open === 'offer') { UI.resume(); return true; }
  if (open && open !== 'menu') { UI.menu(); return true; }
  return false;
};
document.addEventListener('visibilitychange', () => { if (document.hidden && Game.state === 'play') UI.pause(); });

(async function boot() {
  await Img.load(ART);
  resize();
  Post.init(cv, SEA);
  bindUI();
  UI.menu();
  requestAnimationFrame(frame);
  if (window.__stage) window.__stage();
})();
