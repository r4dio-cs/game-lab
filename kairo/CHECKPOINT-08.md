# KAIRO 08 · Finish Line

- Once overtaken, Shiro can tuck into the player's slipstream within 35 m with enough lateral alignment. The draft builds and decays gradually, is announced in the HUD, adds up to 1.8 m/s to his straight-line target, and cannot exceed the existing 78.4 m/s limit. It has no effect in tight corners or at an arbitrary large gap. His speed profile still comes from the locked tier and the course. Nothing changes player grip or the wall penalty.
- Rival place is the largest readout at the top of the race HUD on phone and desktop. The timer and Shiro gap are still visible and passing feedback remains independent.
- Rivals finishes cut to a roughly three-second reverse camera. It uses the actual positions and order of trailing cars at the finish, then animates a short visual coast. Cars that already crossed aren't shown. Results opens automatically or via the button, Enter or Escape. Reduced Motion uses a shorter still. The race clock, rank, and records freeze before the shot. Solo finishes go straight to their usual results.

Chromium QA: a clean run could still win after a lead change; injecting two real wall-contact penalties after the pass let Shiro retake first. Checked trailing snapshots, actual drawn headlights with at least one car in frame, keyboard skip, timed completion and touch skip in a reduced-motion viewport, and the original solo finish/PB time. Real device performance remains unverified.

Serve source with the same private assets and the new `finish-shot.js`. Use `smoke-finishline.cjs` with a local `KAIRO_URL`. Older checkpoints are untouched.
