# Card effect audit triage — 2026-12-01

## Latest verified baseline

- Gameplay shards loaded: **26/26**
- Cards scanned: **3,377**
- Remaining parser candidates: **281** (attacks **204**, Abilities **77**)
- Unique candidate print IDs: **279**
- Unique effect-text families: **202** (attack **156**, Ability **46**)
- Repeated text families: **56**; single-print families: **146**

These are parser-review candidates, **not 281 confirmed unsupported effects**. Some can be implemented by card-specific handlers outside the generic parser. Each candidate must be checked against generic parsing, card-specific handlers, and the actual battle execution path.

## Completed implementation batches — 2026-12-01

### Team Rocket conditional damage
- Added shared `bonusVsTeamRocketOpponentActive` handling for Punish on `b4a-036` and `pb-092`.
- Verified the +70 bonus against Japanese Pokémon names containing 「ロケット団」 and the English “Team Rocket” form. It applies only to the opponent's Active Pokémon and works for player and CPU attacks.
- Added `tests/battle-team-rocket-bonus-regression.js`, wired the runtime patch in `functions/_middleware.js`, and updated the audit script to apply the same runtime patch chain.
- Audit delta: **292 → 290** candidates; attacks **215 → 213**; Abilities remain **77**; unique candidate IDs **290 → 288**.
- CI run: https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/46552663884

### Random Active evolution attacks
- Added one shared parser/runtime handler for the exact effect used by Magikarp and Zorua: randomly choose a card in the deck that evolves from the attacking Pokémon and evolve that Active Pokémon.
- Covered all six candidate prints: Magikarp `b1-050`, `b4b-059`, `b4b-277`; Zorua `b3-105`, `b4b-145`, `b4b-329`.
- Reused the existing `isEvolutionFrom` and `evolveCard` paths so the effect selects only direct Evolution Pokémon, retains the existing evolution timing restriction, respects opponent Active evolution prevention, runs evolution-triggered processing, and shuffles the remaining deck after success.
- Added `tests/battle-random-active-evolution-regression.js` for player/CPU execution, random candidate selection, no-match decks, same-turn restrictions, opponent evolution prevention, and rollback if the shared evolution path rejects the choice.
- Audit delta: **290 → 284** candidates; attacks **213 → 207**; Abilities remain **77**; unique candidate IDs **288 → 282**.

### Targeted attack healing
- Added a shared parser/runtime resolver for `Heal N damage from 1 of your Pokémon`, including both 20- and 30-damage healing amounts.
- Covered `b1a-035` Sweet Scent, `pb-034` Nutrients, and `b3-127` Bind Wound.
- Reused the attack target picker, filtered out Pokémon already at full HP, made the CPU prefer the most-damaged eligible target, capped healing at maximum HP, and retained the existing Active/Bench target handling.
- Added `tests/battle-targeted-attack-heal-regression.js` for printed healing amounts, target eligibility, HP capping, and unchanged unselected Pokémon.
- Audit delta: **284 → 281** candidates; attacks **207 → 204**; Abilities remain **77**; unique candidate IDs **282 → 279**.
- Latest full regression and both audits passed: https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/46554899990

## Highest-leverage repeated effect families

The print IDs below share the same effect text. Grouping prevents duplicate implementation work.

| Copies | Kind | Print IDs | Effect family |
|---:|---|---|---|
| 6 | Attack | b1-050, b3-105, b4b-059, b4b-145, b4b-277, b4b-329 | Randomly evolve this Pokémon from a matching card in the deck |
| 4 | Ability | b3-004, b4b-009, b4b-243, pb-079 | Evolved Pokémon can use attacks from previous Evolutions |
| 4 | Ability | b3-025, b4b-044, b4b-267, pb-049 | Victory Star: re-flip coin results for a Fire Pokémon's attack |
| 3 | Ability | b2-097, b4b-138, b4b-325 | Basic Pokémon in play have no Abilities |
| 3 | Ability | b1-018, b4b-019, b4b-250 | Each own Grass Pokémon gets +20 HP |
| 3 | Ability | b1-120, b4b-113, b4b-311 | Bench Ability discards Tools from opponent Active, then itself |
| 3 | Ability | b2a-018, b4b-048, b4b-270 | Discard Fire Energy to grant own Fire attacks +50 vs Active |
| 3 | Attack | a1a-032, a4b-159, c1-088 | Copy an attack from opponent Active |
| 3 | Attack | b2a-003, b4b-023, pb-063 | Choose a board spot and deal 70 damage there after opponent's next turn |
| 3 | Attack | b2-138, c1-056, pb-030 | +40 damage if a Stadium is in play |
| 3 | Attack | b3-013, b4b-013, b4b-246 | Defending Pokémon loses Abilities until leaving Active |
| 3 | Attack | b2-002, b4-032, b4-033 | Ignore Weakness and effects on opponent Active |
| 3 | Attack | a1-047, a4b-067, pa-025 | Three coin flips determine Fire Energy attached to Bench |
| 2 | Attack | b2-079, b4-089 | Discard a Stadium in play |
| 2 | Attack | b3-024, pb-057 | Burn opponent Active if a Stadium is in play |
| 2 | Attack | b1a-035, pb-034 | Heal 20 damage from one own Pokémon |
| 2 | Attack | b4-135, pb-100 | Move any amount of Energy among own Pokémon |

## Triage sequence

1. **Simple shared attack rules:** Stadium conditions, self-return/shuffle, and ignoring Weakness or Active effects. Single-target healing is now covered. Confirm the existing Stadium and damage-prevention state before changing runtime logic.
2. **Energy movement:** Energy Zone multi-attach, typed/random Energy selection, discard-pile attachment, and transfer on Knock Out. Verify types, limits, and KO ordering.
3. **Attack copying and multi-step effects:** copied attacks, repeated attacks across Knock Outs/promotions, and delayed damage on a chosen spot. Test choice state and CPU/online continuation.
4. **Global Abilities:** Ability suppression, HP boosts, prior-Evolution attacks, Victory Star re-flips, and persistent protections. Test both boards, timing, and cleanup.
5. **Single-print candidates:** only after repeated families, first checking whether a card-specific handler already exists.

## Closure criteria

A parser match alone does not close a candidate. Confirm the live effect resolves with the correct side, target zone, timing, Weakness, Knockout batch, and cleanup. Test CPU execution and online serialization where applicable. Never infer missing official card text or Energy costs.
