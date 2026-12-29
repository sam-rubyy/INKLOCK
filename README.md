# INKLOCK • Style lab

A local prototype for a reactive Deadlock HUD. Open index.html in a modern browser with samples.js and the panorama folder beside it. No install, network access or game changes. Click Play combo or use keys 1–8. Open Sound check to preview 13 event cues and adjust volume. Sound starts muted. See [audio credits](AUDIO.md).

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

## Movement practice

[Open the lab](https://sam-rubyy.github.io/INKLOCK/). Press D for dash jump (420 ms), A or F for left or right wall (320 ms), or S for slide hop (510 ms). Press Space or tap Jump when the marker crosses the band. The targets are experimental simulator values, not measured Deadlock windows. Negative offsets mean early, positive mean late.

Within 20 ms earns PERFECT. Within 65 ms earns CLEAN. Both count toward your streak and award the normal style event (dash 16, wall 18, hop 12). Early, late or missed attempts break only the practice streak. Arrows point away from the wall. Loop repeats the selected drill after 900 ms. Press 6 to reset. Switching tabs cancels practice. The numbered buttons still simulate events directly.

Run `node build.js` to produce a self-contained _site/index.html with matching UI and engine. Serve _site over HTTP and open smoke.html for a deterministic browser check of Dash, Jump, wall timing and reset.
