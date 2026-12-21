# KAIRO 03 · Pixel presentation

Malik preferred the chunkier iPhone shot: stepped shop fronts, blocky wet-road reflections, and a detailed but readable red car against the rain. The desktop build rendered more world pixels and let the browser interpolate them. Checkpoint 03 makes the texture an intentional presentation choice instead of leaving it to device performance.

- World starts at 0.64 of CSS viewport resolution on phones and desktop, subject to existing height/width caps, and is upscaled with nearest-neighbor presentation. Sustained frame pressure can lower the world further to 0.56 or 0.49. No extra CRT, scanline, or palette filter.
- HUD is backed separately at up to 2× device scale with a bounded pixel budget. Labels, timer and progress stay sharp as world resolution changes.
- Route, camera projection, original artwork, handling, engine DSP, Afterimage and PB split recap remain intact. This is a separate private checkpoint; older URLs and downloadable builds remain intact.
- Chromium verification: measured world/HUD backing sizes at 1158 × 848 desktop and 390 × 844 touch; inspected matched 242 km/h screenshots and ran the full checkpoint 02 smoke suite again. No real handset or refresh-rate claim.

Run locally with the existing private assets and the prior checkpoint's instructions. The visual test expects the checkpoint under `/pixel/` on `KAIRO_ROOT`; optionally set `KAIRO_BASELINE=1` if checkpoint 02 is also served under `/recap/`. Next independent pass: prototype an optional, local PB ghost that never affects the car or clocks.
