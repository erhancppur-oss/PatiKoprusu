/* ============================================================
 * AdManager - JS side of monetisation.
 * Android: talks to the native AdMob bridge (window.Android).
 * Desktop browser: a mock that logs and runs the callbacks.
 * Rules (decided here, capped again natively):
 *  - Rewarded: "Save me" (once per level), free booster, 2x fish
 *  - Interstitial: never in the first 3 levels; after every 3rd win
 *    or after 2 losses in a row; at most one per 90 s (native)
 *  - Banner: only on menu screens, never during play (no mis-taps)
 * ============================================================ */
const AdManager = (() => {
  const native = !!(window.Android && Android.showRewarded);
  let rewardCb = null, interCb = null;
  window.__onReward = ok => { const cb = rewardCb; rewardCb = null; if (cb) cb(!!ok); };
  window.__onLevelEndDone = () => { const cb = interCb; interCb = null; if (cb) cb(); };
  return {
    native,
    rewardedReady() {
      if (native) { try { return Android.rewardedReady(); } catch (e) { return false; } }
      return true;
    },
    showRewarded(placement, cb) {
      console.log('[AdManager] rewarded:', placement);
      Game.adOpen = true;
      const done = ok => { Game.adOpen = false; cb(ok); };
      if (native) { rewardCb = done; Android.showRewarded(); return; }
      setTimeout(() => { console.log('[AdManager] mock reward granted:', placement); done(true); }, 700);
    },
    /** Maybe shows an interstitial (between screens), then cb(). */
    interstitial(why, cb) {
      console.log('[AdManager] interstitial due:', why);
      if (native) { interCb = cb; Android.levelEnd(Save.d.played); return; }
      cb();
    },
    banner(on) { if (native && Android.setBanner) Android.setBanner(on); else console.log('[AdManager] banner', on ? 'on' : 'off'); },
    privacyRequired() { try { return native && Android.privacyRequired(); } catch (e) { return false; } },
    showPrivacy() { if (native) Android.showPrivacy(); },
  };
})();
