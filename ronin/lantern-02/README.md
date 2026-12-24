# RONIN — Lantern Duel 02: Motion Study
Separate reversible private playtest checkpoint based on lantern-01. Preserve the snowy courtyard byte-for-byte, original eight action sprites, controls, damage, hit ranges, cooldowns, scores and best-score storage.

* Expanded atlas: 16 frames total; three gait frames and a transition/raised-guard frame per character. Both walk sequences are driven by actual displacement rather than vertical bobbing, with ground-locked feet, backward sequence and a brief settle step. Idle uses subtle one-pixel ground-anchored breathing.
* Rival raises the blade through an intermediate guard before the existing overhead tell, still a 0.60s attack at the same gameplay time. Parry remains immediate, 0.21s valid. The counter window stays 0.86s. Added presentation-only slash and stagger recovery. End pose settles without changing the outcome.
* No new audio; same single duel. No art or media binaries committed publicly.

Chrome preview passed: original early/timely/late timing checks at 30, 60 and 120 Hz; +100 parry, +140 counter, duel win; three walking poses each, stop/settle, wind-up, slash and stagger transitions, valid 16 sprite crops. Normal game entry, keyboard movement and Escape pause checked. Physical device performance and subjective animation feel not yet verified.

Private assets SHA-256:
e5cb3dbe81b92f356dea677c08d2ad8b5e48f2e94b14c85421f5d34a268ca99c  courtyard.webp
61a6dfead480046fe9e02763f70cbb22e36794bdeb96750dbc0b95b97e43a220  fighters.png
