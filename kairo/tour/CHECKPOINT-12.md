# KAIRO — Midnight Tour (12)
No nitro mechanics, controls, UI or script. Original Bay course remains 3.6 km with identical analytic handling and its legacy local PB and Ghost key. Harbor Run (3.0 km, industrial docklands and gentler curvature) and Moon Pass (4.2 km, forest switchbacks) have individually saved local PBs, ghost trajectories and 10/14 splits, matching location scenery in normal race and finish tracking shot. The old builds remain checkpoints. All three have solo and eight-car Rivals.

Select Street/Easy, Club/Normal, Pro/Hard or Legend/Adaptive. Fixed tiers have stable course-based speed and independent trajectories; player mistakes and wins do not alter their pace. Legend starts above Pro, can react in-race through existing slipstream/line choices, and increases permanently by a small bounded step after a completed win against Shiro (six levels). Losing never lowers the level; choose a fixed difficulty to ease the challenge. Shiro's no-draft course benchmarks:
| Route | Street | Club | Pro | Legend L1 |
| --- | ---: | ---: | ---: | ---: |
| Bay | 54.73 | 53.08 | 51.89 | 51.48 |
| Harbor | 44.90 | 43.61 | 42.68 | 42.36 |
| Moon | 64.37 | 62.36 | 60.92 | 60.44 |

Browser QA: append test-tour.js only in a local QA copy; full scripted Solo runs returned 53.944 / 42.896 / 60.016 s with 12/10/14 splits and independent ghost storage. Fixed Shiro trajectories were identical against opposed player inputs, and Legend level math was tested including win/loss and cap. Browser menu dropdowns and a real keyboard Rivals launch verified. Physics unchanged; physical phone FPS is not claimed.

Roadside prop asset checksum (private Site):
e6ed8cdcaa3cea4d06cbe154ff17eac4795a5db8d44de3665b7a46d3338e27eb  route-props.png

Full scripted Rivals runs and front-facing location finish shots also passed all three courses.
