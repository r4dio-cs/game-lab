# RONIN — Lantern Duel 01
Separate art/gameplay checkpoint, not a commercial release. Original mockup's 0.60 second tell, 0.21 second parry window, 0.37 second parry cooldown, 0.86 second counter opening, 0.27 second slash cooldown, hit ranges, score and health are retained. The previous 6-rival loop is reduced to one two-health rival for review. Pixel stage plate and two distinct 4-pose sprite sets derived from the approved art-direction frame. 384×216 world, nearest-neighbor scaling, native crisp HTML HUD. Snow and contact sparks; no new soundtrack or audio in this visual pass. Keyboard and pointer inputs with pause on focus loss. Best score uses its own local storage key. 
QA: instrumented Chrome test page reused the actual duel update at 30/60/120 Hz; early and late parries lose one health, timely parry scores 100 and opens rival, counter adds 140 and damages rival, second hit wins. Live browser launch, keyboard movement and pause verified. QA script is not served in the deployed playtest. No physical-phone claim.

## Asset checksums (private playtest)

e5cb3dbe81b92f356dea677c08d2ad8b5e48f2e94b14c85421f5d34a268ca99c  courtyard.webp
5fa992135d230d5cacf0d0722c8b820fda76d70d7a6a1547151b1fb50bd2f225  fighters.png
