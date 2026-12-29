# INKLOCK • Style lab

A local prototype for a reactive Deadlock HUD. Open index.html in a modern browser with the panorama folder beside it. No install, network access or game changes. Click Play combo or use keys 1–6. Sound is optional and uses short synthesized impacts.

| Key | Simulated event | Base points |
| --- | --- | --- |
| 1 | Hop | 12 |
| 2 | Wall jump | 18 |
| 3 | Parry | 32 |
| 4 | Assist | 25 |
| 5 | Kill | 45 |
| 6 | Death | Reset |

Each 50 points raises your grade from D through SSS. Score caps at 350. Each repeated action in the last four events increases the score divisor by one. After 2.4 seconds of inactivity the combo ends and score drops by 22 per second. These are initial tuning values.

## Development

Run `node --test` with Node 22+ from this folder. The lab test uses a simulated DOM. It does not check rendering or audio output.

The portable engine lives in panorama/scripts/inklock.js. Call createInklock() once per player and pass monotonic milliseconds to the returned function. Supply an action only on discrete events. Identical signals within 150 ms are filtered. This heuristic can miss close multi-kills and should be replaced with event IDs where available.

## Game integration status

This is an offline simulator. No VPK or live event detection yet. The page uses browser APIs and does not run in Panorama. First validate a local-player elimination signal in a practice session, including spectator and assist negatives. Then bind the engine to a Panorama panel, verify movement signals separately and test alongside Showtime and the rage HUD. Keep unverified signals disabled.
