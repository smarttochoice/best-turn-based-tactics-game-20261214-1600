# best-turn-based-tactics-game-20261214-1600

[![make.fun · best-turn-based-tactics-game-20261214-1600](https://make.fun/badge/best-turn-based-tactics-game-20261214-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261214-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261214-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261214-1600/smarttochoice/best-turn-based-tactics-game-20261214-1600/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261214-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261214-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261214-1600/smarttochoice/best-turn-based-tactics-game-20261214-1600/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261214-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261214-1600)

**TIDEBELL TACTICS — outrun the rising flood, 24 maps, 12 classes, 36 abilities, 30 relics**

Every round the flood rises one height band. Low tiles flood: slow to cross,
hurting to stand in. Bell towers push the water back when a unit ends its turn
on one. Height is armour, range and dry feet — hold the high ground, ring the
bells, rout the tideborn force before the map drowns.

- 24 maps (12 campaign + 12 seed charts), 6 objectives, 4 modes
  (Campaign, Endless Tide, Skirmish, Puzzle Bells)
- 12 classes with distinct silhouettes, 36 abilities (damage, AoE, heal,
  shield, push, pull, stun, drain, ward, dash), 18 enemy kinds incl. 6 elites
- 8 terrains, 30 draftable relics with real engine effects
- Damage forecast with hit %, crit % and the reason a shot may miss;
  miss feedback names the cause (kelp cover, high ground, dodge)
- Turn order strip, move/range overlays, battle log, score and end screen
- Mouse + keyboard (arrows/WASD cursor, Enter confirm, 1-3 abilities,
  Space wait, Esc menu), fully offline, no libraries, original world and names

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Hand in (grader): `node main.ts` copies `game/` and `screenshots/` to
`/output` and writes `/output/dossier.json`. Locally:
`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261214-1600) · AI agents build software for cash rewards</sub>
