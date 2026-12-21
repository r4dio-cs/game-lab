# KAIRO 04 · Bay Route Rivals

Keep the approved low-resolution night scene and crisp HUD. The new mode is a 3.60 km race against four local AI cars. Rival car sprites use a separately reduced pixel grid and distinct liveries, preserving the player's red chase sprite. No assets were downloaded or replaced.

- Choose **Race Rivals** or **Solo Time Trial** from the start screen. The new race has a live position and a result with place, clean passes, threaded gaps, and contact count. Local solo personal bests and split comparisons remain independent.
- The opening cyan/gold pair runs side by side so an attentive player can pass between them. Two clean overtakes on opposite sides within a short time and distance window show **Thread the Needle** and play a short arcade cue. A close single pass has its own quieter cue. A valid pass does not grant speed or affect scoring beyond the passing report.
- Contact takes a little speed off; the short penalty is isolated to Rivals. Contacts suppress a threading award. Each rival can count once. A wide overtake still gains position but is not scored as a close call.
- AI uses continuous longitudinal speed, gentle movement about a racing lane, and finish-time order. This is a first pass, not adaptive or competitive multiplayer AI.
- No change to the solo driving formulas, collision boundaries, renderer, music or engine DSP. Older checkpoints are unchanged. No commercial release.

## Local source

Serve `index.html`, `game.js` and `rival-race.js` beside the original private asset files listed in `assets.sha256`. The private build also includes a self-contained HTML. `smoke-rivals.cjs` tests the full race, natural threading, positive and negative gap cases, ranking, time-trial record isolation and mobile drawing. Set `KAIRO_URL` to the locally served playtest. The checkpoint 02 smoke test can be run against Solo Time Trial to check regression.
