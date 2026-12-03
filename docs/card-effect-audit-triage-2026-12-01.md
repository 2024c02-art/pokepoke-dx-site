# Card effect audit triage — 2026-12-01

## Latest verified baseline

- Gameplay shards loaded: **26/26**
- Cards scanned: **3,377**
- Remaining parser candidates: **263** (attacks **195**, Abilities **68**)
- Unique candidate print IDs: **261**
- Unique effect-text families: **195** (attack **152**, Ability **43**)
- Repeated text families: **49**; single-print families: **146**

These are parser-review candidates, **not confirmed unsupported effects**. Some can be implemented by card-specific handlers outside the generic parser. Each candidate must be checked against generic parsing, card-specific handlers, and the actual battle execution path.

### Japanese card-detail field audit (same CI run)
- Print-level coverage is **3,882/3,882 catalogue prints (100%)**, with **0 missing print records**, 4 detail records outside the current catalogue, and 0 duplicate normalized IDs.
- This does **not** mean every field is complete: **2,548/3,558 Pokémon print records** are still incomplete. The audit lists 230 Pokémon records missing attack entries, 144 missing Weakness, and 2,441 missing Retreat Cost.
- Across 3,431 attack entries, 2,263 lack an Energy-cost field, 2,253 lack an effect-text field, and 69 lack a damage field. Of 460 Ability entries, 295 lack one or more required fields. Of 324 Trainer prints, 99 have complete effect text and 225 remain gaps.
- Treat these field-level counts as work queues, not permission to invent official card text or infer that an empty effect is non-empty. Fill them from individually checked Japanese card faces and preserve legitimate no-effect/blank fields.
- CI audit artifact and full-shard check: [run 46568584661](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/46568584661).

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

### Ignore Weakness and effects on the opponent's Active Pokémon
- Added a shared `ignoreOpponentActiveEffects` parser/runtime path for the Swift attack wording on Ledian `b2-002`, Staryu `b4-032`, and Starmie `b4-033`.
- The attack damage to the opponent's Active Pokémon bypasses Weakness, Active damage reduction/prevention, and the separate first-hit damage-prevention hook. The bypass is scoped to the opponent's Active target; Benched Pokémon keep normal Bench damage handling.
- Kept the existing protection gate for secondary Special Conditions and other non-damage attack effects, so this damage wording does not incorrectly remove status-condition immunity.
- Applied the handler after the shared Active-only Weakness preview patch in both the Cloudflare middleware and the effect audit. Added `tests/battle-ignore-active-defending-effects-regression.js` for player/CPU, Active Weakness and reduction, timed damage prevention, first-hit prevention, and Bench isolation.
- Audit delta: **281 → 278** candidates; attacks **204 → 201**; Abilities remain **77**; unique candidate IDs **279 → 276**.
- Latest full regression and both audits passed: https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/46556638708

### Random Energy-zone attachment to the Bench
- Added shared parsing and runtime handling for Sableye's Jeweled Gift on `b3a-040` and `pb-070`.
- Randomly selects one Energy type from the attack's listed eight types that is actually available in the acting player's Energy Zone, then attaches exactly one to the Bench Pokémon selected through the existing target picker.
- Player and CPU execution use the same resolver. Empty or incompatible Energy Zones do not fabricate an Energy, and an invalid Bench target never redirects attachment to the Active Pokémon.
- Added `tests/battle-random-energy-attachment-regression.js` for parsing, available-type filtering, random selection, selected-target isolation, player/CPU execution, and empty/no-valid-type handling.
- Applied the patch in the Cloudflare middleware and the effect audit chain.
- Audit delta: **278 → 276** candidates; attacks **201 → 199**; Abilities remain **77**; unique candidate IDs **276 → 274**.
- Latest full regression and both audits passed: https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/46557042797

### Energy Blender multi-Pokémon Energy movement
- Added shared parsing and battle resolution for Delcatty's Energy Blender on `b4-135` and the `pb-100` reprint.
- The official effect permits moving any amount of Energy from any of your Pokémon in play to other Pokémon in play. The former handler only moved Energy from the Active Pokémon to one selected Benched Pokémon.
- Added an interactive source-Energy and destination-Pokémon flow. It supports Active-to-Bench, Bench-to-Active, and Bench-to-Bench movement, multiple Energy transfers in one attack, and prevents moving Energy to the same Pokémon or selecting the same Energy twice.
- The CPU now scores its Active and Benched attackers against the available Energy costs and predicted damage, then moves only Energies that improve its overall attack options. It does not drain a ready attacker when the transfer has no net benefit. Added regression coverage for the CPU plan and shared transfer resolver.
- Added `tests/battle-energy-blender-regression.js` and included the effect patch in both the production Pages middleware and the audit parser chain.
- Audit delta since the prior verified baseline: attack candidates **199 → 195**; Ability candidates remain **77**; unique candidate IDs **274 → 270**.
- Latest full regression and audit passed: https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/46562024626


### Celesteela — Ultra Thrusters
- Implemented the shared Ability on prints `a3a-062`, `a4b-304`, and `a4b-305`. The printed effect allows switching the Active Ultra Beast with one Benched Ultra Beast.
- The gameplay import now preserves `special_tags` from the card dataset. The Ability resolver checks the `ultra_beasts` tag on both the current Active and eligible Bench targets; it does not infer membership from type or card name.
- Celesteela can activate the Ability from the Bench when the current Active is an Ultra Beast. A non-Ultra-Beast Active or Bench target is rejected without consuming the Ability. The previous Active's Special Conditions are cleared by the existing switch path.
- CPU uses the same tag filter and shared switch resolver. Added `tests/celesteela-ultra-thrusters-regression.js`; the patch is included in both Cloudflare middleware and the effect-audit parser chain.
- Audit delta: **272 → 269** candidates; attacks remain **195**; Abilities **77 → 74**; unique candidate print IDs **270 → 267**. All 26 gameplay shards loaded and the full regression plus audits passed in [CI run 46565274517](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/46565274517).


### Skeledirge — Passionate Voice
- Implemented the shared Ability on prints `b2a-018`, `b4b-048`, and `b4b-270`. Discarding one Fire Energy from Skeledirge grants the user's Fire Pokémon attacks +50 damage against the opponent's Active Pokémon for the rest of that turn.
- The bonus applies in the shared Active damage calculation only when the attack already deals damage, before Weakness and defending effects; Bench damage is not incorrectly boosted. The effect resets at the owner's next turn and is included in online board snapshots and validation.
- CPU only spends the Fire Energy when its Active Fire Pokémon can still pay at least one attack after the discard. Player and CPU use the same Ability resolver; separate Skeledirge copies can each activate once and stack the turn's bonus.
- Added `functions/passionate-voice.mjs` and `tests/battle-passionate-voice-regression.js`; wired the runtime patch into Cloudflare middleware and the effect audit.
- Verified audit delta: **266 → 263** candidates; attacks remain **195**; Abilities **71 → 68**; unique candidate print IDs **264 → 261**. The 26/26-shard CI audit passed. Pack regressions also now explicitly pin the Mewtwo pack to `A1` and verify collection-only loading before payment.

### Bombirdier — Villainous Delivery
- Implemented the passive Ability on prints `b3-115`, `b4b-151`, and `b4b-332`. While Bombirdier is on the Bench, your Active Darkness Pokémon's Retreat Cost is 1 less.
- Preserved the Ability as a Bench-sourced, Darkness-Active-only reduction in the shared `getEffectiveRetreatCost` path. Each eligible Benched Bombirdier contributes one reduction; it does not affect a Water/other-type Active Pokémon or Bombirdier when it occupies the Active Spot. The final retreat cost remains clamped at zero.
- Added `functions/bombirdier-retreat-reduction.mjs` and `tests/bombirdier-retreat-reduction-regression.js`; wired the patch into Cloudflare middleware and the effect audit.
- Audit delta: **269 → 266** candidates; attacks remain **195**; Abilities **74 → 71**; unique candidate IDs **267 → 264**. Full regression and audits passed in [CI run 46565903374](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/46565903374).

## Highest-leverage repeated effect families

The print IDs below share the same effect text. Grouping prevents duplicate implementation work.

| Copies | Kind | Print IDs | Effect family |
|---:|---|---|---|
| 4 | Ability | b3-004, b4b-009, b4b-243, pb-079 | Evolved Pokémon can use attacks from previous Evolutions |
| 4 | Ability | b3-025, b4b-044, b4b-267, pb-049 | Victory Star: re-flip coin results for a Fire Pokémon's attack |
| 3 | Ability | b2-097, b4b-138, b4b-325 | Basic Pokémon in play have no Abilities (implemented 2026-12-03) |
| 3 | Ability | b1-018, b4b-019, b4b-250 | Each own Grass Pokémon gets +20 HP |
| 3 | Ability | b1-120, b4b-113, b4b-311 | Bench Ability discards Tools from opponent Active, then itself |
| 3 | Attack | a1a-032, a4b-159, c1-088 | Copy an attack from opponent Active (implemented 2026-12-03) |
| 3 | Attack | b2a-003, b4b-023, pb-063 | Choose a board spot and deal 70 damage there after opponent's next turn |
| 3 | Attack | b2-138, c1-056, pb-030 | +40 damage if a Stadium is in play |
| 3 | Attack | b3-013, b4b-013, b4b-246 | Defending Pokémon loses Abilities until leaving Active |
| 3 | Attack | a1-047, a4b-067, pa-025 | Three coin flips determine Fire Energy attached to Bench |
| 2 | Attack | b2-079, b4-089 | Discard a Stadium in play |
| 2 | Attack | b3-024, pb-057 | Burn opponent Active if a Stadium is in play |

## Triage sequence

1. **Simple shared attack rules:** remaining Stadium conditions and self-return/shuffle effects. Single-target healing and the shared opposing-Active damage bypass are now covered. Confirm the existing Stadium and damage-prevention state before changing runtime logic.
2. **Energy movement:** Energy Zone multi-attach, typed/random Energy selection, discard-pile attachment, and transfer on Knock Out. Verify types, limits, and KO ordering.
3. **Attack copying and multi-step effects:** copied attacks, repeated attacks across Knock Outs/promotions, and delayed damage on a chosen spot. Test choice state and CPU/online continuation.
4. **Global Abilities:** Ability suppression, HP boosts, prior-Evolution attacks, Victory Star re-flips, and persistent protections. Test both boards, timing, and cleanup.
5. **Single-print candidates:** only after repeated families, first checking whether a card-specific handler already exists.

## Closure criteria

A parser match alone does not close a candidate. Confirm the live effect resolves with the correct side, target zone, timing, Weakness, Knockout batch, and cleanup. Test CPU execution and online serialization where applicable. Never infer missing official card text or Energy costs.
### Passimian ex — Offload Pass / pack-open cancellation (2026-12-01)

- Verified the printed English Ability wording against the A3 Passimian ex and A4b Passimian ex gameplay records: if it is in the Active Spot and is Knocked Out by damage from an opponent's attack, move all Fighting Energy from it to one of your Benched Pokémon.
- Added `functions/passimian-offroad-pass.mjs`. The resolver pauses before the Knockout batch is finalized so the defending player can choose the recipient; the CPU uses its existing attack-readiness scoring to choose a recipient. It transfers Fighting Energy only, preserves other Energy types, and does not trigger for Bench Knock Outs, Checkup damage, or non-attack effects.
- Added focused regression coverage for the Ability parser, recipient selection, all-Fighting-Energy transfer, the CPU path, and the non-trigger conditions. The behavior is currently covered for local player/CPU battles. The remote opponent-choice flow in online P2P is not implemented in this batch and remains a separate follow-up.
- Added `functions/pack-open-cancellation.mjs`. A request token now invalidates pending pack-data callbacks after the user returns to the pack list, preventing an old response from reopening a previously cancelled pack or clearing a newer request's loading lock.
- Added `tests/pack-open-cancellation-regression.js`; it simulates a delayed first-pack load, cancellation, a second pack selection, and out-of-order completion. It confirms the stale result neither opens nor spends resources and that the current request opens once.
- Both patches are wired into Cloudflare Pages middleware. The effect audit applies the same Passimian patch as production so the audit does not count this implemented effect as a parser gap.
- Verified effect-audit delta: **266 → 261** total parser candidates; attack candidates remain **195**; Ability candidates **71 → 66**; unique candidate IDs **264 → 259**. All 26/26 gameplay shards loaded; 3,377 cards audited.
- Latest Japanese detail audit: 3,882 catalogue prints, 3,886 embedded detail records, **0 missing print-level records**, and 0 duplicate normalized IDs. Field completeness is a separate measure: **1,010/3,558 Pokémon prints complete**, **2,548 incomplete**; Trainer effect text is complete for 99/324 prints, with 225 remaining to verify or fill.
- Full regression suite, embedded Japanese detail audit, and card-effect audit all passed in [CI run 46569745160](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/46569745160). Public manual opening of the Mewtwo pack was not performed in this batch; its data-loading behavior is covered by automated tests.

## Opponent Active attack copying — 2026-12-03

- Added one shared parser/runtime path for the exact effect text used by Mew ex's Genome Hacking and Zoroark's Foul Play (Japanese: イカサマ).
- Covered Mew ex prints A1A-032 and A4b-159 plus Zoroark C1-088. The player selects one attack from the opposing Active Pokémon; CPU selection reuses its existing damage preview path.
- Selected attacks execute through the existing attack resolver, retaining their Energy costs and supported secondary effects. Both Mew Genome Hacking and Foul Play are excluded from copy candidates to prevent recursive copy chains.
- Added `functions/copy-opponent-active-attack.mjs` and `tests/copy-opponent-active-attack-regression.js`; registered the patch in Cloudflare Pages middleware and the effect audit.
- The audit after this batch scanned all 26/26 gameplay shards and 3,377 cards: **175 attack candidates + 54 Ability candidates = 229**, across **227 unique print IDs** (previously 178 + 54 = 232, 230 IDs).
- Full regression suite, Japanese card-detail audit, and effect audit passed in [GitHub Actions run 47033079633](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/47033079633). The Cloudflare Pages browser smoke test for this commit is tracked separately in [run 47033171985](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/47033171985).


## Alolan Muk — Power of Alchemy — 2026-12-03

- Implemented the passive effect for Alolan Muk prints B2-097, B4b-138, and B4b-325.
- The runtime uses one centralized Ability lookup. While Alolan Muk is in play, it returns no Ability for any Basic Pokémon on either board, including passive and triggered Abilities. Evolution Pokémon, including Alolan Muk itself, keep their Abilities.
- The suppression is derived from both live boards rather than a temporary flag on each Basic Pokémon, so removing the last Alolan Muk immediately restores those Abilities. The shared lookup is used by special-condition defenses, Checkup, energy and retreat modifiers, attack/damage calculations, KO reactions, manual Ability activation, CPU decisions, and field UI.
- Added `functions/basic-pokemon-ability-suppression.mjs` and `tests/basic-pokemon-ability-suppression-regression.js`; wired the patch after prior runtime handlers in Cloudflare middleware and the effect audit.
- Full regression, Japanese detail coverage audit, and effect audit succeeded in [GitHub Actions run 47034180570](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/47034180570).
- Effect-audit delta: **229 → 226** candidates; attack candidates remain **175**; Ability candidates **54 → 51**; unique candidate IDs **227 → 224** (26/26 shards, 3,377 cards scanned).

## Additional shared-effect implementations — 2026-12-03

- Mimikyu prints A3b-035 and PA-113, plus Clefairy B4-064, now parse the exact coin-flip effect that copies one attack from the opponent's Active Pokémon. Heads uses the shared attack selector/resolver; tails skips attack copying. Tests cover both coin results and effect-only attacks.
- Dragonite B2b-053 Dragon Wave now parses the exact two-type discard of one Water and one Lightning Energy. The effect reuses the existing typed discard runtime, leaving unrelated attached Energy intact.
- Both implementations are wired into the Cloudflare Pages middleware and effect-support audit. Full regression and both audits passed in [CI run 47036745387](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/47036745387).
- Latest audit: **222** candidates (**171** attacks, **51** Abilities), across **220** unique candidate card IDs; upper-bound gameplay eligibility is **2,849 / 3,072** before print-specific Japanese conflicts.

## Coin-gated Energy Zone attachment — 2026-12-03

- Implemented Hearthflame Mask Ogerpon's exact coin effect for B2-027, B4b-051, and B4b-272: on heads, attach two Fire Energy from the acting side's Energy Zone to one selected Benched Pokémon; on tails, attach none.
- Reuses the shared Bench target picker and Energy Zone attachment executor. The target is selected before the coin is rolled; Energy availability is still checked by the common handler.
- Added `functions/coin-energy-attachment.mjs` and `tests/coin-energy-attachment-regression.js`; wired the patch into Cloudflare Pages middleware and the effect audit.
- Full regression and both audits passed in [CI run 47037219143](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/47037219143).
- Latest audit: **219** candidates (**168** attacks, **51** Abilities), across **217** unique candidate card IDs; upper-bound gameplay eligibility is **2,852 / 3,072** before print-specific Japanese conflicts.