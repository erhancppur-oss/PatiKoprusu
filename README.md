# Pati Köprüsü: Kelime Oyunu

Turkish word game for Android (package `com.maximasoft.patikoprusu`, by Maximasoft). Letter balloons fall from the sky; tap letters to build a word (3+ letters) and confirm. Each word's letters become wooden tiles of the bridge, and Mırmır the cat hops forward. Letters that fall into the sea raise the water; if it reaches Mırmır's paws, the level is lost.

- Single-file HTML5 Canvas game (`src/js/*.js` + `src/template.html` → `python tools/build.py`) in an Android WebView.
- Dictionary `src/data/words.json` (~13 200 words, made by `tools/make_words.py`): TDK lemma list ∩ OpenSubtitles frequency list + common suffixed forms, profanity filtered. `seeds` = frequent words hidden in the letter stream so a word is always possible.
- Extras: 5+ letter words lower the water, golden letters (+2 tiles), combos, new-word bonus, boosters (Sun / Freeze / Crab), daily reward, cosmetics (hats, glasses, accessories, island themes), stars per level.
- Ads (`src/js/50_ads.js`, `AdManager.java`): rewarded (save me, free booster, 2x fish); interstitial never in the first 3 levels, then after every 3rd win or 2 losses in a row (≥90 s apart); banner only on menus.
- About screen: Mırmır walks across and the letters of MAXIMASOFT appear under its paws.

```
src/js/00_core.js     canvas, helpers, Turkish casing, dictionary, save
src/js/10_audio.js    procedural sounds, meow/purr, ukulele+marimba loop
src/js/20_levels.js   level curve, themes, shop catalogue
src/js/30_scene.js    sky, sea, islands, bridge tiles
src/js/35_cat.js      Mırmır drawing + moods + accessories
src/js/40_letters.js  falling balloons, seeded spawning
src/js/45_fx.js       particles, texts, flying tiles, shake
src/js/60_game.js     rules
src/js/70_ui.js       screens, shop, wiring
src/js/80_about.js    About animation
src/js/95_shots.js    store-art staging (#shot=... only)
tools/shoot.sh        headless Edge captures → store/raw; make_icon.py, make_store_art.py
```

Build: `python tools/build.py`, then `gradlew bundleRelease` (JAVA_HOME = Android Studio jbr).

Privacy policy: https://erhancppur-oss.github.io/PatiKoprusu/privacy.html
