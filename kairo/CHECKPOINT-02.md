# KAIRO 02 · Split Recap

Checkpoint 01 remains intact. This revision preserves the road renderer, art, handling, route, music and drivetrain. Existing personal bests and their splits still use the same local record key. Hosted checkpoints share an origin, so they can reuse that record on the same browser.

- The result card shows up to two 300 m sectors that lost the most time compared with the previous personal best. Compare sector durations, not cumulative gaps. Compare against the old PB even on a new record. If there is no PB, the run becomes the baseline; if no sector is slower by a displayable amount, no loss is invented.
- An optional, local frame report is available at the bottom of the result. It reports integer-ms rAF interval percentiles, fraction above 25 ms, render scale, orientation, pauses, and stalls. It does not collect device IDs, connect to telemetry, report input latency, or prove presented FPS.
- The smoke test exercises a simulated full race, legacy PB compatibility, sector arithmetic and ordering, first finish, a new PB still comparing against the old one, portrait multitouch, a Drift-only release through the runtime pointer handler with Gas and Steer still held, all-touch cancel, and short landscape report overflow.

## Next quality gate

Measure on physical iOS Safari and representative Android devices before calling the mobile baseline 60 FPS. A later optional PB ghost should replay recorded positions, never collide, and not require changing the current handling. A deterministic physics change would be its own A/B.

## Run locally

Put the existing private build's `car.webp`, `cover.webp` and `Afterimage.mp3` beside `index.html` and `game.js`. Verify art/audio against `assets.sha256` from checkpoint 01. Serve the directory on localhost. Run the smoke test with Playwright and Chromium available and `KAIRO_URL` set to the served route. The maintainer's private build also contains a self-contained offline HTML.
