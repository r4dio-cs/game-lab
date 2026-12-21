# KAIRO 09 · Hero Finish

Replaces the reverse crowd shot in this checkpoint with a low front-facing tracking camera. It travels ahead of the player's red car as the car visibly coasts forward through the finish, with a slight push-in, cool headlights on wet asphalt, and any trailing cars in the background. A dedicated front sprite was made using the existing rear and cover art as references. The position and skip button stay low in the frame rather than competing with the car. Reduced Motion keeps a brief still instead of a moving shot.

Only the finish presentation changed. The eight-car race, Shiro's pace and slipstream, split records and the prominent position HUD are preserved. The older Rear View checkpoint is still separately accessible. The scene has no effect on rank, clock, records or physics.

The front sprite stays in the owner-private build alongside the original media. Its digest is in `hero-front.sha256`; use it alongside the original assets listed in `assets.sha256`. Run `smoke-hero.cjs` against a served checkpoint to verify that the camera stays ahead while the hero keeps progressing, the full-sized front sprite loads, desktop and reduced-motion mobile can skip, and solo results remain unchanged.
