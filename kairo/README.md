# KAIRO · Midnight Run

**Flagship direction:** One replayable time trial with a memorable night drive, not a new renderer or a portfolio-wide framework. Preserve the original road projection, wet neon skyline, detailed chase sprite, car dynamics and soundtrack. The full-3D and Arcade Edition variants are references, not production bases.

## Baseline and checkpoint 01

- GitHub main contains the studio charter and PULSE. PULSE remains unchanged and is for feedback experiments, not commercial release.
- The existing KAIRO Site source is at revision `48537cbbc51be4688b0e2288a452ca60e709a65f`. It has the original-style 3.60 km route, 12 splits, local personal bests, original Afterimage track and upgraded synthetic shifts/skid audio. The original Library build, 3D experiment and Arcade Edition are preserved.
- Checkpoint 01 isolates phone usability: independent fingers, canceled-touch cleanup, safe-area controls, a larger portrait HUD, safe pause on interruption, and local music/sound preferences. Rendering functions, handling, track and drivetrain synthesis are unchanged. The long-frame pause avoids advancing a run after a device sleep or major stall.
- Weaknesses to tackle: only one route and no visible rival/ghost, limited player guidance after a run, no device frame-time data, no verified asset ledger or Android package. The variable substep loop is not yet a basis for competitive deterministic replays.
- `index.html` and `game.js` are the checkpoint source. For local play, place the existing `car.webp`, `cover.webp` and `Afterimage.mp3` from the private test build beside them and serve this folder over localhost. Match SHA-256 in `assets.sha256`. Prototype art/audio stay off this public branch pending provenance review; the owner-only build uses the exact existing assets. The download link in the app is for the bundled offline build.
- `smoke.cjs` runs Playwright against that local URL (install Playwright and its Chromium; set `KAIRO_URL`). It covers keyboard, independent touch inputs on a phone viewport, canceled touches, pause/resume, audio preferences, a full simulated run with 12 splits, personal best, and restart.

## Roadmap and gates

| Gate | Deliverable | Exit test |
|---|---|---|
| **01: Phone baseline** | Original game with safer touch and readable portrait UI | Finish repeated runs on iOS Safari and two Android devices; verify multitouch, background/resume, short landscape and audio resumption. Target 60 FPS; log p50/p95 frame times over three runs and check heat after 10 minutes. Report per device, not a generic FPS claim. |
| **02: One-more-run loop** | Prototype an optional local PB ghost and a results view showing the two costliest splits | Same input recording produces the same finish under different render rates; ghost never affects physics; a racer can explain where they lost time and retry in one tap. Founder approves any change to handling, scoring or mode structure. |
| **03: Premium slice** | Tune drift onset/exit feedback and make curb contact brief and localized; test a level-matched engine/music mix | Compare with the preserved original. Improvements must be readable and audible without persistent shake or masking corner cues. Extract reusable input lifecycle and feedback primitives only after they prove useful in KAIRO. |
| **04: Android validation** | Compare a low-overhead wrapper against a native port on real hardware; package a signed test AAB if the wrapper meets the performance and input bar | Verify suspend/resume, offline play, input latency, audio interruptions, content and asset rights, and store/data disclosures. If the account is subject to Google's new personal account rule, plan 12 continuously opted-in closed testers for at least 14 days. |
| **05: Release decision** | Present test findings, realistic cost, price options and launch scope | No spending, public release, or creative expansion without founder approval. RONIN/NOVA/other titles remain queued behind the KAIRO quality gate. |

### Reference points, not templates

- [Horizon Chase Turbo](https://www.youtube.com/watch?v=lpJtB0wOX7o): recognizable retro art and precision controls work together. KAIRO should preserve a distinct silhouette, lighting palette and recognizable route landmarks rather than chase polygon count.
- [Hot Lap League](https://apps.apple.com/us/app/hot-lap-league/id1526090084): player ghosts make time loss visible. KAIRO already saves splits; an optional local ghost and a concise split recap are a narrower first step than online leaderboards.
- [Google Play closed testing requirements](https://support.google.com/googleplay/android-developer/answer/14151465) and [release workflow](https://support.google.com/googleplay/android-developer/answer/9859348). Recheck account-specific rules and current store requirements before release.

### First phone playtest

Start, hold Gas, then hold steering and Drift together through a bend. Lift Drift first: Gas must stay down. Switch apps while moving; wake the game and confirm it paused and does not accelerate until touched again. Race once in portrait and once in landscape. Compare the feel, not just the visuals, with the existing KAIRO build.
