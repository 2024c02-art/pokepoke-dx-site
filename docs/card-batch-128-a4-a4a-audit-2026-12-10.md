# A4 / A4a 128-print batch audit — 2026-12-10

## Scope and baseline

- Scope: the next 128 catalogue print IDs after A4-150.
- A4-151–A4-241: 91 prints.
- A4A-001–A4A-037: 37 prints.
- Total: 128 exact print IDs (111 Pokémon, 17 Trainer prints).
- Baseline main commit: `646c277c81d0314632cf46e83f6821aa156303d8`.
- Baseline regression / audit run: [48490813738](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/48490813738).
- Baseline Pages validation run: [48490813802](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/48490813802).
- The baseline run passed, but its most recent full audit did not contain per-print gameplay audit rows for the A4 alternate-print block and A4 Trainer prints.

This document records the initial batch-wide audit. It does **not** certify any print and does not change gameplay runtime.

## Initial three-gate result

| Gate | Result for this 128-print batch |
|---|---:|
| Exact Japanese print-data gate | 0 / 128 passed |
| Production gameplay gate | 0 / 128 strictly passed |
| Reviewed per-print battle regression gate | 0 / 128 passed |
| Strict complete passes added | **0** |

Every print is kept pending until all three gates have print-specific evidence. A green global CI run, Japanese text presence, a shared card name, or a test-file ID match is not sufficient.

### Exact-print data gaps

The baseline audit classifies all 128 prints as missing required exact-print fields. The gate-specific gap counts overlap and must not be added as unique card counts:

- 111 Pokémon prints lack a verified Retreat Cost.
- 98 prints lack a verified attack Energy cost.
- 98 prints lack verified attack effect text.
- 18 prints lack required Ability details.
- 17 Trainer prints lack Japanese effect-text verification.
- 13 prints lack required attack entries.
- 3 prints lack verified Weakness information.

The embedded Japanese detail cache has records for these print IDs, but its source label identifies the principal card database as community-maintained, not official. Field presence in that cache therefore does not satisfy exact-print verification.

## Gameplay audit classification

| Subgroup | Prints | Baseline status |
|---|---:|---|
| A4-151–A4-161 Trainer prints | 11 | Not present in the Pokémon gameplay audit |
| A4-162–A4-195 alternate Pokémon prints | 34 | No per-print gameplay audit row |
| A4-196–A4-201 alternate Trainer prints | 6 | Not present in the Pokémon gameplay audit |
| A4-202–A4-241 alternate Pokémon prints | 40 | No per-print gameplay audit row |
| A4A-001–A4A-037 Pokémon prints | 37 | 33 upper-bound eligible but awaiting runtime confirmation; 4 blocked by parser candidates |
| **Total** | **128** | **0 strict gameplay passes** |

The 74 A4 alternate Pokémon prints may be able to reuse a base print's gameplay implementation only after exact gameplay fingerprints match and a production-runtime regression runs with the alternate print's own ID. No same-name or rarity-only inheritance is assumed.

### Alternate prints inheriting known parser-review candidates

These five prints require review of the underlying base effect as well as their own print identity:

| Alternate print | Base print | Candidate effect family |
|---|---|---|
| A4-175 Wobbuffet | A4-086 | Bonus damage if this Active Pokémon was damaged by an attack on the opponent's previous turn |
| A4-187 Ho-Oh ex | A4-034 | Distribute one Fire, one Water, and one Lightning Energy from the Energy Zone among Benched Basic Pokémon |
| A4-210 Ho-Oh ex | A4-034 | Same Phoenix Turbo effect |
| A4-240 Ho-Oh ex | A4-034 | Same Phoenix Turbo effect |
| A4-215 Gyarados | A4-045 | Discard any number of own Benched Water Pokémon to increase attack damage |

The mapping is a review lead, not proof of identical Japanese printed text or a gameplay pass.

### Four A4A parser-review candidates

| Print | Pokémon | Attack | Effect requiring runtime verification |
|---|---|---|---|
| A4A-006 | セレビィ | ときのこのは | Return the highest Evolution card from the opponent's evolved Active Pokémon to their hand |
| A4A-018 | ヤドキング | ポイすて | Discard up to two Pokémon Tool cards from hand; deal 50 damage per card discarded |
| A4A-031 | パルスワン | まけんきスパーク | If this Pokémon has damage, allow the attack to use one Lightning Energy instead of its normal cost |
| A4A-033 | ムウマージ | のろいのことだま | Deal 90 damage to the affected Pokémon at the end of the opponent's next turn |

These four are confirmed parser-review candidates, not automatically confirmed runtime defects. Each requires a production-resolver test before classification.

## Trainer effect families in this batch

There are 11 distinct Trainer prints in A4-151–A4-161, with six corresponding alternate prints A4-196–A4-201. The 11 distinct families are:

1. エレメンタルつけかえ — move a qualifying Energy from a Benched Pokémon to the Active Pokémon.
2. ゼニガメじょうろ — discard a Fire Energy from the opponent's Active Pokémon.
3. 鋼鉄のまえかけ — Metal Pokémon Tool mitigation and Special Condition protection.
4. ダークペンダント — reveal and shuffle a random opponent hand card after the attached Darkness Pokémon is damaged while Active.
5. レスキュースカーフ — return the attached Pokémon to hand instead of discarding it when Knocked Out by attack damage from the opponent.
6. イツキ — the next relevant coin flip this turn is treated as heads.
7. コトネ — switch a damaged Active Pokémon with one of its owner's Benched Pokémon.
8. シルバー — reveal the opponent's hand and shuffle a selected Supporter into their deck.
9. 釣り人 — flip three coins and recover a random Water Pokémon from the discard pile for each heads.
10. ミカン — reduce attack damage to Steelix and Skarmory ex during the opponent's next turn.
11. やまおとこ — inspect and reorder the top cards of the deck based on the number of Fighting Pokémon in play.

No Trainer in this group is certified by the baseline audit. These effects require dedicated production-runtime tests, including relevant player / CPU and choice branches.

## Regression evidence

The baseline strict audit reports no explicit reviewed test-file references for any of these 128 print IDs. This is not the same as saying there are no nearby shared tests: discovery references or generic tests do not count until a reviewed manifest entry ties the test to the exact print and its actual effects.

The next test batch should share effect-family setup where appropriate, while asserting each print ID separately. The A4 Trainer reprints must each be exercised with their own collector ID; the 74 Pokémon alternate prints must each be exercised through the production runtime after fingerprint validation.

## Required next work

1. Verify exact Japanese text and every required field from the matching Japanese print for all 128 IDs. For A4 alternate prints, compare every gameplay-relevant field with the proposed source print; do not inherit unless the exact fingerprint matches.
2. Add or correct production handlers for confirmed missing effect families. Never use deck-registration eligibility as proof of runtime support.
3. Build per-print production regressions for all 128 IDs, grouping shared fixtures by effect family without dropping print-ID assertions.
4. Add entries to `docs/card-battle-regression-coverage.json` only after all three gates have direct evidence.
5. Re-run the full suite and strict audit on the same commit. Only then report the resulting strict complete-pass count.

## Reporting note

This first 128-print run is an initial batch audit, not a completion claim. The strict complete-pass total remains the baseline **129 / 3,882** until a later same-commit CI audit proves an increase.
