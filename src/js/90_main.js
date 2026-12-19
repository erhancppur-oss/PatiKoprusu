/* ============================================================
 * Main loop and lifecycle
 * ============================================================ */
let lastT = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
  if (About.on) { About.update(dt); About.draw(); }
  else {
    if (window.__hold) Game.t += dt;
    else if (Game.state !== 'pause' && !Game.adOpen) Game.update(dt);
    if (window.__iconLayer) window.__drawIcon(ctx); else Game.draw(ctx);
    if (!$('shop').classList.contains('hidden')) UI.drawPreview();
  }
  requestAnimationFrame(frame);
}

window.__onPause = () => { if (Game.state === 'play') UI.pause(); };
window.__onResume = () => { };
/** Android back button: returns true when the game handled it. */
window.__back = () => {
  if (About.on) { About.close(); UI.menu(); return true; }
  const open = SCREENS.find(s => $(s) && !$(s).classList.contains('hidden'));
  if (Game.state === 'play') { UI.pause(); return true; }
  if (open === 'pause' || open === 'offer') { UI.resume(); return true; }
  if (open && open !== 'menu') { UI.menu(); return true; }
  return false;
};
document.addEventListener('visibilitychange', () => { if (document.hidden && Game.state === 'play') UI.pause(); });

resize();
bindUI();
UI.menu();
requestAnimationFrame(frame);
