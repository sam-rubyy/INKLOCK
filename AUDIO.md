# Style Lab audio

All ten effects are by Kenney and released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). No external requests are made at playback.

* [Interface Sounds](https://kenney.nl/assets/interface-sounds) from [Calinou's WAV conversion](https://github.com/Calinou/kenney-interface-sounds/tree/master/addons/kenney_interface_sounds) ([license](https://github.com/Calinou/kenney-interface-sounds/blob/master/LICENSE.txt)). Source WAVs are scratch_001, tick_001, bong_001, pluck_001, click_001, confirmation_001, error_002, maximize_006 and select_002.
* [RPG Audio](https://kenney.nl/assets/rpg-audio) cloth2 via [miss.ogg](https://github.com/jarlah/dungeon-haskell/blob/HEAD/assets/sfx/miss.ogg) ([credits](https://github.com/jarlah/dungeon-haskell/blob/HEAD/assets/CREDITS.md)).

The bank in samples.js uses base64 mono signed 16-bit little-endian PCM at 24 kHz. Processing included trimming silence, short edge fades and level adjustment. The browser changes playback rate and gain per event. Wall sounds pan toward the rebound. Damage ticks are throttled to one sound per 120 ms. Rank-up plays on crossing a grade. The audition panel plays isolated examples without changing style points.
