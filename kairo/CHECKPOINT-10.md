# KAIRO 10 — Nitro Trial

Private comparative build from 09 Hero Finish. Rivals only. Thread two opponents on opposite sides inside the existing clean-pass window to earn one charge for the race; no refill. Shift or the touch Nitro button fires it at 90 km/h or above. A 1.2-second pulse adds about 4.58 m on identical unobstructed inputs; braking, a wall hit, or contact cuts it short. A gust-like audio cue and cyan exhaust communicate activation without extra camera motion.

Shiro has two small route-based corner-exit accelerations (near 0.81 and 3.09 km), with no rank-based increase and no changes to the other six opponents. Trial difficulty seeds from the old profile and is stored separately thereafter. Solo handling, race length, music, finish shot, and PB schema are preserved.

Run `node test-nitro.cjs` from the checkpoint workspace; if using the GitHub source layout, run from the `kairo/` directory. Test fixtures load production simulation with a minimal DOM stub: threaded pass charges once; keyboard and touch handlers give 4.58 m extra; brake cancels; a clean Club run wins without firing (52.520 s); two wall hits let Shiro retake the lead (53.776 s); a controlled close finish flips second to first; same scripted solo completes at 53.944 s with all twelve splits. Separately, Chrome preview opens the Rivals race and confirms Shift cannot fire before earning a charge. No physical-phone testing or claims about final balance.
## Media checksums (unchanged from Hero Finish)

\`\`\`
e8da15e3550ce6b7730f31a8a4bab3880cf1991e698bf113fcaf01cfede14f48  car.webp
434ac63466b0db7668c7d888a1a7e77c87fbfc51a099071462edda3ed7a598ce  cover.webp
e181cdce5b3ce35d796b83fa8407c52c5a17008841def2f4db22680b69b974cc  Afterimage.mp3
f32f97a53c84ff1a37d2324b8145bdc8c7979a60582e4b8635c08a7109ac4510  hero-front.png
\`\`\`
