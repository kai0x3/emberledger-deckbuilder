# Emberledger: The Ashen Ascent

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/kai0x3/emberledger-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/kai0x3/emberledger-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder that plays offline in a desktop browser,
built for the make.fun bounty
[Make the best roguelike deckbuilder game](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

The flood took the lighthouse-archive floor by floor. You are its last keeper.
Tear pages from the burning ledger and play them as cards against the
ink-wraiths, read each enemy's intent before it strikes, and choose your road
up a branching map of fifteen floors — battles, elites guarding relics,
hearths, a drowned pedlar, strange pages, relic caches — to face the
Drowned Keeper at the top.

## What's inside

- **A full run**: 15-floor branching map, seeded so every climb differs and
  every seed replays the same tower.
- **34 ledger-page cards** in four rarities — attacks, skills, and powers,
  all upgradeable — built around Burn, Vulnerable, Weak, Block, and Strength
  synergies (Pyre Lance feeds on Burn; Ledger Slam turns Block into damage).
- **13 ink-wraiths** with readable intents, two elites, and a boss, each
  drawn in code; no image or audio files anywhere.
- **12 relics**, card rewards after every battle, a shop with card removal,
  rest sites that heal or sharpen, and six story events with real choices.
- **Feel**: fanned hand with hover lift, targeted-attack reticles, floating
  damage numbers, generated WebAudio (paper tears, bell tolls), keyboard
  play (1–9, E, Esc, D, H, M), and a deck viewer.

## Play it

Serve the `game/` folder with any static server, or from this repo:

```sh
node serve.ts        # then open http://localhost:8080
```

No build step, no network requests: `game/index.html` and its ES modules are
the whole game.

## Source layout

One job per file under `game/src/`:

- `main.js` — run state, screens, input, screenshot staging
- `combat.js` — turns, energy, intents, statuses (pure state)
- `cards.js` — the 34-card pool as data
- `enemies.js` — wraith stats and intent patterns
- `map.js` — the 15-floor branching ascent
- `content.js` — relics and story events
- `render.js` — every screen, plus the clickable-region list
- `art.js` — all characters and scenery, drawn in code
- `audio.js` — generated WebAudio effects
- `rng.js` — seeded randomness

`main.ts` hands the game in: it copies `game/` and `screenshots/` to the
output directory and writes `dossier.json` with the vendored make.fun
library (`vendor/makefun-game.ts`, unchanged from the kit).

MIT licensed; see `LICENSE`.
