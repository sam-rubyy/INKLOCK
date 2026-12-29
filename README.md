# INKLOCK • Style lab

A local prototype for a reactive Deadlock HUD. Open index.html in a modern browser with the panorama folder beside it. No install, network access or game changes. Click Play combo or use keys 1–8. Sound is optional and uses short synthesized impacts.

| Key | Simulated event | Base points |
| --- | --- | --- |
| 1 | Hop | 12 |
| 2 | Wall jump | 18 |
| 3 | Parry | 32 |
| 4 | Assist | 25 |
| 5 | Kill | 45 |
| 6 | Death | Reset |
| 7 | Ability cast | 8 |
| 8 | Deal 100 hero damage | 10 |

Each 50 points raises your grade from D through SSS. Score caps at 350. Each repeated discrete action in the last four events increases the score divisor by one. After 2.4 seconds of inactivity the combo ends and score drops by 22 per second. These are initial tuning values.

## Development

Run `node --test` with Node 22+ from this folder. The lab test uses a simulated DOM. It does not check rendering or audio output.

The portable engine lives in panorama/scripts/inklock.js. Call createInklock() once per player and pass monotonic milliseconds to the returned function. Supply an action only on discrete events. Identical signals within 150 ms are filtered. This heuristic can miss close multi-kills and should be replaced with event IDs where available.

## Game integration status

This is an offline simulator. No VPK or live event detection yet. The page uses browser APIs and does not run in Panorama. First validate a local-player elimination signal in a practice session, including spectator and assist negatives. Then bind the engine to a Panorama panel, verify movement signals separately and test alongside Showtime and the rage HUD. Keep unverified signals disabled.

## Combat tuning

A confirmed cast earns points even if used for mobility or defense. Pass actual damage dealt by the local player to enemy heroes as `frame(now, "damage", amount)`. Exclude creeps and blocked damage. Damage earns one point per ten HP with a 20-point burst allowance replenishing at ten points per second. Each hit refreshes the chain. A gap of 750 ms starts another damage combo step. Damage ticks do not displace actions in the variety history. One cast can earn both cast and damage points.
