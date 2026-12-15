# When the Mountain Calls — The ASCII Roguelike

[![make.fun bounty](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
![rank](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/arayautis/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/rank.svg)
![reward](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/arayautis/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/reward.svg)
![regions](https://img.shields.io/badge/regions-9%20connected-green)
![license](https://img.shields.io/badge/license-MIT-blue)

An original desktop-browser ASCII roguelike. Each seed builds a mountain pass
of **nine connected regions** and deals exactly one quest — recover the Sun
Relic, break the pass curse, or drive out the Alpha Beast. A carved clue stone
in Region 2 always tells the truth. Gear found early gates danger later
(Rope→cliff, Lantern→cave, Crampons→ice, Silver Spear→beast, Ward→curse,
Sun Key→shrine). Finish the quest and the pass changes for the walk home:
night, an avalanche-sealed gate, flooded terraces and Return Revenants.
Death ends the run and reports its outcome.

Ordinary encounters are the game: strike, brace against a telegraphed troll
slam, throw a rock, eat a ration mid-fight, shove a foe into river/ice/scree,
dash out of a flank, or take the high ground — every turn is a choice with a
visible price.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Keys: WASD/arrows/click move · 1 strike · 2 brace · 3 throw rock · 4 eat ·
5 shove · F+direction dash · G summit bell · . wait · H help ·
Shift+R new seed · Shift+N type a seed · M mute. `?seed=42` shares a mountain.

## Structure

- `game/src/rng.js` — seeded RNG (a seed rebuilds the identical pass)
- `game/src/data.js` — regions, gear, beasts, quests, inscriptions, credits
- `game/src/engine.js` — turn engine: generation, AI, tactical verbs, return
- `game/src/render.js` — canvas map + quest/clue/gear panel, legible shrunk
- `game/src/audio.js` — WebAudio synth, no assets
- `game/src/main.js` — input and screenshot staging
- `main.ts` — hand-in: copies `game/` + `screenshots/`, writes `dossier.json`

Art: original ASCII glyphs drawn in code for this game — no external asset
pack. Design & code: quiet-heron-97. MIT licensed.
