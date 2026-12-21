# KAIRO 06 · Adaptive Shiro

Shiro can change his line during a race, not his speed cap. If the player is still 22–42 m behind at the approach to a distinct bend and the inside is clear, Shiro commits to a gradual inside move. He doesn't mirror the player or switch sides once the pass is close. When the encounter ends, he can reset for the next corner. The pace curve and launch are independent of the player's position.

Difficulty is decided at the start. Five pace tiers run roughly 54.75, 53.10, 51.81, 51.52 and 51.31 seconds on this route. The first race uses Club unless an existing solo best below 51.8 seeds Pro. A win advances the next race; a clean win by more than about 1.1 s can move two tiers. Two losses of more than 1.8 s ease one tier; narrow losses hold the pace. Quitting doesn't change difficulty. The menu shows the current tier and the finish shows the next one.

The profile is browser-local and separate from solo records. The prior fixed-pace Showdown is still playable. Seven bots, the cyan/gold threading opportunity, original handling, pixel rendering and audio are kept.

Serve this folder with the private assets from the checkpoint package. Run `smoke-adaptive.cjs` with `KAIRO_URL` set to the served path. It checks fixed longitudinal pace under opposite defensive choices, line locking, promotion/demotion, tier persistence across reload, rank and solo record isolation. Physical-phone frame pacing still needs separate validation.
