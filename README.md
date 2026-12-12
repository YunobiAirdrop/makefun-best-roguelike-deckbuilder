# makefun-best-roguelike-deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/YunobiAirdrop/makefun-best-roguelike-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/YunobiAirdrop/makefun-best-roguelike-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

An entry for the [Make the best roguelike deckbuilder game bounty on make.fun](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

## Brineclock Garden — 36 cards, 14 foes, 15 floors, 12 relics, 1 Drowned Bell

Wren the tide gardener climbs a drowned clockwork garden in three acts —
the Brine Steps, the Glasshouse, the Bell Deep — to silence the Drowned Bell
on floor 15. Every foe telegraphs its intent (⚔ 12 First Toll, 🛡 16 Bronze
Skin, ∴ Salt 3), so every turn is a plan: spend 3 Energy, draw 5, decide
what the tide takes.

Named systems that interlock:

- **Salt** — poison that crusts and ticks every turn; Salt Harvest cashes
  in every stack on the field at once, Salt Cathedral makes it tick twice.
- **Exhaust engines** — Ebb, Seed Pouch and Compost Heap burn cards for
  tempo; the Tidal Engine pays you back a card and an Energy per burn.
- **Might + multi-hit** — Brass Shears, Floodgate and the five-hit Glass
  Storm turn every point of Might into 2, 3 or 5 extra damage.
- **The road** — a branching map of fights, elites (relic drops), rests
  (heal 30% or upgrade), the Barnacle Bazaar (buy cards/relics, prune your
  deck), and four events, ending at the boss.
- **12 relics, 3 tonics, card rewards 1-of-3** after every fight, gold,
  upgrades, Weak/Vulnerable/Block — and one seed that grows the same run
  every time (`?seed=`).

Keyboard (1–9 play a card, E end turn, Esc put a card back, M mute) and
mouse (click a card, then its target). All art is CSS and glyphs; all sound
is synthesised WebAudio. No network, no libraries.

## Play / hand in

Serve `game/` with any static server and open `index.html` — it plays
offline with no network request.

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes
`dossier.json` with the vendored make.fun library. MIT licensed.
