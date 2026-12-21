# KAIRO 05 · Bay Route Showdown

An eight-car grid (seven AI rivals plus the player), up from five. The opening cyan and gold cars still leave the original threading opportunity. Crimson and Cobalt add staggered positions and pace tiers. Shiro, the silver car, runs a faster fixed line near the middle, with an in-world name plate and a finish-gap comparison.

Shiro does not react to the player's speed or gain a hidden boost. The isolated race simulation clocks Shiro at 53.102 s. Using standard steering and throttle in a deterministic browser fixture, a cautious line finished 3rd at 54.648 s and still threaded the opening pack; a cleaner anticipatory line finished 1st at 50.536 s with no contact. Those are QA runs, not player records or phone FPS results. Fixed launch, speed and lane curves keep the benchmark repeatable for iteration.

The solo 3.60 km time trial, split recap, original handling, music and pixel presentation remain available. Rival finishes never write the solo PB. Prior checkpoints remain intact.

To run the smoke suite, serve `index.html`, `game.js` and `rival-race.js` with the existing private assets and set `KAIRO_URL` to that route. `smoke-showdown.cjs` tests seven opponents, a loss and a clean win against Shiro, the threading mechanic, collision gating, rank, and mobile mode selection. The existing solo smoke suite checks mode isolation and finish/PB behavior.
