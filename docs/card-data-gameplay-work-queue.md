# Card Data and Gameplay Coverage Work Queue

Generated from the GitHub Actions audits; latest strict baseline refreshed on 2026-12-07 (main).

## Strict complete-pass standard — adopted 2026-12-04

The official progress metric is now the three-gate standard in [card-complete-pass-standard.md](card-complete-pass-standard.md):

1. Exact Japanese print-data verification: no missing required fields, no conflicts, and exact print identity confirmed.
2. Gameplay implementation: every attack, Ability, and card-level effect is supported by the production runtime.
3. Battle regression coverage: every effect family has traceable runtime regression coverage, and the full suite passes on the audited commit.

A print counts as a **complete pass only when all three gates pass**. Reprints are assessed independently.

## Latest strict three-gate audit — 2026-12-07 (127 complete passes)

- Audited main source commit: 320eb4d737b46d976a2379843adc8a2b7922cc69.
- GitHub Actions: [main regression suite, Japanese detail audit, effect-support audit, and strict three-gate audit run 47824288856](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/47824288856) — **success**. The regression job and all three audit stages passed on this commit. The Cloudflare Pages commit check also reported **success**; this batch changed test and audit files, not the game runtime or static HTML inputs, so no new static HTML generation was needed.
- Catalogue prints classified: **3,882 / 3,882**; unclassified: **0**.
- Strict complete passes: **127**; strict complete-pass percentage: **3.27%** (127 / 3,882). This batch added exactly **16** reviewed prints: A4-133–A4-148.
- Gate 1 — exact Japanese print data: **127 strict passes**; **1,497** additional prints have all required fields present but still await explicit exact-print review; **2,258** have missing required fields or remain unclassified. Field completeness alone is not proof of exact-print identity.
- Gate 2 — production gameplay: **2,353** upper-bound eligible prints, including the 127 strict passes; this is not a strict implementation-pass count. The effect-support audit found **215 parser-effect candidates**. Candidates require card-specific runtime checks before being classified as unsupported.
- Gate 3 — battle regression: **127 strict passes**; **1,481** prints have test-file ID references (discovery hints only); **3,755** lack reviewed per-print regression evidence. Reviewed manifest entries: **127**; test files scanned: **249**; gameplay audit records: **3,072**.
- Japanese Pokémon detail audit: **1,497 complete / 2,061 incomplete**; missing Retreat Cost records: **2,045**; Pokémon without attack entries: **197**; attack entries: **3,467**; missing attack Energy-cost fields: **1,891**; missing attack effect-text fields: **1,885**; Ability entries still missing detail fields: **284**. These field totals do not prove exact-print identity or gameplay support.
- A4-133–A4-148 now pass all three gates individually. The effect parser audit has **0 parser candidates** for each of the 16 prints; A4-136 ポリゴン2（バグしんか）and A4-148 ドーブル（ぬりたくる）were checked with dedicated card-specific runtime suites. The remaining cards were checked with the production generic effect handlers and per-print regression coverage. All 16 exact print IDs are present in the reviewed manifest.
- The earlier production Pages smoke test verified the Mewtwo pack-opening flow and Rare Candy evolution from Dratini to Dragonite; those runtime areas were not modified in this batch.

### Initial baseline at metric adoption — Regression tests run 47259793519 (2026-12-04)

- Audited main commit: `738dc0f28781ba1317832a49338148434531a14b`.
- Catalogue: **3,882 prints**; no catalogue print IDs lack an embedded Japanese detail record.
- Pokémon Japanese field completeness: **1,417 / 3,558 complete**, **2,141** have one or more field gaps.
- Gameplay: **2,852 / 3,072** passed the upper-bound deck-eligibility audit **before exact Japanese print conflicts are applied**. This is not a complete-pass count.
- Effect parser: **219 provisional candidates** (**168 attacks, 51 Abilities**); candidates require card-specific runtime review before being classified as unsupported.
- Trainer Japanese effect text: **127 / 324 complete**, **197** have effect-text gaps.
- Regression tests and both data/effect audit steps completed successfully.
- **Strict three-gate complete-pass count: not yet measured.** Existing reports do not yet join exact-print verification, production gameplay support, and per-effect runtime regression coverage by print ID. Do not substitute any of the counts above for it.

## Latest strict three-gate audit — 2026-12-06 (111 complete passes)

- Audited main commit: `1b688637c704387ec2f2c4b23a9a3d766bc3af5d`.
- GitHub Actions: [full regression suite, Japanese detail audit, effect-support audit, and strict three-gate audit run 47651331247](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/47651331247) — **success**. All **240** regression test files and all three audits completed successfully on the audited commit.
- Static Pages generation: [run 47651048972](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/47651048972) — **success**. Public browser smoke: [run 47651080364](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/47651080364) — **success**. The deploy registry now applies **46** runtime patches, including the attack target-selection prompt fix.
- Catalogue prints classified: **3,882 / 3,882**; unclassified: **0**.
- Strict complete passes: **111** — A1-001–A1-103, A1-185, A1-244, A2-031–A2-033, A4-031, A4-050, and C1-088. All 111 prints have exact Japanese print verification, production gameplay support, and reviewed battle regression evidence.
- Strict complete-pass percentage: **2.86%** (111 / 3,882).
- **Gate 1 — exact Japanese print data:** 111 pass; **1,433** have all required fields present but still await exact-print review; **2,338** have required field gaps. Field presence alone is not proof that values match the exact print.
- **Gate 2 — production gameplay:** 111 pass; **2,351** are upper-bound eligible, including reviewed passes; **3,771** remain not confirmed or blocked by the strict gameplay gate. The effect-support discovery audit reported **217 candidates**; these remain review candidates, not confirmed unsupported effects.
- **Gate 3 — battle regression:** 111 pass; **1,400** have test-file ID references (discovery evidence, not proof); **3,771** do not yet have reviewed per-print regression evidence.
- Reviewed per-print evidence manifest entries: **111**. Test files scanned: **240**. Gameplay audit records: **3,072**. The upper-bound gameplay eligibility count is **2,351** and must not be reported as a strict implementation pass.
- **Newly certified A1-103 サンダー:** verified Lightning / HP100 / Basic / National Pokédex No.0145 / Lightning Weakness +20 / Retreat Cost 1 / らくらい Lightning ×2 + Colorless ×1 for 100 damage, plus 30 damage to one of its own Benched Pokémon. The new regression checks the player target-selection prompt, one-target-only damage, CPU resolution, Weakness only on the Active target, Bench Knock Out and point award, no-Bench behavior, and exact Energy payment.
- **Battle runtime fix included:** the attack status-completion flag had made an empty attack-choice object truthy, suppressing target-selection prompts. The runtime patch now distinguishes an already-resolved attack status from an actual selected target, restoring target selection for affected attack families. The A1-103 test exercises the fix, and the full 240-test suite and Pages smoke test pass.
- The pending counts above are gate-specific and overlap; do not add them as though they were separate cards.

## Previous strict three-gate audit snapshot — 2026-12-06 (32 complete passes)

- Audited main commit: `d263681525e7a4eead9bf8db80c54ae9255dcffa`.
- GitHub Actions: [Regression tests and strict card audit run 47617942154](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/47617942154) — **success**; full regression suite, Japanese detail audit, effect support audit, and strict three-gate audit passed.
- Catalogue prints classified: **3,882 / 3,882**; unclassified: **0**.
- Strict complete passes: **32** — A1-001 フシギダネ, A1-002 フシギソウ, A1-003 フシギバナ, A1-004 フシギバナex, A1-005 キャタピー, A1-006 トランセル, A1-008 ビードル, A1-009 コクーン, A1-010 スピアー, A1-011 ナゾノクサ, A1-012 クサイハナ, A1-013 ラフレシア, A1-014 パラス, A1-015 パラセクト, A1-016 コンパン, A1-017 モルフォン, A1-018 マダツボミ, A1-019 ウツドン, A1-020 ウツボット, A1-021 タマタマ, A1-022 ナッシー, A1-023 ナッシーex, A1-024 モンジャラ, A1-025 ストライク, A1-185 カイリュー, A1-244 カイリュー (alternate print), A2-031 ウリムー, A2-032 イノムー, A2-033 マンムー, A4-031 マグカルゴ, A4-050 マリルリ, and C1-088 ゾロアーク. Each passes all three gates with exact-print evidence and traceable production-runtime regressions.
- Strict complete-pass percentage: **0.82%** (32 / 3,882).
- Japanese field-complete candidates awaiting exact-print review: **1,512**. This is a candidate count, not a confirmed complete-pass count.
- Prints with required Japanese detail gaps: **2,338** (2,141 Pokémon field-incomplete records plus 197 Trainer effect-text gaps).
- Gameplay upper-bound eligible within the current 3,882-print catalogue: **2,348**. This is not a strict implementation pass.
- Prints with test-file ID references: **1,327**. This remains discovery-only evidence, not proof of coverage.
- Reviewed per-print evidence manifest entries: **32**; A1-244 is verified through strict exact-reprint inheritance from directly audited A1-185. All other listed prints have direct gameplay audit evidence.
- Effect-support discovery audit: **26 / 26 sets loaded**, covering **3,377 cards**; it reported **168 attack-effect candidates**, **51 Ability candidates**, and **217 distinct candidate card IDs**. These are parser-review candidates, not confirmed unsupported cards, and still require card-specific evidence before being counted as gaps.

- A1-003 フシギバナ: matched the exact A1-003 Japanese print against its card-face image and independent Japanese card references. Confirmed Grass / HP160 / Stage 2 / National Pokédex No.0003 / Fire Weakness +20 / Retreat Cost 3 / メガドレイン Grass ×2 + Colorless ×2 for 80 damage, healing 30 HP, with no Ability. Corrected the embedded National Pokédex number, missing Weakness modifier, and prior one-icon Retreat display to the three icons printed on the card; the icon correction is guarded against the exact old value. Added `tests/a1-003-venusaur-attack-runtime-regression.js`, which checks the production generic effect parser output `selfHeal:30`, exact Energy payment, player and CPU production battle resolution, 80 damage, 30 HP recovery, max-HP cap at 160, and Fire Weakness +20. The strict audit now reports A1-003 as `completePass: true`.
- A1-004 フシギバナex: matched the exact A1-004 Japanese print image against the Japanese card record and independent references. Confirmed Grass / HP190 / Stage 2 / National Pokédex No.0003 / Fire Weakness +20 / Retreat Cost 3 / はっぱカッター Grass ×1 + Colorless ×2 for 60 damage / ジャイアントブルーム Grass ×2 + Colorless ×2 for 100 damage and 30 HP self-healing, with no Ability. Added `tests/a1-004-venusaur-ex-attack-runtime-regression.js`, which checks exact print fields, the production generic parser output `selfHeal:30`, player and CPU production battle resolution, both attacks' exact Energy payment and damage, the 190 HP healing cap, Fire Weakness +20, and the Pokémon-ex two-point Knock Out rule. The strict audit now reports A1-004 as `completePass: true`. Sources: [Japanese card face](https://game.pokemontcgpocket.app/ja/tcgp/A1/004/high.webp), [Japanese card record](https://www.pokemontcgpocket.app/ja/card/004), [Centropkmn Japanese card page](https://tcgpocket.centropkmn.com/ja_JP/a1/004-venusaur-ex), and [Game8](https://game8.jp/pokemon-tcg-pocket/647863).

- A1-005 キャタピー: matched the Japanese A1-005 card-face image and Japanese card record against the grass card-list entry. Confirmed Grass / HP50 / Basic / National Pokédex No.0010 / Fire Weakness +20 / Retreat Cost 1 / ともだちをさがす Colorless ×1, with the printed effect “put 1 random Grass Pokémon from the deck into the hand” and no numeric attack damage or Ability. Corrected the legacy embedded `damage: "0"` to an empty damage field, preserving the effect-only attack. Added `tests/a1-005-to-a1-010-grass-runtime-regression.js`; it checks the production effect parser output, exact Colorless payment, the real `battle.attack` resolver, selection of a Grass Pokémon (excluding a Fire Pokémon), and no damage to the opponent.
- A1-006 トランセル: confirmed Grass / HP80 / Stage 1 from Caterpie / National Pokédex No.0011 / Fire Weakness +20 / Retreat Cost 2 / むしくい Colorless ×2 for 30 damage, with no Ability. Corrected the retreat display from one to the two icons shown on the exact print. The combined A1 grass regression checks the two-Energy gate, production attack resolution, 30 damage, and incoming Fire Weakness +20.
- A1-008 ビードル: confirmed Grass / HP50 / Basic / National Pokédex No.0013 / Fire Weakness +20 / Retreat Cost 1 / チクチクさす Grass ×1 for 20 damage, with no Ability. The combined A1 grass regression checks exact Energy payment, production attack resolution, 20 damage, and incoming Fire Weakness +20.
- A1-009 コクーン: confirmed Grass / HP80 / Stage 1 from Weedle / National Pokédex No.0014 / Fire Weakness +20 / Retreat Cost 2 / むしくい Grass ×1 for 30 damage, with no Ability. Corrected the retreat display from one to the two icons shown on the exact print. The combined A1 grass regression checks exact Energy payment, production attack resolution, 30 damage, and incoming Fire Weakness +20.
- A1-010 スピアー: confirmed Grass / HP120 / Stage 2 from Kakuna / National Pokédex No.0015 / Fire Weakness +20 / Retreat Cost 1 / するどいはり Grass ×1 for 70 damage, with no Ability. The combined A1 grass regression checks exact Energy payment, production attack resolution, 70 damage, and incoming Fire Weakness +20.
- Shared evidence for A1-005 / A1-006 / A1-008 / A1-009 / A1-010: [Japanese A1-005 card record](https://www.pokemontcgpocket.app/ja/card/005), [Japanese A1-008 card record](https://www.pokemontcgpocket.app/ja/card/008), [Japanese Grass card list](https://wikiwiki.jp/poke-poke/カード一覧/草タイプ), and the [official Pokémon National Pokédex](https://www.pokemon.com/us/pokedex/). The strict audit reports all five as `completePass: true`.
- A1-011 ナゾノクサ: confirmed Grass / HP60 / Basic / National Pokédex No.0043 / Fire Weakness +20 / Retreat Cost 1 / ぶつかる Grass ×1 for 20 damage, with no Ability. Added `tests/a1-011-to-a1-015-grass-runtime-regression.js`, which checks exact Japanese fields, production attack parsing, exact Energy payment, damage, and incoming Fire Weakness +20.
- A1-012 クサイハナ: confirmed Grass / HP80 / Stage 1 from Oddish / National Pokédex No.0044 / Fire Weakness +20 / Retreat Cost 2 / よだれ Grass ×1 + Colorless ×1 for 40 damage, with no Ability. Corrected the one-icon retreat cache to two printed Colorless icons; the combined regression checks exact payment, damage, icon count, and Weakness.
- A1-013 ラフレシア: confirmed Grass / HP140 / Stage 2 from Gloom / National Pokédex No.0045 / Fire Weakness +20 / Retreat Cost 3 / アロマスリープ Grass ×2 + Colorless ×1 for 80 damage and Sleep, with no Ability. Corrected the retreat cache to three printed Colorless icons. The combined regression verifies production parsing to `opponentStatuses: ['Asleep']`, Sleep application from both player and CPU attacks, and that a sleeping Active Pokémon cannot attack or retreat; a blocked retreat does not discard Energy.
- A1-014 パラス: confirmed Grass / HP70 / Basic / National Pokédex No.0046 / Fire Weakness +20 / Retreat Cost 1 / ひっかく Grass ×1 + Colorless ×1 for 30 damage, with no Ability. The combined regression checks exact payment, production damage resolution, and Fire Weakness +20.
- A1-015 パラセクト: confirmed Grass / HP120 / Stage 1 from Paras / National Pokédex No.0047 / Fire Weakness +20 / Retreat Cost 2 / きりさく Grass ×2 + Colorless ×1 for 80 damage, with no Ability. Corrected the one-icon retreat cache to two printed Colorless icons; the combined regression checks exact payment, damage, icon count, and Weakness.
- Shared evidence for A1-011 / A1-012 / A1-013 / A1-014 / A1-015: [A1-011 Oddish](https://www.pokemontcgpocket.app/ja/card/011), [A1-012 Gloom](https://www.pokemontcgpocket.app/ja/card/012), [A1-013 Vileplume](https://www.pokemontcgpocket.app/ja/card/013), [A1-014 Paras](https://www.pokemontcgpocket.app/ja/card/014), [A1-015 Parasect](https://www.pokemontcgpocket.app/ja/card/015), [Japanese Grass card list](https://wikiwiki.jp/poke-poke/カード一覧/草タイプ), and the [official Pokémon National Pokédex](https://www.pokemon.com/us/pokedex/). The strict audit reports all five as `completePass: true`.
- A1-016 コンパン: confirmed Grass / HP60 / Basic / National Pokédex No.0048 / Fire Weakness +20 / Retreat Cost 1 / たいあたり Grass ×1 for 20 damage, with no Ability. The combined A1 runtime regression checks exact print fields, production Energy payment, 20 damage, and Fire Weakness +20.
- A1-017 モルフォン: confirmed Grass / HP80 / Stage 1 from Venonat / National Pokédex No.0049 / Fire Weakness +20 / Retreat Cost 1 / どくのこな Grass ×1 for 30 damage and Poison on the opponent's Active Pokémon, with no Ability. The combined regression checks production parsing to `opponentStatuses: ['Poisoned']`, then calls the production `battle.attack` resolver and verifies `applySpecialCondition` places the opposing Active Pokémon into Poisoned state.
- A1-018 マダツボミ: confirmed Grass / HP60 / Basic / National Pokédex No.0069 / Fire Weakness +20 / Retreat Cost 1 / つるのムチ Grass ×1 for 20 damage, with no Ability. The combined regression checks exact Energy payment, production attack resolution, damage, and Weakness.
- A1-019 ウツドン: confirmed Grass / HP90 / Stage 1 from Bellsprout / National Pokédex No.0070 / Fire Weakness +20 / Retreat Cost 2 / はっぱカッター Grass ×1 + Colorless ×1 for 40 damage, with no Ability. Corrected Retreat display from one icon to the two shown on the exact Japanese print; the combined regression verifies the guarded correction and production attack.
- A1-020 ウツボット: confirmed Grass / HP140 / Stage 2 from Weepinbell / National Pokédex No.0071 / Fire Weakness +20 / Retreat Cost 2 / つるのムチ Grass ×1 + Colorless ×1 for 60 damage. Verified Japanese Ability text is かおりのわな. The combined regression checks the production Ability parser (`gustOpponent`, Active-only, Basic-only), rejects use from the Bench without spending the use, filters out Stage 1 targets, presents multiple Basic targets, and swaps the selected opponent Basic into the Active Spot via the production resolver. Corrected Retreat display from one icon to two, guarded against the exact prior value.
- Shared evidence for A1-016 / A1-017 / A1-018 / A1-019 / A1-020: [Venonat A1-016](https://www.pokemontcgpocket.app/ja/card/016), [Venomoth A1-017](https://www.pokemontcgpocket.app/ja/card/017), [Bellsprout A1-018](https://www.pokemontcgpocket.app/ja/card/018), [Weepinbell A1-019](https://www.pokemontcgpocket.app/ja/card/019), [Victreebel A1-020](https://www.pokemontcgpocket.app/ja/card/020), [Japanese Grass card list](https://wikiwiki.jp/poke-poke/カード一覧/草タイプ), and the [official Pokémon National Pokédex](https://www.pokemon.com/us/pokedex/). The strict audit reports all five as `completePass: true`.
- A1-021 タマタマ: confirmed Grass / HP50 / Basic / National Pokédex No.0102 / Fire Weakness +20 / Retreat Cost 1 / タネばくだん Grass ×1 for 20 damage, with no Ability. The combined A1-021 to A1-025 regression checks exact Japanese detail, production Energy payment, attack damage, and Fire Weakness +20.
- A1-022 ナッシー: confirmed Grass / HP130 / Stage 1 from Exeggcute / National Pokédex No.0103 / Fire Weakness +20 / Retreat Cost 3 / ふみつけ Grass ×1 for 30 base damage; one coin adds 30 damage on heads. Corrected retreat display from one icon to the three printed Colorless icons. The combined regression checks production parser output `coinCount: 1`, `coinBonusDamage: 30`, and actual production battle resolution for both deterministic tails and heads outcomes.
- A1-023 ナッシーex: confirmed Grass / HP160 / Stage 1 from Exeggcute / National Pokédex No.0103 / Fire Weakness +20 / Retreat Cost 3 / トロピカルスイング Grass ×1 for 40 base damage; one coin adds 40 damage on heads; ex knockout is worth 2 points. Corrected retreat display from one icon to the three printed Colorless icons. The combined regression checks parser output `coinBonusDamage: 40` and both actual coin outcomes through the production attack resolver.
- A1-024 モンジャラ: confirmed Grass / HP80 / Basic / National Pokédex No.0114 / Fire Weakness +20 / Retreat Cost 2 / すいとる Grass ×1 + Colorless ×1 for 40 damage and heals 10 HP from itself. Corrected retreat display from one icon to the two printed Colorless icons. The combined regression verifies the production parser output `selfHeal: 10`, actual 10 HP recovery after damage, and the max-HP cap at 80.
- A1-025 ストライク: confirmed Grass / HP70 / Basic / National Pokédex No.0123 / Fire Weakness +20 / Retreat Cost 1 / するどいカマ Grass ×1 for 30 damage, with no Ability. The combined regression checks exact payment, production attack resolution, printed damage, and Fire Weakness +20.
- Shared evidence for A1-021 / A1-022 / A1-023 / A1-024 / A1-025: [Exeggcute A1-021](https://www.pokemontcgpocket.app/ja/card/021), [Exeggutor A1-022](https://www.pokemontcgpocket.app/ja/card/022), [Exeggutor ex A1-023](https://www.pokemontcgpocket.app/ja/card/023), [Tangela A1-024](https://www.pokemontcgpocket.app/ja/card/024), [Scyther A1-025](https://www.pokemontcgpocket.app/ja/card/025), [Japanese Grass card list](https://wikiwiki.jp/poke-poke/カード一覧/草タイプ), and the [official Pokémon National Pokédex](https://www.pokemon.com/us/pokedex/). The strict audit reports all five as `completePass: true`.



- A1-002 フシギソウ: matched the exact Japanese A1-002 print against its card-face image and independent Japanese card references. Confirmed Grass / HP90 / Stage 1 / National Pokédex No.0002 / Fire Weakness +20 / Retreat Cost 2 / はっぱカッター Grass ×1 + Colorless ×2 for 60 damage, with no Ability or attack effect. Corrected the embedded National Pokédex number and the prior single Retreat icon to the two icons shown on the print, guarded against the exact old value. Added `tests/a1-002-ivysaur-attack-runtime-regression.js`, exercising the actual production attack resolver for player and CPU, exact Energy payment, 60 printed damage, and Fire Weakness +20 against an Active Ivysaur. The strict audit reports A1-002 as `completePass: true`.
- A1-001's National Pokédex number is **0001**, and its printed Fire Weakness modifier is **+20**. Its Grass + Colorless, 40-damage Vine Whip is exercised through the production battle resolver for both player and CPU.
- A1-244 is counted separately from A1-185 only because its own Japanese print fingerprint and its own A1-244 runtime attack test both pass; no name-only reprint inheritance is permitted.
- A2-031's evidence list remains limited to its two print-specific regression files; generic tests that do not reference the print ID are not counted as card-specific proof.
- A2-033 マンムー's Frosty Flattening printed cost remains Water ×2 + Colorless ×2 and is covered by its exact-print regression.
- The strict audit artifact is uploaded as `card-complete-pass-audit` in the linked CI run. Do not substitute diagnostic candidate counts for the strict complete-pass count.

### Newly certified A1 Fire batch — A1-031 to A1-035 (2026-12-06)

- A1-031 メェークル: Grass / HP70 / Basic / National Pokédex No.0672 / Fire Weakness +20 / Retreat 1 / ふいをつく Colorless ×1 for 40 damage; tails makes the attack fail. The production parser emits `coinCount:1` and `coinFailDamageZero:true`; player and CPU production battle resolvers were tested with deterministic heads and tails.
- A1-032 ゴーゴート: Grass / HP120 / Stage 1 from Skiddo / National Pokédex No.0673 / Fire Weakness +20 / Retreat 2 / はっぱカッター Grass ×1 + Colorless ×2 for 70. The Retreat cache was corrected from one icon to the two printed icons, guarded against the exact prior value.
- A1-033 ヒトカゲ: Fire / HP60 / Basic / National Pokédex No.0004 / Water Weakness +20 / Retreat 1 / ひのこ Fire ×1 for 30, then discards one Fire Energy. Production parser and player/CPU battle resolver were tested.
- A1-034 リザード: Fire / HP90 / Stage 1 from Charmander / National Pokédex No.0005 / Water Weakness +20 / Retreat 2 / ほのおのツメ Fire ×1 + Colorless ×2 for 60. The Retreat cache was corrected to the two printed icons, guarded against the exact prior value.
- A1-035 リザードン: Fire / HP150 / Stage 2 from Charmeleon / National Pokédex No.0006 / Water Weakness +20 / Retreat 2 / ほのおのうず Fire ×2 + Colorless ×2 for 150, discarding exactly two Fire Energy while preserving the two Colorless Energy. Production parser and player/CPU resolver were tested.
- Combined regression: `tests/a1-031-to-a1-035-fire-runtime-regression.js` checks exact Japanese print fields, exact Energy payments and one-short failures, player/CPU attacks, damage, Weakness, coin outcomes, and typed Energy discard. CI run [47619317876](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/47619317876) — **success**.
- Evidence: Japanese card faces and Japanese card records for all five; independent Game8 references [A1-031](https://game8.jp/pokemon-tcg-pocket/647786), [A1-032](https://game8.jp/pokemon-tcg-pocket/647879), [A1-033](https://game8.jp/pokemon-tcg-pocket/647787), [A1-034](https://game8.jp/pokemon-tcg-pocket/647788), [A1-035](https://game8.jp/pokemon-tcg-pocket/647880), and the official [Pokémon National Pokédex](https://www.pokemon.com/us/pokedex/).


## Previous field-completeness and effect audit — 2026-12-03


## Latest field-completeness and effect audit — 2026-12-03

This snapshot supersedes older progress counts below where they conflict. It distinguishes card-print registration from the actual presence of complete Japanese card fields.

### Japanese card-detail completeness
- Catalogue prints: **3,882**
- Matching embedded Japanese detail records: **3,882** (**0 print IDs missing**)
- Pokémon print records in catalogue: **3,558**
- Pokémon with all required Japanese detail fields present after applying verified runtime field patches and effect-only attack rules: **1,417**
- Pokémon with one or more detail-field gaps to review: **2,141**
- Pokémon records missing attack entries: **208**
- Attack entries missing Energy-cost data: **1,960** (after the A3-001 to A3-008 attack costs were added alongside the four Darkrai prints)
- Attack entries missing an explicit effect-text field: **1,954**
- Attack entries: **3,456**
- Attack entries missing damage notation: **0** (effect-only attacks are not incorrectly flagged)
- Pokémon records missing Weakness data: **112** (null Weakness fields only; value-only `+20` entries on Darkrai and A3-001 to A3-108 have print-specific corrections)
- Pokémon records missing Retreat Cost data: **2,125**
- Ability entries missing one or more required fields: **292**
- Trainer print records: **324**
- Trainer print records with non-empty effect text: **127**
- Trainer print records with effect-text gaps: **197**

These are **field-completeness review candidates**, not proof that every null/empty field is incorrect on the printed card. In particular, a blank field must be checked against the matching Japanese print before filling it; never infer Retreat Cost, Weakness, Energy cost, or effect text. The audit artifact lists the exact print IDs and missing fields. The four embedded records outside the current catalogue are not counted as catalogue coverage.

### Gameplay effect parser audit
- Gameplay shards loaded: **26 / 26**
- Cards scanned: **3,377**
- Remaining unparsed effect candidates: **219**
  - Attack-text candidates: **168**
  - Ability-text candidates: **51**
- Unique candidate card IDs: **217**; unique effect-text families remain subject to per-card implementation checks.
- Full audit: [Regression and effect audit run 47037219143](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/47037219143) — **success**; 26/26 shards loaded and all 3,377 gameplay cards scanned.
- The Mimikyu/Clefairy coin-flip attack-copy effect (A3b-035, B4-064, PA-113), Dragonite B2b-053 Dragon Wave's two-type Energy discard, and Hearthflame Mask Ogerpon's coin-gated Fire Energy attachment (B2-027, B4b-051, B4b-272) are no longer candidates after their parser/runtime connections were added. Prior completed families—including Magcargo A4-031, Celebi Time Recall, Victini Victory Star, Mew/Zoroark attack copying, and Alolan Muk Power of Alchemy—remain resolved.
- Candidate status remains provisional: the next step is to compare each record with generic handlers, card-specific handlers, and the actual battle execution path before calling an effect unsupported.

### Completed this batch
- Added coin-flip opponent-Active attack copying for Mimikyu A3b-035 / PA-113 and Clefairy B4-064. Heads opens the shared opponent attack picker and reuses the existing attack resolver; tails skips the copy path. Recursive copy effects remain excluded. Added heads/tails, parser, effect-only attack, target filtering, and production resolver regressions.
- Added two-type Energy discard parsing for Dragonite B2b-053 Dragon Wave (Discard a [W] and a [L] Energy from this Pokémon). It reuses the existing typed Energy discard runtime to discard one Water and one Lightning Energy, preserving other attached Energy. Added parser, supplemental attack support, and exact Energy-selection regressions.
- Added coin-gated Energy Zone attachment for Hearthflame Mask Ogerpon prints B2-027, B4b-051, and B4b-272. The player/CPU uses the existing Bench target flow; only heads attaches two Fire Energy from the acting side's Energy Zone, while tails attaches none. Added parser, target-order, heads/tails gate, and effect-only attack regressions.
- Connected both new runtime parsers to Cloudflare Pages middleware and the effect-support audit. Full regression, Japanese-detail audit, and effect audit passed in [run 47037219143](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/47037219143).
- Effect audit delta across the three batches: **226 → 219** candidates; attacks **175 → 168**; Abilities remain **51**; unique candidate IDs **224 → 217**. Upper-bound gameplay eligibility increased **2,845 → 2,852 / 3,072** before print-specific Japanese conflicts.
- Implemented Alolan Muk's Power of Alchemy for B2-097, B4b-138, and B4b-325. A shared live Ability lookup now suppresses Basic Pokémon Abilities on both boards whenever a non-Basic suppressor is in play; Evolution Pokémon keep their Abilities, and Basic Abilities become available again immediately when the last Muk leaves play. This applies across passive checks, Checkup, attack/damage, Ability activation, CPU, and the field UI.
- Added `functions/basic-pokemon-ability-suppression.mjs` and `tests/basic-pokemon-ability-suppression-regression.js`; wired the suppression patch into Cloudflare Pages middleware and the effect audit. Full regression and both audit steps passed in [run 47034180570](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/47034180570).
- Added shared support for the exact opponent-Active attack-copy text used by Mew ex Genome Hacking and Zoroark Foul Play. The chosen attack is passed into the existing battle attack resolver, so its attack cost/effect handling is reused; recursive copies are excluded. Covered Mew ex prints A1A-032/A4b-159 and Zoroark C1-088.
- Added `functions/copy-opponent-active-attack.mjs` and `tests/copy-opponent-active-attack-regression.js`, and connected the patch to both Cloudflare Pages middleware and the effect-support audit. Regression, Japanese-detail audit, and effect audit passed in [run 47033079633](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/47033079633).
- Separated exact-print verification status from battle eligibility: missing Japanese localization no longer automatically blocks a Pokémon whose gameplay data and effect handlers are complete; real field conflicts and unsupported effects remain blocking.
- Implemented the exact-print card verification/playability separation and confirmed that Japanese localization gaps no longer block a gameplay-complete Pokémon when effects are supported; true conflicts, incomplete gameplay fields, and unsupported attack/Ability handlers still block deck registration.
- Fixed Moltres ex (A1-047 and reprint A4b-067) Inferno Dance: flip three coins, then attach one Fire Energy for each heads to any Benched Fire Pokémon. Player chooses each attachment target; CPU uses a legal Fire Bench target. Added dedicated player/CPU, zero-to-three heads, multi-target, invalid-target, and Active/Bench source regressions.
- Full CI after Moltres integration: all regression tests and Cloudflare Pages deployment succeeded. Effect audit loaded 26/26 shards and scanned 3,377 cards; parser candidates decreased from 195 to 193 attacks and remain 66 Abilities (259 total candidate entries, 257 unique card IDs). Candidates remain provisional pending card-specific runtime checks.
- Kept verification scoped to the exact print ID rather than copying a reprint peer's incomplete status.
- Corrected four Dragon-type prints with explicitly absent Weakness: A1-183 ミニリュウ, A1-184 ハクリュー, A1-185 カイリュー, and A1-244 カイリュー (alternate art).
- Added the verified attack Energy costs for A2-109 ダークライ and A2-110 ダークライex: 悪エネルギー2個 + 無色エネルギー1個.
- Fixed the Japanese-detail completeness audit so a non-empty explicit effect is sufficient for an effect-only attack with no printed numeric damage. This removed 65 false-positive incomplete records.
- Effective Japanese Pokémon detail coverage after these changes: **1,095 complete / 2,463 incomplete**; all twenty print-scoped field corrections are included in both runtime and audit output.
- Additional exact-print corrections: Mew ex prints A1A-032/077/083/086 use Darkness +20; Druddigon A1a-056, Gible/Gabite/Garchomp A2-121/122/123/175, and Giratina A2a-061 record no Weakness; Eevee A1A-061 uses Fighting +20 and Chatot A1A-062 uses Lightning +20.
- Corrected malformed value-only Weakness entries on all four Darkrai prints (A2-109/110/187/202) to Grass +20, alongside their Darkness ×2 + Colorless ×1 attack costs.
- GitHub Actions: [full regression and audit run 46586132716](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/46586132716) — **success**, including pack catalogue, data proxy, cancellation, deck, and battle-related regression checks.

- Completed A3-001 through A3-008 from the Japanese set card index: filled each print's Fire Weakness +20, exact Retreat Cost and energy icons, and the attack's Energy cost / damage / explicit effect text. A3-004's Retreat Cost is zero. No HP values were changed; the existing A3-001 HP 60 was already correct.
- This eight-print batch moves the Pokémon detail audit from **1,095 / 2,463** to **1,103 / 2,455** complete/incomplete, reduces missing Retreat Cost 2,441 → 2,433 (the Weakness null-count remains 128 because A3's prior value was malformed `+20`, not null), attack Energy-cost gaps 2,259 → 2,251, and missing effect-text fields 2,253 → 2,245.
- Completed A3-009 through A3-016: restored the missing Rowlet A3-010 and Lurantis A3-015 attacks; corrected Decidueye ex A3-012 to its two printed attacks (Colorless ×2 effect-only snipe, then Grass ×2 / 80 damage); filled remaining attack costs/effect fields, Fire +20 Weakness, and one-Colorless Retreat Cost.
- A3-012's first attack deals 100 damage only to an already-damaged opposing Pokémon; its printed damage field is intentionally empty and its effect carries the 100-damage instruction. A3-010 and A3-015 are also effect-only attacks with no numeric damage label.
- This adds eight complete Pokémon records and three attack entries (one additional attack on Decidueye ex plus two restored missing attacks): **1,111 complete / 2,447 incomplete**, **228** Pokémon with no attack entries, **2,417** missing Retreat Costs, **2,237** missing attack Energy costs, and **2,231** missing attack effect-text fields.

- Completed A3-017 through A3-024: restored Fire +20 Weakness and Retreat Cost icons, all attack Energy costs/effect text, and converted Wimpod A3-021's bare Ability-name string into a complete structured Japanese Ability (にげごし).
- A3-021 Ability: on the first turn only, this Pokémon's Retreat Cost is reduced to zero. Its printed attack remains 30 damage and requires Grass ×1 + Colorless ×2.
- This eight-print batch produces **1,119 complete / 2,439 incomplete** Pokémon detail records; missing Retreat Cost 2,425 → 2,417; attack Energy gaps 2,245 → 2,237; attack effect-text gaps 2,239 → 2,231; Ability entries missing fields 295 → 294.
- Reference cross-check: [A3-017 to A3-024 Japanese Grass card list](https://wikiwiki.jp/poke-poke/カード一覧/草タイプ), with [Shiinotic A3-017](https://www.pokemontcgpocket.app/ja/card/A3-017). Sources are community references, not an official data API.

- Source cross-check: [Japanese card-list table for A3-009–A3-016](https://wikiwiki.jp/poke-poke/カード一覧/草タイプ), including the two-attack Decidueye ex and effect-only attacks. This is a community reference, not an official API.

- Reference cross-check: [Grass-type card index A3-001–A3-008](https://wikiwiki.jp/poke-poke/カード一覧/草タイプ), plus individual Japanese card pages such as [A3-003](https://www.pokemontcgpocket.app/ja/card/A3-003) and [A3-004](https://www.pokemontcgpocket.app/ja/card/A3-004). These are independent fan references, not official data endpoints.

- Implemented Bombirdier's Villainous Delivery for prints `b3-115`, `b4b-151`, and `b4b-332`: each Benched copy reduces the Retreat Cost of its own Active Darkness Pokémon by 1.
- Added a typed, Bench-scoped passive reduction to the shared retreat-cost calculator. It does not reduce a non-Darkness Active Pokémon or Bombirdier while Bombirdier is Active; multiple Benched copies stack and the final cost is clamped at zero.
- Added `tests/bombirdier-retreat-reduction-regression.js`, connected the runtime patch to Cloudflare and the effect audit, and tested parser output plus player/CPU cost calculations.
- Latest audit delta: **269 → 266** candidates; attacks **195 → 195**; Abilities **74 → 71**; unique candidate IDs **267 → 264**; effect-text families **197 → 196**.
- Implemented Celesteela's Ultra Thrusters Ability for the three matching prints (`a3a-062`, `a4b-304`, `a4b-305`): retain gameplay `special_tags`, require the Active Pokémon and chosen Bench Pokémon to carry the `ultra_beasts` tag, and share the same resolution with CPU turns.
- Added `functions/celesteela-ultra-thrusters.mjs`, connected it to the Pages middleware and parser audit, and added player/CPU regressions for the Active/Bench tag gates, switch result, Special Condition cleanup, and Ability-use state.
- Latest audit delta: **272 → 269** candidates; attacks **195 → 195**; Abilities **77 → 74**; unique candidate IDs **270 → 267**; effect-text families **198 → 197**.
- Added a reusable runtime handler for Magcargo A4-031: select three times at random from all other Pokémon on both boards and apply 50 damage per selection, with repeated damage accumulating on the same target.
- Excluded the attacking Pokémon and already Knocked Out targets from the random pool.
- Applied Weakness only when an opposing Active Pokémon is selected; allied targets and either Bench do not receive Weakness.
- Reused the existing damage-prevention and Knockout-batch path.
- Added focused parser/runtime tests for repeated hits, Active-only Weakness, Knocked Out target removal, and CPU-side damage display.\n- Reused the existing hand-reveal modal for Mew/Noctowl-style attacks and the existing pre-damage Tool-discard handler for Purrloin; CPU-side reveal remains private to the CPU rather than incorrectly displaying the player's hand to the player.
- Updated the generic effect audit to run against the same runtime-patched parser that Cloudflare serves.
- Expanded the Japanese detail audit to separate missing print IDs from field-level gaps and added tests for partial records.
- Latest full CI run: [Regression tests, run 46557042797](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/46557042797) — success. This includes the full `tests/*.js` suite, Japanese-detail coverage audit, and card-effect support audit.
- Added the shared random Active evolution handler for Magikarp `b1-050`, `b4b-059`, `b4b-277` and Zorua `b3-105`, `b4b-145`, `b4b-329`; the six matching parser candidates are now resolved by the runtime.
- Added shared targeted attack healing for `Heal N damage from 1 of your Pokémon`, covering `b1a-035`, `pb-034`, and `b3-127`. The printed 20/30 healing values are preserved, only damaged targets are selectable, and healing is capped at maximum HP.
- Added the shared opposing-Active damage bypass for Swift on Ledian `b2-002`, Staryu `b4-032`, and Starmie `b4-033`. It ignores Weakness and defending Active damage effects, while preserving secondary-effect protection and normal Bench calculations.
- Added the shared random Energy-zone attachment for Sableye `b3a-040` and `pb-070`; only Energy types both listed by the card and available in the acting side's Energy Zone can be selected and attached to the chosen Bench Pokémon.
- Latest effect audit: **276 candidates** (199 attack, 77 Ability), **274** unique candidate card IDs; **26/26** shards loaded and **3,377** cards scanned.

- Verified and supplied complete Japanese Ability entries for A1-007 バタフリー, A1-020 ウツボット, A1-089 ゲッコウガ, and A1-098 レアコイル. The patch updates only each card's single Ability entry and preserves its other embedded fields.
- Added an idempotent Cloudflare Pages middleware patch plus a strict regression covering the four exact Japanese names/effects and preservation of HP/type/stage/Weakness/Retreat fields.
- Source check: the matching Japanese print pages on pokemontcgpocket.app, cross-checked against independent Japanese card references where available. These are community-maintained reference pages, not official Pokémon publications.

- Verified and supplied Japanese Ability entries for A1-061 ニョロボン（はんげき）, A1-067 パルシェン（シェルアーマー）, A1-123 ゲンガーex（かげのじゅばく）, and A1-125 スリーパー（ねむりのふりこ）. Only each card's single Ability entry is changed; all other fields are preserved.
- Expanded the same regression to assert all eight patched Japanese Ability entries and the updated completeness totals.
- Source check: the matching Japanese card pages on pokemontcgpocket.app and independent Japanese card references where available; these are community-maintained reference pages, not official Pokémon publications.

- Verified and supplied Japanese Ability entries for A1-132 サーナイト（トランスシェイド）, A1-177 マタドガス（もれだすガス）, A1-182 メルメタル（ハードコート）, and A1-188 ピジョット（おいはらう）. Only each card's single Ability entry is changed; all other fields are preserved.
- Extended the A1 Ability regression to cover all twelve patched prints and the updated completeness totals.
- Source check: matching Japanese print pages on pokemontcgpocket.app, cross-checked against Japanese card references for text not fully exposed in image labels; these are community-maintained references, not official Pokémon publications.

- Verified and supplied Japanese Ability entries for six additional A1 prints: A1-209 / A1-249 ポリゴン（データスキャン）, A1-243 マタドガス（もれだすガス）, A1-245 ピジョット（おいはらう）, and A1-261 / A1-277 ゲンガーex（かげのじゅばく）. Each print ID is patched independently while retaining the same verified text for the corresponding same-effect reprint.
- Extended the Ability regression to cover all eighteen A1 prints patched so far and the updated completeness totals.
- Source check: matching Japanese print pages on pokemontcgpocket.app and Japanese card-list references; these are community-maintained references, not official Pokémon publications.

- Verified and supplied six Japanese Ability entries from the A3 set: A3-021 コソクムシ（にげごし）, A3-048 アシレーヌ（ヒールメロディ）, A3-054 ナマコブシ（とびだすなかみ）, A3-066 オドリドリ（しんぴのまもり）, A3-080 キュワワー（フラワーガード）, and A3-087 ルナアーラex（サイココネクト）. The text was checked against Japanese print references, including energy-type symbols where source pages render icons instead of text.
- Extended the Japanese Ability regression to cover the six A3 entries and updated completeness totals. These Ability descriptions do not by themselves claim that every corresponding battle effect is implemented; effect-runtime coverage remains a separate audit.

- These six A3 Ability additions do not make the full Pokémon records complete by themselves: the cards still have separate attack-cost/effect or Retreat Cost gaps. The audit therefore keeps the full-record count at **1,009 complete / 2,549 incomplete**, while the missing-Ability-entry count falls to **307**.
- Verified and supplied six more Japanese Ability entries from the A3 set: A3-096 ローブシン（こんじょう）, A3-104 ナゲツケサルex（オフロードパス）, A3-109 アローラペルシアン（ファーコート）, A3-122 ソルガレオex（ライジングロード）, A3-141 ネッコアラ（ぜったいねむり）, and A3-163 ナマコブシ（とびだすなかみ）. For A3-104, the Japanese card list confirms the transferred energy is 闘エネルギー, not every energy type.
- The six records still have separate attack-cost/effect and/or Retreat Cost gaps, so they remain in the incomplete-record list. Full detail counts remain **1,009 complete / 2,549 incomplete**; the missing-Ability-entry count falls from **319 to 313**.
- The regression now covers all thirty verified Ability print IDs and asserts that A3 records have no Ability gap without falsely requiring their unrelated missing fields to be complete.
- Source check: matching Japanese card entries: ローブシン A3-096, ナゲツケサルex A3-104, アローラペルシアン A3-109, ソルガレオex A3-122, ネッコアラ A3-141, and ナマコブシ A3-163.

- Verified and supplied six alternate-print Japanese Ability entries: A3-165 オドリドリ（しんぴのまもり）, A3-168 キュワワー（フラワーガード）, A3-179 ネッコアラ（ぜったいねむり）, A3-186 ルナアーラex（サイココネクト）, A3-187 ナゲツケサルex（オフロードパス）, and A3-189 ソルガレオex（ライジングロード）. Same-effect reprints use the verified text for the corresponding base print; Fighting/Psychic Energy symbols were resolved to 闘/超エネルギー.
- These print records still have unrelated attack and/or Retreat Cost gaps, so full record counts remain **1,009 complete / 2,549 incomplete**; missing Ability entries fall from **313 to 307**.
- Extended the Japanese Ability regression to all thirty-six print IDs patched so far.

- Verified and supplied six more A3 Japanese Ability entries: A3-204 ルナアーラex（サイココネクト）, A3-205 ナゲツケサルex（オフロードパス）, A3-207 ソルガレオex（ライジングロード）, A3-229 プクリン（やすらぎのうた）, A3-234 ゲンガーex（かげのじゅばく）, and A3-238 ルナアーラex（サイココネクト）. Psychic/Fighting Energy icon types were recorded as 超/闘エネルギー.
- These records also retain separate attack and/or Retreat Cost gaps. Full-record counts stay **1,009 complete / 2,549 incomplete**; missing Ability entries fall from **307 to 301**.
- Expanded the regression to all forty-two individual print IDs patched so far, including distinct alternate-art IDs.
- Source check: matching Japanese print pages for A3-204, A3-205, A3-207, A3-229, A3-234, and A3-238.

- Verified and supplied six more Japanese Ability details: A3-239 ソルガレオex（ライジングロード）, A3A-097 ピジョット（おいはらう）, A4-015 ワタッコ（コットンフライト）, A4-021 ツボツボex（かたいこうら）, A4-023 チェリンボ（はりきりフルーツ）, and A4-029 バクフーン（バーニングブレス）.
- A3A-097 had only an Ability gap, so it becomes one fully complete record. The other five retain separate Attack/Retreat gaps. Strict totals: **1,010 complete / 2,548 incomplete**; missing Ability entries fall from **301 to 295**.
- The Cherubi A4-023 reduction is specifically one Grass Energy, matching the Japanese energy symbol on the card; it is not a generic Colorless-energy reduction.
- Extended the regression to all forty-eight individual print IDs patched so far.

### Current next priorities
1. Verify and complete Japanese card-detail fields in print/set batches, beginning with Ability records and attack costs/effect text that have identifiable source references; keep uncertainty explicit.
2. Triage the 292 effect candidates by shared effect family, then implement a reusable handler and runtime regression for each genuinely unsupported family.
3. Check deck eligibility only after required Japanese details and attack/Ability execution are verified; do not unlock cards with unsupported behavior.

## Baseline audit snapshot

### Japanese card detail data
- Catalog prints: **3,882**
- Embedded Japanese details: **3,886 records**
- Catalog prints matched to details: **3,882**
- Missing embedded Japanese detail: **0 prints** (**100.00%** coverage)
- Embedded detail records outside the current pack catalogue: **4**
- Scope: embedded index snapshot only; external runtime card data is separate.

The latest embedded-index audit reports no missing Japanese detail prints. Four embedded records remain outside the current pack catalogue and are tracked separately. The audit is scoped to the embedded index snapshot; external runtime card data is separate.

### Effect parser audit
- Set shards loaded: **26 / 26**
- Unparsed effect candidates: **353**
  - Attack text candidates: **268**
  - Ability text candidates: **85**
- Unique card IDs with candidates: **349**

These are review candidates, not confirmed unsupported cards. Some may already have card-specific handlers outside generic parsers. The CI artifact `card-effect-support-audit` contains the full candidate records and source effect text.

## P0 battle correctness pass completed — 2026-12-01

- Completed the tracked P0 review for Active/Bench Knockout routing, attack Weakness, reactive Knockouts, simultaneous point resolution, and promotion order.
- Confirmed KO processing derives the actual zone from the target (`active` or `bench`), not a stale caller flag; Ability KOs against Active/Bench targets and self-KO from Active/Bench are covered.
- Confirmed attack Knockout prevention, Active-only retaliation, Spiritomb-style KO splash, point-prevention Abilities, counter-KO chains, discard/removal, and player/CPU promotion are covered by runtime regressions.
- Fixed a mismatch in CPU damage previews: `calcDamagePreview` previously added Weakness +20 to a weak Benched target even though actual Bench damage correctly does not receive Weakness. The served game now uses the shared Active-only Weakness helper in previews as well.
- The large embedded `index.html` is kept intact. Cloudflare Pages middleware applies the narrow source correction to the homepage response; `_routes.json` limits Function invocation to `/` and `/index.html`, leaving image and other static assets outside the middleware route.
- Added `tests/battle-weakness-preview-runtime-regression.js`, which patches the current source, executes the resulting `calcDamagePreview`, and verifies Active +20, Bench +0, and ignore-Weakness behavior.
- Latest full CI run: [Regression tests, run 46557042797](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/46557042797) — success. This includes the full `tests/*.js` suite and both audits.
- Verified main commit: `8cfe2d2966e9e3f6b913359bc6ba38c8ab991754`.
- Scope boundary: this closes the tracked P0 battle-correctness pass; it does not claim every card-specific effect in the later parser-candidate audit is already implemented. Cloudflare's actual deployment status is not exposed by this GitHub Actions run and is not independently confirmed here.

## Japanese detail batch completed (2026-11-29)

- Added **11 print-level Japanese records**: A1A-001 through A1A-011 (タマタマ〜ギャロップ).
- Each record includes card name, HP, type, evolution stage, weakness, retreat cost, attack name, damage, energy cost, and attack text; ジャローダ also includes its 特性 name and text.
- Source: Pocket-DB, an **unofficial fan archive based on game files**. Each record retains its individual source URL. The values were checked against the corresponding PocketDecks v5 gameplay records; this does not make either reference source an official source.
- Improved comparison normalization so display suffixes such as 80+ / 50x, implied single-coin wording, and passive references to attached Energy do not create false conflicts. All 11 added records passed the runtime comparator against their English print records.
- Current embedded Japanese detail gap after two verified batches: **904 prints**. Continue in collector-number batches and do not infer unverified fields.


## Japanese detail batch completed — additional A1a records (2026-11-29)

- Added **4 more print-level Japanese records**: A1A-015 (ヤトウモリ), A1A-016 (エンニュート), A1A-020 (ケイコウオ), and A1A-027 (エレブー).
- Each includes HP, type, evolution stage, weakness, retreat, attack name, damage, cost and Japanese effect text where present. All four retain an individual Pocket-DB reference URL.
- Source records were checked against their corresponding PocketDecks v5 gameplay entries; all four passed the runtime print comparator. Pocket-DB is an unofficial game-file-based fan archive, not an official publication.
- Added a narrow comparison rule for the selected-target count in エレブー's 「相手のポケモン1匹」 wording, which is ordered differently in the English source sentence. A dedicated regression test protects that equivalence.
- Current missing Japanese detail count: **904 prints** (**76.71%** print-level coverage).


## Japanese detail batch completed — A1a cards 012–018 (2026-11-29)

- Added **4 print-level Japanese records**: A1A-012 (ブーバー), A1A-013 (メラルバ), A1A-014 (ウルガモス), and A1A-018 (ギャラドスex).
- Added HP, type, evolution stage, weakness, retreat cost, Japanese attack name, damage, energy cost, and Japanese attack text where printed. All records retain their individual GameVika card-page URL.
- GameVika is an unofficial fan reference site. The four Japanese records were cross-checked field-by-field against PocketDecks v5 gameplay records; all passed the runtime comparator.
- Added a narrow comparator rule for 「ランダムに1個トラッシュ」 versus “discard a random Energy”, with a dedicated regression test.
- Current missing Japanese detail count: **900 prints** (**76.82%** print-level coverage).


## Japanese detail batch completed — A1a cards 022–025 (2026-11-29)

- Added **4 print-level Japanese records**: A1A-022 (カムカメ), A1A-023 (カジリガメ), A1A-024 (ウッウ), and A1A-025 (ピカチュウ).
- Each record includes HP, type, evolution, weakness, retreat, attack name, damage, cost and its printed Japanese attack text. Each record retains its individual GameVika card-page URL.
- GameVika is an unofficial fan reference site. All four records passed the runtime comparator against the matching PocketDecks v5 gameplay entries.
- Expanded target-zone matching for Japanese/English type-qualified Bench phrases, such as 「自分のベンチの雷ポケモン」 and “your Benched [L] Pokémon”; added a focused regression test for Pikachu.
- Current missing Japanese detail count: **896 prints** (**76.92%** print-level coverage).


## Japanese detail batch completed — A1a cards 017, 019, 021, 026 (2026-11-29)

- Added **4 print-level Japanese records**: A1A-017 (コイキング), A1A-019 (シャワーズ), A1A-021 (ネオラント), and A1A-026 (ライチュウ).
- Added HP, type, evolution stage, weakness, retreat cost, attack name, damage, printed Energy cost, and full Japanese attack text. シャワーズ also includes its 「おしながす」 Ability and the Water-Pokémon/Water-Energy transfer condition.
- Each record links to its individual GameVika Japanese card page. HP, type, weakness, retreat, and Energy symbols were checked against the corresponding card records; Japanese attack and Ability wording was cross-checked against matching Japanese card pages on pokemontcgpocket.app. These are fan-maintained reference sources, not official Pokémon publications.
- Expanded the Japanese-detail regression test to verify all four records and their key effects. Updated the embedded-detail count, matched-print count, and missing-print count.
- Current embedded Japanese detail gap: **892 prints** (**77.02%** print-level coverage).


## Japanese detail batch completed — A1a cards 028–031 (2026-11-29)

- Added **4 print-level Japanese records**: A1A-028 (バチュル), A1A-029 (デンチュラ), A1A-030 (デデンネ), and A1A-031 (ミュウ).
- Added HP, type, stage, weakness, retreat, attack names, Energy costs, and effects. The records preserve the attack-specific behavior: デンチュラ's next-turn Retreat restriction, デデンネ's coin-gated Paralysis, and ミュウ's opponent-hand reveal.
- Each record retains its individual GameVika Japanese card-page URL. Stats and attack text were cross-checked against the matching card records; GameVika is an unofficial fan reference, not an official Pokémon publication.
- Expanded the coverage regression test to validate the four records and their key effects.
- Current embedded Japanese detail gap: **888 prints** (**77.13%** print-level coverage).


## Japanese detail batch completed — A1a cards 033–036 (2026-11-29)

- Added **4 print-level Japanese records**: A1A-033 (シンボラー), A1A-034 (リグレー), A1A-035 (オーベム), and A1A-036 (フラベベ).
- Added HP, type, stage, weakness, retreat, attack names, Energy costs, and effect text. This includes シンボラー's draw effect, オーベム's Bench-count damage bonus, and フラベベ's Sleep effect.
- Each record retains its individual GameVika Japanese card-page URL. Printed card fields and attack wording were checked against the matching card records; GameVika is an unofficial fan reference.
- Expanded the coverage regression test for these four records and their effect text.
- Current embedded Japanese detail gap: **884 prints** (**77.23%** print-level coverage).


## Japanese detail batch completed — A1a cards 037–040 (2026-11-29)

- Added **4 print-level Japanese records**: A1A-037 (フラエッテ), A1A-038 (フラージェス), A1A-039 (ペロッパフ), and A1A-040 (ペロリーム).
- Added HP, type, stage, weakness, retreat, attack names, Energy costs, and Japanese effect text. The records include フラエッテ's 10-HP self-heal and フラージェス's 20-HP heal to all of your Pokémon.
- Each record retains its individual GameVika Japanese card-page URL. The reference is fan-maintained and is not an official Pokémon publication.
- Added assertions for all four records and both healing effects.
- Current embedded Japanese detail gap: **880 prints** (**77.33%** print-level coverage).


## Japanese detail batch completed — A1a cards 041–044 (2026-11-29)

- Added **4 print-level Japanese records**: A1A-041 (マンキー), A1A-042 (オコリザル), A1A-043 (イシツブテ), and A1A-044 (ゴローン).
- Added HP, type, stage, weakness, retreat, attack names, Energy costs, and effects. マンキー's coin-fail condition is recorded verbatim as 「コインを1回投げウラなら、このワザは失敗。」.
- Each record retains its individual GameVika Japanese card-page URL. GameVika is a fan-maintained reference and is not an official Pokémon publication.
- Expanded the coverage regression test to verify all four entries and the coin condition.
- Current embedded Japanese detail gap: **876 prints** (**77.43%** print-level coverage).


## Japanese detail batch completed — A1a cards 045–048 (2026-11-29)

- Added **4 print-level Japanese records**: A1A-045 (ゴローニャ), A1A-046 (プテラex), A1A-047 (マーシャドー), and A1A-048 (イシヘンジン).
- Added complete card stats and attack data. ゴローニャ's next-turn damage reduction, プテラex's 「げんしのさだめ」 Ability, and マーシャドー's previous-turn Knock Out condition are recorded explicitly.
- Each record retains its individual GameVika Japanese card-page URL; プテラex's Japanese Ability text was cross-checked against a second Japanese card reference. These are fan-maintained references, not official Pokémon publications.
- Expanded coverage regression assertions for all four entries and their nontrivial effects.
- Current embedded Japanese detail gap: **872 prints** (**77.54%** print-level coverage).


## Japanese detail batch completed — A1a cards 049–052 (2026-11-29)

- Added **4 print-level Japanese records**: A1A-049 (ドガース), A1A-050 (マタドガス), A1A-051 (チョロネコ), and A1A-052 (レパルダス).
- Added HP, type, stage, weakness, retreat, attack names, Energy costs, and printed Japanese effect text. This records ドガース's random Basic-Pokémon search-to-Bench effect and マタドガス's coin-gated attack failure on the opponent's next turn.
- Each record retains its individual GameVika Japanese card-page URL. GameVika is an unofficial fan reference, not an official Pokémon publication.
- Expanded the coverage regression test for these four cards and the two nontrivial attack effects.
- Current embedded Japanese detail gap: **868 prints** (**77.64%** print-level coverage).


## Japanese detail batch completed — A1a cards 053–060 (2026-11-29)

- Added **8 print-level Japanese records**: A1A-053 (フシデ), A1A-054 (ホイーガ), A1A-055 (ペンドラー), A1A-056 (クリムガン), A1A-057 (ポッポ), A1A-058 (ピジョン), A1A-059 (ピジョットex), and A1A-060 (ケンタロス).
- Added HP, type, stage, weakness, retreat, attack names, Energy costs, and effects. This includes Poison and Poison-conditioned bonus damage, クリムガン's さめはだ Ability, ピジョットex's opponent-Bench-count bonus, and ケンタロス's Pokémon ex condition.
- Each record retains an individual GameVika Japanese card-page URL. The pages were used for printed card stats, attack names, costs, and Japanese effect wording; GameVika is an unofficial fan reference, not an official Pokémon publication.
- Expanded the coverage regression test for all eight cards and their key effects.
- Current embedded Japanese detail gap: **860 prints** (**77.85%** print-level coverage).

## Prioritized implementation plan

### P0 — Fix confirmed gameplay correctness issues (completed 2026-12-01)
- [x] Active/Bench KO zone handling and Ability/self-KO target zones.
- [x] Active-only Weakness for actual damage and CPU damage previews.
- [x] Retaliation, KO-prevention, point-prevention, and counter-KO ordering.
- [x] Simultaneous Knockout point calculation, discard/removal, win checks, and player/CPU promotion.
- [x] Full regression suite and Japanese card detail coverage audit on main (run 46520879642).

### P1 — Resolve Japanese card details
- Work through missing IDs by pack/set in manageable batches.
- Verify card name, HP, stage/evolution, type, weakness, retreat, attacks, Ability, and effect text for each print.
- Keep conflicting or uncertain records unverified rather than silently accepting them.
- Track the four embedded records outside the current pack catalogue separately.

### P1 — Review parser candidates and implement missing effects
- Triage the 353 candidates by effect family and shared parser opportunity.
- Confirm candidates against the runtime/card-specific implementation before labeling unsupported.
- Implement reusable effect handlers with regression tests for the effect and target/condition/timing semantics.
- Include Trainer-card playability/execution paths in the review; do not unlock unsupported Trainers.

### P1 — Deck playability
- Verify unlock gate behavior for supported Abilities and attacks.
- Expand supported card unlocks only after data verification and effect execution are confirmed.
- Audit Trainer support separately from Pokémon; collection-only cards remain locked until their execution path is implemented.

### P2 — CPU, online, and interface verification
- Add CPU turn tests for each supported effect family.
- Add online sync tests for state changes, energy moves, status, KOs, and promotion.
- Run browser E2E checks for home/deck/battle deck selection and deck editing.
- Profile large-card catalogue rendering and check external-data failure/recovery.

## Audit outputs

GitHub Actions uploads two artifacts per regression run:
- `japanese-card-detail-coverage`: exact missing print-level detail list and summary.
- `card-effect-support-audit`: source effect text candidates for parser review.

This snapshot is dated and should be regenerated after every data or parser update. Counts are not guarantees of full gameplay correctness.

## First effect-family triage from the audit (2026-11-29)

The audit sample shows shared implementation opportunities; treat the following as examples to verify against card-specific handlers, not as confirmed bugs:

- **Energy-zone attachment / distribution:** a1-047 Moltres ex (coin-count attachment to Bench); a4-034 Ho-Oh ex (three Energy types distributed); a2-075 Uxie (Energy transfer to named Pokémon).
- **Attack copying:** a1-205 Ditto; a1a-032 Mew ex; a3b-035 Mimikyu (conditional coin flip copy). Requires validating copied attack costs, targets, and effects.
- **Knockout/self-damage and HP manipulation:** a2-089 Rampardos (self-damage on KO); a3a-058 Bewear (coin-based KO); a2-135 Bidoof (halve remaining HP); a4-082 Xatu (set HP to 10 on heads).
- **Random/repeated multi-target:** a4-031 Magcargo (random Pokémon selected repeatedly; damage must accumulate by target).
- **Reveal/discard/shuffle:** a1a-031 Mew (reveal hand); a2-140 Purugly (select and shuffle a card from opponent's hand); a3a-045 Purrloin (discard opponent's Active Tools).
- **Delayed attack reactions / prevention:** a3-039 Alolan Sandslash and a3b-048 Togedemaru (attack retaliation); a4-131 Chansey (coin-based attack prevention).
- **Ability energy/position/state changes:** a3a-062 Celesteela (Ultra Beast switch); a3b-009 Flareon ex (discard Energy to attach from discard plus self-damage); a4a-037 Latios (conditional retreat cost); b1-073 Greninja ex (switch Active Water Pokémon); b2-103 Spiritomb (KO-triggered spread damage).
- **Global/passive modifiers and restrictions:** b1-018 Lilligant (+HP to Grass Pokémon); a4-084 Unown (damage reduction); a4-085 Unown (attack bonus); a3-075 Banette (restrict Energy attachment); a3-140 Oranguru (attack and retreat cost increase).

Suggested implementation sequence: reusable target/selection resolver → random/repeated target accumulation → Energy attachment/distribution → reveal/hand manipulation → delayed reaction/prevention → global modifiers and conditional Abilities. Add focused regression tests for each family before unlocking more cards.


## Japanese detail batch completed — A1a-032 (2026-11-30)

- Added one print-level Japanese record: A1A-032 (ミュウex).
- Verified HP 130, Psychic type, Basic stage, Darkness weakness, retreat cost of one Colorless Energy, and both printed attacks: 「サイコショット」 (20) and 「ゲノムハック」.
- Recorded the exact Genome Hacking text: 「相手のバトルポケモンが持っているワザを1つ選び、このワザとして使う。」
- Cross-checked the Japanese card fields and attack costs against GameVika and Game8 card references. Both are unofficial reference sites, not official Pokémon publications.
- Added focused regression assertions for the print identity, stats, both attack names, costs, and effect text.
- Updated embedded detail coverage from 3,026 to 3,027 records; matched unique catalogue print IDs from 3,021 to 3,022; missing Japanese detail count from 861 to **860 prints** (**77.85%** print-level coverage). The audit now counts unique matched print IDs so alternate key casing cannot inflate coverage.


## Japanese detail batch completed — A1a cards 061–062 (2026-11-30)

- Added two verified print-level Japanese records: A1A-061 (イーブイ) and A1A-062 (ペラップ).
- イーブイ: HP 60, 無色タイプ, たね, 闘弱点, にげるコスト1, 「れんぞくステップ」20×. The printed text is 「ウラが出るまでコインを投げ、オモテの数×20ダメージ。」.
- ペラップ: HP 60, 無色タイプ, たね, 雷弱点, にげるコスト1, 「ものまね」. The printed text is 「自分の手札をすべて山札にもどす。相手の手札の枚数ぶん、自分の山札を引く。」.
- Cross-checked the print numbers, stats, Energy costs, and Japanese attack text against GameVika and Japanese Pocket card listings, with a second independent card database for the Eevee attack notation. These are reference databases, not official Pokémon publications.
- Added focused regression coverage for both print identities, stats, weaknesses, retreat costs, attack names, damage, Energy costs, and complete effect text.
- Updated embedded Japanese details from 3,027 to 3,029 records; matched unique catalogue print IDs from 3,022 to 3,024; missing Japanese details from 860 to **858 prints** (**77.90%** print-level coverage).

## Japanese detail batch completed — A1a cards 063–065 (2026-11-30)

- Added three print-level Trainer detail records: A1A-063 (ひみつのコハク), A1A-064 (ポケモンの笛), and A1A-065 (幻の石板).
- ひみつのコハク is retained as a Trainer Item with its fossil-style text and HP 40, rather than incorrectly converting it into a regular Pokémon record. Its text records the ability to enter play as a Colorless Basic Pokémon and to be discarded during your turn; it cannot retreat.
- ポケモンの笛 records the effect to choose a Basic Pokémon from the opponent's discard pile and put it on the opponent's Bench.
- 幻の石板 records the top-deck check: add the revealed card to hand if it is a Psychic Pokémon; otherwise put it on the bottom of the deck.
- Japanese text and print identities were checked against the Japanese TCG Pocket card pages and independently cross-checked against Game8. These are community/reference databases, not official Pokémon publications.
- Added dedicated assertions for each Trainer subtype, effect text, identity, and source reference; the full regression suite is run before committing.
- Updated embedded Japanese details from 3,029 to 3,032 records; matched unique catalogue print IDs from 3,024 to 3,027; missing Japanese details from 858 to **855 prints** (**78.00%** print-level coverage).

## Japanese detail batch completed — A1a cards 066–068 (2026-11-30)

- Added three verified Supporter records: A1A-066 (かけだし調査員), A1A-067 (グリーン), and A1A-068 (リーフ).
- かけだし調査員 returns your Active Mew ex to your hand.
- グリーン reduces attack damage received by all of your Pokémon by 10 during your opponent's next turn.
- リーフ reduces your Active Pokémon's Retreat Cost by 2 for the current turn.
- Japanese print text and Supporter classification were checked against the Japanese TCG Pocket card pages and cross-checked against Game8. These are community/reference databases, not official Pokémon publications.
- Added focused regression checks for all three Supporter types, complete Japanese effect text, print identities, and source references. The full regression suite runs before commit.
- Updated embedded Japanese details from 3,032 to 3,035 records; matched unique catalogue print IDs from 3,027 to 3,030; missing Japanese details from 855 to **852 prints** (**78.16%** print-level coverage).

## Japanese detail batch completed — A1a cards 069–071 (2026-11-30)

- Added verified print-level records for three alternate-art prints: A1A-069 (ナッシー), A1A-070 (ジャローダ), and A1A-071 (ヤトウモリ).
- Each record reuses the exact Japanese stats, Ability, attack names, costs, and effect text from its matching verified A1a base print: 069 → 002, 070 → 006, and 071 → 015. The new print IDs and source URLs are stored separately.
- The Japanese card pages list the corresponding same-name A1a prints as alternate illustrations; Game8 independently confirms the matching card effects and the corresponding card variants.
- Added focused regression checks that compare each alternate-art record field-for-field with its verified base print, including HP, type, stage, weakness, retreat cost, Abilities, and attacks.
- Updated embedded Japanese details from 3,035 to 3,038 records; matched unique catalogue print IDs from 3,030 to 3,033; missing Japanese details from 852 to **849 prints** (**78.13%** print-level coverage).

## Japanese detail batch completed — A1a cards 072–074 (2026-11-30)

- Added verified print-level records for three alternate-art prints: A1A-072 (シャワーズ), A1A-073 (デデンネ), and A1A-074 (マーシャドー).
- Each record reuses the exact Japanese stats, Ability, attack names, costs, and effect text from its matching verified A1a base print: 072 → 019, 073 → 030, and 074 → 047. The new print IDs and individual source URLs are stored separately.
- Japanese print pages identify the corresponding same-name A1a base cards as the matching alternate illustrations; Game8 confirms the same stats and effects on the underlying A1a prints.
- Added regression checks comparing each alternate-art record with its verified base record, including HP, type, stage, weakness, retreat cost, Abilities, and attacks.
- Updated embedded Japanese details from 3,038 to 3,041 records; matched unique catalogue print IDs from 3,033 to 3,036; missing Japanese details from 849 to **846 prints** (**78.21%** print-level coverage).

## Japanese detail batch completed — A1a cards 075–086 (2026-11-30)

- Added 12 verified print-level records: A1a-075–082 and A1a-083–086. These are higher-rarity/alternate-art prints of Celebi ex, Gyarados ex, Mew ex, Aerodactyl ex, Pidgeot ex, Budding Expeditioner, Green, and Leaf.
- Print IDs and Japanese names/effects were cross-checked against the Japanese Pocket card pages and the Pokémon Pocket Wiki* set table. Matching base records were reused only for confirmed same-card variants, with individual per-print URLs preserved.
- Added field-by-field regression comparisons for HP, type, stage, weakness, retreat, Abilities, attacks, Trainer type/effect, print identity, and references.
- Updated audit assertions: embedded records 3,041 → **3,053**; matched unique catalogue prints 3,036 → **3,048**; missing prints 846 → **834**; print-level coverage **78.52%**.
- References: https://www.pokemontcgpocket.app/ja/card/A1a-075 through /A1a-086; set reference https://wikiwiki.jp/poke-poke/%E5%B9%BB%E3%81%AE%E3%81%84%E3%82%8B%E5%B3%B6.

## Japanese detail batch completed — A2 cards 001–006 (2026-11-30)

- Added verified Japanese records for ナゾノクサ, クサイハナ, キレイハナ, モンジャラ, モジャンボ, and ヤンヤンマ.
- Card numbers, HP, type/stage, weakness, retreat, attack name/damage/cost/effect were cross-checked against Japanese Pocket card pages and Japanese card reference tables. No details were guessed.
- Added field-level regressions for all six cards.
- Updated coverage assertions: 3,053 → 3,059 records; 3,048 → 3,054 catalogue prints matched; 834 → 828 missing; coverage 78.67%.
- Sources: https://www.pokemontcgpocket.app/ja/card/A2-001, https://www.pokemontcgpocket.app/ja/card/A2-002, https://www.pokemontcgpocket.app/ja/card/A2-003, https://www.pokemontcgpocket.app/ja/card/A2-004, https://www.pokemontcgpocket.app/ja/card/A2-005, https://www.pokemontcgpocket.app/ja/card/A2-006, https://wikiwiki.jp/poke-poke/%E6%99%82%E7%A9%BA%E3%81%AE%E6%BF%80%E9%97%98.

## Japanese detail batch completed — A2 cards 007–012 (2026-11-30)

- Added verified Japanese records for メガヤンマex, ロゼリア, ロズレイド, ナエトル, ハヤシガメ, and ドダイトス.
- HP, type/stage, weakness, retreat, attack text, damage, energy costs, and effects were cross-checked against Japanese card pages and card reference tables.
- Added field-level regressions for all six cards.
- Updated audit assertions: 3,059 → 3,065 records; 3,054 → 3,060 matched prints; 828 → 822 missing; 78.83% coverage.
- Sources: https://www.pokemontcgpocket.app/ja/card/A2-007, https://www.pokemontcgpocket.app/ja/card/A2-008, https://www.pokemontcgpocket.app/ja/card/A2-009, https://www.pokemontcgpocket.app/ja/card/A2-010, https://www.pokemontcgpocket.app/ja/card/A2-011, https://www.pokemontcgpocket.app/ja/card/A2-012, https://wikiwiki.jp/poke-poke/%E6%99%82%E7%A9%BA%E3%81%AE%E6%BF%80%E9%97%98.

## Japanese detail batch completed — A2 cards 013–016 (2026-11-30)

- Added verified Japanese records for コロボーシ, コロトック, ミノムッチ, and ミノマダム.
- HP, type/stage, weakness, retreat, attack names/damage/costs, and printed effects were cross-checked against Japanese card pages and card reference tables.
- Added field-level regressions for all four cards.
- Updated coverage assertions: 3,065 → 3,069 records; 3,060 → 3,064 matched prints; 822 → 818 missing; 78.93% coverage.
- Sources: https://www.pokemontcgpocket.app/ja/card/A2-013, https://www.pokemontcgpocket.app/ja/card/A2-014, https://www.pokemontcgpocket.app/ja/card/A2-015, https://www.pokemontcgpocket.app/ja/card/A2-016, https://wikiwiki.jp/poke-poke/%E3%82%AB%E3%83%BC%E3%83%89%E4%B8%80%E8%A6%A7.

## Japanese detail batch completed — A2 cards 017–022 (2026-11-30)

- Added verified Japanese records for ミツハニー, ビークイン, マスキッパ, リーフィア, カットロトム, and シェイミ.
- Verified HP, type/stage, weakness, retreat, attacks/costs/effects and Shaymin's Ability against Japanese card references.
- Added field-level regressions for all six cards, including a no-damage attack and the Ability schema.
- Updated coverage assertions: 3,069 → 3,075 records; 3,064 → 3,070 matched prints; 818 → 812 missing; 79.08% coverage.
- Sources: https://www.pokemontcgpocket.app/ja/card/A2-017, https://www.pokemontcgpocket.app/ja/card/A2-018, https://www.pokemontcgpocket.app/ja/card/A2-019, https://www.pokemontcgpocket.app/ja/card/A2-020, https://www.pokemontcgpocket.app/ja/card/A2-021, https://www.pokemontcgpocket.app/ja/card/A2-022, https://wikiwiki.jp/poke-poke/%E6%99%82%E7%A9%BA%E3%81%AE%E6%BF%80%E9%97%98.

## Japanese detail batch completed — A2 cards 023–028 (2026-11-30)

- Added verified Japanese records for ブーバー, ブーバーン, マグマッグ, マグカルゴ, ヒコザル, and モウカザル.
- HP, type/stage, weakness, retreat, attack names/damage/cost/effects cross-checked against Japanese card pages/reference tables.
- Added field-level regressions for all six cards, including ブーバー's no-damage energy-attachment attack.
- Updated coverage assertions: 3,075 → 3,081 records; 3,070 → 3,076 matched prints; 812 → 806 missing; 79.24% coverage.
- Sources: https://www.pokemontcgpocket.app/ja/card/A2-023, https://www.pokemontcgpocket.app/ja/card/A2-024, https://www.pokemontcgpocket.app/ja/card/A2-025, https://www.pokemontcgpocket.app/ja/card/A2-026, https://www.pokemontcgpocket.app/ja/card/A2-027, https://www.pokemontcgpocket.app/ja/card/A2-028, https://wikiwiki.jp/poke-poke/%E6%99%82%E7%A9%BA%E3%81%AE%E6%BF%80%E9%97%98.

## Japanese detail batch completed — A2 cards 029–034 (2026-11-30)

- Added verified Japanese records for ゴウカザルex, ヒートロトム, ウリムー, イノムー, マンムー, and レジアイス.
- HP, type/stage, weakness, retreat, attacks/costs/effects, and three Abilities were cross-checked against Japanese card references.
- Added field-level regressions for all six cards, including Ability effect text.
- Updated coverage assertions: 3,081 → 3,087 records; 3,076 → 3,082 matched prints; 806 → 800 missing; 79.34% coverage.
- Sources: https://www.pokemontcgpocket.app/ja/card/A2-029, https://www.pokemontcgpocket.app/ja/card/A2-030, https://www.pokemontcgpocket.app/ja/card/A2-031, https://www.pokemontcgpocket.app/ja/card/A2-032, https://www.pokemontcgpocket.app/ja/card/A2-033, https://www.pokemontcgpocket.app/ja/card/A2-034, https://wikiwiki.jp/poke-poke/%E6%99%82%E7%A9%BA%E3%81%AE%E6%BF%80%E9%97%98.

## Japanese detail batch completed — A2 cards 035–040 (2026-11-30)

- Added verified Japanese records for ポッチャマ, ポッタイシ, エンペルト, ブイゼル, フローゼル, and カラナクシ.
- HP, type/stage, weakness, retreat, attack names/damage/costs and effects were cross-checked against Japanese card pages and card reference tables.
- Added field-level regressions for all six cards, including ポッチャマ's no-damage healing attack and Empoleon's Bench damage.
- Updated coverage assertions: 3,087 → 3,093 records; 3,082 → 3,088 matched prints; 800 → 794 missing; 79.55% coverage.
- Sources: https://www.pokemontcgpocket.app/ja/card/A2-035, https://www.pokemontcgpocket.app/ja/card/A2-036, https://www.pokemontcgpocket.app/ja/card/A2-037, https://www.pokemontcgpocket.app/ja/card/A2-038, https://www.pokemontcgpocket.app/ja/card/A2-039, https://www.pokemontcgpocket.app/ja/card/A2-040, https://wikiwiki.jp/poke-poke/%E6%99%82%E7%A9%BA%E3%81%AE%E6%BF%80%E9%97%98.

## Japanese detail batch completed — A2 cards 041–046 (2026-11-30)

- Added verified Japanese records for トリトドン, ケイコウオ, ネオラント, ユキカブリ, ユキノオー, and グレイシア.
- HP, type/stage, weakness, retreat, attacks, costs, effects and coin outcomes were cross-checked against Japanese card references.
- Added field-level regressions for all six cards, including bench damage, immunity and status effects.
- Updated coverage assertions: 3,093 → 3,099 records; 3,088 → 3,094 matched prints; 794 → 788 missing; 79.70% coverage.
- Sources: https://www.pokemontcgpocket.app/ja/card/A2-041, https://www.pokemontcgpocket.app/ja/card/A2-042, https://www.pokemontcgpocket.app/ja/card/A2-043, https://www.pokemontcgpocket.app/ja/card/A2-044, https://www.pokemontcgpocket.app/ja/card/A2-045, https://www.pokemontcgpocket.app/ja/card/A2-046, https://wikiwiki.jp/poke-poke/%E6%99%82%E7%A9%BA%E3%81%AE%E6%BF%80%E9%97%98.

## Japanese detail batch completed — A2 cards 047–052 (2026-11-30)

- Added verified Japanese records for ウォッシュロトム, フロストロトム, パルキアex, マナフィ, コイル, and レアコイル.
- HP, type/stage, weakness, retreat, attacks, energy costs, effects and energy discard were cross-checked against Japanese card references.
- Added field-level regressions for all six cards, including Palkia ex's two attacks and Manaphy's energy acceleration.
- Updated coverage assertions: 3,099 → 3,105 records; 3,094 → 3,100 matched prints; 788 → 782 missing; 79.86% coverage.
- Sources: https://www.pokemontcgpocket.app/ja/card/A2-047, https://www.pokemontcgpocket.app/ja/card/A2-048, https://www.pokemontcgpocket.app/ja/card/A2-049, https://www.pokemontcgpocket.app/ja/card/A2-050, https://www.pokemontcgpocket.app/ja/card/A2-051, https://www.pokemontcgpocket.app/ja/card/A2-052, https://wikiwiki.jp/poke-poke/%E6%99%82%E7%A9%BA%E3%81%AE%E6%BF%80%E9%97%98.

## Japanese detail batch completed — A2 cards 053–058 (2026-11-30)

- Added verified Japanese records for ジバコイル, ビリリダマ, マルマイン, エレブー, エレキブル, and コリンク.
- HP, type/stage, weakness, retreat, attacks/costs/effects, self-damage, energy discard/attachment, and Shinx's Ability were cross-checked against Japanese card references.
- Added field-level regressions for all six cards.
- Updated coverage assertions: 3,105 → 3,111 records; 3,100 → 3,106 matched prints; 782 → 776 missing; 80.01% coverage.
- Sources: https://www.pokemontcgpocket.app/ja/card/A2-053, https://www.pokemontcgpocket.app/ja/card/A2-054, https://www.pokemontcgpocket.app/ja/card/A2-055, https://www.pokemontcgpocket.app/ja/card/A2-056, https://www.pokemontcgpocket.app/ja/card/A2-057, https://www.pokemontcgpocket.app/ja/card/A2-058, https://wikiwiki.jp/poke-poke/%E6%99%82%E7%A9%BA%E3%81%AE%E6%BF%80%E9%97%98.

## Japanese detail batch completed — A2 cards 059–064 (2026-11-30)

- Added verified Japanese records for ルクシオ, レントラー, パチリスex, ロトム, トゲピー, and トゲチック.
- HP, type/stage, weakness, retreat, attacks/costs/effects, energy discard, and Pokemon Tool condition were cross-checked against Japanese card references.
- Added field-level regressions for all six cards, including L Luxray's no-damage-target attack.
- Updated coverage assertions: 3,111 → 3,117 records; 3,106 → 3,112 matched prints; 776 → 770 missing; 80.17% coverage.
- Sources: https://www.pokemontcgpocket.app/ja/card/A2-059, https://www.pokemontcgpocket.app/ja/card/A2-060, https://www.pokemontcgpocket.app/ja/card/A2-061, https://www.pokemontcgpocket.app/ja/card/A2-062, https://www.pokemontcgpocket.app/ja/card/A2-063, https://www.pokemontcgpocket.app/ja/card/A2-064, https://wikiwiki.jp/poke-poke/%E6%99%82%E7%A9%BA%E3%81%AE%E6%BF%80%E9%97%98.

## Japanese detail batch completed — A2 cards 065–070 (2026-11-30)

- Added verified Japanese records for トゲキッス, ムウマ, ムウマージex, ラルトス, キルリア, and ヨマワル.
- HP, type/stage, weakness, retreat, attacks/costs/effects, special conditions, and Teleport's switching effect were cross-checked against Japanese card references.
- Added field-level regressions for all six cards, including a no-damage switching attack.
- Updated coverage assertions: 3,117 → 3,123 records; 3,112 → 3,118 matched prints; 770 → 764 missing; 80.32% coverage.
- Sources: https://www.pokemontcgpocket.app/ja/card/A2-065, https://www.pokemontcgpocket.app/ja/card/A2-066, https://www.pokemontcgpocket.app/ja/card/A2-067, https://www.pokemontcgpocket.app/ja/card/A2-068, https://www.pokemontcgpocket.app/ja/card/A2-069, https://www.pokemontcgpocket.app/ja/card/A2-070, https://wikiwiki.jp/poke-poke/%E6%99%82%E7%A9%BA%E3%81%AE%E6%BF%80%E9%97%98.

## Japanese detail batch completed — A2 cards 071–076 (2026-11-30)

- Added verified Japanese records for サマヨール, ヨノワール, フワンテ, フワライド, ユクシー, and エムリット.
- HP, type/stage, weakness, retreat, attacks/costs/effects, and Dusknoir's damage-transfer Ability were cross-checked against Japanese card references.
- Added field-level regressions for all six cards, including the Uxie/Mesprit condition.
- Updated coverage assertions: 3,123 → 3,129 records; 3,118 → 3,124 matched prints; 764 → 758 missing; 80.47% coverage.
- Sources: https://www.pokemontcgpocket.app/ja/card/A2-071, https://www.pokemontcgpocket.app/ja/card/A2-072, https://www.pokemontcgpocket.app/ja/card/A2-073, https://www.pokemontcgpocket.app/ja/card/A2-074, https://www.pokemontcgpocket.app/ja/card/A2-075, https://www.pokemontcgpocket.app/ja/card/A2-076, https://wikiwiki.jp/poke-poke/%E6%99%82%E7%A9%BA%E3%81%AE%E6%BF%80%E9%97%98.

## Japanese detail batch completed — A2 cards 077–082 (2026-11-30)

- Added verified Japanese records for アグノム, ギラティナ, クレセリア, サイホーン, サイドン, and ドサイドン.
- HP, type/stage, weakness, retreat, attacks/costs/effects, Giratina's Float Ability, and Rhyperior's deck-discard effect were cross-checked against Japanese card references.
- Added field-level regressions for all six cards.
- Updated coverage assertions: 3,129 → 3,135 records; 3,124 → 3,130 matched prints; 758 → 752 missing; 80.63% coverage.
- Sources: https://www.pokemontcgpocket.app/ja/card/A2-077, https://www.pokemontcgpocket.app/ja/card/A2-078, https://www.pokemontcgpocket.app/ja/card/A2-079, https://www.pokemontcgpocket.app/ja/card/A2-080, https://www.pokemontcgpocket.app/ja/card/A2-081, https://www.pokemontcgpocket.app/ja/card/A2-082, https://wikiwiki.jp/poke-poke/%E6%99%82%E7%A9%BA%E3%81%AE%E6%BF%80%E9%97%98.

## Japanese detail batch completed — A2 cards 083–088 (2026-11-30)

- Added verified Japanese records for グライガー, グライオン, カポエラー, ノズパス, レジロック, and ズガイドス.
- HP, type/stage, weakness, retreat, attacks/costs/effects, coin outcomes, and Regirock's damage-reduction Ability were cross-checked against Japanese card references.
- Added field-level regressions for all six cards.
- Updated coverage assertions: 3,135 → 3,141 records; 3,130 → 3,136 matched prints; 752 → 746 missing; 80.78% coverage.
- Sources: https://www.pokemontcgpocket.app/ja/card/A2-083, https://www.pokemontcgpocket.app/ja/card/A2-084, https://www.pokemontcgpocket.app/ja/card/A2-085, https://www.pokemontcgpocket.app/ja/card/A2-086, https://www.pokemontcgpocket.app/ja/card/A2-087, https://www.pokemontcgpocket.app/ja/card/A2-088, https://wikiwiki.jp/poke-poke/%E6%99%82%E7%A9%BA%E3%81%AE%E6%BF%80%E9%97%98.

## Japanese detail batch completed — A2 cards 089–094 (2026-11-30)

- Added verified Japanese records for ラムパルド, ミノマダム (すなちのミノ), リオル, ルカリオ, ヒポポタス, and カバルドン.
- HP, type/stage, weakness, retreat, attacks/costs/effects, and Rampardos's self-damage condition were cross-checked against Japanese card references.
- Added field-level regressions for all six cards.
- Updated coverage assertions: 3,141 → 3,147 records; 3,136 → 3,142 matched prints; 746 → 740 missing; 80.94% coverage.
- Sources: https://www.pokemontcgpocket.app/ja/card/A2-089, https://www.pokemontcgpocket.app/ja/card/A2-090, https://www.pokemontcgpocket.app/ja/card/A2-091, https://www.pokemontcgpocket.app/ja/card/A2-092, https://www.pokemontcgpocket.app/ja/card/A2-093, https://www.pokemontcgpocket.app/ja/card/A2-094, https://wikiwiki.jp/poke-poke/%E6%99%82%E7%A9%BA%E3%81%AE%E6%BF%80%E9%97%98.

## Japanese detail batch completed — A2 cards 095–100 (2026-11-30)

- Added verified Japanese records for エルレイドex, ヤミカラス, ドンカラス, ニューラ, マニューラex, and ポチエナ.
- HP, type/stage, weakness, retreat, attacks/costs/effects, coin flips and energy-based damage were cross-checked against Japanese card references.
- Added field-level regressions for all six cards, including Honchkrow's no-damage targeted attack.
- Updated coverage assertions: 3,147 → 3,153 records; 3,142 → 3,148 matched prints; 740 → 734 missing; 81.09% coverage.
- Sources: https://www.pokemontcgpocket.app/ja/card/A2-095, https://www.pokemontcgpocket.app/ja/card/A2-096, https://www.pokemontcgpocket.app/ja/card/A2-097, https://www.pokemontcgpocket.app/ja/card/A2-098, https://www.pokemontcgpocket.app/ja/card/A2-099, https://www.pokemontcgpocket.app/ja/card/A2-100, https://wikiwiki.jp/poke-poke/%E6%99%82%E7%A9%BA%E3%81%AE%E6%BF%80%E9%97%98.

## Japanese detail batch completed — A2b cards 011–022 (2026-11-30)

- Added 12 verified Japanese card records: ブーバー, ブーバーン, パルデアケンタロス, メノクラゲ, ドククラゲ, ブイゼル, フローゼル, ウミディグダ, ウミトリオex, ヘイラッシャ, シャリタツ, and ピカチュウex.
- Cross-checked print IDs, Japanese names, HP, type/stage, weakness, retreat cost, attack names/costs/damage/effect and Ability text against the Japanese Pocket card pages and the Japanese Shining High set table.
- Preserved special effects including random multi-target damage, Bench spread, シャリタツ's ヘイラッシャ retreat Ability, and ex Pokémon Energy discard.
- Added a dedicated field-level regression test for all 12 cards.
- Updated audit: 3,361 → 3,373 embedded records; 3,357 → 3,369 catalogue prints matched; 525 → 513 missing; coverage 86.78%.
- Sources: https://www.pokemontcgpocket.app/ja/card/A2b-011 through /A2b-022 and https://wikiwiki.jp/poke-poke/シャイニングハイ. These are community/reference databases, not official Pokémon publications.

## Japanese detail batch completed — A2b cards 023–034 (2026-11-30)

- Added 12 verified Japanese records for ビリリダマ, マルマイン, パチリス, パモ, パモット, パーモット, ケーシィ, ユンゲラー, フーディン, バリヤード, フワンテ, and フワライド.
- Cross-checked print numbers, Japanese names, HP, type/stage, weakness, retreat, attacks, costs, damage, effects and Pawmot's Ability against Japanese Pocket card pages and the Shining High card table.
- Preserved Pachirisu's Energy acceleration, Pawmot's retaliation Ability, Alakazam's damage to opposing Benched Pokémon with Energy, and Mr. Mime's four-coin damage calculation.
- Added field-level regression assertions for all 12 cards.
- Updated audit: 3,373 → 3,385 records; 3,369 → 3,381 catalogue prints matched; 513 → 501 missing; coverage 87.09%.
- Sources: https://www.pokemontcgpocket.app/ja/card/A2b-023 through /A2b-034 and https://wikiwiki.jp/poke-poke/シャイニングハイ. These are community/reference databases, not official Pokémon publications.

## Japanese detail batch completed — A2b cards 035–046 (2026-11-30)

- Added verified Japanese details for ギラティナex, コレクレー, ワンリキー, ゴーリキー, カイリキー, サワムラー, エビワラー, リオル, ルカリオex, カラミンゴ, アーボ, and アーボック.
- Cross-checked print IDs, Japanese names, HP, type/stage, weakness, retreat, attacks, Energy costs, effects and Giratina ex's Ability against Japanese Pocket card pages and the Shining High card table.
- Preserved the end-turn Energy acceleration of はくうのさけび, Gimmighoul's coin-based protection, Machamp's conditional damage, Lucario ex's Bench damage, Flamigo's two-coin attack, and Arbok's Poison effect.
- Added field-level regression coverage for all 12 records, including both ex flags and Giratina ex's Ability.
- Updated audit: 3,385 → 3,397 embedded records; 3,381 → 3,393 catalogue prints matched; 501 → 489 missing; coverage 87.40%.
- Sources: https://www.pokemontcgpocket.app/ja/card/A2b-035 through /A2b-046 and https://wikiwiki.jp/poke-poke/シャイニングハイ. These are community/reference databases, not official Pokémon publications.

## Japanese detail batch completed — A2b cards 047–058 (2026-11-30)

- Added verified Japanese records for パルデアウパー, パルデアドオーex, ミカルゲ, シルシュルー, タギングル, カヌチャン, ナカヌチャン, デカヌチャンex, ブロロン, ブロロローム, サーフゴー, and コラッタ.
- Cross-checked print IDs, Japanese names, HP, types/stages, weaknesses, Retreat Costs, attack costs/damage/effects, and Grafaiai's Ability against the Japanese Pocket card pages and the Shining High set table.
- Preserved Poison and Confusion effects, Grafaiai's once-per-turn coin Ability, Tinkaton ex's coin-gated damage bonus, Revavroom's coin-based next-turn protection, and Gholdengo's Steel Energy-based coin damage.
- Added field-level regression assertions for all 12 card records, including ex flags and Grafaiai's Ability.
- Updated audit: 3,397 → 3,409 embedded records; 3,393 → 3,405 catalogue prints matched; 489 → 477 missing; coverage 87.71%.
- Sources: https://www.pokemontcgpocket.app/ja/card/A2b-047 through /A2b-058 and https://wikiwiki.jp/poke-poke/シャイニングハイ. These are community/reference databases, not official Pokémon publications.

## Japanese detail batch completed — A2b cards 059–070 (2026-11-30)

- Added Japanese detail records for ラッタ, プリン, プクリン, ベロリンガ, ベロベルト, ビッパ, ビーダルex, ミミロル, ミミロップ, モトトカゲ, ナンジャモ, and ポケモンセンターのお姉さん.
- Cross-checked each Pokémon print's name, HP, type/stage, weakness, Retreat Cost, attack cost/damage/effect, and Wigglytuff's Ability against Japanese Pocket card pages and the Shining High card table.
- Preserved プクリン's once-per-turn Active healing Ability, ビーダルex's self-heal, モトトカゲ's next-turn attack bonus, ナンジャモ's mutual hand shuffle/draw effect, and Pokémon Center Lady's HP/status recovery.
- Added separate Pokémon and Supporter regression assertions for all 12 prints.
- Updated audit: 3,409 → 3,421 embedded records; 3,405 → 3,417 catalogue prints matched; 477 → 465 missing; coverage 88.02%.
- Sources: https://www.pokemontcgpocket.app/ja/card/A2b-059 through /A2b-070 and https://wikiwiki.jp/poke-poke/シャイニングハイ. These are community/reference databases, not official Pokémon publications.

## Japanese detail batch completed — A2b cards 071–111 (2026-11-30)

- Added the Supporters レッド (A2b-071) and ロケット団のしたっぱ (A2b-072), including the +20 damage to the opponent's Active Pokémon ex this turn and random Energy discards by consecutive coin heads.
- Added 38 confirmed alternate-art / rarity print records A2b-073–110. Each was matched to its corresponding verified base print by the Japanese Shining High card table and retains its own print ID and source URL.
- Added A2b-111 モンスターボール as a グッズ record, reusing the verified base Item effect: search your deck for one random Basic Pokémon and put it into your hand.
- Added field-by-field regression checks for all 41 prints. The 38 variants are compared with their exact base records across stats, weakness, retreat, Ability/attack data, Trainer type and effect.
- Updated audit: 3,421 → 3,462 embedded records; 3,417 → 3,458 catalogue prints matched; 465 → 424 missing; coverage 89.08%.
- Sources: https://wikiwiki.jp/poke-poke/シャイニングハイ (print map and card text), https://wikiwiki.jp/poke-poke/モンスターボール (A2b-111 Item), https://www.pokemontcgpocket.app/ja/card/A2b-071, /A2b-072, and print pages A2b-073–111. These are community/reference databases, not official Pokémon publications.

## Japanese detail batch completed — A3a cards 001–012 (2026-11-30)

- Added verified Japanese records for チュリネ, ドレディア, モクロー, フクスロー, ジュナイパー, マッシブーンex, フェローチェ, カミツルギ, ズガドーン, マンタイン, キバニア, and サメハダー.
- Cross-checked collector numbers, Japanese names, HP, types, evolution stages, weaknesses, Retreat Costs, attack names, Energy costs, damage, and effects against the Japanese 異次元クライシス card table and individual Japanese card pages.
- Preserved モクロー's three-coin damage, フクスロー/ジュナイパー's direct target damage, マッシブーンex's two attacks and next-turn Big Beat lock, フェローチェ's Bench damage, ズガドーン's 70 self-damage, and サメハダー's coin-gated random Energy discard.
- Added field-level regression assertions for all 12 records, including マッシブーンex's ex flag and both attacks.
- Updated audit: 3,462 → 3,474 embedded records; 3,458 → 3,470 catalogue prints matched; 424 → 412 missing; coverage 89.39%.
- Sources: https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9 and https://www.pokemontcgpocket.app/ja/card/A3a-001 through /A3a-012. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — A3a cards 013–024 (2026-11-30)

- Added verified Japanese records for コリンク, ルクシオ, レントラー, シママ, ゼブライカ, エモンガ, カプ・コケコex, デンジュモク, ゼラオラ, ピッピ, ピクシー, and ボクレー.
- Cross-checked collector numbers, Japanese names, HP, types/stages, weaknesses, Retreat Costs, attack names/costs/damage/effects, and the two Ability texts against the Japanese 異次元クライシス card table and individual card pages.
- Preserved レントラー's Active damage-reduction Ability, カプ・コケコex's Energy Zone attachment attack and second attack, デンジュモク's Confusion effect, ゼラオラ's first-turn end Energy attachment Ability, and the atypical weaknesses of エモンガ (Lightning) and ピッピ/ピクシー (Metal).
- Added detailed regression assertions for all 12 records, including カプ・コケコex's ex flag, レントラー's damage reduction, and ゼラオラ's turn-start Ability.
- Updated audit: 3,474 → 3,486 embedded records; 3,470 → 3,482 catalogue prints matched; 412 → 400 missing; coverage 89.70%.
- Sources: https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9 and https://www.pokemontcgpocket.app/ja/card/A3a-013 through /A3a-024. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — A3a cards 025–036 (2026-11-30)

- Added verified Japanese records for オーロット, ネマシュ, マシェード, アサナン, チャーレム, ヤジロン, ネンドール, イワンコ, ルガルガンex, ナゲツケサル, スナバァ, and シロデスナ.
- Cross-checked print IDs, Japanese names, HP, types/evolution stages, weaknesses, Retreat Costs, attack names/costs/damage/effects and Ability text against the Japanese 異次元クライシス card table and individual Japanese pages.
- Preserved マシェード's once-per-turn random Pokémon search Ability, ネンドール's mutual healing prevention, ルガルガンex's Fighting Energy discard, ナゲツケサル's Bench-count condition, and シロデスナ's next-turn retreat lock.
- Added field-level regression assertions for all 12 records, including the two Abilities and ルガルガンex's ex flag.
- Updated audit: 3,486 → 3,498 embedded records; 3,482 → 3,494 catalogue prints matched; 400 → 388 missing; coverage 90.00%.
- Sources: https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9 and https://www.pokemontcgpocket.app/ja/card/A3a-025 through /A3a-036. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — A3a cards 037–048 (2026-11-30)

- Added verified Japanese records for アローラニャース, アローラペルシアン, メグロコ, ワルビル, ワルビアル, ウツロイド, アクジキングex, ベベノム, アーゴヨン, アローラディグダ, アローラダグトリオex, and ココドラ.
- Cross-checked print numbers, Japanese names, HP, types/stages, weaknesses, Retreat Costs, attacks, Energy costs and effects against the Japanese 異次元クライシス set table and individual Japanese card pages.
- Preserved Alolan Meowth's random Pokémon Tool discard, Alolan Persian's Paralysis, Krookodile's three-coin opponent-hand manipulation, Nihilego's Poison damage amplification Ability, Guzzlord ex's repeated Energy discard until tails and second attack, Poipole's two-coin damage, Naganadel's Poison, Alolan Diglett's coin-fail attack, and Alolan Dugtrio ex's three-coin damage.
- Added field-level regression assertions for all 12 records, including Nihilego's Ability and both ex cards.
- Updated audit: 3,498 → 3,510 embedded records; 3,494 → 3,506 catalogue prints matched; 388 → 376 missing; coverage 90.31%.
- Sources: https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9 and https://www.pokemontcgpocket.app/ja/card/A3a-037 through /A3a-048. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — A3a cards 049–060 (2026-11-30)

- Added verified Japanese details for コドラ, ボスゴドラ, テッシード, ナットレイ, ツンデツンデ, ヨーテリー, ハーデリア, ムーランド, ヌイコグマ, キテルグマ, ヤレユータン, and タイプ：ヌル.
- Cross-checked collector numbers, names, HP, type/stage, weaknesses, Retreat Costs, attack names, Energy costs and effects against the Japanese 異次元クライシス table and individual card pages.
- Preserved ボスゴドラ's next-turn attack restriction, ナットレイ's damage retaliation Ability, ツンデツンデ's next-turn damage reduction, ムーランド's Active cost-increase Ability, and キテルグマ's two-coin instant-KO condition (kept damage as null rather than inventing a numeric base value).
- Added field-level regression assertions for all 12 records, including both Abilities and the special instant-KO effect.
- Updated audit: 3,510 → 3,522 embedded records; 3,506 → 3,518 catalogue prints matched; 376 → 364 missing; coverage 90.63%.
- Sources: https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9 and https://www.pokemontcgpocket.app/ja/card/A3a-049 through /A3a-060. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — A3a cards 061–072 (2026-11-30)

- Added シルヴァディ (A3a-061) and テッカグヤ (A3a-062), including Silvally's Supporter-conditioned Buddy Brave damage and Celesteela's once-per-turn Ultra Beast switch Ability plus Moon Barton's coin-fail effect.
- Added Trainer records for ビーストウォール (Item), むしよけスプレー (Item), エレキコード (Pokémon Tool), ビーストナイト (Pokémon Tool), グラジオ (Supporter), ハンサム (Supporter), and ルザミーネ (Supporter). Kept the three Trainer subtypes distinct and preserved each full effect and usage restriction.
- Added confirmed higher-rarity alternate-art records A3a-070 モクロー, A3a-071 フェローチェ, and A3a-072 ズガドーン. Each was cloned only from its corresponding verified base print (A3a-003, A3a-007, A3a-009) and is checked field-by-field against that base record.
- Added focused regression checks for all 12 prints, including Trainer subtypes/effects and the matching stats, Ability, and attacks of all three alternate-art prints.
- Updated audit: 3,522 → 3,534 embedded records; 3,518 → 3,530 catalogue prints matched; 364 → 352 missing; coverage 90.93%.
- Sources: https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9 and https://www.pokemontcgpocket.app/ja/card/A3a-061 through /A3a-072. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — A3a cards 073–084 (2026-11-30)

- Added 12 confirmed reprint / alternate-art records: A3a-073 アローラニャース, 074 シルヴァディ, 075 テッカグヤ, 076 マッシブーンex, 077 カプ・コケコex, 078 ルガルガンex, 079 アクジキングex, 080 アローラダグトリオex, 081 グラジオ, 082 ハンサム, 083 ルザミーネ, and 084 カプ・コケコex.
- Matched each print to its verified A3a base card using the Japanese pack table. Reused the complete Japanese stats, weaknesses, retreat costs, Abilities, attacks and Trainer effects only after confirming the same card identity; retained distinct print IDs and source URLs.
- Added field-by-field regressions for all 12 records, including separate checks for Trainer data, ex status, Ability text, attack data, and print-level identity.
- Updated audit: 3,534 → 3,546 embedded records; 3,530 → 3,542 catalogue prints matched; 352 → 340 missing; coverage 91.24%.
- Sources: https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9 and the Japanese A3a print pages https://www.pokemontcgpocket.app/ja/card/A3a-073 through /A3a-084. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — A3a cards 085–096 (2026-11-30)

- Added four confirmed alternate-art / rarity records: A3a-085 ルガルガンex, 086 アクジキングex, 087 アローラダグトリオex, and 088 マッシブーンex. Each record is matched to the corresponding previously verified A3a print and reuses its exact stats, Ability and attack data while keeping the new print ID and source URL.
- Added eight individually verified Pokémon records: A3a-089 ガーディ, 090 ウインディ, 091 ケロマツ, 092 ゲコガシラ, 093 ゲッコウガ, 094 ルージュラ, 095 ポッポ, and 096 ピジョン.
- Preserved the distinct card text and cost details, including ウインディ's 20 self-damage, ゲッコウガ's once-per-turn みずしゅりけん Ability, and ルージュラ's damage scaling from the opponent's Active Energy count. Weaknesses and retreat costs were cross-checked individually, including Water weakness for ガーディ/ウインディ, Lightning for the Froakie line and Pidgey line, and Darkness for Jynx.
- Added focused regression tests for all 12 prints, with field-by-field comparisons for the four reprints.
- Updated audit: 3,546 → 3,558 embedded records; 3,542 → 3,554 catalogue prints matched; 340 → 328 missing; coverage 91.55%.
- Sources: https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9 and individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3a-085 through /A3a-096. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — A3a cards 097–103 (2026-11-30)

- Added seven confirmed high-rarity / alternate-illustration print records: A3a-097 ピジョット, 098 プテラ, 099 セレビィex, 100 ウインディex, 101 プテラex, 102 ピジョットex, and 103 ウツロイド.
- Matched each print to its existing verified base card after checking the Japanese A3a card table and individual print pages: A1-188, A1-210, A1A-003, A1-041, A1A-046, A1A-059, and A3A-042 respectively.
- Reused Japanese stats, weakness, retreat, Abilities, attacks and Trainer/attack effects only because the matching base records contain the same printed card; assigned unique A3a print IDs and source URLs.
- Added field-by-field regression checks for all seven records, covering print ID, stats, Ability/attack content, ex status, retreat data, and source provenance.
- Updated audit: 3,558 → 3,565 embedded records; 3,554 → 3,561 catalogue prints matched; 328 → 321 missing; coverage 91.73%.
- Sources: https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9 and Japanese A3a print pages https://www.pokemontcgpocket.app/ja/card/A3a-097 through /A3a-103. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — A3b cards 001–004 (2026-11-30)

- Added four verified Japanese print-level records: A3b-001 トロピウス, A3b-002 リーフィア, A3b-003 アマカジ, and A3b-004 アママイコ.
- Matched each record to its individual Japanese card page and cross-checked HP, type, evolution stage, weakness, Retreat Cost, attack name, damage, Energy cost, and printed effect against the A3b card table.
- Preserved Leafeon’s Grass-Energy-count damage bonus and kept the other three attacks effect-free; did not copy similarly named cards from other expansions because their printed attacks differ.
- Added focused field-by-field regression checks and updated the overall coverage assertions.
- Updated audit: 3,565 → 3,569 embedded records; 3,561 → 3,565 catalogue prints matched; 321 → 317 missing; coverage 91.73% → 91.83%.
- Sources: Japanese A3b card pages https://www.pokemontcgpocket.app/ja/card/A3b-001 through /A3b-004 and the A3b card table https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — A3b cards 005–012 (2026-11-30)

- Added eight verified Japanese print-level records: A3b-005 アマージョ, 006 カジッチュ, 007 タルップル, 008 ブースター, 009 ブースターex, 010 コータス, 011 ニャビー, and 012 ニャヒート.
- Checked names, HP, types, stages, weaknesses, Retreat Costs, attack names, Energy costs and effects against each Japanese A3b card page, with a second card-data reference used to confirm Energy costs and Retreat values.
- Preserved アマージョ’s random revealed-card return-to-deck effect, タルップル’s previous-turn スイーツリレー bonus, ブースター’s Energy Zone attachment effect, and ブースターex’s バーンアップ Ability plus two-Fire-Energy discard on its attack.
- Added focused assertions for all eight records, including card identity, ex status, attack/Ability text, costs, and source provenance; then ran the full regression suite and coverage audit.
- Updated audit: 3,569 → 3,577 embedded records; 3,565 → 3,573 catalogue prints matched; 317 → 309 missing; coverage 91.83% → 92.04%.
- Sources: Japanese A3b card pages https://www.pokemontcgpocket.app/ja/card/A3b-005 through /A3b-012; cross-checks from https://gamevika.com and https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — A3b cards 013–020 (2026-11-30)

- Added eight individually verified Japanese print-level records: A3b-013 ガオガエン, 014 ヤトウモリ, 015 エンニュート, 016 シャワーズ, 017 グレイシア, 018 バニプッチ, 019 バニリッチ, and 020 バイバニラ.
- Matched names, HP, types, evolution stages, National Pokédex numbers, weaknesses, Retreat Costs, attack names, damage, Energy costs and printed effects against the individual Japanese card pages and card scans.
- Preserved DDラリアット’s two-coin ×100 damage, ヤトウモリ’s Fire-Energy discard, エンニュート’s free Retreat, シャワーズ’s coin-until-tails random Energy discard, グレイシア’s selected-Pokémon 50 damage, the shared スイーツリレー +20 condition on バニプッチ/バニリッチ, and バイバニラ’s two-coin ×80 attack.
- Added focused assertions for all eight records and advanced the previous A3b batch tests and global coverage assertions to the new audit baseline.
- Updated audit: 3,577 → 3,585 embedded records; 3,573 → 3,581 catalogue prints matched; 309 → 301 missing; coverage 92.04% → 92.25%.
- Sources: Japanese A3b card pages https://www.pokemontcgpocket.app/ja/card/A3b-013 through /A3b-020; card scans and expansion index https://www.deckgym.com/ja/cards/sets/a3b. These are community/reference sources, not official Pokémon publications.

## A3b-017 selected-target attack data normalization (2026-11-30)

- Normalized グレイシア (A3b-017) 「こおりのやいば」 base-damage field to null; its full 50-damage selected-Pokémon instruction remains in the effect text.
- Matched the nullable base-damage representation to the existing selected-target-only attack record A1A-021 and added a focused regression assertion.
- Re-ran the complete regression suite and the Japanese detail coverage audit without changing card counts.

## Japanese detail batch completed — A3b cards 021–028 (2026-11-30)

- Added eight individually verified Japanese print-level records: A3b-021 ママンボウ, 022 アシマリ, 023 オシャマリ, 024 アシレーヌex, 025 サンダース, 026 バチュル, 027 デンチュラ, and 028 エーフィ.
- Checked card names, HP, type, evolution stage, National Pokédex numbers, weaknesses, Retreat Costs, attack names, Energy costs, and printed attack effects against individual Japanese card pages and card scans.
- Preserved ママンボウ’s Sleep effect, アシレーヌex’s two distinct attacks and 20-HP recovery, サンダース’s this-turn evolution bonus, バチュル’s coin-gated Paralysis, デンチュラ’s full Energy discard plus Paralysis, and エーフィ’s damage scaling from all opposing Pokémon’s attached Energy.
- Added focused field-by-field regression assertions and advanced all earlier A3b batch tests and the global coverage test to the new count baseline.
- Updated audit: 3,585 → 3,593 embedded records; 3,581 → 3,589 catalogue prints matched; 301 → 293 missing; coverage 92.25% → 92.45%.
- Sources: Japanese A3b card pages https://www.pokemontcgpocket.app/ja/card/A3b-021 through /A3b-028 and the card scans from https://www.deckgym.com/ja/cards/sets/a3b. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — A3b cards 029–036 (2026-11-30)

- Added eight individually verified Japanese print-level records: A3b-029 コロモリ, 030 ココロモリ, 031 ペロッパフ, 032 ペロリーム, 033 ニンフィア, 034 ニンフィアex, 035 ミミッキュ, and 036 マホミル.
- Checked names, HP, types, stages, National Pokédex numbers, weaknesses, Retreat Costs, attacks, damage, Energy costs, and effects against the individual Japanese card pages and A3b card scans.
- Preserved the distinct スイーツリレー bonus values on ペロッパフ (+20), ペロリーム (+60), and マホミル (+20); ニンフィア’s Bench-evolution count bonus; ニンフィアex’s hand-evolution-only ハッピーリボン draw Ability; and ミミッキュ’s coin-gated copying of an opposing Active Pokémon’s attack.
- Added focused field-by-field regression assertions and updated all previous A3b batch tests and the global detail coverage test to the new baseline.
- Updated audit: 3,593 → 3,601 embedded records; 3,589 → 3,597 catalogue prints matched; 293 → 285 missing; coverage 92.45% → 92.66%.
- Sources: Japanese A3b card pages https://www.pokemontcgpocket.app/ja/card/A3b-029 through /A3b-036; the A3b card table https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D; card scans https://www.deckgym.com/ja/cards/sets/a3b. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — A3b cards 037–044 (2026-11-30)

- Added eight individually verified Japanese print-level records: A3b-037 マホイップ, 038 ドジョッチ, 039 ナマズン, 040 コジョフー, 041 コジョンド, 042 メレシー, 043 ブラッキー, and 044 ヤミラミ.
- Cross-checked HP, type, evolution stage, National Pokédex numbers, weaknesses, Retreat Costs, attack names, Energy costs and attack effects against the individual Japanese card pages and the A3b card scans.
- Preserved マホイップ’s in-match スイーツリレー use counter, ナマズン’s 10 damage to every own Benched Pokémon, コジョフー’s coin-fail condition, メレシー’s coin-gated next-turn protection, and ブラッキー’s next-turn attack lock on the Basic Pokémon hit.
- Added focused field-by-field regressions for all eight cards and advanced all earlier A3b batch tests plus the overall coverage assertions.
- Updated audit: 3,601 → 3,609 embedded records; 3,597 → 3,605 catalogue prints matched; 285 → 277 missing; coverage 92.66% → 92.86%.
- Sources: Japanese A3b card pages https://www.pokemontcgpocket.app/ja/card/A3b-037 through /A3b-044; the A3b card table https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D; card scans https://www.deckgym.com/ja/cards/sets/a3b. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — A3b cards 045–052 (2026-11-30)

- Added eight individually verified Japanese print-level records: A3b-045 チョロネコ, 046 レパルダス, 047 クチート, 048 トゲデマル, 049 メルタン, 050 メルメタル, 051 ミニリュウ, and 052 ハクリュー.
- Cross-checked HP, type, evolution stage, National Pokédex numbers, weaknesses, Retreat Costs, attack names, Energy costs and effects against individual Japanese card pages, card images and the expansion table.
- Preserved チョロネコ’s Pokémon Tool discard attack with no printed base damage; クチート’s coin-gated Paralysis; トゲデマル’s next-turn damage retaliation; メルメタル’s four-Energy Retreat Cost; and the Dragon-type cards’ unprinted Weakness fields plus Water/Lightning costs on ハクリュー.
- Added focused field-level assertions and updated every earlier A3b batch regression to the new coverage baseline.
- Updated audit: 3,609 → 3,617 embedded records; 3,605 → 3,613 catalogue prints matched; 277 → 269 missing; coverage 92.86% → 93.07%.
- Sources: Japanese A3b card pages https://www.pokemontcgpocket.app/ja/card/A3b-045 through /A3b-052; A3b card table https://wikiwiki.jp/poke-poke/%E3%83%8F%E3%82%A4%E3%82%AF%E3%83%A9%E3%82%B9%E3%83%91%E3%83%83%E3%82%AFex and https://wikiwiki.jp/poke-poke/%E6%9C%AA%E7%9F%A5%E3%81%AA%E3%82%8B%E6%B0%B4%E5%9F%9F. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — A3b cards 053–060 (2026-11-30)

- Added eight individually verified Japanese print-level records: A3b-053 カイリューex, 054 ジジーロン, 055 イーブイ, 056 イーブイex, 057 カビゴンex, 058 エイパム, 059 エテボース, and 060 ペラップ.
- Cross-checked HP, type, evolution stage, National Pokédex numbers, weaknesses, Retreat Costs, attack names, Energy costs, Abilities and effects against individual Japanese card pages and the A3b expansion table.
- Preserved カイリューex’s three-type Energy cost and next-turn attack lock; ジジーロン’s coin-fail attack and coin-head Paralysis; イーブイex’s special evolution rule; カビゴンex’s Active-only end-of-turn heal and self-Sleep attack; エテボース’s once-per-turn random Pokémon Tool search; and ペラップ’s Confusion.
- Added focused card-field regressions and advanced all prior A3b batch tests and the overall coverage assertions to the latest audit baseline.
- Updated audit: 3,617 → 3,625 embedded records; 3,613 → 3,621 catalogue prints matched; 269 → 261 missing; coverage 93.07% → 93.28%.
- Sources: Japanese A3b card pages https://www.pokemontcgpocket.app/ja/card/A3b-053 through /A3b-060 and the A3b card table https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — A3b cards 061–068 (2026-11-30)

- Added five individually verified Pokémon print-level records: A3b-061 タブンネ, 062 チラーミィ, 063 チラチーノ, 064 ホシガリス, and 065 ヨクバリス.
- Added three Trainer records with distinct classifications: A3b-066 イーブイのバッグ (グッズ), A3b-067 たべのこし (ポケモンのどうぐ), and A3b-068 ハウ (サポート).
- Preserved タブンネ’s Bench-count damage scaling and ヨクバリス’s Pokémon Tool attachment bonus; recorded the two-choice Eevee-specific damage/healing effect, Active-only end-of-turn Leftovers healing, and Hau’s +30 damage restriction to ジュナイパーex / ガオガエンex / アシレーヌex.
- Added focused field-level assertions for the Pokémon and Trainer schema, and updated earlier A3b batch tests plus the overall coverage test to the latest count baseline.
- Updated audit: 3,625 → 3,633 embedded records; 3,621 → 3,629 catalogue prints matched; 261 → 253 missing; coverage 93.28% → 93.48%.
- Sources: Japanese A3b card pages https://www.pokemontcgpocket.app/ja/card/A3b-061 through /A3b-068; A3b card list https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — A3b cards 069–076 (2026-11-30)

- Added the individually verified Trainer record A3b-069 ボタン (Supporter), preserving its opponent-Supporter selection and effect-copy instruction.
- Added seven confirmed alternate-art print records: A3b-070 リーフィア, 071 ブースター, 072 シャワーズ, 073 グレイシア, 074 サンダース, 075 エーフィ, and 076 ニンフィア.
- Matched each alternate-art print to its existing verified A3b base print (A3b-002, 008, 016, 017, 025, 028, and 033 respectively); reused all Japanese stats, weaknesses, Retreat Costs, attacks, Energy costs and text only after the reference pages identified them as the same card illustration variants.
- Added field-by-field equality assertions for all seven reprints and an independent Trainer-schema assertion for ボタン. Updated all earlier A3b batch coverage assertions to the current audit baseline.
- Updated audit: 3,633 → 3,641 embedded records; 3,629 → 3,637 catalogue prints matched; 253 → 245 missing; coverage 93.48% → 93.69%.
- Sources: Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3b-069 through /A3b-076; variant identity cross-checks for A3b-070 through A3b-076 from the individual card pages; A3b card table https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — A3b cards 077–084 (2026-11-30)

- Added eight verified high-rarity / alternate-art print records: A3b-077 ブラッキー, 078 イーブイ, 079 ブースターex, 080 アシレーヌex, 081 ニンフィアex, 082 カイリューex, 083 イーブイex, and 084 カビゴンex.
- Matched each print to its confirmed A3b base card (A3b-043, 055, 009, 024, 034, 053, 056, and 057 respectively) after checking the individual Japanese pages for illustration-variant identity.
- Reused the complete Japanese card stats, weaknesses, Retreat Costs, Abilities, attacks, Energy requirements, ex status, and effects only from the matching verified base records; retained each new print ID and card-page source.
- Added field-by-field equality regressions for all eight variants, updated every earlier A3b batch test plus the global coverage test, and ran the complete regression suite and coverage audit.
- Updated audit: 3,641 → 3,649 embedded records; 3,637 → 3,645 catalogue prints matched; 245 → 237 missing; coverage 93.69% → 93.89%.
- Sources: Japanese A3b print pages https://www.pokemontcgpocket.app/ja/card/A3b-077 through /A3b-084 and their individual alternate-art/base-card links; expansion list https://www.deckgym.com/ja/cards/sets/a3b. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — A3b cards 085–092 (2026-11-30)

- Added eight verified high-rarity / alternate-art print records: A3b-085 ハウ, 086 ボタン, 087 ブースターex, 088 アシレーヌex, 089 ニンフィアex, 090 カイリューex, 091 カビゴンex, and 092 イーブイex.
- Matched each print to its confirmed A3b base card (A3b-068, 069, 079, 080, 081, 082, 084, and 083 respectively) using the individual Japanese pages’ illustration-variant sections.
- Reused the full Japanese Trainer type/effect or Pokémon stats, weaknesses, Retreat Costs, Abilities, attacks, Energy requirements, ex status, and effects only from the matching verified base print; assigned the new A3b print IDs and individual source URLs.
- Added field-by-field identity assertions for all eight variants, updated all previous A3b batch tests and the global coverage test, and ran the complete regression suite and coverage audit.
- Updated audit: 3,649 → 3,657 embedded records; 3,645 → 3,653 catalogue prints matched; 237 → 229 missing; coverage 93.89% → 94.10%.
- Sources: Japanese A3b print pages https://www.pokemontcgpocket.app/ja/card/A3b-085 through /A3b-092; variant mappings from the individual card-page illustration lists; A3b card table https://www.deckgym.com/ja/cards/sets/a3b. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — A3b cards 093–100 (2026-11-30)

- Added eight individually verified Pokémon print-level records: A3b-093 カイロス, 094 ラプラス, 095 ビリリダマ, 096 マルマイン, 097 ラルトス, 098 キルリア, 099 サーナイト, and 100 アーボ.
- Cross-checked Japanese names, HP, types, evolution stages, National Pokédex numbers, weaknesses, Retreat Costs, attacks, Energy costs, and card text against each individual Japanese card page and the A3b expansion table.
- Preserved カイロス’s coin-until-tails damage scaling, ラプラス’s additional three-Water-Energy condition, ビリリダマ’s self-damage, ラルトス’s Bench switch, and サーナイト’s once-per-turn トランスシェイド Energy-zone attachment Ability.
- Added focused field-level regressions for all eight records and advanced all previous A3b batch tests plus the global coverage regression to the updated audit baseline.
- Updated audit: 3,657 → 3,665 embedded records; 3,653 → 3,661 catalogue prints matched; 229 → 221 missing; coverage 94.10% → 94.31%.
- Sources: Japanese A3b pages https://www.pokemontcgpocket.app/ja/card/A3b-093 through /A3b-100 and the A3b card table https://wikiwiki.jp/poke-poke/%E6%9C%AA%E7%9F%A5%E3%81%AA%E3%82%8B%E6%B0%B4%E5%9F%9F. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — A3b cards 101–104 (2026-11-30)

- Added four individually verified Japanese print records: A3b-101 アーボック, 102 カモネギ, 103 ファイヤーex, and 104 フリーザーex.
- Checked Japanese names, HP, types, evolution stages, National Pokédex numbers, weaknesses, Retreat Costs, attacks, Energy costs, and printed text against each individual Japanese A3b card page and its displayed card data.
- Preserved アーボック’s next-turn Retreat restriction, ファイヤーex’s coin-based れっかのまい Energy-zone Ability as an Ability (not an attack), and フリーザーex’s 10 damage to every opposing Benched Pokémon from ふぶき.
- Added focused field-level regression assertions for all four cards, updated all prior A3b batch tests plus the global coverage regression, and ran the complete regression suite and Japanese detail coverage audit.
- Updated audit: 3,665 → 3,669 embedded records; 3,661 → 3,665 catalogue prints matched; 221 → 217 missing; coverage 94.31% → 94.41%.
- Sources: Japanese A3b card pages https://www.pokemontcgpocket.app/ja/card/A3b-101 through /A3b-104; card-set index https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — A3b cards 105–107 (2026-11-30)

- Added three verified Japanese print-level records: A3b-105 サンダーex, A3b-106 エルレイドex, and A3b-107 イーブイのバッグ.
- Confirmed the exact illustration-variant mappings on each Japanese card page: A3b-105 → A1-104, A3b-106 → A2-095, and A3b-107 → A3b-066.
- Reused every Japanese stat, weakness, Retreat Cost, Ability/Trainer effect, attack, Energy requirement, ex flag, and effect from the matching verified base print; assigned each A3b print its own collector ID and Japanese source URL.
- Added full-field equality regressions for all three variants, updated every earlier A3b batch test and the global coverage test, and ran the complete regression suite and detail coverage audit.
- Updated audit: 3,669 → 3,672 embedded records; 3,665 → 3,668 catalogue prints matched; 217 → 214 missing; coverage 94.41% → 94.49%.
- Sources: https://www.pokemontcgpocket.app/ja/card/A3b-105 through /A3b-107; individual illustration-variant lists confirm the base mappings; A3b set index https://www.pokemontcgpocket.app/ja/set/eevee-grove. These are community/reference sources, not official Pokémon publications.
- A3b contains 107 catalogue prints in total; there is no A3b-108. The next missing print in the audit queue is C1-001.

## Japanese detail batch completed — C1 cards 001–004 (2026-11-30)

- Added four individually verified Japanese card records from Dual Fusion: C1-001 フシギダネ, C1-002 フシギソウ, C1-003 フシギバナ, and C1-004 タマタマ.
- Checked Japanese names, HP, types, evolution stages, National Pokédex numbers, Fire Weakness (+20), Retreat Costs, attack names, Energy symbols, damage, and healing text against the individual Japanese card pages and their Energy-icon assets.
- Preserved the individual healing amounts: フシギダネ heals itself by 10, フシギソウ heals itself by 20, and タマタマ heals itself by 20. Registered フシギバナ’s サニーヒール as an Ability that heals the Active Pokémon by 30 once per turn, separately from ソーラービーム.
- Added focused field-level regressions for all four cards, advanced the prior A3b batch tests and global coverage regression to the new audit baseline, and ran the complete regression suite.
- Updated audit: 3,672 → 3,676 embedded records; 3,668 → 3,672 catalogue prints matched; 214 → 210 missing; coverage 94.49% → 94.59%.
- Sources: Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-001 through /C1-004 and the Dual Fusion set index https://www.pokemontcgpocket.app/ja/set/dual-fusion. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — C1 cards 005–008 (2026-11-30)

- Added four individually verified Japanese card records from Dual Fusion: C1-005 アローラナッシーex, C1-006 カイロス, C1-007 ミツハニー, and C1-008 ビークイン.
- Cross-checked Japanese names, HP, types, evolution stages, National Pokédex numbers, Weaknesses, Retreat Costs, attack text, Grass-Energy costs, and printed effects against each individual Japanese card page and its Energy-icon assets.
- Preserved アローラナッシーex’s random opposing-Bench selection for its additional 50 damage and ビークイン’s hand-revealed あまいミツ count ×50 damage. Also recorded that ミツハニー and ビークイン have Lightning Weakness rather than Fire Weakness.
- Added focused field-level regressions for all four records, advanced previous A3b/C1 batch tests and the global coverage test to the new audit baseline, and ran the complete regression suite.
- Updated audit: 3,676 → 3,680 embedded records; 3,672 → 3,676 catalogue prints matched; 210 → 206 missing; coverage 94.59% → 94.69%.
- Sources: Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-005 through /C1-008 and the Dual Fusion set index https://www.pokemontcgpocket.app/ja/set/dual-fusion. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — C1 cards 009–012 (2026-11-30)

- Added four individually verified Japanese card records from Dual Fusion: C1-009 シキジカ, C1-010 メブキジカ, C1-011 タマゲタケ, and C1-012 モロバレル.
- Checked names, HP, Grass type, evolution stages, National Pokédex numbers, Fire Weakness (+20), Retreat Costs, attack names, printed damage/effects, and Energy icons against each Japanese card page.
- Preserved メブキジカ’s discard of one Grass Energy after らくようタックル, and モロバレル’s reveal-and-return of a random card from the opponent’s hand. Recorded the distinct Grass/Colorless attack costs and 1/2 Energy Retreat Costs.
- Added focused field-level regressions for all four records, advanced all previous A3b/C1 batch tests and the global coverage regression, and ran the full regression suite and coverage audit.
- Updated audit: 3,680 → 3,684 embedded records; 3,676 → 3,680 catalogue prints matched; 206 → 202 missing; coverage 94.69% → 94.80%.
- Sources: Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-009 through /C1-012 and Dual Fusion set index https://www.pokemontcgpocket.app/ja/set/dual-fusion. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — C1 cards 013–016 (2026-11-30)

- Added four individually verified Japanese card records from Dual Fusion: C1-013 ゲノセクト, C1-014 アブリー, C1-015 アブリボン, and C1-016 ヒトカゲ.
- Cross-checked Japanese names, HP, types, evolution stages, National Pokédex numbers, Weaknesses, Retreat Costs, attack names, printed effects, and Energy icons against individual Japanese card pages.
- Preserved ゲノセクト’s Signal Beam Confusion effect, registered アブリボン’s みつあつめ Ability separately from むしのさざめき, and recorded ヒトカゲ’s Fire Energy discard in ひのこ.
- Added focused field-level regressions for all four cards, advanced all prior A3b/C1 batch tests and the global coverage test, and ran the complete regression suite and coverage audit.
- Updated audit: 3,684 → 3,688 embedded records; 3,680 → 3,684 catalogue prints matched; 202 → 198 missing; coverage 94.80% → 94.90%.
- Sources: Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-013 through /C1-016 and Dual Fusion set index https://www.pokemontcgpocket.app/ja/set/dual-fusion. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — C1 cards 017–020 (2026-11-30)

- Added four individually verified Japanese card records from Dual Fusion: C1-017 リザード, C1-018 リザードン, C1-019 ボルケニオン, and C1-020 ヤトウモリ.
- Cross-checked Japanese names, HP, Fire type, evolution stages, National Pokédex numbers, Water Weakness (+20), Retreat Costs, attack names, Energy symbols, printed damage and effects against each individual Japanese card page.
- Preserved リザードン’s フレイムオーラ Ability separately from ほのおのつばさ, including its 30 damage trigger whenever Fire Energy is attached from the Energy Zone; retained ボルケニオン’s two-coin ×110 damage scaling.
- Added focused field-level regressions for all four cards, advanced every prior A3b/C1 batch test and the global coverage test, and ran the complete regression suite and coverage audit.
- Updated audit: 3,688 → 3,692 embedded records; 3,684 → 3,688 catalogue prints matched; 198 → 194 missing; coverage 94.90% → 95.00%.
- Sources: Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-017 through /C1-020 and Dual Fusion set index https://www.pokemontcgpocket.app/ja/set/dual-fusion. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — C1 cards 021–024 (2026-11-30)

- Added four individually verified Japanese card records from Dual Fusion: C1-021 エンニュート, C1-022 ヒバニー, C1-023 ラビフット, and C1-024 エースバーン.
- Cross-checked Japanese names, HP, Fire type, evolution stages, National Pokédex numbers, Water Weakness (+20), Retreat Costs, attack names, printed effects, and Energy symbols against individual Japanese card pages.
- Preserved the distinct attack costs: エンニュート uses two Fire Energy; ヒバニー and ラビフット each use one Colorless Energy; エースバーン uses two Fire Energy. Kept ラビフット’s ジャンピングコーチ Ability separate from its ずつき attack.
- Added focused field-level regressions for all four records, advanced every previous A3b/C1 batch test and the global coverage test, and ran the complete regression suite and coverage audit.
- Updated audit: 3,692 → 3,696 embedded records; 3,688 → 3,692 catalogue prints matched; 194 → 190 missing; coverage 95.00% → 95.11%.
- Sources: Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-021 through /C1-024 and Dual Fusion set index https://www.pokemontcgpocket.app/ja/set/dual-fusion. National Pokédex numbers were cross-checked against https://www.serebii.net/pokemon/salazzle/, https://www.serebii.net/pokemon/scorbunny/, https://www.serebii.net/pokemon/raboot/, and https://www.serebii.net/pokedex-swsh/cinderace/. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — C1 cards 025–028 (2026-11-30)

- Added four individually verified Japanese card records from Dual Fusion: C1-025 ホゲータex, C1-026 カルボウ, C1-027 グレンアルマ, and C1-028 ソウブレイズ.
- Checked Japanese names, HP, Fire type, evolution stages, National Pokédex numbers, Water Weakness (+20), Retreat Costs, attack names, Energy symbols, and effect wording against the individual Japanese card pages and Energy-icon assets.
- Registered ホゲータex’s two attacks separately: かみつく (30) and げきおこファイヤー (50+, +70 if damaged). Preserved the next-turn attack lock on グレンアルマ’s そこぢから and the previous-turn Knock Out condition on ソウブレイズ’s まきかえす.
- Added focused field-level regressions for all four cards, updated all prior A3b/C1 batch tests plus the global coverage regression, and ran the full regression suite and coverage audit.
- Updated audit: 3,696 → 3,700 embedded records; 3,692 → 3,696 catalogue prints matched; 190 → 186 missing; coverage 95.11% → 95.21%.
- Sources: Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-025 through /C1-028 and Dual Fusion set index https://www.pokemontcgpocket.app/ja/set/dual-fusion. National Pokédex numbers were cross-checked against https://www.serebii.net/pokemon/fuecoco/, https://www.serebii.net/pokemon/charcadet/, https://www.serebii.net/pokemon/armarouge/, and https://www.serebii.net/pokemon/ceruledge/. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — C1 cards 029–032 (2026-11-30)

- Added four individually verified Japanese card records from Dual Fusion: C1-029 ゼニガメ, C1-030 カメール, C1-031 カメックス, and C1-032 パウワウ.
- Checked Japanese names, HP, Water type, evolution stages, National Pokédex numbers, Lightning Weakness (+20), Retreat Costs, attack names, damage, Energy costs, and card text against individual Japanese card pages and their Energy icon links.
- Preserved ゼニガメ’s coin-flip Paralysis effect; recorded カメール’s Water + Colorless attack cost and two-Colorless retreat cost; registered カメックス’s once-per-turn アクアチャージ Ability separately from its 100-damage なみのり; and kept パウワウ’s two-Water-Energy attack cost.
- Added focused field-level regressions for all four records, advanced all prior A3b/C1 batch tests and the global coverage regression, and ran the complete regression suite and coverage audit.
- Updated audit: 3,700 → 3,704 embedded records; 3,696 → 3,700 catalogue prints matched; 186 → 182 missing; coverage 95.21% → 95.31%.
- Sources: Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-029 through /C1-032 and Dual Fusion set index https://www.pokemontcgpocket.app/ja/set/dual-fusion; National Pokédex references https://www.serebii.net/pokemon/nationalpokedex.shtml. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — C1 cards 033–036 (2026-11-30)

- Added four individually verified Japanese card records from Dual Fusion: C1-033 ジュゴン, C1-034 シェルダー, C1-035 パルシェン, and C1-036 ルージュラ.
- Checked Japanese names, HP, Water type, evolution stages, National Pokédex numbers, weaknesses, Retreat Costs, attack names, damage, Energy symbols and effects against each individual Japanese card page and its Energy icon links.
- Preserved ジュゴン’s 2-target 60-damage effect and discard of two Water Energy; パルシェン’s 20 damage to every opposing Benched Pokémon; and the card-specific Weaknesses: Steel for ジュゴン / パルシェン / ルージュラ, Lightning for シェルダー.
- Added focused field-level regressions for all four cards, advanced every previous A3b/C1 batch test plus the global coverage regression, and ran the complete regression suite and coverage audit.
- Updated audit: 3,704 → 3,708 embedded records; 3,700 → 3,704 catalogue prints matched; 182 → 178 missing; coverage 95.31% → 95.41%.
- Sources: Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-033 through /C1-036 and Dual Fusion set index https://www.pokemontcgpocket.app/ja/set/dual-fusion; National Pokédex references https://www.serebii.net/pokemon/nationalpokedex.shtml. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — C1 cards 037–040 (2026-11-30)

- Added four individually verified Japanese card records from Dual Fusion: C1-037 ラプラス, C1-038 パルキア, C1-039 バスラオ, and C1-040 ケロマツ.
- Checked names, HP, Water type, evolution stages, National Pokédex numbers, Weaknesses, Retreat Costs, attack names, Energy icons, damage, and printed effects against the individual Japanese card pages and icon assets.
- Preserved ラプラス’s selected-Pokémon 20 damage with no printed base damage, パルキア’s Stadium discard effect, and バスラオ’s next-turn -30 damage reduction. Registered the card-specific Weaknesses (Steel for Lapras; Lightning for Palkia, Basculin, and Froakie).
- Added focused field-level regressions for all four records, advanced all prior A3b/C1 batch tests plus the global coverage regression, and ran the complete regression suite and coverage audit.
- Updated audit: 3,708 → 3,712 embedded records; 3,704 → 3,708 catalogue prints matched; 178 → 174 missing; coverage 95.41% → 95.52%.
- Sources: Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-037 through /C1-040 and Dual Fusion set index https://www.pokemontcgpocket.app/ja/set/dual-fusion; National Pokédex references https://www.serebii.net/pokemon/nationalpokedex.shtml. These are community/reference sources, not official Pokémon publications.

## Japanese detail batch completed — C1 cards 041–044 (2026-11-30)

- Added four individually verified Japanese card records from Dual Fusion: C1-041 ゲコガシラ, C1-042 メガゲッコウガex, C1-043 ピカチュウex, and C1-044 ビリリダマ.
- Checked individual Japanese card pages and card-image/energy symbols for names, HP, types (including メガゲッコウガex’s 水・悪 dual type), evolution stage, National Pokédex number, Weakness, Retreat Cost, attacks, printed damage/effects, and Energy costs.
- Registered ゲコガシラ’s でたとこぶんしん as an Ability, separate from スプラッシュ. Preserved メガゲッコウガex’s no-Retreat rule for the next opponent turn; ピカチュウex’s いなずまテール discards two Lightning Energy; and ビリリダマ’s Colorless-cost ころがる.
- Added field-level regressions for all four records, advanced the 25 prior A3b/C1 batch tests plus the global coverage regression, and ran the full regression suite and coverage audit.
- Updated audit: 3,712 → 3,716 embedded records; 3,708 → 3,712 catalogue prints matched; 174 → 170 missing; coverage 95.52% → 95.62%.
- Sources: Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-041 through /C1-044 and Dual Fusion set index https://www.pokemontcgpocket.app/ja/set/dual-fusion; card images on the same individual card pages; National Pokédex cross-check https://www.serebii.net/pokemon/nationalpokedex.shtml. These are community/reference sources, not official Pokémon publications.


## Japanese detail batch completed — C1 cards 045–048 (2026-11-30)

- Added four individually verified Japanese card records from Dual Fusion: C1-045 マルマイン, C1-046 マッギョ, C1-047 ゼラオラ, and C1-048 パモ.
- Checked individual Japanese card pages and card images for names, HP, Lightning type, evolution stage, National Pokédex numbers, Fighting Weakness (+20), Retreat Costs, attack names, damage, printed effects, and exact Energy symbols.
- Preserved マルマイン’s じばく self-damage of 90 with two Colorless Energy; マッギョ’s 80-damage ライトニングボール with Lightning ×2 plus Colorless ×1 and Retreat Cost 2; ゼラオラ’s 90-damage 10まんボルト and discard-all-Energy effect; and パモ’s 20-damage single-Lightning エレキック with no Retreat cost.
- Added a focused field-level regression for all four records, advanced all 26 prior A3b/C1 batch tests plus the global coverage regression, and ran the complete regression suite and Japanese-detail coverage audit.
- Updated audit: 3,716 → 3,720 embedded records; 3,712 → 3,716 catalogue prints matched; 170 → 166 missing; coverage 95.62% → 95.72%.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-045 through /C1-048 and Dual Fusion set index https://www.pokemontcgpocket.app/ja/set/dual-fusion; card images and icons on those pages; National Pokédex cross-checks https://www.serebii.net/pokemon/electrode/, https://www.serebii.net/pokemon/stunfisk/, https://www.serebii.net/pokemon/zeraora/, and https://www.serebii.net/pokemon/pawmi/. These are community/reference sources, not official Pokémon publications.


## Japanese detail batch completed — C1 cards 049–052 (2026-11-30)

- Added four individually verified Japanese print-level records from Dual Fusion: C1-049 パモット, C1-050 パーモット, C1-051 プリン, and C1-052 プクリン.
- Checked each Japanese card page and its card image for print identity, HP, type, evolution stage, National Pokédex number, Weakness, Retreat Cost, attack name, damage, Energy cost, and printed effect text.
- Preserved パーモット’s でんきづくり Ability: once during your turn, take one Lightning Energy from the Energy Zone and attach it to your Active Lightning Pokémon. Recorded プリン’s two-coin Sleep recovery condition and プクリン’s Bench-count ×30 damage exactly.
- Added field-level regressions for all four records, advanced all 27 prior A3b/C1 batch tests plus the global coverage regression, and ran the complete regression suite and Japanese-detail coverage audit.
- Updated audit: 3,720 → 3,724 embedded records; 3,716 → 3,720 catalogue prints matched; 166 → 162 missing; coverage 95.72% → 95.83%.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-049 through /C1-052 and the Dual Fusion set index https://www.pokemontcgpocket.app/ja/set/dual-fusion. The site is a community-maintained reference, not an official Pokémon publication.


## Japanese detail batch completed — C1 cards 053–056 (2026-11-30)

- Added four individually verified Japanese print-level records from Dual Fusion: C1-053 ケーシィ, C1-054 ユンゲラー, C1-055 フーディン, and C1-056 メガミュウツーXex.
- Checked each Japanese card page and its card image for print identity, HP, type, evolution stage, National Pokédex number, Weakness, Retreat Cost, attack name, damage, Energy cost, and printed effect text.
- Preserved フーディン’s Mind Jack scaling (opponent Bench count ×30 additional damage), and メガミュウツーXex’s dual Psychic/Fighting type plus 40 additional damage when a Stadium is in play. Retained Darkness Weakness (+20) and exact Retreat/Energy costs.
- Added field-level regressions for all four records, advanced all 28 prior A3b/C1 batch tests plus the global coverage regression, and ran the complete regression suite and Japanese-detail coverage audit.
- Updated audit: 3,724 → 3,728 embedded records; 3,720 → 3,724 catalogue prints matched; 162 → 158 missing; coverage 95.83% → 95.93%.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-053 through /C1-056 and the Dual Fusion set index https://www.pokemontcgpocket.app/ja/set/dual-fusion. The site is a community-maintained reference, not an official Pokémon publication.


## Japanese detail batch completed — C1 cards 057–060 (2026-11-30)

- Added four individually verified Japanese print-level records from Dual Fusion: C1-057 ミュウex, C1-058 マリル, C1-059 マリルリ, and C1-060 エーフィ.
- Checked each Japanese card page and its card image for print identity, HP, type, evolution stage, National Pokédex number, Weakness, Retreat Cost, attack names, damage, Energy costs, and printed effects.
- Preserved ミュウex’s two attacks, including ひみつのみちびき (three coin flips to distribute Psychic Energy from the Energy Zone to Benched Psychic Pokémon); マリルリ’s two-coin 60× damage; and エーフィ’s 10+ damage scaling by its Psychic Energy count.
- Added field-level regressions for all four records, advanced all 29 prior A3b/C1 batch tests plus the global coverage regression, and ran the complete regression suite and Japanese-detail coverage audit.
- Updated audit: 3,728 → 3,732 embedded records; 3,724 → 3,728 catalogue prints matched; 158 → 154 missing; coverage 95.93% → 96.03%.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-057 through /C1-060 and the Dual Fusion set index https://www.pokemontcgpocket.app/ja/set/dual-fusion. The site is a community-maintained reference, not an official Pokémon publication.


## Japanese detail batch completed — C1 cards 061–064 (2026-11-30)

- Added four individually verified Japanese print-level records from Dual Fusion: C1-061 ソーナンス, C1-062 デオキシス, C1-063 ミミッキュ, and C1-064 コスモッグ.
- Checked each Japanese card page and its card image for print identity, HP, type, evolution stage, National Pokédex number, Weakness, Retreat Cost, attack name, damage, Energy cost, and printed effect text; cross-checked Deoxys and Mimikyu energy costs and weakness against a second card database.
- Preserved デオキシス’s three-Energy サイコブースト (100 damage, with its next-turn damage reduction), ミミッキュ’s Pokémon Tool bonus, and コスモッグ’s draw-one-card attack. Recorded ソーナンス’s two-Colorless retreat cost.
- Added field-level regressions for all four records, advanced all 30 prior A3b/C1 batch tests plus the global coverage regression, and ran the complete regression suite and Japanese-detail coverage audit.
- Updated audit: 3,732 → 3,736 embedded records; 3,728 → 3,732 catalogue prints matched; 154 → 150 missing; coverage 96.03% → 96.14%.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-061 through /C1-064; PokéWaypoint’s Dual Fusion checklist https://tcgpockettrades.com/ja/previews/dual-fusion-card-list/; and independent card references for Deoxys and Mimikyu. The individual card site is a community-maintained reference, not an official Pokémon publication.


## Japanese detail batch completed — C1 cards 065–068 (2026-11-30)

- Added four individually verified Japanese print-level records from Dual Fusion: C1-065 コスモウム, C1-066 ルナアーラ, C1-067 ディグダ, and C1-068 ダグトリオ.
- Checked each Japanese card page and its card image for print identity, HP, type, evolution stage, National Pokédex number, Weakness, Retreat Cost, attack name, damage, Energy cost, and printed effect text; cross-checked card type, weakness, and costs against independent card references.
- Preserved ルナアーラ’s 110-damage energy redistribution attack, ディグダ’s coin-based next-turn protection, and ダグトリオ’s three-coin 30× attack. Recorded コスモウム’s two-Colorless attack cost and three-Colorless Retreat Cost.
- Added field-level regressions for all four records, advanced all 31 prior A3b/C1 batch tests plus the global coverage regression, and ran the complete regression suite and Japanese-detail coverage audit.
- Updated audit: 3,736 → 3,740 embedded records; 3,732 → 3,736 catalogue prints matched; 150 → 146 missing; coverage 96.14% → 96.24%.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-065 through /C1-068; PokéWaypoint Dual Fusion set index https://tcgpockettrades.com/ja/previews/dual-fusion-card-list/; independent card references for Cosmoem, Lunala, and Diglett. These are community-maintained references, not official Pokémon publications.


## Japanese detail batch completed — C1 cards 069–072 (2026-11-30)

- Added four individually verified Japanese print-level records from Dual Fusion: C1-069 サイホーン, C1-070 サイドン, C1-071 ドサイドン, and C1-072 ウソッキー.
- Checked each Japanese card page and its card image for print identity, HP, type, evolution stage, National Pokédex number, Weakness, Retreat Cost, attack name, damage, Energy cost, and printed effects; cross-checked Rhyhorn, Rhydon, Rhyperior, and Sudowoodo details against independent references.
- Preserved サイドン’s coin-failure condition on メガホーン. Verified ドサイドン’s 110-damage グラウンドプレス uses three Fighting Energy and has no printed effect; recorded exact retreat costs (3, 3, 4, and 2 Colorless Energy respectively).
- Added field-level regressions for all four records, advanced all 32 prior A3b/C1 batch tests plus the global coverage regression, and ran the complete regression suite and Japanese-detail coverage audit.
- Updated audit: 3,740 → 3,744 embedded records; 3,736 → 3,740 catalogue prints matched; 146 → 142 missing; coverage 96.24% → 96.34%.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-069 through /C1-072; PokéWaypoint Dual Fusion set index https://tcgpockettrades.com/ja/previews/dual-fusion-card-list/; Game8, PokemonLore, Bulbapedia, and Gamepedia independent card references. These are community-maintained references, not official Pokémon publications.


## Japanese detail batch completed — C1 cards 073–076 (2026-11-30)

- Added four individually verified Japanese print-level records from Dual Fusion: C1-073 パルデアウパー, C1-074 パルデアドオー, C1-075 ヨーギラス, and C1-076 サナギラス.
- Checked each Japanese card page and its card image for print identity, HP, type, evolution stage, National Pokédex number, Weakness, Retreat Cost, attack name, damage, Energy cost, and printed effect text; cross-checked the Paldean Clodsire and Pupitar effects against the set list and independent card pages.
- Preserved パルデアドオー’s じしん (130 damage plus 20 to each of your Benched Pokémon) and サナギラス’s ためる (take two Fighting Energy from the Energy Zone and attach them to this Pokémon). Verified the two Colorless-cost attacks on ヨーギラス and サナギラス from the card images.
- Added field-level regressions for all four records, advanced all 33 prior A3b/C1 batch tests plus the global coverage regression, and ran the complete regression suite and Japanese-detail coverage audit.
- Updated audit: 3,744 → 3,748 embedded records; 3,740 → 3,744 catalogue prints matched; 142 → 138 missing; coverage 96.34% → 96.45%.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-073 through /C1-076; PokéWaypoint Dual Fusion set index https://tcgpockettrades.com/ja/previews/dual-fusion-card-list/; Game8 and community card references. These are community-maintained references, not official Pokémon publications.


## Japanese detail batch completed — C1 cards 077–080 (2026-11-30)

- Added four individually verified Japanese print-level records from Dual Fusion: C1-077 ドジョッチ, C1-078 ナマズン, C1-079 イワンコ, and C1-080 ルガルガンex.
- Checked each Japanese card page and card image for print identity, HP, type, evolution stage, National Pokédex number, Weakness, Retreat Cost, attack names, damage, Energy costs, and printed effects; cross-checked all four against PokemonLore and/or Limitless/independent card references.
- Preserved ナマズン’s パワープレス (40+, with 60 additional damage when at least 3 extra Fighting Energy are attached) and ルガルガンex’s ストライクバック Ability (30 damage to the attacking Pokémon when it takes attack damage in the Active Spot), plus its スラッシュクロー attack. Verified ルガルガンex is an ex card and gives up two points when Knocked Out.
- Added field-level regressions for all four records, advanced all 34 prior A3b/C1 batch tests plus the global coverage regression, and ran the complete regression suite and Japanese-detail coverage audit.
- Updated audit: 3,748 → 3,752 embedded records; 3,744 → 3,748 catalogue prints matched; 138 → 134 missing; coverage 96.45% → 96.55%.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-077 through /C1-080; PokemonLore card pages https://pokemonlore.com/tcg-pocket/c1-077 through /c1-080; and Limitless card pages https://pocket.limitlesstcg.com/cards/C1/77 through /80. Sources are community-maintained references, not official Pokémon publications.


## Japanese detail batch completed — C1 cards 081–084 (2026-11-30)

- Added four individually verified Japanese print-level records from Dual Fusion: C1-081 ゴース, C1-082 ゴースト, C1-083 ゲンガー, and C1-084 ブラッキー.
- Checked each Japanese card page and card image for print identity, HP, type, evolution stage, National Pokédex number, Weakness, Retreat Cost, attack name, damage, Energy cost, and printed effect; cross-checked with PokemonLore and/or Pocket-DB/Limitless card data.
- Preserved ゴース’s Poison-only status attack, ゲンガー’s 50-damage ゆうやみどく that applies both Poison and Sleep, and ブラッキー’s 30+ ムーンレイド that adds 50 damage against an opposing Basic Pokémon. Confirmed ブラッキー has Grass Weakness, unlike the three Ghost-line cards’ Fighting Weakness.
- Added field-level regressions for all four records, advanced all 35 prior A3b/C1 batch tests plus the global coverage regression, and ran the complete regression suite and Japanese-detail coverage audit.
- Updated audit: 3,752 → 3,756 embedded records; 3,748 → 3,752 catalogue prints matched; 134 → 130 missing; coverage 96.55% → 96.65%.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-081 through /C1-084; PokemonLore card pages https://pokemonlore.com/tcg-pocket/c1-081 through /c1-084; Pocket-DB and Limitless card references. These are community-maintained references, not official Pokémon publications.


## Japanese detail batch completed — C1 cards 085–088 (2026-11-30)

- Added four individually verified Japanese print-level records from Dual Fusion: C1-085 メガバンギラスex, C1-086 ハブネーク, C1-087 ゾロア, and C1-088 ゾロアーク.
- Checked each Japanese card page and its card image for print identity, HP, type, evolution stage, National Pokédex number, Weakness, Retreat Cost, attack name, damage, Energy cost, and printed effect text; cross-checked with Pocket-DB and Limitless card data.
- Preserved メガバンギラスex’s ランページクラッシュ (180 damage, then discard the top 2 cards of your deck), ハブネーク’s どくのキバ (40 and Poison), and ゾロアーク’s イカサマ which copies one attack of the opponent’s Active Pokémon. Verified the different weaknesses for メガバンギラスex (Grass), ハブネーク (Fighting), and the Zorua line (Grass).
- Added field-level regressions for all four records, advanced all 36 prior A3b/C1 batch tests plus the global coverage regression, and ran the complete regression suite and Japanese-detail coverage audit.
- Updated audit: 3,756 → 3,760 embedded records; 3,752 → 3,756 catalogue prints matched; 130 → 126 missing; coverage 96.65% → 96.75%.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-085 through /C1-088; Pocket-DB card entries https://pocketdb.net/ja/cards/10/PK_10_022620_00 and https://pocketdb.net/en/cards/10/PK_10_022640_00, /PK_10_022650_00; Limitless C1-088 https://pocket.limitlesstcg.com/cards/C1/88; Game8 and PokéWaypoint Dual Fusion list https://tcgpockettrades.com/ja/previews/dual-fusion-card-list/. These are community-maintained references, not official Pokémon publications.


## Japanese detail batch completed — C1 cards 089–092 (2026-11-30)

- Added four individually verified Japanese print-level records from Dual Fusion: C1-089 クスネ, C1-090 フォクスライ, C1-091 メガエアームドex, and C1-092 ディアルガ.
- Checked each Japanese card page and card image for print identity, HP, type, evolution stage, National Pokédex number, Weakness, Retreat Cost, attack name, damage, Energy cost, and printed effect text; cross-checked with Pocket-DB, PokemonLore, Limitless, and PocketCards.net.
- Preserved メガエアームドex’s シュレッダークロー (90+, flip until tails and add 50 per heads) and ディアルガ’s ときのほうこう (70 and discard the top card of the opponent’s deck). Recorded the Darkness and Metal weaknesses separately and retained Mega ex status for メガエアームドex.
- Added field-level regressions for all four records, advanced all 37 prior A3b/C1 batch tests plus the global coverage regression, and ran the complete regression suite and Japanese-detail coverage audit.
- Updated audit: 3,760 → 3,764 embedded records; 3,756 → 3,760 catalogue prints matched; 126 → 122 missing; coverage 96.75% → 96.86%.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-089 through /C1-092; Pocket-DB entries https://pocketdb.net/en/cards/10/PK_10_022660_00, /PK_10_022670_00, /PK_10_022680_00, /PK_10_022690_00; PokemonLore and Limitless C1-091/C1-092; PocketCards.net and PokéWaypoint Dual Fusion list. These are community-maintained references, not official Pokémon publications.


## Japanese detail batch completed — C1 cards 093–096 (2026-11-30)

- Added four individually verified Japanese print-level records from Dual Fusion: C1-093 テッシード, C1-094 ナットレイ, C1-095 ソルガレオ, and C1-096 メルタン.
- Checked each Japanese card page and card image for print identity, HP, type, evolution stage, National Pokédex number, Weakness, Retreat Cost, attack name, damage, Energy cost, and printed effect text; cross-checked with Pocket-DB, PokemonLore, and Limitless.
- Preserved ナットレイ’s C1-094 print with no Ability (not importing effects from other Ferrothorn prints), ソルガレオ’s にちりんのツメ (90+ and +30 damage per point already taken), and メルタン’s ぶつかる (40, Metal + Colorless). Recorded the shared Fire Weakness for the four Metal Pokémon and exact Retreat/Energy costs.
- Added field-level regressions for all four records, advanced all 38 prior A3b/C1 batch tests plus the global coverage regression, and ran the complete regression suite and Japanese-detail coverage audit.
- Updated audit: 3,764 → 3,768 embedded records; 3,760 → 3,764 catalogue prints matched; 122 → 118 missing; coverage 96.86% → 96.96%.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-093 through /C1-096; Pocket-DB entries https://pocketdb.net/en/cards/10/PK_10_022700_00, /PK_10_022710_00, /PK_10_022720_00, /PK_10_022730_00; PokemonLore and Limitless C1-094/C1-095; PokéWaypoint Dual Fusion index. These are community-maintained references, not official Pokémon publications.


## Japanese detail batch completed — C1 cards 097–100 (2026-11-30)

- Added four individually verified Japanese print-level records from Dual Fusion: C1-097 メルメタル, C1-098 ミニリュウ, C1-099 ハクリュー, and C1-100 メガカイリューex.
- Checked each Japanese card page and card image for print identity, HP, type, evolution stage, National Pokédex number, Weakness (including Dragon’s no-Weakness display), Retreat Cost, attack names, damage, Energy costs, and printed effects; cross-checked with Pocket-DB, PokémonLore, and TCG Pocket Meta.
- Preserved メルメタル’s メタルスクラム Ability (-20 attack damage to all of your Steel Pokémon, non-stacking), both Dragon cards’ no-Weakness state, and メガカイリューex’s 250-damage random opposing-Pokémon target with Water ×1, Lightning ×1, and Colorless ×3 cost.
- Added field-level regressions for all four records, advanced all 39 prior A3b/C1 batch tests plus the global coverage regression, and ran the complete regression suite and Japanese-detail coverage audit.
- Updated audit: 3,768 → 3,772 embedded records; 3,764 → 3,768 catalogue prints matched; 118 → 114 missing; coverage 96.96% → 97.06%.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-097 through /C1-100; Pocket-DB entries https://pocketdb.net/en/cards/10/PK_10_022740_00, /PK_10_022750_00, /PK_10_022760_00, /PK_10_022770_00; TCG Pocket Meta pages for C1-097/C1-098; PokémonLore C1-100. These are community-maintained references, not official Pokémon publications.


## Japanese detail batch completed — C1 cards 101–104 (2026-11-30)

- Added four individually verified Japanese print-level records from Dual Fusion: C1-101 ギラティナex, C1-102 ポッポ, C1-103 ピジョン, and C1-104 ピジョット.
- Checked each Japanese card page and card image for print identity, HP, type, evolution stage, National Pokédex number, Weakness (including Giratina ex’s no-Weakness state), Retreat Cost, attack names, damage, Energy costs, and printed effects; cross-checked with Pocket-DB, Limitless, Bulbapedia, and PokéWaypoint.
- Preserved ギラティナex’s Dragon Impact (140 damage, discard 2 random Energy), ポッポ’s random Colorless Pokémon search, and ピジョット’s +80 damage condition against an Evolution Pokémon. Recorded Lightning Weakness for the three Colorless Pidgey-family prints and no Weakness for Giratina ex.
- Added field-level regressions for all four records, advanced all 40 prior A3b/C1 batch tests plus the global coverage regression, and ran the complete regression suite and Japanese-detail coverage audit.
- Updated audit: 3,772 → 3,776 embedded records; 3,768 → 3,772 catalogue prints matched; 114 → 110 missing; coverage 97.06% → 97.17%.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-101 through /C1-104; Pocket-DB card pages https://pocketdb.net/en/cards/10/PK_10_022780_00, /PK_10_022790_00, /PK_10_022800_00, /PK_10_022810_00; Limitless/PokéWaypoint and Bulbapedia. These are community-maintained references, not official Pokémon publications.


## Japanese detail batch completed — C1 cards 105–108 (2026-11-30)

- Added four individually verified Japanese print-level records from Dual Fusion: C1-105 オニスズメ, C1-106 オニドリル, C1-107 イーブイ, and C1-108 ポリゴン.
- Checked each Japanese card page and card image for print identity, HP, type, evolution stage, National Pokédex number, Weakness, Retreat Cost, attack name, damage, Energy cost, and printed effect text; cross-checked with Pocket-DB and independent Japanese card pages.
- Preserved イーブイ’s しんかのきざし (randomly add one card that evolves from Eevee from the deck) and ポリゴン’s パワーボール (30 damage and discard one random Energy from this Pokémon). Recorded the distinct Lightning Weakness of the Spearow line and Fighting Weakness of Eevee/Porygon.
- Added field-level regressions for all four records, advanced all 41 prior A3b/C1 batch tests plus the global coverage regression, and ran the complete regression suite and Japanese-detail coverage audit.
- Updated audit: 3,776 → 3,780 embedded records; 3,772 → 3,776 catalogue prints matched; 110 → 106 missing; coverage 97.17% → 97.27%.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-105 through /C1-108; Pocket-DB entries https://pocketdb.net/en/cards/10/PK_10_022820_00, /PK_10_022830_00, /PK_10_022840_00, /PK_10_022850_00; Game8 and PokémonLore for set/print confirmation. These are community-maintained references, not official Pokémon publications.


## Japanese detail batch completed — C1 cards 109–112 (2026-11-30)

- Added four individually verified Japanese print-level records from Dual Fusion: C1-109 ポリゴン2, C1-110 ポリゴンZ, C1-111 カビゴン, and C1-112 ザングース.
- Checked each Japanese card page and independent card references for print identity, HP, type, evolution stage, National Pokédex number, Weakness, Retreat Cost, Ability, attack name, damage, Energy cost, and printed effect text.
- Preserved ポリゴンZ’s next-turn +50 damage condition, カビゴン’s 80-damage coin-flip Paralysis effect, and ザングース’s めんえき Ability preventing Special Conditions. Recorded ポリゴン2’s two-Colorless Retreat Cost and the four cards’ Fighting Weakness.
- Added field-level regressions for all four records, advanced all 42 prior A3b/C1 batch tests plus the global coverage regression, and ran the complete regression suite and Japanese-detail coverage audit.
- Updated audit: 3,780 → 3,784 embedded records; 3,776 → 3,780 catalogue prints matched; 106 → 102 missing; coverage 97.27% → 97.37%.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-109 through /C1-112; PokemonLore https://pokemonlore.com/ja/tcg-pocket/c1-109 through /c1-112; Poké DB, Game8, and other independent card references. Sources are community-maintained references, not official Pokémon publications.


## Japanese detail batch completed — C1 cards 113–124 (2026-11-30)

- Completed the remaining twelve records of the sixteen-card batch, after C1-109 through C1-112 were independently completed in a concurrent successful run: C1-113 ビッパ, C1-114 ビーダル, C1-115 ミミロル, C1-116 ミミロップ, C1-117 ヌイコグマ, C1-118 キテルグマex, C1-119 あまいミツ, C1-120 いいきずぐすり, C1-121 ゴールドスプレー, C1-122 なんでもなおし, C1-123 しんかのきせき, and C1-124 でんきだま.
- Verified the six Pokémon cards’ Japanese names, HP, type, stage, Pokédex number, Weakness, Retreat Cost, attack names, Energy costs, and effects against their individual Japanese card pages and card faces. This includes the double-coin Rabbit Jump attacks on ミミロル/ミミロップ and キテルグマex’s conditional +100 damage.
- Added the six Trainer entries with exact Japanese classifications and their printed effect text: あまいミツ, いいきずぐすり, ゴールドスプレー, なんでもなおし, しんかのきせき, and でんきだま.
- Added full-field regression coverage for all twelve remaining records, updated every previous A3b/C1 batch audit assertion and the global coverage regression, and ran focused tests, all tests/*.js, coverage audit, duplicate normalized-ID checks, Node syntax checks, and git diff --check.
- Updated audit: 3,784 → 3,796 embedded records; 3,780 → 3,792 catalogue prints matched; 102 → 90 missing; coverage 97.37% → 97.68%.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-113 through /C1-124; the Dual Fusion index https://www.pokemontcgpocket.app/ja/set/dual-fusion; PokéWaypoint’s Japanese card-list and effect reference. These are community-maintained references, not official Pokémon publications.


## Japanese detail batch completed — C1 cards 125–140 (2026-11-30)

- Added sixteen verified print-level Japanese records: seven Trainer cards (six Supporters and one Stadium) and nine Pokémon, C1-125 カンナ through C1-140 パルキア.
- Cross-checked Trainer classifications and complete printed effects, including the Pokémon-name conditions on カンナ and グリーンの挑発, the 3-card look on セレナの選択, Fighting Energy attachment targets on チリ, the random Item search on フレンドリィショップのお兄さん, the three-type condition on ホープトレーナー, and the once-per-turn draw Stadium さびれたスタンド.
- Added HP, type, evolution stage, National Pokédex number, Weakness, Retreat Cost, attack name, damage, Energy cost, Ability and effect text for フシギバナ, タマタマ, シキジカ, アブリボン, リザードン, ラビフット, ソウブレイズ, カメックス, and パルキア. Preserved each card’s distinct Ability/attack conditions and energy costs.
- Added full-field regression coverage for all sixteen records, advanced the previous A3b/C1 batch tests and the global coverage regression, and ran all tests, coverage and duplicate-ID audits, Node syntax checks, and git diff --check.
- Updated audit: 3,796 → 3,812 embedded records; 3,792 → 3,808 catalogue prints matched; 90 → 74 missing; coverage 97.68% → 98.09%.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-125 through /C1-140; the Dual Fusion index https://www.pokemontcgpocket.app/ja/set/dual-fusion; PokéWaypoint C1 card list and effect table. These are community-maintained references, not official Pokémon publications.


## Japanese detail batch completed — C1-141 to C1-207 (64 prints, 2026-11-30)

- Added 64 verified C1 print-level Japanese details from the current missing-ID audit: 55 reprint/alternate-art records copied field-for-field from their verified matching base print, plus 9 individually specified cards whose card data differs or whose earlier same-name entries lacked complete fields.
- The 55 matched-print copies preserve exact HP, type, stage, National Pokédex number, Weakness, Retreat Cost, Trainer classification/effect, Abilities, attack names, damage, Japanese effect text, and Energy costs; only the print ID, set/collector number, and source URL were changed.
- Individually completed C1-187 セレビィ, C1-188 キモリ, C1-189 ジュプトル, C1-190 ヒノアラシ, C1-191 マグマラシ, C1-194 パチリス, C1-201 モルペコ, C1-205 ヒスイゾロア, and C1-207 メガジュカインex from Japanese card faces and per-card pages, including Ability text, non-damaging attack targets, burn/Poison conditions, Energy discard/transfer, and exact Energy costs.
- Added field-level regression coverage for all 64 IDs, advanced the prior A3b/C1 batch tests and global coverage regression, and ran the focused test, all regression tests, coverage and duplicate-ID audits, JavaScript syntax checks, inline HTML script checks, and git diff --check before and after temporary-file cleanup.
- Updated audit: 3,812 → 3,876 embedded records; 3,808 → 3,872 catalogue prints matched; 74 → 10 missing; coverage 98.09% → 99.74%.
- Sources: individual Japanese card pages C1-141 through C1-207 for the corresponding print identities and the Dual Fusion card list https://www.pokemontcgpocket.app/ja/set/dual-fusion; PokéWaypoint’s complete C1 card-face/effect list https://tcgpockettrades.com/ja/previews/dual-fusion-card-list/. These are community-maintained references, not official Pokémon publications.


## Japanese detail batch completed — C1-208 to C1-217 (10 prints, 2026-11-30)

- Added ten individually identified Japanese print-level detail records: C1-208 バクフーンex, C1-209 メガエルレイドex, C1-210 ルガルガンex, C1-211 メガカイリューex, C1-212 メガタブンネex, C1-213 ヒスイゾロアークex, C1-214 キテルグマex, C1-215 ホゲータex, C1-216 パーモット, and C1-217 ギラティナex.
- Recorded HP, type, evolution stage, National Pokédex number, Weakness, Retreat Cost, Ability text, attack names, damage, Japanese effect wording, and Energy costs. Matching existing prints were copied only where card-face data and text matched; the other records were completed from their individual Japanese card faces.
- Added full field-level regression coverage for all ten print IDs. The audit reports 3,886 embedded detail records, all 3,882 catalogue prints matched, zero missing prints, four records outside the current pack catalogue, and zero normalized duplicate IDs (100.00% print coverage).
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-208 through /C1-217 and their card-face images served by the same community-maintained database. These are community-maintained references, not official Pokémon publications.

## Battle and pack-opening follow-up — 2026-12-01

- Implemented Passimian ex (ナゲツケサルex) Off-Road Pass for local player/CPU battles: only an Active Pokémon Knocked Out by an opponent Pokémon attack can move all attached Fighting Energy to one living Benched Pokémon. Player target selection is mandatory; CPU target selection uses existing attack readiness scoring. Online P2P remote recipient selection remains unimplemented.
- Added cancel-safe pack loading: returning to the pack list invalidates the pending data request so a late response cannot restart a cancelled opening or interfere with a newer pack selection.
- Added focused battle and pack cancellation regressions and wired both runtime patches into the Pages middleware and effect audit.
- Verified CI run 46569745160: full regression suite passed, all 26/26 gameplay shards loaded, and all 3,377 gameplay cards were audited. Effect candidates: 195 attacks + 66 Abilities = 261 total (previously 266).
- Japanese detail audit: 3,882/3,882 catalogue print records present; field-level completeness remains 1,010/3,558 Pokémon prints complete and 2,548 incomplete. Trainer effect text is present for 99/324 records; 225 require review/completion.
- Still required: manual public-page Mewtwo pack opening, online P2P Passimian choice synchronization, and continued Japanese field-level detail completion.

## Latest verification update — 2026-12-01

- Main commit: `e1af667bed4f20b492339e713636b394f3716b61`; Cloudflare Pages deployment and the complete `tests/*.js` regression workflow both succeeded.
- Card verification/playability split: a missing Japanese verification flag is no longer sufficient to prevent deck registration. A Pokémon is still blocked when gameplay fields are incomplete, exact-print field conflicts exist, an attack Energy cost is unparsed, or an attack/Ability effect lacks a supported handler.
- Moltres ex Inferno Dance is now implemented and regression-tested for three coin flips and one Fire Energy attachment per heads, with player allocation across any Benched Fire Pokémon and a CPU attachment path.
- Effect parser audit: 26/26 gameplay shards loaded; 3,377 cards scanned; 193 attack candidates + 66 Ability candidates = 259 candidate entries; 257 unique candidate card IDs. The two Moltres Inferno Dance print candidates (A1-047 and A4b-067) are excluded because their runtime handler is separately implemented and tested. Remaining candidates are not automatically classified as unsupported.
- Japanese detail audit remains 3,882/3,882 catalogue print IDs present; 1,119/3,558 Pokémon print records have all required Japanese fields and 2,439 have one or more field-level gaps. Trainer effect text is present for 99/324 records; 225 still need review/completion.
- Pack-opening cancellation, catalogue preservation, Dragonite/Rare Candy, deck construction, KO/weakness/retaliation, and the current battle regression tests are included in the successful full CI run. A manual browser check of the public Mewtwo pack flow is still required; CI success does not substitute for that manual check.
## Pack data fallback hardening — 2026-12-01

- Verified the upstream v5 collection JSON for all **26 supported set codes**. Every file returned a non-empty JSON array; the A1 Mewtwo pack category contains **79** matching card records.
- Hardened the Cloudflare Pages card-data proxy: an empty array is now treated as an invalid shard, and the proxy continues to the independent CDN mirror rather than returning HTTP 200 with unusable pack data.
- Hardened the browser-side fetchShard loader the same way. It no longer marks an empty shard as loaded and continues through the Pages cache retry and CDN fallback.
- Added proxy and browser-loader regressions for the case where the primary source responds with HTTP 200 and an empty array while the fallback contains valid records.
- GitHub Actions regression runs for the four sequential commits in this batch all succeeded; latest run: [46660427406](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/46660427406).
- A manual public Pages API and Mewtwo pack-opening check remains outstanding; CI and upstream-shard checks do not prove the deployed site is serving the latest Pages Function.
## Bench-only targeted healing completed — 2026-12-01

- Added exact parsing for attacks that say **Heal N damage from 1 of your Benched Pokémon**, retaining a Bench-only target restriction separately from general self-Pokémon healing.
- The target picker excludes the Active Pokémon for Bench-only healing; the final resolver also rejects an invalid/stale Active selection instead of silently applying the effect to the wrong zone.
- Added the A4a-063 アズリル 50-damage-heal regression, including a valid Benched target, an invalid Active target, HP-cap behavior, and zero-heal handling.
- GitHub Actions regression run [46661614800](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/46661614800) succeeded.
- Effect audit delta: **257 → 255** unique candidate IDs; attack candidates **191 → 189**, Ability candidates remain **66**. Supplemental Pokémon eligible while ignoring Japanese-only conflicts: **2,814 → 2,816**.

## Passimian ex Off-Road Pass P2P synchronization — 2026-12-02

- Added the remote choice path for a Passimian ex Active Pokémon that is Knocked Out by attack damage in P2P battles. The attacking client first synchronizes the post-damage board, then sends a tokenized remote selection request; the defending client validates the current Active Pokémon, Fighting Energy, and available Bench before opening the mandatory target selector.
- The defending client transfers all Fighting Energy to the chosen living Benched Pokémon and returns a revisioned `BOARD_ACK`. The attacker validates the matching token, applies the returned board, completes the Knockout batch once, and sends the final Knockout state with the turn handoff.
- Guarded Knockout-prevention and Knockout-trigger effects against being replayed when the interrupted Knockout batch resumes. Repeated request messages for the same active selection token do not open duplicate selectors.
- Added `tests/battle-passimian-offroad-pass-p2p-regression.js` for parser recognition, request/ACK ordering, revision progression, duplicate-request handling, Energy movement, one-time counter-effect resolution, points, and turn synchronization.
- The patch was applied against the current full `index.html` in an in-memory regression simulation and verified as idempotent. A live two-client P2P match remains the final manual verification; this is separate from the CPU and local-player tests in `tests/battle-passimian-offroad-pass-regression.js`.
- The public Cloudflare Pages Mewtwo-pack opening check is still outstanding; the upstream shard and fallback regressions do not replace that deployed-site verification.

## Final browser fallback for pack data — 2026-12-02

- Extended the browser-side shard loader beyond the two same-origin Pages API attempts and jsDelivr: when both Pages attempts and jsDelivr fail, it now makes one final request to the original `raw.githubusercontent.com` shard URL.
- Added runtime regressions proving the final raw GitHub fallback can recover from three preceding failures and that the loader reports an error only after all four requests fail.
- The full `index.html` runtime patch was applied in an in-memory simulation; idempotency, the raw fallback recovery path, and the exhausted-sources error path passed.
- This is additional transport resilience, not proof that the current public Pages deployment can open packs. The live Mewtwo-pack opening remains unverified from this environment.


## Verified Japanese detail correction — B1-002 メガカイロスex（2026-12-02）

- Completed the missing print-level fields from the Japanese card-face image: Fire Weakness (+20), Retreat Cost 2, and the exact attack cost (Grass ×2 + Colorless ×1).
- Preserved the printed attack exactly: クリティカルシザー, 80+ damage; flip one coin and add 70 damage on heads. Existing HP 170, Grass type, and Basic stage were retained after comparison.
- Recorded National Pokédex number 127 and added regression checks for identity, HP, weakness/modifier, retreat icons, Energy cost, damage, and Japanese effect text. Added B1-002 to the global completeness regression.
- Audit delta from the previous verified main baseline: **1,122 complete / 2,436 incomplete → 1,123 complete / 2,435 incomplete** Pokémon records; missing Retreat Costs **2,414 → 2,413**; missing attack Energy costs **2,234 → 2,233**; missing attack effect-text fields **2,228 → 2,227**.
- Sources: Japanese card-face image and B1-002 detail page https://www.pokemontcgpocket.app/ja/card/B1-002 (community-maintained reference page; card-face image directly checked); independent cross-check https://pokemonlore.com/ja/tcg-pocket/b1-002.


## Verified Japanese detail correction — B1-085 メガデンリュウex（2026-12-02）

- Completed the print-scoped Japanese detail fields from the matching card-face image: Fighting Weakness (+20), Retreat Cost 2, and the exact attack cost (Lightning ×2 + Colorless ×1).
- Preserved ライトニングランサー at 100 damage and its exact effect: randomly select opposing Benched Pokémon three times and deal 20 damage to each selected Pokémon per time selected. Existing HP 210, Lightning type, and Stage 2 were retained after comparison.
- Added National Pokédex number 181 and regression assertions for card identity, HP, Weakness/modifier, Retreat icons, Energy cost, damage and effect text. Added B1-085 to the global detail completeness regression.
- Audit delta from the previous verified main baseline: **1,123 complete / 2,435 incomplete → 1,124 complete / 2,434 incomplete** Pokémon records; missing Retreat Costs **2,413 → 2,412**; missing attack Energy costs **2,233 → 2,232**; missing attack effect-text fields **2,227 → 2,226**.
- Sources: Japanese card-face image and B1-085 page https://www.pokemontcgpocket.app/ja/card/B1-085 (community-maintained reference page; card-face image checked); independent cross-check https://tcgpocket.centropkmn.com/ja_JP/b1/085-mega-ampharos-ex.


## Verified Japanese detail correction — B1-151 メガアブソルex（2026-12-02）

- Completed the print-specific Japanese detail fields from the card-face image: Grass Weakness (+20), Retreat Cost 1, and Darkness ×2 attack cost.
- Preserved ダークネスクロー at 80 damage and its exact effect: reveal the opponent's hand, choose one Supporter card, and discard it. Existing HP 170, Darkness type, and Basic stage were retained after comparison.
- Added National Pokédex number 359 and regression assertions for card identity, HP, Weakness/modifier, Retreat icon, Energy cost, damage, and Japanese effect text. Added B1-151 to the global detail completeness regression.
- Audit delta from the previous verified main baseline: **1,124 complete / 2,434 incomplete → 1,125 complete / 2,433 incomplete** Pokémon records; missing Retreat Costs **2,412 → 2,411**; missing attack Energy costs **2,232 → 2,231**; missing attack effect-text fields **2,226 → 2,225**.
- Sources: Japanese card-face image and B1-151 page https://www.pokemontcgpocket.app/ja/card/B1-151 (community-maintained reference page; card-face image checked); independent cross-check https://tcgpocket.centropkmn.com/ja_JP/b1/151-mega-absol-ex.


## Verified Japanese detail correction — B1a-004 メガフシギバナex（2026-12-02）

- Completed the print-level Japanese detail fields from the matching card-face image: Fire Weakness (+20), Retreat Cost 4, and the exact attack cost (Grass ×2 + Colorless ×2).
- Preserved クライシスブルーム at 120 damage and its exact effect: the opponent's Active Pokémon becomes Poisoned and Asleep. Existing HP 240, Grass type, and Stage 2 were retained after comparison.
- Added National Pokédex number 3 and regression assertions for card identity, HP, Weakness/modifier, Retreat icons, Energy cost, damage and Japanese effect text. Added B1a-004 to the global detail completeness regression.
- Audit delta from the previous verified main baseline: **1,125 complete / 2,433 incomplete → 1,126 complete / 2,432 incomplete** Pokémon records; missing Retreat Costs **2,411 → 2,410**; missing attack Energy costs **2,231 → 2,230**; missing attack effect-text fields **2,225 → 2,224**.
- Sources: Japanese card-face image and B1a-004 page https://www.pokemontcgpocket.app/ja/card/B1a-004 (community-maintained reference page; card-face image checked); independent cross-check https://gamevika.com/ja/ptcgp/card/b1a-004-mega-venusaur-ex.


## Verified Japanese detail correction — B1a-020 メガカメックスex（2026-12-02）

- Completed the print-level Japanese detail fields from the matching card-face image: Lightning Weakness (+20), Retreat Cost 3, and the exact attack cost (Water ×2 + Colorless ×1).
- Preserved トリプルボンバード at 130 damage and its exact effect: if this Pokémon has 3 additional Water Energy attached, deal 50 damage to each of 2 opposing Benched Pokémon. Existing HP 230, Water type, and Stage 2 were retained after comparison.
- Added National Pokédex number 9 and regression assertions for card identity, HP, Weakness/modifier, Retreat icons, Energy cost, damage, and Japanese effect text. Added B1a-020 to the global detail completeness regression.
- Audit delta from the previous verified main baseline: **1,126 complete / 2,432 incomplete → 1,127 complete / 2,431 incomplete** Pokémon records; missing Retreat Costs **2,410 → 2,409**; missing attack Energy costs **2,230 → 2,229**; missing attack effect-text fields **2,224 → 2,223**.
- Sources: Japanese card-face image and B1a-020 page https://www.pokemontcgpocket.app/ja/card/B1a-020 (community-maintained reference page; card-face image checked); independent cross-check https://tcgpocket.centropkmn.com/ja_JP/b1a/020-mega-blastoise-ex.


## Verified Japanese detail correction — B1-102 メガチルタリスex（2026-12-02）

- Completed the remaining print-level fields for B1-102 from the Japanese card-face image: Steel Weakness (+20), Retreat Cost 1, and Psychic ×2 attack Energy cost.
- Preserved the printed メガハーモニー attack at 40+ damage with the exact effect text: add 30 damage for each of your Benched Pokémon. Existing HP 190, Psychic type, and Stage 1 classification were retained after comparison.
- Added National Pokédex number 334, verified against the Pokémon Card Game Trainers Website, and added field-level regression assertions for card identity, HP, type, stage, Pokédex number, Weakness/modifier, Retreat icons, Energy cost, damage, and Japanese effect text.
- Added B1-102 to the global detail completeness regression. Audit delta: **1,127 complete / 2,431 incomplete → 1,128 complete / 2,430 incomplete** Pokémon records; missing Retreat Costs **2,409 → 2,408**; missing attack Energy costs **2,229 → 2,228**; missing attack effect-text fields **2,223 → 2,222**.
- Sources: Japanese card detail/image https://www.pokemontcgpocket.app/ja/card/B1-102; independent card-face cross-check https://game8.jp/pokemon-tcg-pocket/711010 and https://gamevika.com/ja/ptcgp/card/b1-102-mega-altaria-ex; National Pokédex number confirmed by https://www.pokemon-card.com/card-search/details.php/card/42365. The Mega Altaria print-detail databases are community-maintained references, not official Pokémon publications.


## Verified Japanese detail correction — B1a-042 メガミミロップex（2026-12-02）

- Completed the remaining print-level Japanese fields from the matching B1a-042 card image: Psychic Weakness (+20), Retreat Cost 1, and Fighting ×2 attack Energy cost.
- Preserved ラピッドスマッシャー at 90× damage and its exact effect: flip two coins, deal 90 damage per heads, then Confuse the opponent's Active Pokémon. Existing HP 190, Fighting type, and Stage 1 classification were retained after comparison.
- Added National Pokédex number 428, confirmed by the Pokémon Card Game Trainers Website, plus field-level regression assertions for identity, HP, type, stage, Pokédex number, Weakness/modifier, Retreat icons, Energy cost, damage, and full Japanese effect text.
- Added B1a-042 to the global detail completeness regression. Audit delta: **1,128 complete / 2,430 incomplete → 1,129 complete / 2,429 incomplete** Pokémon records; missing Retreat Costs **2,408 → 2,407**; missing attack Energy costs **2,228 → 2,227**; missing attack effect-text fields **2,222 → 2,221**.
- Sources: Japanese card detail and image https://www.pokemontcgpocket.app/ja/card/B1a-042; card-face/effect cross-check https://note.com/azarashoshi/n/n356f6eb4aee6 and https://gamepedia.jp/pokemon-tcgp/card/13398; National Pokédex number confirmed by https://www.pokemon-card.com/card-search/details.php/card/17142. The Mega Lopunny card databases are community-maintained references, not official Pokémon publications.


## Verified Japanese detail correction — B1a-052 メガハガネールex（2026-12-02）

- Completed the remaining Japanese print fields: Fire Weakness (+20), Retreat Cost 4, and the attack cost of Steel ×2 + Colorless ×2.
- Preserved アダマントローリング at 120 damage and its exact effect: during the opponent's next turn, reduce attack damage done to this Pokémon by 20 and remove all Weakness effects. Existing HP 220, Steel type, and Stage 1 classification were retained after comparison.
- Added National Pokédex number 208, confirmed by the Pokémon Card Game Trainers Website, and added full field-level regression assertions for identity, HP, type, stage, Pokédex number, Weakness/modifier, Retreat icons, Energy cost, damage, and Japanese effect text.
- Added B1a-052 to the global detail completeness regression. Audit delta: **1,129 complete / 2,429 incomplete → 1,130 complete / 2,428 incomplete** Pokémon records; missing Weakness fields **128 → 127**; missing Retreat Costs **2,407 → 2,406**; missing attack Energy costs **2,227 → 2,226**; missing attack effect-text fields **2,221 → 2,220**.
- Sources: Japanese card detail/image https://www.pokemontcgpocket.app/ja/card/B1a-052; card image and field cross-check https://shop.anime-matsuri.com/en/blogs/ニュース/ポケポケ-波動ビート-カードリスト and https://game8.jp/pokemon-tcg-pocket/750463; matching print/detail cross-check https://tcgpocket.centropkmn.com/ja_JP/b1a/080-mega-steelix-ex; National Pokédex number confirmed by https://www.pokemon-card.com/card-search/details.php/card/35198/. Mega Steelix detail sources are community-maintained references, not official Pokémon publications.


## Verified Japanese detail corrections — B1-251 / B1-272 メガカイロスex (2026-12-02)

- Completed both alternate-art print records from their individual Japanese print pages and card-face references. Each matches the already verified B1-002 print: HP170, Grass type, Basic stage, Fire Weakness (+20), Retreat Cost 2, and クリティカルシザー at 80+ damage (Grass ×2 + Colorless ×1; add 70 on a coin-flip heads).
- Added National Pokédex number 127 for both print IDs and full regression assertions for identity, HP, type, stage, Pokédex number, Weakness/modifier, Retreat icons, Energy cost, damage, and exact Japanese effect text.
- Added B1-251 and B1-272 to the global detail completeness regression. Audit delta: **1,130 complete / 2,428 incomplete → 1,132 complete / 2,426 incomplete** Pokémon records; missing Retreat Costs **2,406 → 2,404**; missing attack Energy costs **2,226 → 2,224**; missing attack effect-text fields **2,220 → 2,218**. Null Weakness records remain **127** because both previous records contained the modifier without the Weakness type, rather than a null field.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/B1-251 and https://www.pokemontcgpocket.app/ja/card/B1-272; card-face image https://gamepedia.jp/pokemon-tcgp/card/12194; independent print-level cross-checks https://pokemonlore.com/ja/tcg-pocket/b1-251, https://pokemonlore.com/ja/tcg-pocket/b1-272, and https://tcgpocket.centropkmn.com/ja_JP/b1/272-mega-pinsir-ex. These card databases are community-maintained references, not official Pokémon publications.


## Verified Japanese detail corrections — B1-254 / B1-284 メガバシャーモex（2026-12-02）

- Completed both alternate-art print records from their individual Japanese print pages and matching card-face references. Each matches the previously verified B1-036 print: HP210, Fire type, Stage 2, Water Weakness (+20), Retreat Cost 1, and メガバーニング at 120 damage (Fire ×2; discard one Fire Energy from this Pokémon and Burn the opponent's Active Pokémon).
- Added National Pokédex number 257 for both print IDs and full regression assertions for identity, HP, type, stage, Pokédex number, Weakness/modifier, Retreat icon, Energy cost, damage, and exact Japanese effect text.
- Added B1-254 and B1-284 to the global detail completeness regression. Audit delta: **1,132 complete / 2,426 incomplete → 1,134 complete / 2,424 incomplete** Pokémon records; missing Retreat Costs **2,404 → 2,402**; missing attack Energy costs **2,224 → 2,222**; missing attack effect-text fields **2,218 → 2,216**. Null Weakness records remain **127** because each raw card row contained the modifier but not its type.
- Sources: Japanese print pages https://www.pokemontcgpocket.app/ja/card/B1-254 and https://www.pokemontcgpocket.app/ja/card/B1-284; independent print/card-face cross-checks https://gamevika.com/ja/ptcgp/card/b1-254-mega-blaziken-ex, https://tcgpocket.centropkmn.com/ja_JP/b1/284-mega-blaziken-ex, and https://gamevika.com/ja/ptcgp/card/b1-284-mega-blaziken-ex. These are community-maintained card references, not official Pokémon publications.


## Verified Japanese detail corrections — B1-255 / B1-285 メガギャラドスex（2026-12-02）

- Completed both alternate-art print records from their individual Japanese pages and matching card-face data. Each matches the previously verified B1-052 print: HP210, Water type, Stage 1, Lightning Weakness (+20), Retreat Cost 3, and メガブラスター at 140 damage (Water ×3 + Colorless ×1; discard the top 3 cards of the opponent's deck).
- Added National Pokédex number 130 for both print IDs and full regression assertions for identity, HP, type, stage, Pokédex number, Weakness/modifier, Retreat icons, Energy cost, damage, and exact Japanese effect text.
- Added B1-255 and B1-285 to the global detail completeness regression. Audit delta: **1,134 complete / 2,424 incomplete → 1,136 complete / 2,422 incomplete** Pokémon records; missing Retreat Costs **2,402 → 2,400**; missing attack Energy costs **2,222 → 2,220**; missing attack effect-text fields **2,216 → 2,214**. Null Weakness records remain **127** because the raw records held the modifier but not the Weakness type.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/B1-255 and https://www.pokemontcgpocket.app/ja/card/B1-285; card-face and print-level cross-checks https://gamevika.com/ja/ptcgp/card/b1-255-mega-gyarados-ex, https://gamevika.com/ja/ptcgp/card/b1-285-mega-gyarados-ex, and https://tcgpocket.centropkmn.com/ja_JP/b1/255-mega-gyarados-ex / b1/285-mega-gyarados-ex. These are community-maintained references, not official Pokémon publications.


## Verified Japanese detail corrections — B1-258 / B1-277 メガデンリュウex（2026-12-02）

- Completed both alternate-art print records from their individual Japanese pages and matching card-face data. Each matches the previously verified B1-085 print: HP210, Lightning type, Stage 2, Fighting Weakness (+20), Retreat Cost 2, and ライトニングランサー at 100 damage (Lightning ×2 + Colorless ×1; randomly select opposing Benched Pokémon three times and deal 20 damage to each selected Pokémon per selection).
- Added National Pokédex number 181 for both print IDs and full regression assertions for identity, HP, type, stage, Pokédex number, Weakness/modifier, Retreat icons, Energy cost, damage, and exact Japanese effect text.
- Added B1-258 and B1-277 to the global detail completeness regression. Audit delta: **1,136 complete / 2,422 incomplete → 1,138 complete / 2,420 incomplete** Pokémon records; missing Retreat Costs **2,400 → 2,398**; missing attack Energy costs **2,220 → 2,218**; missing attack effect-text fields **2,214 → 2,212**. Null Weakness records remain **127** because the raw records contained the modifier but not the Weakness type.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/B1-258 and https://www.pokemontcgpocket.app/ja/card/B1-277; card-face and full-field cross-checks https://tcgpocket.centropkmn.com/ja_JP/b1/258-mega-ampharos-ex, https://tcgpocket.centropkmn.com/ja_JP/b1/277-mega-ampharos-ex, and https://gamevika.com/ja/ptcgp/card/b1-258-mega-ampharos-ex. These are community-maintained card references, not official Pokémon publications.


## Verified Japanese detail corrections — B1-259 / B1-286 メガチルタリスex（2026-12-02）

- Completed both alternate-art print records from their individual Japanese pages and matching card-face data. Each matches the previously verified B1-102 print: HP190, Psychic type, Stage 1, Steel Weakness (+20), Retreat Cost 1, and メガハーモニー at 40+ damage (Psychic ×2; add 30 damage for each of your Benched Pokémon).
- Added National Pokédex number 334 for both print IDs and full regression assertions for identity, HP, type, stage, Pokédex number, Weakness/modifier, Retreat icon, Energy cost, damage, and exact Japanese effect text.
- Added B1-259 and B1-286 to the global detail completeness regression. Audit delta: **1,138 complete / 2,420 incomplete → 1,140 complete / 2,418 incomplete** Pokémon records; missing Retreat Costs **2,398 → 2,396**; missing attack Energy costs **2,218 → 2,216**; missing attack effect-text fields **2,212 → 2,210**. Null Weakness records remain **127** because the raw records contained the modifier but not the Weakness type.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/B1-259 and https://www.pokemontcgpocket.app/ja/card/B1-286; matching card-face and full-field cross-checks https://tcgpocket.centropkmn.com/ja_JP/b1/259-mega-altaria-ex, https://tcgpocket.centropkmn.com/ja_JP/b1/286-mega-altaria-ex, https://pokemonlore.com/ja/tcg-pocket/b1-259, and https://pocketdb.net/ja/cards/20/PK_20_011840_01. These are community-maintained card references, not official Pokémon publications.


## Verified Japanese detail corrections — B1-262 / B1-280 メガアブソルex（2026-12-02）

- Completed both alternate-art print records from their individual Japanese pages and matching card-face data. Each matches the previously verified B1-151 print: HP170, Darkness type, Basic stage, Grass Weakness (+20), Retreat Cost 1, and ダークネスクロー at 80 damage (Darkness ×2; reveal the opponent's hand, choose one Supporter, and discard it).
- Added National Pokédex number 359 for both print IDs and full regression assertions for identity, HP, type, stage, Pokédex number, Weakness/modifier, Retreat icon, Energy cost, damage, and exact Japanese effect text.
- Added B1-262 and B1-280 to the global detail completeness regression. Audit delta: **1,140 complete / 2,418 incomplete → 1,142 complete / 2,416 incomplete** Pokémon records; missing Retreat Costs **2,396 → 2,394**; missing attack Energy costs **2,216 → 2,214**; missing attack effect-text fields **2,210 → 2,208**. Null Weakness records remain **127** because the raw records contained the modifier but not the Weakness type.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/B1-262 and https://www.pokemontcgpocket.app/ja/card/B1-280; matching card-face and full-field cross-checks https://pocketdb.net/ja/cards/20/PK_20_012330_00, https://pocketdb.net/ja/cards/20/PK_20_012330_01, https://tcgpocket.centropkmn.com/ja_JP/b1/262-mega-absol-ex, and https://tcgpocket.centropkmn.com/ja_JP/b1/280-mega-absol-ex. These are community-maintained card references, not official Pokémon publications.


## Verified Japanese detail corrections — B1a-076 / B1a-083 メガフシギバナex（2026-12-02）

- Completed both alternate-art print records from their individual Japanese pages and matching card-face data. Each matches the previously verified B1a-004 print: HP240, Grass type, Stage 2, Fire Weakness (+20), Retreat Cost 4, and クライシスブルーム at 120 damage (Grass ×2 + Colorless ×2; Poison and Sleep the opponent's Active Pokémon).
- Added National Pokédex number 3 for both print IDs and full regression assertions for identity, HP, type, stage, Pokédex number, Weakness/modifier, Retreat icons, Energy cost, damage, and exact Japanese effect text.
- Added B1a-076 and B1a-083 to the global detail completeness regression. Audit delta: **1,142 complete / 2,416 incomplete → 1,144 complete / 2,414 incomplete** Pokémon records; missing Retreat Costs **2,394 → 2,392**; missing attack Energy costs **2,214 → 2,212**; missing attack effect-text fields **2,208 → 2,206**. Null Weakness records remain **127** because the raw records contained the modifier but not the Weakness type.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/B1a-076 and https://www.pokemontcgpocket.app/ja/card/B1a-083; full card-face cross-check https://tcgpocket.centropkmn.com/ja_JP/b1a/076-mega-venusaur-ex and related Japanese card data https://gamepedia.jp/pokemon-tcgp/card/13266. These are community-maintained references, not official Pokémon publications.


## Verified Japanese detail corrections — B1a-078 / B1a-084 メガカメックスex（2026-12-02）

- Completed both alternate-art print records from their individual Japanese pages and matching card-face data. Each matches the previously verified B1a-020 print: HP230, Water type, Stage 2, Lightning Weakness (+20), Retreat Cost 3, and トリプルボンバード at 130 damage (Water ×2 + Colorless ×1; if it has three additional Water Energy attached, also deal 50 damage to each of two opposing Benched Pokémon).
- Added National Pokédex number 9 for both print IDs and full regression assertions for identity, HP, type, stage, Pokédex number, Weakness/modifier, Retreat icons, Energy cost, damage, and exact Japanese effect text.
- Added B1a-078 and B1a-084 to the global detail completeness regression. Audit delta: **1,144 complete / 2,414 incomplete → 1,146 complete / 2,412 incomplete** Pokémon records; missing Retreat Costs **2,392 → 2,390**; missing attack Energy costs **2,212 → 2,210**; missing attack effect-text fields **2,206 → 2,204**. Null Weakness records remain **127** because the raw records contained the modifier but not the Weakness type.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/B1a-078 and https://www.pokemontcgpocket.app/ja/card/B1a-084; matching card-face and full-field cross-checks https://tcgpocket.centropkmn.com/ja_JP/b1a/078-mega-blastoise-ex, https://tcgpocket.centropkmn.com/ja_JP/b1a/084-mega-blastoise-ex, and https://game8.jp/pokemon-tcg-pocket/749689. These are community-maintained references, not official Pokémon publications.


## Verified Japanese detail corrections — B1a-077 / B1a-087 メガリザードンYex（2026-12-02）

- Completed both alternate-art print records from their individual Japanese pages and matching card-face data. Each matches the previously verified B1a-014 print: HP220, Fire type, Stage 2, Water Weakness (+20), Retreat Cost 2, and グレンダイブ at 250 damage (Fire ×3 + Colorless ×1; this Pokémon also takes 50 damage).
- Added National Pokédex number 6 for both print IDs and full regression assertions for identity, HP, type, stage, Pokédex number, Weakness/modifier, Retreat icons, Energy cost, damage, and exact Japanese effect text.
- Added B1a-077 and B1a-087 to the global detail completeness regression. Audit delta: **1,146 complete / 2,412 incomplete → 1,148 complete / 2,410 incomplete** Pokémon records; missing Retreat Costs **2,390 → 2,388**; missing attack Energy costs **2,210 → 2,208**; missing attack effect-text fields **2,204 → 2,202**. Null Weakness records remain **127** because the raw records contained the modifier but not the Weakness type.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/B1a-077 and https://www.pokemontcgpocket.app/ja/card/B1a-087; matching card-face and full-field cross-checks https://tcgpocket.centropkmn.com/ja_JP/b1a/077-mega-charizard-y-ex, https://tcgpocket.centropkmn.com/ja_JP/b1a/087-mega-charizard-y-ex, and https://gamepedia.jp/pokemon-tcgp/card/13269. These are community-maintained card references, not official Pokémon publications.


## Verified Japanese detail corrections — B1a-079 / B1a-085 メガミミロップex（2026-12-02）

- Completed both alternate-art print records from their individual Japanese pages and matching card-face data. Each matches the previously verified B1a-042 print: HP190, Fighting type, Stage 1, Psychic Weakness (+20), Retreat Cost 1, and ラピッドスマッシャー at 90× damage (Fighting ×2; flip two coins and deal 90 damage per heads, then Confuse the opponent's Active Pokémon).
- Added National Pokédex number 428 for both print IDs and full regression assertions for identity, HP, type, stage, Pokédex number, Weakness/modifier, Retreat icon, Energy cost, damage, and exact Japanese effect text.
- Added B1a-079 and B1a-085 to the global detail completeness regression. Audit delta: **1,148 complete / 2,410 incomplete → 1,150 complete / 2,408 incomplete** Pokémon records; missing Retreat Costs **2,388 → 2,386**; missing attack Energy costs **2,208 → 2,206**; missing attack effect-text fields **2,202 → 2,200**. Null Weakness records remain **127** because the raw records contained the modifier but not the Weakness type.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/B1a-079 and https://www.pokemontcgpocket.app/ja/card/B1a-085; card-face and effect cross-checks https://gamepedia.jp/pokemon-tcgp/card/13398 and https://gamewith.jp/pokemon-tcg-pocket/536267; National Pokédex number 428 cross-checked on https://www.pokemontcgpocket.app/ja/card/B4b-125. These are card databases and game guides, not official Pokémon publications.


## Verified Japanese detail corrections — B1a-080 / B1a-086 メガハガネールex（2026-12-02）

- Completed both alternate-art print records from their individual Japanese pages and matching card-face data. Each matches the previously verified B1a-052 print: HP220, Steel type, Stage 1, Fire Weakness (+20), Retreat Cost 4, and アダマントローリング at 120 damage (Steel ×2 + Colorless ×2; on the opponent's next turn, reduce attack damage done to this Pokémon by 20 and remove all Weakness effects).
- Added National Pokédex number 208 for both print IDs and full regression assertions for identity, HP, type, stage, Pokédex number, Weakness/modifier, Retreat icons, Energy cost, damage, and exact Japanese effect text.
- Added B1a-080 and B1a-086 to the global detail completeness regression. Audit delta: **1,150 complete / 2,408 incomplete → 1,152 complete / 2,406 incomplete** Pokémon records; missing Retreat Costs **2,386 → 2,384**; missing attack Energy costs **2,206 → 2,204**; missing attack effect-text fields **2,200 → 2,198**. Null Weakness records decreased **127 → 125** because the raw records for both prints had null Weakness fields; the patches complete Fire Weakness (+20) on each.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/B1a-080 and https://www.pokemontcgpocket.app/ja/card/B1a-086; card-face and full-field cross-checks https://tcgpocket.centropkmn.com/ja_JP/b1a/080-mega-steelix-ex, https://game8.jp/pokemon-tcg-pocket/750463, and https://gamewith.jp/pokemon-tcg-pocket/536258. These are community-maintained references, not official Pokémon publications.


## Verified Japanese detail batch — A3-025 to A3-028 (2026-12-02)

- Completed four Japanese card print records from their individual Japanese card pages and card-face/icon references: A3-025 ガーディ, A3-026 ウインディ, A3-027 アローラガラガラ, and A3-028 ヒノヤコマ.
- Completed their Weakness types and modifiers (Water +20 for A3-025 through A3-027; Lightning +20 for A3-028), Retreat Costs (2, 3, 2, and 1), and exact attack Energy costs (Fire + Colorless; Fire ×2 + Colorless; Fire ×2 + Colorless; Fire ×1).
- Preserved existing printed attack names and damage. Added explicit empty effect-text fields to the attacks without additional effects and retained A3-027's coin-flip damage and Burn effect in Japanese.
- Added National Pokédex numbers 58, 59, 105 (Alolan form), and 662, cross-checked against the official Pokédex, and added full regression assertions for name, HP, type, stage, Pokédex number, Weakness, Retreat, Energy cost, damage, and Japanese effect.
- Added all four print IDs to the global Japanese detail completeness regression. Audit delta: **1,152 complete / 2,406 incomplete → 1,156 complete / 2,402 incomplete**; missing Retreat Costs **2,384 → 2,380**; missing attack Energy costs **2,204 → 2,200**; missing attack effect-text fields **2,198 → 2,194**. Null-only Weakness count remains **125** because these original records stored a value-only +20 rather than a null field.
- Sources: Japanese card pages https://www.pokemontcgpocket.app/ja/card/A3-025, https://www.pokemontcgpocket.app/ja/card/A3-026, https://www.pokemontcgpocket.app/ja/card/A3-027, and https://www.pokemontcgpocket.app/ja/card/A3-028; Flame-type icon/cost cross-check https://wikiwiki.jp/poke-poke/カード一覧/炎タイプ; official National Pokédex pages https://zukan.pokemon.co.jp/detail/0058, https://zukan.pokemon.co.jp/detail/0059, https://zukan.pokemon.co.jp/detail/0105, and https://zukan.pokemon.co.jp/detail/0662. Card database/Wiki references are community-maintained; the Pokédex number references are official.


## Verified Japanese detail batch — A3-029 to A3-032 (2026-12-02)

- Completed four Japanese print records from individual Japanese card pages and the card-face images: A3-029 ファイアロー, A3-030 ニャビー, A3-031 ニャビー, and A3-032 ニャヒート.
- Added Weakness types and modifiers (Lightning +20 for ファイアロー; Water +20 for the other three), Retreat Cost 1 for all four, and exact attack Energy costs (Fire ×2 for ほのおのつばさ; Fire ×1 for the other attacks).
- Preserved the distinct ニャビー prints: A3-030 is ヒートタックル 30 with 10 self-damage, while A3-031 is ひっかく 20 with no additional effect. ニャヒート A3-032 is ヒートタックル 40 with 10 self-damage.
- Confirmed ファイアロー A3-029 as HP120 from its card-face image. One community wiki table lists 130, which conflicts with the visible card image and the per-card database; the card-face value was used, not the conflicting table value.
- Added National Pokédex numbers 663, 725, 725, and 726 from the official Pokédex and field-level regression assertions for each print's identity, HP, type, stage, Pokédex number, Weakness, Retreat, attack cost, damage, and Japanese effect text.
- Added all four IDs to the global Japanese detail coverage regression. Audit delta: **1,156 complete / 2,402 incomplete → 1,160 complete / 2,398 incomplete**; missing Retreat Costs **2,380 → 2,376**; missing attack Energy costs **2,200 → 2,196**; missing attack effect-text fields **2,194 → 2,190**. Null-only Weakness count remains **125** because these raw records stored the +20 modifier without a Weakness type.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/A3-029, https://www.pokemontcgpocket.app/ja/card/A3-030, https://www.pokemontcgpocket.app/ja/card/A3-031, and https://www.pokemontcgpocket.app/ja/card/A3-032; card-face images from those pages; Flame-type icon details from https://wikiwiki.jp/poke-poke/カード一覧/炎タイプ; official National Pokédex pages https://zukan.pokemon.co.jp/detail/0663, https://zukan.pokemon.co.jp/detail/0725, and https://zukan.pokemon.co.jp/detail/0726. Card database/Wiki references are community-maintained; Pokédex number references are official.


## Verified Japanese detail batch — A3-033 to A3-036 (2026-12-02)

- Completed four Japanese card print records: A3-033 ガオガエンex, A3-034 オドリドリ（めらめらスタイル）, A3-035 ヤトウモリ, and A3-036 エンニュート.
- Added Water Weakness (+20) for all four and Retreat Costs (2, 1, 1, and 1). Recorded exact attack Energy costs: ガオガエンex ほのおのキバ Fire ×1 and スカースマッシュ Fire ×2 + Colorless ×1; オドリドリ メラメラ Fire ×2; ヤトウモリ かじる Colorless ×1; エンニュート ヒートポイズン Fire ×2.
- Preserved all printed attack details and effect text, including Burn from ほのおのキバ; the damaged-Pokémon +60 condition on スカースマッシュ; random discard of one Energy from each Active Pokémon for メラメラ; the blank extra effect on かじる; and Poison plus Burn for ヒートポイズン.
- Added National Pokédex numbers 727, 741 (めらめらスタイル), 757, and 758 from the official Pokémon Pokédex, and field-level regression assertions for identity, HP, type, stage, Pokédex number, Weakness, Retreat, full attack lists, Energy costs, damage, and Japanese effects.
- Added all four IDs to the global Japanese detail coverage regression. Audit delta: **1,160 complete / 2,398 incomplete → 1,164 complete / 2,394 incomplete**; missing Retreat Costs **2,376 → 2,372**; missing attack Energy costs **2,196 → 2,191**; missing attack effect-text fields **2,190 → 2,185**. Five attack entries were completed across the four prints.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/A3-033, https://www.pokemontcgpocket.app/ja/card/A3-034, https://www.pokemontcgpocket.app/ja/card/A3-035, and https://www.pokemontcgpocket.app/ja/card/A3-036; visible card-face images from those pages; community card-data cross-check https://wikiwiki.jp/poke-poke/ガオガエンex and https://wikiwiki.jp/poke-poke/オドリドリ; official National Pokédex pages https://zukan.pokemon.co.jp/detail/0727, https://zukan.pokemon.co.jp/detail/0741, https://zukan.pokemon.co.jp/detail/0757, and https://zukan.pokemon.co.jp/detail/0758. Card database/Wiki references are community-maintained; Pokédex number references are official.


## Verified Japanese detail batch — A3-037 to A3-040 (2026-12-02)

- Completed four Japanese card print records: A3-037 バクガメス, A3-038 アローラサンド, A3-039 アローラサンドパン, and A3-040 アローラロコン.
- Added their Weakness and modifiers (Water +20 for バクガメス; Steel +20 for the three Alolan forms), Retreat Costs (4, 1, 1, and 1), and printed attack Energy costs.
- Preserved exact attack text and costs: ほのおのうず Fire ×2 + Colorless ×1, 90 damage and discard one Fire Energy; ひっかく Water ×1, 20 damage; トゲのよろい Water ×1, 20 damage and the 40-damage retaliation effect; れいきをよぶ Water ×1, non-damaging Water Energy-zone attachment effect.
- Reconstructed A3-040's missing attack list from its Japanese card image and page. Its attack is an Energy-acceleration effect with no numeric damage; the audit correctly treats it as a non-damaging attack.
- Added National Pokédex numbers 776, 27 (Alolan form), 28 (Alolan form), and 37 (Alolan form), and full print-level regression assertions for identity, HP, type, stage, Pokédex number, Weakness, Retreat, attack count, Energy costs, damage, and Japanese effect text.
- Added all four IDs to global Japanese detail coverage. Audit delta: **1,164 complete / 2,394 incomplete → 1,168 complete / 2,390 incomplete**; missing attack-list records **228 → 227**; missing Retreat Costs **2372 → 2368**; missing attack Energy-cost entries **2191 → 2188**; missing attack effect-text entries **2185 → 2182**. Only the three existing attacks reduce the missing-field entry counts; A3-040 adds one new, already complete non-damaging attack row, so total attack entries increase **3434 → 3435**.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/A3-037, https://www.pokemontcgpocket.app/ja/card/A3-038, https://www.pokemontcgpocket.app/ja/card/A3-039, and https://www.pokemontcgpocket.app/ja/card/A3-040; card-face images from those pages; community attack-icon/cost references https://wikiwiki.jp/poke-poke/カード一覧/炎タイプ and https://wikiwiki.jp/poke-poke/カード一覧/水タイプ; official National Pokédex entries https://zukan.pokemon.co.jp/detail/0776, https://zukan.pokemon.co.jp/detail/0027, https://zukan.pokemon.co.jp/detail/0028, and https://zukan.pokemon.co.jp/detail/0037. Card data/Wiki sources are community-maintained; Pokédex number references are official.


## Verified Japanese detail batch — A3-041 to A3-044 (2026-12-02)

- Completed four Japanese card print records: A3-041 アローラキュウコン, A3-042 シェルダー, A3-043 パルシェン, and A3-044 ラプラス.
- Added Weakness types and modifiers (Steel +20 for A3-041; Lightning +20 for A3-042 through A3-044), Retreat Costs (1, 1, 3, and 2), and the printed attack Energy costs.
- Preserved the exact attacks: ふぶき Water ×3, 60 damage and 20 damage to each opposing Benched Pokémon; たいあたり Water ×1, 10 damage; ガードプレス Water ×2, 50 damage and reduce attack damage to this Pokémon by 20 during the opponent's next turn; なみのり Water ×2 + Colorless ×1, 70 damage.
- The A3-041 reference sources disagree on HP: one community list records 100, while the individual Japanese card image and individual card page both show HP110. The printed card-face value 110 was retained.
- Added National Pokédex numbers 38 (Alolan form), 90, 91, and 131, with regression assertions for each print's identity, HP, type, evolution stage, Pokédex number, Weakness, Retreat, attack cost, damage, and Japanese effect text.
- Added all four IDs to global Japanese detail coverage. Audit delta: **1,168 complete / 2,390 incomplete → 1,172 complete / 2,386 incomplete**; missing Retreat Costs **2,368 → 2,364**; missing attack Energy-cost entries **2,188 → 2,184**; missing attack effect-text entries **2,182 → 2,178**. The number of attack entries remains **3,435**.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/A3-041, https://www.pokemontcgpocket.app/ja/card/A3-042, https://www.pokemontcgpocket.app/ja/card/A3-043, and https://www.pokemontcgpocket.app/ja/card/A3-044; original card-face images served by those records; card-list cross-check https://wikiwiki.jp/poke-poke/カード一覧/水タイプ; official National Pokédex entries https://zukan.pokemon.co.jp/detail/0038-1, https://zukan.pokemon.co.jp/detail/0090, https://zukan.pokemon.co.jp/detail/0091, and https://zukan.pokemon.co.jp/detail/0131. The card database/Wiki is community-maintained; Pokédex references are official.


## Verified Japanese detail batch — A3-045 to A3-048 (2026-12-02)

- Completed four Japanese card print records: A3-045 アシマリ, A3-046 アシマリ (different print with a different attack), A3-047 オシャマリ, and A3-048 アシレーヌ.
- Restored A3-045's previously missing attack list from the card-face image: うたう costs Colorless ×1, has no numeric damage, and puts the opponent's Active Pokémon to Sleep.
- Preserved the distinct A3-046 みずでっぽう (Water ×1, 20 damage), A3-047 スプラッシュ (Water ×1, 30 damage), and A3-048 なみのり (Water ×1 + Colorless ×1, 60 damage). Preserved A3-048's existing ヒールメロディ Ability unchanged.
- Added Lightning Weakness (+20) to all four, Retreat Costs (1, 1, 1, and 2), National Pokédex numbers 728, 728, 729, and 730, and field-level regression assertions for identity, HP, type, stage, Dex number, Weakness, Retreat, attack count, Energy cost, damage, and effect text.
- Added all four IDs to global Japanese detail coverage. Audit delta: **1,172 complete / 2,386 incomplete → 1,176 complete / 2,382 incomplete**; missing attack-list records **227 → 226**; missing Retreat Costs **2,364 → 2,360**; missing attack Energy-cost entries **2,184 → 2,181**; missing attack effect-text entries **2,178 → 2,175**. Attack entries increase **3,435 → 3,436** because A3-045's previously absent attack row is restored; only the three pre-existing attacks reduce the missing-field counters.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/A3-045, https://www.pokemontcgpocket.app/ja/card/A3-046, https://www.pokemontcgpocket.app/ja/card/A3-047, and https://www.pokemontcgpocket.app/ja/card/A3-048; original card-face images from those pages; independent card-face cross-check https://pocketcards.net/card/popplio-a3-045 and https://gamepedia.jp/pokemon-tcg-pocket/card/6193; official National Pokédex numbers shown on the card faces are 0728, 0729, and 0730. The card database/other card references are community-maintained, not official Pokémon publications.


## Verified Japanese detail batch — A3-049 to A3-052（2026-12-02）

- Completed four Japanese Pokémon print records: A3-049 ケケンカニex, A3-050 ヨワシ, A3-051 ヨワシex, and A3-052 シズクモ.
- Added exact Weakness types/modifiers (Steel +20 for ケケンカニex; Lightning +20 for the three other prints), Retreat Costs (3, 1, 3, and 1), National Pokédex numbers (740, 746, 746, and 751), and printed attack Energy costs.
- Preserved がつがつボンバー at 40 with its next-turn +40 effect; restored A3-050's missing attack entry なかまをよぶ (Water ×1, non-damaging; randomly put one ヨワシ or ヨワシex from the deck onto the Bench); preserved ぎょぐんストーム at 30+ with +40 per own Benched ヨワシ/ヨワシex (Water ×3); and preserved ひっかける at 30 (Water ×1 + Colorless ×1).
- Added all four IDs to the global detail completeness regression and full field-level checks for identity, HP, type, stage, National Pokédex number, Weakness, Retreat, attack names, damage, Energy costs, and Japanese effects. A3-050's missing attack list is now restored with an explicit regression for the non-damaging effect-only attack.
- Audit delta: **1,176 complete / 2,382 incomplete → 1,180 complete / 2,378 incomplete**; missing attack-list records **226 → 225**; missing Retreat Costs **2,360 → 2,356**; missing attack Energy-cost entries **2,181 → 2,178**; missing attack effect-text entries **2,175 → 2,172**. Attack entries increase **3,436 → 3,437** because the A3-050 non-damaging attack row was restored.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/A3-049, /A3-050, /A3-051, and /A3-052; the card-face/effect cross-checks https://wikiwiki.jp/poke-poke/ケケンカニex, https://wikiwiki.jp/poke-poke/ヨワシ, https://wikiwiki.jp/poke-poke/ヨワシex, and https://wikiwiki.jp/poke-poke/カード一覧/水タイプ; secondary print-level checks https://tcgpocket.centropkmn.com/ja_JP/a3/049-crabominable-ex and https://pokemonlore.com/ja/tcg-pocket/a3-052. National Pokédex entries for 746, 740, and 751 were checked against the official Pokédex. The card databases/Wiki are community-maintained; Pokédex number references are official.


## Verified Japanese detail batch — A3-053 to A3-056（2026-12-02）

- Completed four Japanese Pokémon print records: A3-053 オニシズクモ, A3-054 ナマコブシ, A3-055 ハギギシリ, and A3-056 カプ・レヒレ.
- Added Lightning Weakness (+20) for all four, Retreat Costs (2, 1, 1, and 1), National Pokédex numbers (752, 771, 779, and 788), and the printed attack Energy costs.
- Preserved デンジャラスクロー at 60+ (Water ×2 + Colorless ×1) with +60 when the opponent's Active Pokémon is a Basic Pokémon; うちみず at 20 (Water ×1); スプラッシュ at 50 (Water ×1 + Colorless ×1); and スパイラルドレイン at 60 (Water ×2 + Colorless ×1) with 20 HP healing.
- A3-054's とびだすなかみ Ability was already fully supplied by the existing Japanese Ability patch data and is regression-tested there; the new field patch deliberately does not duplicate or overwrite it.
- Added all four IDs to the global detail completeness regression and full field-level checks for identity, HP, type, stage, National Pokédex number, Weakness, Retreat, attack names, damage, Energy costs, and Japanese effects.
- Audit delta: **1,180 complete / 2,378 incomplete → 1,184 complete / 2,374 incomplete**; missing Retreat Costs **2,356 → 2,352**; missing attack Energy-cost entries **2,178 → 2,174**; missing attack effect-text entries **2,172 → 2,168**. The missing attack-list count remains **225** and total attack entries remain **3,437**.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/A3-053 through /A3-056; the Water-card list and per-print cost/effect cross-check https://wikiwiki.jp/poke-poke/カード一覧/水タイプ; official National Pokédex entries https://zukan.pokemon.co.jp/detail/0752, https://zukan.pokemon.co.jp/detail/0771, https://zukan.pokemon.co.jp/detail/0779, and https://zukan.pokemon.co.jp/detail/0788. The card database and Wiki are community-maintained; National Pokédex references are official.


## Verified Japanese detail batch — A3-057 to A3-060（2026-12-02）

- Completed four Japanese Pokémon print records: A3-057 ピカチュウ, A3-058 アローラライチュウex, A3-059 アローライシツブテ, and A3-060 アローラゴローン.
- Added Fighting Weakness (+20) for all four, Retreat Costs (1, 1, 2, and 3), National Pokédex numbers (25, 26, 74, and 75), and the printed attack Energy costs.
- Preserved しっぽでたたく at 30 (Colorless ×2); サイコキネシス at 60+ (Colorless ×3) with +30 for each Energy attached to the opponent's Active Pokémon; げんこつ at 40 (Lightning ×1 + Colorless ×1); and ヘビーインパクト at 60 (Lightning ×1 + Colorless ×2).
- Added all four IDs to the global detail completeness regression and full field-level checks for identity, HP, type, stage, National Pokédex number, Weakness, Retreat, attack names, damage, Energy costs, and Japanese effects.
- Audit delta: **1,184 complete / 2,374 incomplete → 1,188 complete / 2,370 incomplete**; missing Retreat Costs **2,352 → 2,348**; missing attack Energy-cost entries **2,174 → 2,170**; missing attack effect-text entries **2,168 → 2,164**. The missing attack-list count remains **225**, and total attack entries remain **3,437**.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/A3-057 through /A3-060; the Lightning-card list and attack/Weakness/Retreat-cost cross-check https://wikiwiki.jp/poke-poke/カード一覧/雷タイプ and https://wikiwiki.jp/poke-poke/カード一覧; official National Pokédex entries https://zukan.pokemon.co.jp/detail/0025, https://zukan.pokemon.co.jp/detail/0026-1, https://zukan.pokemon.co.jp/detail/0074-1, and https://zukan.pokemon.co.jp/detail/0075-1. The card database and Wiki are community-maintained; National Pokédex references are official.


## Verified Japanese detail batch — A3-061 to A3-064（2026-12-02）

- Completed four Japanese Pokémon print records: A3-061 アローラゴローニャ, A3-062 エリキテル, A3-063 エレザード, and A3-064 デンヂムシ.
- Added Fighting Weakness (+20) for all four, Retreat Costs (4, 1, 1, and 2), National Pokédex numbers (76, 694, 695, and 737), and the printed attack Energy costs.
- Preserved ちょうでんじほう at 150 (Lightning ×2 + Colorless ×2) with its two-Lightning-Energy discard; けとばす at 10 (Colorless ×1); うしろげり at 40 (Colorless ×1); and はさむ at 30 (Lightning ×1).
- Added all four IDs to the global detail completeness regression and full field-level checks for identity, HP, type, stage, National Pokédex number, Weakness, Retreat, attack names, damage, Energy costs, and Japanese effects.
- Audit delta: **1,188 complete / 2,370 incomplete → 1,192 complete / 2,366 incomplete**; missing Retreat Costs **2,348 → 2,344**; missing attack Energy-cost entries **2,170 → 2,166**; missing attack effect-text entries **2,164 → 2,160**. The missing attack-list count remains **225**, and total attack entries remain **3,437**.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/A3-061 through /A3-064; Lightning-card list and per-print attack/Weakness/Retreat-cost cross-check https://wikiwiki.jp/poke-poke/カード一覧/雷タイプ; independent checks https://gamevika.com/ja/ptcgp/card/a3-061-alolan-golem and https://gamevika.com/ja/ptcgp/card/a3-064-charjabug; official National Pokédex entries https://zukan.pokemon.co.jp/detail/0076-1, https://zukan.pokemon.co.jp/detail/0694, https://zukan.pokemon.co.jp/detail/0695, and https://zukan.pokemon.co.jp/detail/0737. Card databases/Wiki are community-maintained; Pokédex references are official.


## Verified Japanese detail batch — A3-065 to A3-068（2026-12-02）

- Completed four Japanese Pokémon print records: A3-065 クワガノン, A3-066 オドリドリ (ぱちぱちスタイル), A3-067 トゲデマル, and A3-068 カプ・コケコ.
- Added Fighting Weakness (+20) for all four, Retreat Cost 1 for each, National Pokédex numbers (738, 741, 777, and 785), and the exact printed attack Energy costs.
- Preserved でんじしょうがい (Lightning ×2, 70) and its next-turn Item lock; パチパチ (Lightning ×1 + Colorless ×1, 50); エレキスマッシュ (Lightning ×1, 20+ with +30 on coin heads); and ボルトチェンジ (Lightning ×3, 70) with its switch to a Benched Lightning Pokémon.
- A3-066's しんぴのまもり Ability was already present in the separate Japanese Ability patch list and regression tests; it was retained without duplicating it in the print-field patch.
- Added all four IDs to global Japanese detail coverage and field-level regression checks for identity, HP, type, stage, National Pokédex number, Weakness/modifier, Retreat, attack names, damage, Energy costs, and exact Japanese effects.
- Audit delta: **1,192 complete / 2,366 incomplete → 1,196 complete / 2,362 incomplete**; missing Retreat Costs **2,344 → 2,340**; missing attack Energy-cost entries **2,166 → 2,162**; missing attack effect-text entries **2,160 → 2,156**. Missing attack-list records remain **225**; total attack entries remain **3,437**.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/A3-065 through /A3-068; the Lightning-card index https://wikiwiki.jp/poke-poke/カード一覧/雷タイプ for all Energy icons, Weakness, Retreat and attack text (A3-065 to A3-068); card-specific cross-checks https://tcgpocket.centropkmn.com/ja_JP/a3/065-vikavolt, https://tcgpocket.centropkmn.com/ja_JP/a3/066-oricorio, https://tcgpocket.centropkmn.com/ja_JP/a3/067-togedemaru, and https://wikiwiki.jp/poke-poke/カプ・コケコ. Official National Pokédex entries: https://zukan.pokemon.co.jp/detail/0738, /0741, /0777, and /0785. Card pages/Wiki are community-maintained; Pokédex numbers are from the official Pokémon Zukan.


## Verified Japanese detail batch — A3-069 to A3-072（2026-12-02）

- Completed four Japanese Pokémon print records: A3-069 バリヤード, A3-070 ヤミラミ, A3-071 バネブー, and A3-072 ブーピッグ.
- Added Dark Weakness (+20) and Retreat Cost 1 for all four, National Pokédex numbers (122, 302, 325, and 326), and the matching printed attack Energy costs.
- Preserved バリアプッシュ (Psychic ×1 + Colorless ×1, 30) with its coin-heads protection effect; おいつめる (Psychic ×1 + Colorless ×1, 40) with its next-turn Retreat lock; restored A3-071's previously missing non-damaging サイコチャージ (Psychic ×1) with the Energy-zone-to-self attachment effect; and しねんのずつき (Psychic ×1 + Colorless ×2, 70).
- Added all four IDs to global Japanese detail coverage and field-level regression checks, including a specific effect-only attack check for A3-071.
- Audit delta: **1,196 complete / 2,362 incomplete → 1,200 complete / 2,358 incomplete**; missing attack-list records **225 → 224**; missing Retreat Costs **2,340 → 2,336**; missing attack Energy-cost entries **2,162 → 2,159**; missing attack effect-text entries **2,156 → 2,153**. Total attack entries increase **3,437 → 3,438** because A3-071's missing non-damaging attack was restored. Missing damage notation remains **0** because effect-only attacks are handled.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/A3-069, /A3-070, /A3-071, and /A3-072; full-field Psychic-card-list cross-check https://wikiwiki.jp/poke-poke/カード一覧/超タイプ; card-specific checks https://wikiwiki.jp/poke-poke/バリヤード, https://wikiwiki.jp/poke-poke/ヤミラミ, and https://wikiwiki.jp/poke-poke/バネブー; official National Pokédex entries https://zukan.pokemon.co.jp/detail/0122, /0302, /0325, and /0326. Card databases/Wiki are community-maintained; the National Pokédex references are official.


## Verified Japanese detail batch — A3-073 to A3-076（2026-12-02）

- Completed four Japanese Pokémon print records: A3-073 ルナトーン, A3-074 カゲボウズ, A3-075 ジュペッタ, and A3-076 オドリドリ (ふらふらスタイル).
- Added Dark Weakness (+20) for all four, Retreat Costs (2, 1, 1, and 1), National Pokédex numbers (337, 353, 354, and 741), and the matching printed attack Energy costs.
- Preserved ムーンプレス (Psychic ×1 + Colorless ×1, 50); おにび (Psychic ×1, 20); ナイトバインド (Psychic ×1, 30) with its next-turn Energy-zone attachment lock; and げんわくダンス (Psychic ×2, 40) with Confusion on the opponent's Active Pokémon.
- Added all four IDs to the global Japanese detail coverage regression and full field-level tests for identity, HP, type, stage, National Pokédex number, Weakness/modifier, Retreat, attack names, damage, Energy costs, and exact Japanese effects.
- Audit delta: **1,200 complete / 2,358 incomplete → 1,204 complete / 2,354 incomplete**; missing Retreat Costs **2,336 → 2,332**; missing attack Energy-cost entries **2,159 → 2,155**; missing attack effect-text entries **2,153 → 2,149**. Missing attack-list records remain **224**, and total attack entries remain **3,438**.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/A3-073 through /A3-076; full-field Psychic-card index https://wikiwiki.jp/poke-poke/カード一覧/超タイプ; per-card cross-checks https://wikiwiki.jp/poke-poke/ジュペッタ, https://wikiwiki.jp/poke-poke/カゲボウズ, and https://gamepedia.jp/pokemon-tcgp/card/6222. Official National Pokédex entries https://zukan.pokemon.co.jp/detail/0337, /0353, /0354, and /0741. Card databases/Wiki are community-maintained; National Pokédex numbers are official.


## Verified Japanese detail batch — A3-077 to A3-080（2026-12-02）

- Completed four Japanese Pokémon print records: A3-077 オドリドリ (まいまいスタイル), A3-078 アブリー, A3-079 アブリボン, and A3-080 キュワワー.
- Added Weakness and Retreat Cost from the matching card prints: Dark +20 / Retreat 1 for A3-077; Steel +20 / Retreat 0 for A3-078 and A3-079; Steel +20 / Retreat 1 for A3-080. Added National Pokédex numbers (741, 742, 743, and 764).
- Preserved うらみのまい (Psychic ×1, 20+) and its +60 effect when one of your Pokémon was Knocked Out by attack damage during the opponent's previous turn; はばたく (Colorless ×1, 10); ようせいのかぜ (Colorless ×1, 40); and かいてんアタック (Psychic ×1 + Colorless ×1, 30).
- A3-080's フラワーガード Ability was already present in the dedicated Japanese Ability patch data and remains unchanged; the new print-field patch only completes the attack and print fields.
- Added all four IDs to global Japanese detail coverage and field-level regressions for identity, HP, type, stage, National Pokédex number, Weakness, Retreat including the two zero-retreat records, attack names, damage, Energy cost, and exact effect text.
- Audit delta: **1,204 complete / 2,354 incomplete → 1,208 complete / 2,350 incomplete**; missing Retreat Costs **2,332 → 2,328**; missing attack Energy-cost entries **2,155 → 2,151**; missing attack effect-text entries **2,149 → 2,145**. Missing attack-list records remain **224**; total attack entries remain **3,438**.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-077 through /A3-080; card-face/Weakness/Retreat/Energy-cost cross-check https://wikiwiki.jp/poke-poke/カード一覧/超タイプ and https://game8.jp/pokemon-tcg-pocket/686062, https://game8.jp/pokemon-tcg-pocket/686109, https://game8.jp/pokemon-tcg-pocket/686001; independent A3-077 card cross-check https://gamevika.com/ja/ptcgp/card/a3-077-oricorio; official National Pokédex entries https://zukan.pokemon.co.jp/detail/0741, /0742, /0743, and /0764. Card databases/Wiki are community-maintained; National Pokédex entries are official.


## Verified Japanese detail batch — A3-081 to A3-084（2026-12-02）

- Completed four Psychic-type Pokémon print records: A3-081 スナバァ, A3-082 シロデスナ, A3-083 ミミッキュ, and A3-084 カプ・テテフ.
- Added National Pokédex numbers 769, 770, 778, and 786; corrected each print's Weakness type while retaining the +20 modifier; and supplied Retreat Costs 2, 3, 1, and 1 with their exact Colorless icons.
- Added attack Energy costs and explicit effect fields for しんどう (Psychic ×1 + Colorless ×1, 30), ホロウショット (Psychic ×1 + Colorless ×2, 70), and シャドーヒット (Psychic ×1 + Colorless ×1, 60; also deals 20 damage to one of your Pokémon).
- Restored A3-084's previously missing エナジーアロー attack as an effect-only attack (Psychic ×1): deal 20 damage to one opposing Pokémon for each Energy attached to that Pokémon. Its printed damage field remains blank, as shown on the card, and the explicit effect text makes the attack complete.
- Added all four print IDs to global Japanese detail coverage and per-field tests for identity, HP, type, stage, National Pokédex number, Weakness/modifier, Retreat, exact attack count, Energy costs, damage notation, and Japanese effect text.
- Audit delta: 1,208 complete / 2,350 incomplete → 1,212 complete / 2,346 incomplete; missing attack-list records 224 → 223; missing Retreat Costs 2,328 → 2,324; attack Energy-cost gaps 2,151 → 2,148; missing explicit attack effect fields 2,145 → 2,142. Missing Weakness fields remain 125 because these four records contained the +20 modifier but lacked only the type symbol. Total attack entries increase 3,438 → 3,439 because A3-084's missing attack was restored; missing damage notation remains 0 because the effect-only attack is recognized as intentional.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/A3-081 through /A3-084; the Japanese Psychic-card index https://wikiwiki.jp/poke-poke/カード一覧/超タイプ and A3 set listing https://wikiwiki.jp/poke-poke/双天の守護者; card-specific cross-checks https://gamevika.com/ja/ptcgp/card/a3-084-tapu-lele and https://pokemongo-raku.com/post115656; official National Pokédex entries https://zukan.pokemon.co.jp/detail/0769, /0770, /0778, and /0786. Card indexes and card databases are community-maintained; National Pokédex number references are official.


## Verified Japanese detail batch — A3-085 to A3-088（2026-12-02）

- Completed four Psychic-type Pokémon print records: A3-085 コスモッグ, A3-086 コスモウム, A3-087 ルナアーラex, and A3-088 ネクロズマ.
- Added National Pokédex numbers 789, 790, 792, and 800; corrected all four Weakness types to Darkness (+20); and supplied Retreat Costs 1, 3, 1, and 2 with exact Colorless Energy icons.
- Restored the missing A3-085 テレポート attack (Colorless ×1, effect-only: switch this Pokémon with one of your Benched Pokémon) and A3-086 かたまる attack (Colorless ×2, effect-only: reduce attack damage to this Pokémon by 50 during the opponent's next turn).
- Completed A3-087 ルナアーラex's Ability サイココネクト with the exact once-per-turn transfer of all Psychic Energy from one of your Benched Psychic Pokémon to your Active Pokémon. Completed ルナブラスト at 100 damage with Psychic ×1 + Colorless ×2.
- Completed A3-088 プリズムレーザー at 120 damage with Psychic ×2 + Colorless ×2 and its next-turn self attack lock.
- Added all four IDs to global Japanese detail coverage and field-level regressions for identity, HP, type, stage, National Pokédex number, Weakness/modifier, Retreat, attack lists, costs, damage/effect text, and the full Japanese Ability text.
- Audit delta: **1,212 complete / 2,346 incomplete → 1,216 complete / 2,342 incomplete**; missing attack-list records **223 → 221**; total attack entries **3,439 → 3,441**; missing Retreat Costs **2,324 → 2,320**; attack Energy-cost gaps **2,148 → 2,146**; missing attack effect fields **2,142 → 2,140**; Ability entries missing fields remain **295**; the A3-087 Ability was already completed by the separate Japanese Ability patch and is retained here as verified structured text. Missing Weakness fields remain **125** (these raw entries had only the modifier without the type). Missing numeric-damage notation remains **0** because the two no-damage attacks are stored with explicit Japanese effects.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-085 through /A3-088; Japanese Psychic card index https://wikiwiki.jp/poke-poke/カード一覧/超タイプ and set index https://wikiwiki.jp/poke-poke/双天の守護者; ルナアーラex cross-checks https://tcgpocket.centropkmn.com/ja_JP/a3/087-lunala-ex and https://appmedia.jp/pokepocke/78855290; official National Pokédex entries https://zukan.pokemon.co.jp/detail/0789, /0790, /0792, and /0800. Card indexes and card databases are community-maintained; National Pokédex pages are official.


## Verified Japanese detail batch — A3-089 to A3-092（2026-12-02）

- Completed four Fighting-type Pokémon print records: A3-089 カラカラ, A3-090 マクノシタ, A3-091 ハリテヤマ, and A3-092 ソルロック.
- Added National Pokédex numbers 104, 296, 297, and 338; corrected each Weakness to the printed type (+20); and supplied Retreat Costs 1, 2, 3, and 2 with exact Colorless Energy icons.
- Completed たたく (Colorless ×2, 30 damage), はりて (Fighting ×1, 20 damage), おしだし (Fighting ×1 + Colorless ×1, 50 damage; switches the opponent's Active Pokémon to the Bench and the opponent chooses the replacement), and ソーラービーム (Fighting ×2, 60 damage).
- Added all four IDs to global Japanese detail coverage and field-level regressions for identity, HP, type, stage, National Pokédex number, Weakness/modifier, Retreat, Energy costs, damage, and exact Japanese effect text.
- Audit delta: **1,216 complete / 2,342 incomplete → 1,220 complete / 2,338 incomplete**; missing Retreat Costs **2,320 → 2,316**; attack Energy-cost gaps **2,146 → 2,142**; missing attack effect fields **2,140 → 2,136**. Attack-list count, total attack count, Ability gaps, and missing Weakness count remain unchanged.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/A3-089 through /A3-092; Japanese Fighting-type index https://wikiwiki.jp/poke-poke/カード一覧/闘タイプ and individual card cross-checks https://wikiwiki.jp/poke-poke/ハリテヤマ, https://wikiwiki.jp/poke-poke/ソルロック, https://wikiwiki.jp/poke-poke/カラカラ, and https://wikiwiki.jp/poke-poke/マクノシタ; official National Pokédex entries https://zukan.pokemon.co.jp/detail/0104, /0296, /0297, and /0338. Card indexes and card databases are community-maintained; National Pokédex pages are official.


## Verified Japanese detail batch — A3-093 to A3-096（2026-12-02）

- Completed four Fighting-type Pokémon print records: A3-093 モグリュー, A3-094 ドッコラー, A3-095 ドテッコツ, and A3-096 ローブシン.
- Added National Pokédex numbers 529, 532, 533, and 534; corrected each Weakness type while retaining +20; and supplied Retreat Costs 1, 1, 2, and 3 with exact Colorless Energy icons.
- Completed ひっかく (Colorless ×1, 10 damage), どつく (Fighting ×1, 20 damage), かいりき (Fighting ×1 + Colorless ×1, 40 damage), and メガトンパンチ (Fighting ×1 + Colorless ×2, 80 damage).
- Added the exact A3-096 ローブシン Ability こんじょう: when attack damage would Knock Out this Pokémon, flip one coin; on heads, it is not Knocked Out and remains in play with 10 HP. Its Ability text already existed in the shared Japanese Ability patch; this field-scoped patch keeps the per-print detail record and middleware result aligned.
- Added all four IDs to global Japanese detail coverage and field-level regressions for identity, HP, type, stage, National Pokédex number, Weakness/modifier, Retreat, Energy costs, damage/effect text, and the full Japanese Ability text.
- Audit delta: **1,220 complete / 2,338 incomplete → 1,224 complete / 2,334 incomplete**; missing Retreat Costs **2,316 → 2,312**; attack Energy-cost gaps **2,142 → 2,138**; missing attack effect fields **2,136 → 2,132**. Attack-list count, total attack count, Ability gaps, and missing Weakness count remain unchanged.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/A3-093 through /A3-096; Japanese Fighting-type card index https://wikiwiki.jp/poke-poke/カード一覧/闘タイプ and print-specific cross-checks https://game8.jp/pokemon-tcg-pocket/686068, https://game8.jp/pokemon-tcg-pocket/686069, https://wikiwiki.jp/poke-poke/ドテッコツ, https://wikiwiki.jp/poke-poke/ローブシン, and https://gamepedia.jp/pokemon-tcgp/card/6243; official National Pokédex entries https://zukan.pokemon.co.jp/detail/0529, /0532, /0533, and /0534. Card indexes and databases are community-maintained; National Pokédex pages are official.


## Verified Japanese detail batch — A3-097 to A3-100（2026-12-02）

- Completed four Fighting-type Pokémon print records: A3-097 マケンカニ, A3-098 イワンコ (Signs of Evolution), A3-099 イワンコ (Tackle), and A3-100 ルガルガン.
- Added National Pokédex numbers 739, 744, 744, and 745; corrected Weakness types (+20) to Psychic for A3-097 and Grass for A3-098/099/100; and supplied Retreat Costs 2, 1, 1, and 1 with exact Colorless Energy icons.
- Completed パンチ (Colorless ×1, 20 damage), restored the missing A3-098 しんかのきざし attack (Fighting ×1, effect-only: randomly search your deck for one card that evolves from イワンコ and add it to hand), たいあたり (Fighting ×1, 20 damage), and かみくだく (Fighting ×2 + Colorless ×1, 80 damage; on coin heads discard one random Energy from the opponent's Active Pokémon).
- Added all four IDs to global Japanese detail coverage and field-level regression tests for identity, HP, type, stage, National Pokédex number, Weakness/modifier, Retreat, Energy costs, printed damage, and exact effect text. A3-098's blank printed numeric damage is intentionally retained because its attack deals no fixed numeric damage.
- Audit delta: **1,224 complete / 2,334 incomplete → 1,228 complete / 2,330 incomplete**; missing attack-list records **221 → 220**; total attack entries **3,441 → 3,442**; missing Retreat Costs **2,312 → 2,308**; attack Energy-cost gaps **2,138 → 2,135**; missing explicit attack effect fields **2,132 → 2,129**. Null Weakness count, Ability-gap count, and missing damage-notation count remain unchanged.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-097 through /A3-100; the Fighting-card index https://wikiwiki.jp/poke-poke/カード一覧/闘タイプ and set list https://wikiwiki.jp/poke-poke/双天の守護者; A3-098 individual detail https://wikiwiki.jp/poke-poke/イワンコ and A3-100 detail https://www.pokemontcgpocket.app/ja/card/A3-100; official National Pokédex entries https://zukan.pokemon.co.jp/detail/0739, https://zukan.pokemon.co.jp/detail/0744, and https://zukan.pokemon.co.jp/detail/0745. Card pages and indexes are community-maintained; National Pokédex references are official.


## Verified Japanese detail batch — A3-101 to A3-104（2026-12-02）

- Completed four Fighting-type Pokémon print records: A3-101 ルガルガン, A3-102 ドロバンコ, A3-103 バンバドロ, and A3-104 ナゲツケサルex.
- Added National Pokédex numbers 745, 749, 750, and 766; corrected each Weakness type (+20) to Grass for A3-101/102/103 and Psychic for A3-104; and supplied Retreat Costs 1, 2, 4, and 2 with exact Colorless Energy icons.
- Completed ブラッドファング (Fighting ×2, 50+; add 50 damage if the opponent's Active Pokémon has more remaining HP than this Pokémon), うしろげり (Fighting ×1 + Colorless ×1, 30), 10まんばりき (Fighting ×3 + Colorless ×1, 140; also deals 40 damage to this Pokémon), and ちきゅうなげ (Fighting ×1 + Colorless ×1, 60).
- Added the exact A3-104 ナゲツケサルex Ability オフロードパス: when it is Knocked Out in the Active Spot by damage from an opponent's attack, move all Fighting Energy attached to it to one Benched Pokémon. The same text was already present in the shared Japanese Ability patch; this field-scoped record keeps the card detail and middleware output aligned without double-counting it as a new Ability completion.
- Added all four IDs to global Japanese detail coverage and field-level regressions for identity, HP, type, stage, National Pokédex number, Weakness/modifier, Retreat, attack costs/damage/effect text, and the full Japanese Ability text.
- Audit delta: **1,228 complete / 2,330 incomplete → 1,232 complete / 2,326 incomplete**; missing Retreat Costs **2,308 → 2,304**; attack Energy-cost gaps **2,135 → 2,131**; missing explicit attack effect fields **2,129 → 2,125**. Attack-list count, total attack count, Ability gaps, missing Weakness count, and missing damage notation remain unchanged.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-101 through /A3-104; Japanese Fighting-type index https://wikiwiki.jp/poke-poke/カード一覧/闘タイプ (rows for A3-101 to A3-104); additional card cross-checks https://gamevika.com/ja/ptcgp/card/a3-101-lycanroc, https://gamevika.com/ja/ptcgp/card/a3-102-mudbray, https://game8.jp/pokemon-tcg-pocket/686007; official National Pokédex entries https://zukan.pokemon.co.jp/detail/0745, /0749, /0750, and /0766. Card indexes and card databases are community-maintained; National Pokédex references are official.


## Verified Japanese detail batch — A3-105 to A3-108（2026-12-02）

- Completed four print records: A3-105 メテノ, A3-106 アローラコラッタ, A3-107 アローララッタ, and A3-108 アローラニャース.
- Added National Pokédex numbers 774, 19, 20, and 52; corrected the Weakness type to Grass (+20) for all four; and supplied Retreat Costs 1, 1, 3, and 1 with exact Colorless Energy icons.
- Restored A3-105's missing ほしおとし attack as an effect-only attack (Fighting ×2): deal 40 damage to one opposing Pokémon. Its printed numeric damage remains blank because the attack selects a target directly rather than dealing damage to the Active Pokémon.
- Completed A3-106 かみつく (Darkness ×1, 20 damage), A3-107 くいあさる (Darkness ×2, 50 damage; randomly discard one Item from the opponent's hand), and A3-108 ひっかく (Darkness ×1, 20 damage).
- Added all four IDs to global Japanese detail coverage and field-level regression checks for identity, HP, type, stage, National Pokédex number, Weakness/modifier, Retreat, attack count, Energy cost, damage, and exact Japanese effects.
- Audit delta: **1,232 complete / 2,326 incomplete → 1,236 complete / 2,322 incomplete**; missing attack-list records **220 → 219**; total attack entries **3,442 → 3,443**; missing Retreat Costs **2,304 → 2,300**; attack Energy-cost gaps **2,131 → 2,128**; missing explicit attack effect fields **2,125 → 2,121**. Missing Weakness fields, Ability gaps, and missing damage notation remain unchanged.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/A3-105 through /A3-108; Fighting-type A3-105 card detail https://gamevika.com/ja/ptcgp/card/a3-105-minior and card index https://wikiwiki.jp/poke-poke/メテノ; individual card references https://gamevika.com/ja/ptcgp/card/a3-106-alolan-rattata, https://gamevika.com/ja/ptcgp/card/a3-107-alolan-raticate, https://pokemontcgpocket.app/ja/card/A3-107, and https://pokemontcgpocket.app/ja/card/A3-108; official National Pokédex pages https://zukan.pokemon.co.jp/detail/0774, https://zukan.pokemon.co.jp/detail/0019-1, https://zukan.pokemon.co.jp/detail/0020-1, and https://zukan.pokemon.co.jp/detail/0052-1. Card pages and indexes are community-maintained; National Pokédex references are official.


## Verified Japanese detail batch — A3-109 to A3-112（2026-12-02）

- Completed four Japanese Pokémon print records: A3-109 アローラペルシアン, A3-110 アローラベトベター, A3-111 アローラベトベトンex, and A3-112 アブソル.
- Added National Pokédex numbers 53, 88, 89, and 359; corrected Weakness types to Grass, Fighting, Fighting, and Grass (+20); and supplied Retreat Costs 1, 2, 3, and 1 with exact Colorless Energy icons.
- Completed A3-109's ファーコート Ability with the printed text reducing attack damage received by 20. Completed ツメできりさく (Darkness ×1 + Colorless ×1, 50), ヘドロなげ (Darkness ×1 + Colorless ×1, 30), ケミカルパニック (Darkness ×2 + Colorless ×1, 80; randomly inflict one Special Condition the opponent's Active Pokémon does not already have), and アサシンクロー (Darkness ×1 + Colorless ×1, 20+; add 60 damage if the opponent's Active Pokémon has a Special Condition).
- Added all four IDs to global Japanese detail coverage and field-level regressions for identity, HP, type, stage, National Pokédex number, Weakness/modifier, Retreat, Ability text, attack Energy costs, damage, and exact Japanese effects.
- Audit delta: **1,236 complete / 2,322 incomplete → 1,240 complete / 2,318 incomplete**; missing Retreat Costs **2,300 → 2,296**; attack Energy-cost gaps **2,128 → 2,124**; missing explicit attack effect fields **2,122 → 2,118**. Missing Weakness fields remain **125** because all four source rows already contained a +20 modifier rather than a null field. Missing attack-list records remain **219**; total attack entries remain **3,443**; missing damage notation remains **0**.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-109 through /A3-112 and their card-face images (directly checked); independent A3-109 card cross-check https://tcgdex.fr/database/tcgp-pokemon-tcg-pocket/A3-celestial-guardians/109-alolan-persian; A3-109 to A3-112 card-face/effect cross-checks https://gamepedia.jp/pokemon-tcgp/card/6256, /6257, /6258, and /6259; official National Pokédex entries https://zukan.pokemon.co.jp/detail/0053-1, /0088-1, /0089-1, and /0359. Card pages/indexes are community-maintained; National Pokédex entries are official.


## Verified Japanese detail batch — A3-113 to A3-116（2026-12-02）

- Completed four Dark-type Japanese Pokémon print records: A3-113 ヤブクロン, A3-114 ダストダス, A3-115 ヒドイデ, and A3-116 ドヒドイデ.
- Added National Pokédex numbers 568, 569, 747, and 748; corrected each Weakness to Fighting (+20); and supplied Retreat Costs 1, 3, 2, and 2 with exact Colorless Energy icons.
- Completed はたく (Darkness ×1, 20), どくのいき (Darkness ×2 + Colorless ×1, 70; Poison the opponent's Active Pokémon), つきさす (Darkness ×1, 20), and とげキャノン (Darkness ×1, 20×; flip four coins and deal 20 damage per heads).
- Added all four IDs to global Japanese detail coverage and field-level tests for identity, HP, type, stage, National Pokédex number, Weakness/modifier, Retreat, attack Energy costs, damage notation, and exact Japanese effects.
- Audit delta: **1,240 complete / 2,318 incomplete → 1,244 complete / 2,314 incomplete**; missing Retreat Costs **2,296 → 2,292**; attack Energy-cost gaps **2,124 → 2,120**; missing explicit attack effect fields **2,118 → 2,114**. Null Weakness fields remain **125** because all four records contained a +20 modifier; Ability gaps remain **295**; missing attack-list records remain **219**; total attack entries remain **3,443**; missing damage notation remains **0**.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-113 through /A3-116; individual card-face and field cross-checks https://tcgpocket.centropkmn.com/ja_JP/a3/113-trubbish, https://gamevika.com/ja/ptcgp/card/a3-114-garbodor, https://gamepedia.jp/pokemon-tcgp/card/6261, https://gamepedia.jp/pokemon-tcgp/card/6262, and https://gamevika.com/ja/ptcgp/card/a3-116-toxapex; official National Pokédex pages https://zukan.pokemon.co.jp/detail/0568, /0569, /0747, and /0748. Card pages/indexes are community-maintained; National Pokédex pages are official.


## Verified Japanese detail batch — A3-117 to A3-120（2026-12-02）

- Completed four Steel-type Japanese Pokémon print records: A3-117 アローラディグダ, A3-118 アローラダグトリオ, A3-119 ドリュウズ, and A3-120 シュバルゴ.
- Added National Pokédex numbers 50, 51, 530, and 589; corrected each Weakness to Fire (+20); and supplied Retreat Costs 1, 1, 3, and 3 with exact Colorless Energy icons.
- Completed ずつき (Steel ×1, 20), アイアンヘッド (Steel ×2, 70×; flip coins until tails and deal 70 damage per heads), きりさく (Steel ×1, 50), and ロングスピア (Steel ×1, 30; also deals 20 damage to one opposing Benched Pokémon).
- Added all four IDs to global Japanese detail coverage and field-level regressions for identity, HP, type, stage, National Pokédex number, Weakness/modifier, Retreat, attack Energy costs, damage notation, and exact Japanese effects.
- Audit delta: **1,244 complete / 2,314 incomplete → 1,248 complete / 2,310 incomplete**; missing Retreat Costs **2,292 → 2,288**; attack Energy-cost gaps **2,120 → 2,116**; missing explicit attack effect fields **2,114 → 2,110**. Null Weakness fields remain **125** because all four source rows contained a +20 modifier; Ability gaps remain **295**; missing attack-list records remain **219**; total attack entries remain **3,443**; missing damage notation remains **0**.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-117 through /A3-120; card-face and field cross-checks https://wikiwiki.jp/poke-poke/カード一覧/鋼タイプ, https://wikiwiki.jp/poke-poke/アローラダグトリオ, https://wikiwiki.jp/poke-poke/シュバルゴ, and https://game8.jp/pokemon-tcg-pocket/686085; individual image references for A3-117 through A3-120 were visually checked. Official National Pokédex entries https://zukan.pokemon.co.jp/detail/0050-1, /0051-1, /0530, and /0589. Card pages/indexes are community-maintained; National Pokédex pages are official.


## Verified Japanese detail batch — A3-121 to A3-124（2026-12-02）

- Completed four Japanese Pokémon print records: A3-121 クレッフィ, A3-122 ソルガレオex, A3-123 マギアナ, and A3-124 ジジーロン.
- Added National Pokédex numbers 707, 791, 801, and 780; corrected the first three Weaknesses to Fire (+20) and recorded A3-124's printed no-Weakness state explicitly as "—"; supplied Retreat Costs 1, 2, 1, and 2.
- Completed アンロック (Steel ×1, 10; draw one card), ソルブレイク (Steel ×2, 120; also deals 10 damage to itself), シルバーカノン (Steel ×2, 40+; add 40 damage if the opponent's Active Pokémon has an Ability), and ぎゃくじょう (Colorless ×2, 20+; add 50 damage if any of your Benched Pokémon has damage).
- Completed the A3-122 ライジングロード Ability with its exact once-per-turn Bench-to-Active switch text. Added full field-level regressions for identity, HP, type, stage, National Pokédex number, Weakness or no-Weakness state, Retreat, attack Energy costs, damage/effect text, and Ability text.
- Audit delta: **1,248 complete / 2,310 incomplete → 1,252 complete / 2,306 incomplete**; null Weakness fields **125 → 124** (A3-124 is now explicitly recorded as having no Weakness); missing Retreat Costs **2,288 → 2,284**; attack Energy-cost gaps **2,116 → 2,112**; missing explicit attack effect fields **2,110 → 2,106**. Ability field gaps remain **295**; missing attack-list records remain **219**; total attack entries remain **3,443**; missing damage notation remains **0**.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/A3-121 through /A3-124; card-face/effect cross-checks https://wikiwiki.jp/poke-poke/クレッフィ, https://tcgpocket.centropkmn.com/ja_JP/a3/122-solgaleo-ex, https://pocketcards.net/card/magearna-a3-123, https://pokemongo-raku.com/post115730, and https://gamevika.com/ja/ptcgp/card/a3-124-drampa; official National Pokédex references https://zukan.pokemon.co.jp/detail/0707, /0791, /0801, and /0780. Card references are community-maintained; National Pokédex references are official.


## Verified Japanese detail batch — A3-125 to A3-128（2026-12-02）

- Completed four print records: A3-125 ジャラコ, A3-126 ジャランゴ, A3-127 ジャラランガ, and A3-128 ケンタロス.
- Added National Pokédex numbers 782, 783, 784, and 128; explicitly recorded no Weakness ("—") for the three Dragon-type cards and Fighting Weakness (+20) for Tauros; and supplied Retreat Costs 1, 2, 2, and 2.
- Completed ずつき (Colorless ×1, 20), ドラゴンクロー (Lightning ×1 + Fighting ×1, 60), スケイルノイズ (Lightning ×1 + Fighting ×1, 130; the opponent's next turn, this Pokémon takes 30 more damage from attacks), and つきあげる (Colorless ×3, 50+; flip one coin and add 50 damage on heads).
- Added all four IDs to global Japanese detail coverage and field-level regressions for identity, HP, type, stage, National Pokédex number, Weakness/no-Weakness state, Retreat, attack Energy costs, damage notation, and exact Japanese effects.
- Audit delta: **1,252 complete / 2,306 incomplete → 1,256 complete / 2,302 incomplete**; null Weakness fields **124 → 121** (the three Dragon cards are now explicitly marked as having no Weakness); missing Retreat Costs **2,284 → 2,280**; attack Energy-cost gaps **2,112 → 2,108**; missing explicit attack effect fields **2,106 → 2,102**. Ability gaps remain **295**; missing attack-list records remain **219**; total attack entries remain **3,443**; missing damage notation remains **0**.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/A3-125 through /A3-128; card-face/effect cross-checks https://wikiwiki.jp/poke-poke/カード一覧/ドラゴンタイプ, https://wikiwiki.jp/poke-poke/ジャランゴ, https://wikiwiki.jp/poke-poke/ジャラランガ, https://wikiwiki.jp/poke-poke/ケンタロス, and https://note.com/puqqu/n/n9f35e8d2dd19; official National Pokédex entries https://zukan.pokemon.co.jp/detail/0782, /0783, /0784, and /0128. Card indexes are community-maintained; National Pokédex pages are official.


## Verified Japanese detail batch — A3-129 to A3-132（2026-12-02）

- Completed four Colorless-type Japanese Pokémon print records: A3-129 エネコ, A3-130 エネコロロ, A3-131 ヤヤコマ, and A3-132 ルチャブル.
- Added National Pokédex numbers 300, 301, 661, and 701; corrected Weakness types to Fighting (+20) for A3-129/130 and Lightning (+20) for A3-131/132; and supplied Retreat Cost 1 for all four.
- Completed たいあたり (Colorless ×1, 20), エネアシスト (Colorless ×1, 30; take one Colorless Energy from the Energy Zone and attach it to a Benched Pokémon), はばたく (Colorless ×1, 20), and せいぎのプレス (Colorless ×1, 20+; add 30 damage if the opponent's Active Pokémon is a Dark-type Pokémon).
- Added all four IDs to global Japanese detail coverage and field-level regressions for identity, HP, type, stage, National Pokédex number, Weakness/modifier, Retreat, attack Energy costs, damage notation, and exact Japanese effects.
- Audit delta: **1,256 complete / 2,302 incomplete → 1,260 complete / 2,298 incomplete**; missing Retreat Costs **2,280 → 2,276**; attack Energy-cost gaps **2,108 → 2,104**; missing explicit attack effect fields **2,102 → 2,098**. Null Weakness fields remain **121** because all four raw records already contained the +20 modifier; Ability gaps remain **295**; missing attack-list records remain **219**; total attack entries remain **3,443**; missing damage notation remains **0**.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-129 through /A3-132; card-face and full-field cross-checks https://gamepedia.jp/pokemon-tcgp/card/6277, https://wikiwiki.jp/poke-poke/エネコ, https://wikiwiki.jp/poke-poke/エネコロロ, and https://wikiwiki.jp/poke-poke/カード一覧/無色タイプ; official National Pokédex entries https://zukan.pokemon.co.jp/detail/0300, /0301, /0661, and /0701. Card pages/indexes are community-maintained; National Pokédex pages are official.


## Verified Japanese detail batch — A3-133 to A3-136（2026-12-02）

- Completed four Japanese Colorless-type Pokémon print records: A3-133 ツツケラ, A3-134 ケララッパ, A3-135 ドデカバシ, and A3-136 ヤングース.
- Added National Pokédex numbers 731, 732, 733, and 734; recorded Lightning Weakness (+20) for the Toucannon line, Fighting Weakness (+20) for Yungoos, and Retreat Costs 1, 1, 2, and 1.
- Completed つつく (Colorless ×1, 20), かっくう (Colorless ×1, 30), ドリルくちばし (Colorless ×1, 70), and たいあたり (Colorless ×1, 20). These four attacks have no additional printed effect text.
- Added all four IDs to global Japanese detail coverage and field-level regressions for identity, HP, type, stage, National Pokédex number, Weakness/modifier, Retreat, attack Energy cost, damage notation, and explicit blank effect fields.
- Audit delta: **1,260 complete / 2,298 incomplete → 1,264 complete / 2,294 incomplete**; missing Retreat Costs **2,276 → 2,272**; attack Energy-cost gaps **2,104 → 2,100**; missing explicit attack effect fields **2,098 → 2,094**. Null Weakness fields remain **121** because all four raw records already contained the +20 modifier; Ability gaps remain **295**; missing attack-list records remain **219**; total attack entries remain **3,443**; missing damage notation remains **0**.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-133 through /A3-136; card-face and field cross-checks https://wikiwiki.jp/poke-poke/双天の守護者, https://wikiwiki.jp/poke-poke/ドデカバシ, https://gamevika.com/ja/ptcgp/card/a3-135-toucannon, and https://w.atwiki.jp/pokemontcg/pages/732.html; official National Pokédex entries https://zukan.pokemon.co.jp/detail/0731, /0732, /0733, and /0734. Card pages/indexes are community-maintained; National Pokédex pages are official.


## Verified Japanese detail batch — A3-137 to A3-140（2026-12-02）

- Completed four Japanese Colorless-type Pokémon print records: A3-137 デカグース, A3-138 ヌイコグマ, A3-139 キテルグマ, and A3-140 ヤレユータン.
- Added National Pokédex numbers 735, 759, 760, and 765; recorded Fighting Weakness (+20) for all four; and supplied Retreat Costs 1, 2, 3, and 2.
- Completed ヘッドバング (Colorless ×2, 50), ぶちかます (Colorless ×3, 60), あばれまわる (Colorless ×4, 130; Confuse this Pokémon), and さるのわな (Colorless ×2, 40; during the opponent's next turn, the attack and Retreat costs of the Pokémon hit by this attack each require one additional Colorless Energy).
- Added all four IDs to global Japanese detail coverage and field-level regressions for identity, HP, type, stage, National Pokédex number, Weakness/modifier, Retreat, attack Energy cost, damage notation, and exact Japanese effect text.
- Audit delta: **1,264 complete / 2,294 incomplete → 1,268 complete / 2,290 incomplete**; missing Retreat Costs **2,272 → 2,268**; attack Energy-cost gaps **2,100 → 2,096**; missing explicit attack effect fields **2,094 → 2,090**. Null Weakness fields remain **121** because all four records contained +20 Weakness values; Ability gaps remain **295**; missing attack-list records remain **219**; total attack entries remain **3,443**; missing damage notation remains **0**.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-137 through /A3-140; set/type-list card-face cross-check https://wikiwiki.jp/poke-poke/カード一覧/無色タイプ and entries for A3-137–A3-140; attack/effect/energy/retreat cross-check https://gamevika.com/ja/ptcgp/card/a3-139-bewear and https://gamevika.com/ja/ptcgp/card/a3-140-oranguru; official National Pokédex entries https://zukan.pokemon.co.jp/detail/0735, /0759, /0760, and /0765. Card databases/Wiki are community-maintained; National Pokédex references are official.


## Verified Japanese detail correction — A3-141 ネッコアラ（2026-12-02）

- Completed the A3-141 Japanese print record: HP90, Colorless type, Basic stage, National Pokédex number 775, Fighting Weakness (+20), and Retreat Cost 2.
- Completed the printed ぜったいねむり Ability: while this Pokémon is in the Active Spot, whenever Energy is attached to it from the Energy Zone, make this Pokémon Asleep.
- Completed ころがりタックル at 70 damage with Colorless ×2 and an explicit empty effect field.
- Added A3-141 to global Japanese detail coverage and field-level regression checks for identity, HP, type, stage, National Pokédex number, Weakness/modifier, Retreat, full Ability text, attack Energy cost, damage, and effect field.
- Audit delta: **1,268 complete / 2,290 incomplete → 1,269 complete / 2,289 incomplete**; missing Retreat Costs **2,268 → 2,267**; attack Energy-cost gaps **2,096 → 2,095**; missing explicit attack effect fields **2,090 → 2,089**. Ability audit count remains **295** because this print-scoped Ability detail patch does not change the separate shared Ability completeness audit; null Weakness fields and missing attack-list count are unchanged.
- Sources: Japanese card page and card image https://www.pokemontcgpocket.app/ja/card/A3-141; independent card-face/effect references https://game8.jp/pokemon-tcg-pocket/686018, https://wikiwiki.jp/poke-poke/ネッコアラ, and https://gamevika.com/ja/ptcgp/card/a3-141-komala; official National Pokédex page https://zukan.pokemon.co.jp/detail/0775. Card databases/Wiki are community-maintained; National Pokédex entry is official.


## Verified Japanese detail batch — A3-158 / A3-159 / A3-165 / A3-166（2026-12-02）

- Completed four Japanese Pokémon print records: A3-158 アマージョ, A3-159 カプ・ブルル, A3-165 オドリドリ（ぱちぱちスタイル）, and A3-166 カプ・コケコ.
- Added National Pokédex numbers 763, 787, 741, and 785; Weaknesses Fire (+20), Fire (+20), Fighting (+20), and Fighting (+20); Retreat Costs 2, 2, 1, and 1.
- Completed さんれんきゃく (Grass ×1, 50×; flip three coins and deal 50 damage per heads), めりこみタックル (Grass ×2 + Colorless ×1, 100; on tails, this Pokémon also takes 20 damage), パチパチ (Lightning ×1 + Colorless ×1, 50), and ボルトチェンジ (Lightning ×3, 70; switch this Pokémon with one of your Benched Lightning Pokémon).
- Completed A3-165's しんぴのまもり Ability: this Pokémon takes no attack damage from the opponent's Pokémon ex.
- Added all four IDs to global Japanese detail coverage and field-level regressions for identity, HP, type, stage, National Pokédex number, Weakness/modifier, Retreat, attack costs, damage/effect text, and Oricorio's complete Ability text.
- Audit delta: **1,269 complete / 2,289 incomplete → 1,273 complete / 2,285 incomplete**; missing Retreat Costs **2,267 → 2,263**; attack Energy-cost gaps **2,095 → 2,091**; missing explicit attack effect fields **2,089 → 2,085**. Null Weakness fields remain **121** (all four raw rows had a +20 modifier without type); Ability audit gaps remain **295**; missing attack-list records remain **219**; total attack entries remain **3,443**; missing damage notation remains **0**.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-158, /A3-159, /A3-165, and /A3-166; card-face and full-field cross-checks https://gamevika.com/ja/ptcgp/card/a3-158-tsareena, https://gamevika.com/ja/ptcgp/card/a3-159-tapu-bulu, https://w.atwiki.jp/pokemontcg/pages/662.html, and https://wikiwiki.jp/poke-poke/カプ・コケコ; official National Pokédex entries https://zukan.pokemon.co.jp/detail/0763, /0787, /0741, and /0785. Card databases/Wiki are community-maintained; National Pokédex entries are official.


## Verified Japanese Trainer detail batch — A3-142 to A3-145（2026-12-02）

- Added print-scoped Japanese Trainer effect details for A3-142 おおきいマラサダ, A3-143 おさかなネット, A3-144 ふしぎなアメ, and A3-145 ロトム図鑑. All four remain classified as グッズ.
- Added the complete Japanese printed effects: heal 10 HP and randomly recover one Special Condition on your Active Pokémon; randomly retrieve one Water-type Basic Pokémon from your discard pile to your hand; evolve one of your in-play Basic Pokémon directly into its matching Stage 2 Pokémon while skipping Stage 1 (not on your first turn or a Pokémon played this turn); and look at the top card of your deck, put it back, then optionally shuffle your deck.
- Extended the shared Japanese card-detail middleware and its static audit to apply and validate Trainer classification, effect-availability flag, and printed effect text without overwriting conflicting existing values.
- Added field-level regression tests for the four names, Trainer subtypes, exact Japanese effect text, effect-availability flags, and runtime middleware inclusion; added separate audit assertions for Trainer effect-text completeness.
- Trainer effect audit delta: complete effect-text records **99 → 103 / 324**; effect-text gaps **225 → 221 / 324**. Pokémon field-completeness counts are unchanged. This is a printed-detail correction only: no Trainer gameplay handler, deck eligibility, or collection-only flag was changed.
- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/A3-142, /A3-143, /A3-144, and /A3-145; community cross-checks https://wikiwiki.jp/poke-poke/おおきいマラサダ, https://wikiwiki.jp/poke-poke/ふしぎなアメ, https://wikiwiki.jp/poke-poke/ロトム図鑑, and the A3-143 Japanese card detail page. These are community-maintained card references; printed Japanese effect text was checked against the respective print pages.


## Verified Japanese detail batch — A3-167 / A3-168 / A3-169 / A3-172（2026-12-02）

- Completed four Japanese Pokémon print records: A3-167 アブリー, A3-168 キュワワー, A3-169 スナバァ, and A3-172 イワンコ.
- Added National Pokédex numbers 742, 764, 769, and 744; Weaknesses Steel (+20), Steel (+20), Darkness (+20), and Grass (+20); Retreat Costs 0, 1, 2, and 1.
- Completed はばたく (Colorless ×1, 10), かいてんアタック (Psychic ×1 + Colorless ×1, 30), しんどう (Psychic ×1 + Colorless ×1, 30), and restored イワンコ's previously missing しんかのきざし effect-only attack (Fighting ×1; randomly search the deck for one card that evolves from イワンコ and add it to hand). Numeric damage remains blank for しんかのきざし because the printed attack has no fixed numeric damage.
- Completed A3-168's フラワーガード Ability: while キュワワー is in play, all of your Pokémon with Psychic Energy attached cannot become affected by Special Conditions and recover from any existing Special Conditions.
- Added all four IDs to global Japanese detail coverage and per-print regression checks for identity, HP, type, stage, National Pokédex number, Weakness/modifier, Retreat (including zero-cost Retreat), attack Energy costs, damage/effect text, and the complete Ability. The effect-only Rockruff attack is tested with an explicit blank damage value and is not counted as missing numeric damage.
- Audit delta: **1,273 complete / 2,285 incomplete → 1,277 complete / 2,281 incomplete**; missing attack-list records **219 → 218**; total attack entries **3,443 → 3,444**; missing Retreat Costs **2,263 → 2,259**; attack Energy-cost gaps **2,091 → 2,088**; missing explicit attack effect fields **2,085 → 2,082**. Null Weakness fields remain **121** because all four raw records contained a +20 modifier; Ability audit gaps remain **295**; missing damage notation remains **0**.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-167, /A3-168, /A3-169, and /A3-172; card-face and field cross-checks https://gamevika.com/ja/ptcgp/card/a3-167-cutiefly, https://w.atwiki.jp/pokemontcg/pages/676.html, https://gamevika.com/ja/ptcgp/card/a3-169-sandygast, https://tcgpocket.centropkmn.com/ja_JP/a3/172-rockruff, and https://pokemonlore.com/ja/tcg-pocket/a3-172; official National Pokédex entries https://zukan.pokemon.co.jp/detail/0742, /0764, /0769, and /0744. Card databases/Wiki are community-maintained; National Pokédex entries are official.


## Verified Japanese Trainer Tool detail batch — A3-146 / A3-147（2026-12-02）

- Completed A3-146 どくバリ and A3-147 リーフマント, retaining the printed subtype ポケモンのどうぐ for both.
- Added どくバリ's full effect: when the Pokémon this Tool is attached to is in the Active Spot and takes attack damage from an opponent's Pokémon, Poison the attacking Pokémon.
- Added リーフマント's full effect: the Grass Pokémon this Tool is attached to gets +30 maximum HP.
- Added field-level regressions for both print IDs, names, subtype, effect-availability flags, and exact Japanese effect text. Updated Trainer effect-text audit expectations.
- Trainer effect audit delta: complete effect-text records **103 → 105 / 324**; effect-text gaps **221 → 219 / 324**. No Pokémon field-completeness counts changed. No Trainer gameplay handler, deck eligibility, or collection-only flag was changed; this batch restores printed card detail text only.
- Sources: Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-146 and https://www.pokemontcgpocket.app/ja/card/A3-147; Japanese Trainer index https://wikiwiki.jp/poke-poke/カード一覧/トレーナーズ; card detail cross-check https://wikiwiki.jp/poke-poke/リーフマント and https://www.pokemontcgpocket.app/ja/card/A3-146. These card databases/Wiki pages are community-maintained; printed card text was checked per print ID.


## Verified Japanese Supporter detail batch — A3-148 to A3-151（2026-12-02）

- Completed four Trainer Supporter print records: A3-148 アセロラ, A3-149 イリマ, A3-150 カキ, and A3-151 グズマ. All retain the printed subtype サポート.
- Added the full Japanese effect text: move 40 damage from one of your damaged シロデスナ or ミミッキュ to the opponent's Active Pokémon; return one of your damaged Colorless Pokémon to your hand; end your turn and attach two Fire Energy from the Energy Zone to one of your アローラガラガラ or バクガメス; and discard all Pokémon Tools from all of the opponent's Pokémon.
- Added field-level regressions for each Trainer ID, name, subtype, effect-availability flag, and exact Japanese effect text. Updated the Trainer print-effect audit baseline.
- Trainer effect audit delta: complete effect-text records **105 → 109 / 324**; effect-text gaps **219 → 215 / 324**. No Pokémon completeness or gameplay handler/deck eligibility values changed; this is printed detail text only.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-148 through /A3-151; effect cross-checks https://wikiwiki.jp/poke-poke/アセロラ, https://www.pokemontcgpocket.app/ja/card/A3-149, https://www.pokemontcgpocket.app/ja/card/A3-150, and https://www.pokemontcgpocket.app/ja/card/A3-151. These card pages/Wiki sources are community-maintained references; text was checked against each Japanese print ID.


## Verified Japanese detail batch — A3-173 / A3-175 / A3-176 / A3-179（2026-12-02）

- Completed four Japanese Pokémon print records: A3-173 バンバドロ, A3-175 マギアナ, A3-176 ジジーロン, and A3-179 ネッコアラ.
- Added National Pokédex numbers 750, 801, 780, and 775; corrected Weaknesses to Grass (+20), Fire (+20), no Weakness (—), and Fighting (+20); and supplied Retreat Costs 4, 1, 2, and 2.
- Completed 10まんばりき (Fighting ×3 + Colorless ×1, 140; also deals 40 damage to this Pokémon), シルバーカノン (Steel ×2, 40+; add 40 damage if the opponent's Active Pokémon has an Ability), ぎゃくじょう (Colorless ×2, 20+; add 50 damage if one of your Benched Pokémon has damage), and ころがりタックル (Colorless ×2, 70).
- Completed ネッコアラ's ぜったいねむり Ability: while it is in the Active Spot, whenever Energy is attached to it from the Energy Zone, make it Asleep.
- Added all four IDs to global Japanese detail coverage and per-print regression checks for identity, HP, type, stage, National Pokédex number, Weakness/no-Weakness state, Retreat, Energy costs, damage/effect text, and the full Ability text.
- Audit delta: **1,277 complete / 2,281 incomplete → 1,281 complete / 2,277 incomplete**; missing Weakness fields **121 → 120** (A3-176 is explicitly recorded as having no Weakness); missing Retreat Costs **2,259 → 2,255**; attack Energy-cost gaps **2,088 → 2,084**; missing explicit attack effect fields **2,082 → 2,078**. Missing attack-list records remain **218**; total attack entries remain **3,444**; Ability field audit gaps remain **295**; missing damage notation remains **0**.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-173, /A3-175, /A3-176, and /A3-179; card-face and field cross-checks https://wikiwiki.jp/poke-poke/バンバドロ, https://wikiwiki.jp/poke-poke/カード一覧/鋼タイプ, https://www.pokemontcgpocket.app/ja/card/A3-176, https://gamevika.com/ja/ptcgp/card/a3-176-drampa, and https://wikiwiki.jp/poke-poke/ネッコアラ; official National Pokédex entries https://zukan.pokemon.co.jp/detail/0750, /0801, /0780, and /0775. Card pages/indexes are community-maintained; National Pokédex references are official.


## Verified Japanese Supporter detail batch — A3-152 to A3-155（2026-12-02）

- Completed four Trainer Supporter print records: A3-152 スイレン, A3-153 マーマネ, A3-154 マオ, and A3-155 リーリエ. All retain the printed subtype サポート.
- Added the full Japanese effects and restrictions: スイレン requires オニシズクモ in play and switches one opposing Benched Pokémon with the Active Pokémon; マーマネ adds 30 damage for this turn to attacks against the opponent's Active Pokémon by アローラゴローニャ, クワガノン, and トゲデマル; マオ fully heals one マシェード or アマージョ then discards all Energy attached to it; リーリエ heals 60 HP from one Stage 2 Pokémon.
- Added field-level regressions for each Trainer ID, name, subtype, effect-availability flag, and exact Japanese effect text. Updated the Trainer print-effect audit baseline.
- Trainer effect audit delta: complete effect-text records **109 → 113 / 324**; effect-text gaps **215 → 211 / 324**. No Pokémon completeness or gameplay handler/deck eligibility values changed; this is printed detail text only.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-152 through /A3-155; Japanese A3 set card list https://wikiwiki.jp/poke-poke/双天の守護者; effect cross-checks https://www.pokemontcgpocket.app/ja/card/A3-152, https://www.pokemontcgpocket.app/ja/card/A3-153, https://www.pokemontcgpocket.app/ja/card/A3-154, and https://www.pokemontcgpocket.app/ja/card/A3-155. These card pages/Wiki sources are community-maintained references; text was checked against each Japanese print ID.



## Verified Japanese detail batch — A3-156 / A3-157 / A3-160 / A3-161（2026-12-02）

- Completed four Japanese Pokémon print records: A3-156 アローラナッシー, A3-157 ネマシュ, A3-160 アローラガラガラ, and A3-161 バクガメス.
- Added National Pokédex numbers 103, 755, 105, and 776; corrected Weaknesses to Fire (+20), Fire (+20), Water (+20), and Water (+20); and supplied Retreat Costs 4, 1, 2, and 4.
- Completed トロピカルハンマー (Grass ×1 + Colorless ×2, 150; fails on a tails coin flip), ふむ (Colorless ×1, 10), もえるホネブーメラン (Fire ×2 + Colorless ×1, 70×; flip two coins and deal 70 per heads, then Burn the opponent's Active Pokémon if at least one is heads), and ほのおのうず (Fire ×2 + Colorless ×1, 90; discard one Fire Energy from this Pokémon).
- Corrected four Weakness type fields that previously contained only the +20 modifier, and added the four IDs to the Japanese field-patch regression for identity, HP, type, stage, Pokédex number, Weakness/modifier, Retreat, Energy costs, damage, and exact Japanese attack effects.
- Audit delta: **1,281 complete / 2,277 incomplete → 1,285 complete / 2,273 incomplete**; missing Retreat Costs **2,255 → 2,251**; attack Energy-cost gaps **2,084 → 2,080**; missing explicit attack effect fields **2,078 → 2,074**. Missing attack-list records remain **218**; total attack entries remain **3,444**; null Weakness fields remain **120** because the four source records had a +20-only Weakness field (their missing type component is now corrected); Ability field gaps remain **295**; missing damage notation remains **0**.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-156, /A3-157, /A3-160, and /A3-161; card-face and complete field cross-checks https://wikiwiki.jp/poke-poke/アローラナッシー, https://gamevika.com/ja/ptcgp/card/a3-157-morelull, https://wikiwiki.jp/poke-poke/アローラガラガラ, and https://wikiwiki.jp/poke-poke/バクガメス; official National Pokédex entries https://zukan.pokemon.co.jp/detail/0103-1, /0755, /0105-1, and /0776. Card databases/Wiki references are community-maintained; National Pokédex entries are official.



## Verified Japanese detail batch — A3-162 / A3-163 / A3-164 / A3-170（2026-12-02）

- Completed four Japanese Pokémon print records: A3-162 アローラロコン, A3-163 ナマコブシ, A3-164 カプ・レヒレ, and A3-170 カプ・テテフ.
- Added National Pokédex numbers 37, 771, 788, and 786; corrected Weaknesses to Steel (+20), Lightning (+20), Lightning (+20), and Steel (+20); and supplied Retreat Costs 1 for each.
- Completed れいきをよぶ (Water ×1; attach one Water Energy from the Energy Zone to this Pokémon), うちみず (Water ×1, 20), スパイラルドレイン (Water ×2 + Colorless ×1, 60; heal 20 damage from this Pokémon), and エナジーアロー (Psychic ×1; deal 20 damage per Energy attached to one opposing Pokémon, with no fixed printed damage number).
- Preserved ナマコブシ's existing とびだすなかみ Ability text and added a regression check for its exact Japanese effect. Added all four IDs to the field-patch and global coverage regressions, including explicit effect-only attack handling for れいきをよぶ and エナジーアロー.
- Audit delta: **1,285 complete / 2,273 incomplete → 1,289 complete / 2,269 incomplete**; missing Retreat Costs **2,251 → 2,247**; missing attack-list records **218 → 216**; attack entries **3,444 → 3,446**; attack Energy-cost gaps **2,080 → 2,076**; missing explicit attack effect fields **2,074 → 2,070**. Missing Weakness fields remain **120** because each source record contained a +20 modifier but lacked the Weakness type; those four type values have now been corrected. Ability field gaps remain **295**; missing damage notation remains **0**.
- Sources: Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-162, /A3-163, /A3-164, and /A3-170; field-level cross-checks https://wikiwiki.jp/poke-poke/アローラロコン, https://wikiwiki.jp/poke-poke/カード一覧/水タイプ, https://gamevika.com/ja/ptcgp/card/a3-164-tapu-fini, and https://wikiwiki.jp/poke-poke/カード一覧/超タイプ; official National Pokédex pages https://zukan.pokemon.co.jp/detail/0037-1, /0771, /0788, and /0786. Card databases/Wiki are community-maintained references; the National Pokédex entries confirm species numbers.



## Verified Japanese detail batch — A3-171 / A3-174 / A3-177 / A3-178（2026-12-02）

- Completed four Japanese Pokémon print records: A3-171 コスモッグ, A3-174 メテノ, A3-177 ツツケラ, and A3-178 キテルグマ.
- Added National Pokédex numbers 789, 774, 731, and 760; corrected Weaknesses to Darkness (+20), Grass (+20), Lightning (+20), and Fighting (+20); and supplied Retreat Costs 1, 1, 1, and 3.
- Completed テレポート (Colorless ×1; switch this Pokémon with one of your Benched Pokémon), ほしおとし (Fighting ×2; deal 40 damage to one opposing Pokémon, with no fixed printed damage number), つつく (Colorless ×1, 20), and あばれまわる (Colorless ×4, 130; make this Pokémon Confused).
- Added all four IDs to the per-field regression and global coverage regression. Effect-only attacks retain an empty numeric damage field and their actual Japanese effect text.
- Audit delta: **1,289 complete / 2,269 incomplete → 1,293 complete / 2,265 incomplete**; missing Retreat Costs **2,247 → 2,243**; missing attack-list records **216 → 214**; attack entries **3,446 → 3,448**; attack Energy-cost gaps **2,078 → 2,076**; missing explicit attack effect fields **2,072 → 2,070**. Missing Weakness fields remain **120**; Ability field gaps remain **295**; missing damage notation remains **0**.
- Sources: Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-171, /A3-174, /A3-177, and /A3-178; card-level cross-checks https://w.atwiki.jp/pokemontcg/pages/681.html, https://wikiwiki.jp/poke-poke/メテノ, https://gamepedia.jp/pokemon-tcgp/card/6280, https://gamevika.com/ja/ptcgp/card/a3-177-pikipek, https://wikiwiki.jp/poke-poke/双天の守護者, and https://gamevika.com/ja/ptcgp/card/a3-178-bewear; official National Pokédex pages https://zukan.pokemon.co.jp/detail/0789, /0774, /0731, and /0760. Card databases/Wiki are community-maintained; National Pokédex pages confirm species numbers.



## Verified Japanese detail batch — A3-180 / A3-181 / A3-182 / A3-183（2026-12-02）

- Completed four Japanese Pokémon ex print records: A3-180 ジュナイパーex, A3-181 ダダリンex, A3-182 ガオガエンex, and A3-183 ケケンカニex.
- Added National Pokédex numbers 724, 781, 727, and 740; corrected Weaknesses to Fire (+20), Fire (+20), Water (+20), and Steel (+20); supplied Retreat Costs 1, 2, 2, and 3.
- Corrected ジュナイパーex's attack list: きずをうちぬく is Colorless ×2 with no fixed base damage and deals 100 to one already-damaged opposing Pokémon; はっぱカッター is Grass ×2 for 80. The cached record had mistakenly assigned 80 to きずをうちぬく and omitted はっぱカッター.
- Completed アンカーショット (Grass ×2 + Colorless ×1, 80; the damaged Pokémon cannot retreat during the opponent's next turn); ほのおのキバ (Fire ×1, 30; Burn the opponent's Active Pokémon); スカースマッシュ (Fire ×2 + Colorless ×1, 80+; add 60 if this Pokémon has damage); and がつがつボンバー (Water ×1, 40; its damage is increased by 40 during your next turn).
- Added all four IDs to the field-level regression. The attack-list replacement for A3-180 includes an explicit legacy snapshot so conflicting source data cannot be silently overwritten.
- Audit delta: **1,293 complete / 2,265 incomplete → 1,297 complete / 2,261 incomplete**; missing Retreat Costs **2,243 → 2,239**; missing attack-list records remain **214**; total attack entries **3,448 → 3,449**; attack Energy-cost gaps **2,076 → 2,072**; missing explicit attack effect fields **2,070 → 2,065**. Weakness fields containing only +20 still number 120 in the unpatched base records; all four type values are corrected by the verified print-scoped patch. Ability field gaps remain **295**; missing damage notation remains **0**.
- Sources: Japanese card print pages https://www.pokemontcgpocket.app/ja/card/A3-180, /A3-181, /A3-182, and /A3-183; card-face cross-checks https://tcgpocket.centropkmn.com/ja_JP/a3/180-decidueye-ex, https://w.atwiki.jp/pokemontcg/pages/608.html, https://wikiwiki.jp/poke-poke/ダダリンex, https://gamevika.com/ja/ptcgp/card/a3-181-dhelmise-ex, https://wikiwiki.jp/poke-poke/ガオガエンex, https://gamevika.com/ja/ptcgp/card/a3-182-incineroar-ex, and https://wikiwiki.jp/poke-poke/ケケンカニex. Official National Pokédex references: https://zukan.pokemon.co.jp/detail/0724, /0781, /0727, and /0740.



## Verified Japanese detail batch — A3-184 / A3-185 / A3-186 / A3-187（2026-12-02）

- Completed four Japanese Pokémon ex print records: A3-184 ヨワシex, A3-185 アローラライチュウex, A3-186 ルナアーラex, and A3-187 ナゲツケサルex.
- Added National Pokédex numbers 746, 26 (Alolan form), 792, and 766; corrected Weaknesses to Lightning (+20), Fighting (+20), Darkness (+20), and Psychic (+20); supplied Retreat Costs 3, 1, 1, and 2.
- Completed ぎょぐんストーム (Water ×3, 30+; add 40 for each of your Benched ヨワシ and ヨワシex), サイコキネシス (Colorless ×3, 60+; add 30 for each Energy attached to the opponent's Active Pokémon), ルナブラスト (Psychic ×1 + Colorless ×2, 100), and ちきゅうなげ (Fighting ×1 + Colorless ×1, 60).
- Preserved and regression-checked the verified Japanese Ability records already present for A3-186 サイココネクト and A3-187 オフロードパス.
- Added all four IDs to the global coverage regression and field-level regression for identity, HP, type, stage, National Pokédex number, Weakness, Retreat, attack Energy cost, damage, and effect text.
- Audit delta: **1,297 complete / 2,261 incomplete → 1,301 complete / 2,257 incomplete**; missing Weakness fields remain **120** (the previous raw rows already contained the +20 modifier; this batch corrected the missing type component); missing Retreat Costs **2,239 → 2,235**; attack Energy-cost gaps **2,071 → 2,067**; missing explicit attack effect fields **2,065 → 2,061**. Missing attack-list records remain **214**, total attack entries remain **3,449**, and Ability field gaps remain **295**.
- Sources: Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-184 through /A3-187; card-face cross-checks https://gamevika.com/ja/ptcgp/card/a3-184-wishiwashi-ex, https://tcgpocket.centropkmn.com/ja_JP/a3/185-raichu-ex-alora, https://tcgpocket.centropkmn.com/ja_JP/a3/186-lunala-ex, and https://pocket.limitlesstcg.com/cards/A3/187; additional Japanese card text https://wikiwiki.jp/poke-poke/ヨワシex, https://wikiwiki.jp/poke-poke/アローラライチュウex, https://wikiwiki.jp/poke-poke/ルナアーラex, and https://www.pokemontcgpocket.app/ja/card/A3-187. Official National Pokédex pages https://zukan.pokemon.co.jp/detail/0746, /0026-1, /0792, and /0766. Card databases are community-maintained; species numbers were checked against the official Pokédex.



## Verified Japanese detail batch — A3-188 / A3-189 / A3-190 / A3-191（2026-12-02）

- Completed two Pokémon ex prints and two Supporter prints: A3-188 アローラベトベトンex, A3-189 ソルガレオex, A3-190 アセロラ, and A3-191 イリマ.
- Added National Pokédex numbers 89 (Alolan form) and 791; corrected the Pokémon Weaknesses to Fighting (+20) and Fire (+20); supplied Retreat Costs 3 and 2.
- Completed ケミカルパニック (Darkness ×2 + Colorless ×1, 80; randomly inflict one of Poison, Burn, Asleep, Paralysis, or Confusion that the opponent's Active Pokémon does not already have) and ソルブレイク (Steel ×2, 120; also deal 10 damage to this Pokémon). Preserved A3-189's existing ライジングロード Ability record.
- Added the full Japanese Supporter effect for A3-190 アセロラ (move 40 damage from one of your damaged シロデスナ or ミミッキュ to the opponent's Active Pokémon) and A3-191 イリマ (return one of your damaged Colorless Pokémon to your hand).
- Added A3-188/189 to the global Pokémon completeness regression; added per-print assertions for both Pokémon and both Supporter subtype/effect records.
- Audit delta: **1,301 complete / 2,257 incomplete → 1,303 complete / 2,255 incomplete**; missing Retreat Costs **2,235 → 2,233**; attack Energy-cost gaps **2,067 → 2,065**; missing explicit attack effect fields **2,061 → 2,059**. Null Weakness fields remain **120** because the existing raw records held a +20 modifier even before the type component was corrected. Trainer effect text complete records **113 → 115 / 324** and effect-text gaps **211 → 209 / 324**. Missing attack-list records remain **214**; total attack entries remain **3,449**; Ability field gaps remain **295**.
- Sources: Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-188 through /A3-191; card-face cross-checks https://tcgpocket.centropkmn.com/ja_JP/a3/188-muk-ex, https://tcgpocket.centropkmn.com/ja_JP/a3/189-solgaleo-ex, and the A3-190/A3-191 print pages above. Additional card text https://wikiwiki.jp/poke-poke/アローラベトベトンex. Official National Pokédex pages https://zukan.pokemon.co.jp/detail/0089-1 and /0791.



## Verified Japanese Trainer detail batch — A3-192 / A3-193 / A3-194 / A3-195（2026-12-02）

- Completed four Japanese Supporter print records: A3-192 カキ, A3-193 グズマ, A3-194 スイレン, and A3-195 マーマネ. All remain classified as サポート.
- Added the complete printed Japanese effects, matching their other verified A3 prints: カキ ends the turn and attaches two Fire Energy from the Energy Zone to one アローラガラガラ or バクガメス; グズマ discards all Pokémon Tools from all opposing Pokémon; スイレン requires オニシズクモ in play and switches one opposing Benched Pokémon with the Active Pokémon; マーマネ adds 30 damage to the specified アローラゴローニャ, クワガノン, and トゲデマル attacks against the opponent's Active Pokémon for this turn.
- Added print-specific regression checks for each card name, Supporter subtype, effect-availability flag, and exact Japanese effect text. Updated the global Trainer effect-text audit expectations.
- Trainer effect audit delta: complete effect-text records **115 → 119 / 324**; effect-text gaps **209 → 205 / 324**. Pokémon field-completeness counts and all Pokémon gameplay fields are unchanged; this batch only completes the printed Supporter text for four reprint IDs.
- Sources: Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-192, /A3-193, /A3-194, and /A3-195; card-face cross-checks https://wikiwiki.jp/poke-poke/カキ, https://wikiwiki.jp/poke-poke/グズマ, https://wikiwiki.jp/poke-poke/スイレン, and https://wikiwiki.jp/poke-poke/マーマネ; Japanese print index https://wikiwiki.jp/poke-poke/カード一覧/トレーナーズ. These are community-maintained card references; each effect was checked against its individual Japanese print page.



## Verified Japanese detail batch — A3-196 / A3-197 / A3-198 / A3-199（2026-12-02）

- Completed four Japanese prints: A3-196 マオ, A3-197 リーリエ, A3-198 ジュナイパーex, and A3-199 ダダリンex.
- Added the Supporter effects for A3-196 and A3-197, matching their individually verified Japanese print text: fully heal one マシェード or アマージョ and then discard all Energy from it; or heal 60 HP from one of your Stage 2 Pokémon.
- Completed ジュナイパーex (Grass, 170 HP, Stage 2, Fire Weakness +20, Retreat 1, National Pokédex 724). Corrected the cached one-attack list into the two printed attacks: きずをうちぬく (Colorless ×2, no fixed numeric damage; deal 100 damage to one already-damaged opposing Pokémon) and はっぱカッター (Grass ×2, 80).
- Completed ダダリンex (Grass, 140 HP, Basic, Fire Weakness +20, Retreat 2, National Pokédex 781) and its アンカーショット (Grass ×2 + Colorless ×1, 80; the affected Pokémon cannot retreat during the opponent's next turn).
- Added per-print field regressions for all four prints and added the two Pokémon ex records to the global completeness regression. The A3-198 replacement includes an explicit legacy snapshot of the incorrect old attack data to prevent silent overwriting of unexpected values.
- Audit delta: **1,303 complete / 2,255 incomplete → 1,305 complete / 2,253 incomplete**; missing Retreat Costs **2,233 → 2,231**; attack entries **3,449 → 3,450**; attack Energy-cost gaps **2,065 → 2,063**; missing explicit attack effect fields **2,059 → 2,057**. Missing Weakness fields remain **120** because the old rows held +20 even without the type component. Trainer effect text complete records **119 → 121 / 324** and gaps **205 → 203 / 324**. Missing attack-list records remain **214**; Ability field gaps remain **295**.
- Sources: Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-196, /A3-197, /A3-198, and /A3-199; A3-196 and A3-197 effect references https://www.pokemontcgpocket.app/ja/card/A3-196 and https://www.pokemontcgpocket.app/ja/card/A3-197; A3-198 card-face and printed attack cross-checks https://gamevika.com/ja/ptcgp/card/a3-198-decidueye-ex, https://wikiwiki.jp/poke-poke/カード一覧/草タイプ, and https://wikiwiki.jp/poke-poke/双天の守護者; A3-199 cross-checks https://gamevika.com/ja/ptcgp/card/a3-199-dhelmise-ex and https://wikiwiki.jp/poke-poke/ダダリンex. Official Pokédex reference: https://www.pokemon.com/pokedex/ (Decidueye No.724; Dhelmise No.781).



## Verified Japanese detail batch — A3-200 / A3-201 / A3-202 / A3-203（2026-12-02）

- Completed four alternate-art Pokémon ex prints: A3-200 ガオガエンex, A3-201 ケケンカニex, A3-202 ヨワシex, and A3-203 アローラライチュウex.
- Added National Pokédex numbers 727, 740, 746, and 26 (Alolan Raichu); corrected Weaknesses to Water (+20), Steel (+20), Lightning (+20), and Fighting (+20); supplied Retreat Costs 2, 3, 3, and 1.
- Completed both ガオガエンex attacks: ほのおのキバ (Fire ×1, 30; Burn the opponent's Active Pokémon) and スカースマッシュ (Fire ×2 + Colorless ×1, 80+; add 60 if this Pokémon has damage).
- Completed がつがつボンバー (Water ×1, 40; its damage is increased by 40 during your next turn), ぎょぐんストーム (Water ×3, 30+; add 40 for each Benched ヨワシ or ヨワシex), and サイコキネシス (Colorless ×3, 60+; add 30 for each Energy attached to the opponent's Active Pokémon).
- Added all four IDs to the global Pokémon coverage regression and added field-level checks for identity, HP, type, stage, National Pokédex number, Weakness, Retreat, Energy cost, damage, and effect.
- Audit delta: **1,305 complete / 2,253 incomplete → 1,309 complete / 2,249 incomplete**; missing Retreat Costs **2,231 → 2,227**; attack Energy-cost gaps **2,063 → 2,058**; missing explicit attack effect fields **2,057 → 2,052**. Missing Weakness fields remain **120** because the source rows already contained +20; total attack entries remain **3,450**; missing attack-list records remain **214**; Ability field gaps remain **295**.
- Sources: Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-200 through /A3-203; attack and card-face cross-checks https://gamevika.com/en/ptcgp/card/a3-200-incineroar-ex, https://gamevika.com/en/ptcgp/card/a3-201-crabominable-ex, https://gamevika.com/en/ptcgp/card/a3-202-wishiwashi-ex, and https://gamevika.com/ja/ptcgp/card/a3-203-alolan-raichu-ex; Japanese print cross-checks https://www.pokemontcgpocket.app/ja/card/A3-033, /A3-049, /A3-051, and /A3-058. Official National Pokédex species numbers: Incineroar 727, Crabominable 740, Wishiwashi 746, and Alolan Raichu 26.



## Verified Japanese detail batch — A3-204 / A3-205 / A3-206 / A3-207（2026-12-02）

- Completed four alternate-art Pokémon ex prints: A3-204 ルナアーラex, A3-205 ナゲツケサルex, A3-206 アローラベトベトンex, and A3-207 ソルガレオex.
- Added National Pokédex numbers 792, 766, 89 (Alolan form), and 791; corrected Weaknesses to Darkness (+20), Psychic (+20), Fighting (+20), and Fire (+20); supplied Retreat Costs 1, 2, 3, and 2.
- Completed ルナブラスト (Psychic ×1 + Colorless ×2, 100), ちきゅうなげ (Fighting ×1 + Colorless ×1, 60), ケミカルパニック (Darkness ×2 + Colorless ×1, 80; randomly inflict one of Poison, Burn, Asleep, Paralysis, or Confusion that the opponent's Active Pokémon does not already have), and ソルブレイク (Steel ×2, 120; also deal 10 damage to this Pokémon).
- Preserved and regression-checked the existing Japanese Ability records: A3-204 サイココネクト, A3-205 オフロードパス, and A3-207 ライジングロード.
- Added all four IDs to the global Pokémon coverage regression and field-level tests.
- Audit delta: **1,309 complete / 2,249 incomplete → 1,313 complete / 2,245 incomplete**; missing Retreat Costs **2,227 → 2,223**; attack Energy-cost gaps **2,058 → 2,054**; missing explicit attack effect fields **2,052 → 2,048**. Missing Weakness fields remain **120** because the raw source records already contained +20; total attack entries remain **3,450**; missing attack-list records remain **214**; Ability field gaps remain **295**.
- Sources: Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-204 through /A3-207; card-face and field cross-checks https://gamevika.com/ja/ptcgp/card/a3-204-lunala-ex, https://gamevika.com/en/ptcgp/card/a3-205-passimian-ex, https://gamevika.com/en/ptcgp/card/a3-206-alolan-muk-ex, and https://gamevika.com/en/ptcgp/card/a3-207-solgaleo-ex; Japanese print effect pages https://www.pokemontcgpocket.app/ja/card/A3-205, /A3-206, and /A3-207. National Pokédex entries: 792, 766, 89 (Alolan), and 791.



## Verified Japanese detail batch — A3-208 / A3-209 / A3-210 / A3-211（2026-12-02）

- Completed four Japanese prints: A3-208 グズマ, A3-209 リーリエ, A3-210 フシギダネ, and A3-211 フシギソウ.
- Added the print-specific Supporter effects: グズマ discards all Pokémon Tools from all opposing Pokémon; リーリエ heals 60 HP from one Stage 2 Pokémon. Both remain classified as サポート.
- Completed フシギダネ (Grass, 70 HP, Basic, National Pokédex 1, Fire Weakness +20, Retreat 1, つるのムチ: Grass ×1 + Colorless ×1, 40) and フシギソウ (Grass, 90 HP, Stage 1, National Pokédex 2, Fire Weakness +20, Retreat 2, はっぱカッター: Grass ×1 + Colorless ×2, 60).
- Added per-print regression checks for both Supporter names/types/effects and both Pokémon records, including all attack costs and Retreat icons.
- Audit delta: **1,313 complete / 2,245 incomplete → 1,315 complete / 2,243 incomplete**; missing Retreat Costs **2,223 → 2,221**; attack Energy-cost gaps **2,054 → 2,052**; missing explicit attack effect fields **2,048 → 2,046**. Missing Weakness fields remain **120** because the source rows already carried +20; total attack entries remain **3,450**; missing attack-list records remain **214**; Ability field gaps remain **295**. Trainer effect text complete records **121 → 123 / 324** and gaps **203 → 201 / 324**.
- Sources: Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-208, /A3-209, /A3-210, and /A3-211; Supporter effect pages https://www.pokemontcgpocket.app/ja/card/A3-208 and https://www.pokemontcgpocket.app/ja/card/A3-209; Pokémon card-face and field cross-checks https://gamevika.com/en/ptcgp/card/a3-210-bulbasaur, https://gamevika.com/ja/ptcgp/card/a3-211-ivysaur, and https://tcgpocket.centropkmn.com/en_US/a3/210-bulbasaur. Official Pokédex page https://www.pokemon.com/pokedex/ confirms Bulbasaur #1 and Ivysaur #2.



## Verified Japanese detail batch — A3-212 / A3-213 / A3-214 / A3-215（2026-12-02）

- Completed four Japanese Pokémon prints: A3-212 フシギバナ, A3-213 タマタマ, A3-214 ナッシー, and A3-215 ゼニガメ.
- Added National Pokédex numbers 3, 102, 103, and 7; corrected Weaknesses to Fire (+20), Fire (+20), Fire (+20), and Lightning (+20); supplied Retreat Costs 3, 1, 3, and 1.
- Completed メガドレイン (Grass ×2 + Colorless ×2, 80; heal 30 damage from this Pokémon), ころがりタックル (Grass ×1 + Colorless ×1, 30), サイコキネシス (Grass ×1 + Colorless ×3, 80+; add 20 damage for each Energy attached to the opponent's Active Pokémon), and みずでっぽう (Water ×1, 20).
- Added all four prints to the global coverage regression and to field-level tests for identity, HP, type, stage, National Pokédex number, Weakness, Retreat, attack cost, damage, and effect text.
- Audit delta: **1,315 complete / 2,243 incomplete → 1,319 complete / 2,239 incomplete**; missing Retreat Costs **2,221 → 2,217**; attack Energy-cost gaps **2,052 → 2,048**; missing explicit attack effect fields **2,046 → 2,042**. Weakness null count remains **120** because the original data already held +20 as a non-null value; attack entry count remains **3,450**; missing attack-list records remain **214**; Ability field gaps remain **295**; Trainer effect text remains **123 / 324 complete**.
- Sources: Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-212, /A3-213, /A3-214, and /A3-215; card-face and effect cross-checks https://gamevika.com/en/ptcgp/card/a3-212-venusaur, https://gamevika.com/en/ptcgp/card/a3-213-exeggcute, https://gamevika.com/ja/ptcgp/card/a3-214-exeggutor, and https://gamevika.com/en/ptcgp/card/a3-215-squirtle. Official Pokédex reference https://www.pokemon.com/pokedex/ confirms Bulbasaur #1, Ivysaur #2, and related Kanto species numbers; individual card sources identify Venusaur #3, Exeggcute #102, Exeggutor #103, and Squirtle #7.



## Verified Japanese detail batch — A3-216 / A3-217 / A3-218 / A3-219（2026-12-02）

- Completed four Japanese Pokémon prints: A3-216 カメール, A3-217 カメックス, A3-218 ヒトデマン, and A3-219 スターミー.
- Added National Pokédex numbers 8, 9, 120, and 121; corrected all four Weaknesses to Lightning (+20); supplied Retreat Costs 1, 3, 1, and 0. スターミー's retreat icons are explicitly an empty array.
- Completed スプラッシュ (カメール: Water ×1 + Colorless ×1, 40; スターミー: Water ×1, 40), ハイドロポンプ (Water ×2 + Colorless ×1, 80+; add 60 if this Pokémon has two additional Water Energy attached), and ひらてうち (Water ×1, 20).
- Added all four IDs to the global coverage regression and field-level tests, including the zero-retreat case and the conditional +60 Hydro Pump effect.
- Audit delta: **1,319 complete / 2,239 incomplete → 1,323 complete / 2,235 incomplete**; missing Retreat Costs **2,217 → 2,213**; attack Energy-cost gaps **2,048 → 2,044**; missing explicit attack effect fields **2,042 → 2,038**. Weakness null count remains **120** because the raw rows already contained +20; total attack entries remain **3,450**; missing attack-list records remain **214**; Ability field gaps remain **295**; Trainer effect text remains **123 / 324 complete**.
- Sources: Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-216, /A3-217, /A3-218, and /A3-219; attack cost/effect and Retreat cross-checks https://gamevika.com/ja/ptcgp/card/a3-216-wartortle, https://gamevika.com/ja/ptcgp/card/a3-217-blastoise, https://gamevika.com/ja/ptcgp/card/a3-218-staryu, and https://gamevika.com/ja/ptcgp/card/a3-219-starmie; Japanese card records confirm the conditional Hydro Pump bonus and Starmie's zero Retreat Cost. Official National Pokédex page https://www.pokemon.com/pokedex/ lists Wartortle #8, Blastoise #9, Staryu #120, and Starmie #121.



## Verified Japanese detail batch — A3-220 / A3-221 / A3-222 / A3-223（2026-12-02）

- Completed four Japanese Pokémon prints: A3-220 ゴース, A3-221 ゴースト, A3-222 ゲンガー, and A3-223 ワンリキー.
- Added National Pokédex numbers 92, 93, 94, and 66; corrected Weaknesses to Darkness (+20), Darkness (+20), Darkness (+20), and Psychic (+20); supplied Retreat Costs 1, 1, 2, and 2.
- Restored A3-220's missing printed attack list and completed おどろかす (Colorless ×1; no fixed damage; on heads, reveal a random card from the opponent's hand and return it to their deck).
- Completed おにび (Psychic ×1, 30), いやがらせ (Psychic ×1, 50; the opponent cannot play Supporter cards from hand during their next turn), and げんこつ (Fighting ×1, 20).
- Added all four IDs to the global coverage regression and per-print field-level tests. The effect-only Gastly attack uses an empty damage value and its exact printed effect; no numeric damage was inferred.
- Audit delta: **1,323 complete / 2,235 incomplete → 1,327 complete / 2,231 incomplete**; missing Retreat Costs **2,213 → 2,209**; missing attack-list records **214 → 213**; attack entries **3,450 → 3,451**; attack Energy-cost gaps **2,044 → 2,041**; missing explicit attack effect fields **2,038 → 2,035**. Null Weakness count remains **120** because the source rows already held +20; Ability gaps remain **295**; Trainer effect text remains **123 / 324 complete**.
- Sources: Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-220 through /A3-223; A3-220 effect/identity https://www.pokemontcgpocket.app/ja/card/A3-220 and attack/retreat cross-check https://gamevika.com/en/ptcgp/card/a3-220-gastly; A3-221 cross-check https://pocket.limitlesstcg.com/cards/A3/221 and https://pocketdb.net/en/cards/20/PK_20_001210_00; A3-222 attack effect and stats https://gamevika.com/ja/ptcgp/card/a3-222-gengar and https://pocket.limitlesstcg.com/cards/A3/222; A3-223 cross-check https://gamevika.com/ja/ptcgp/card/a3-223-machop. National Pokédex species numbers: Gastly 92, Haunter 93, Gengar 94, and Machop 66.



## Verified Japanese detail batch — A3-228 / A3-229 / A3-230 / A3-231（2026-12-02）

- Completed four Japanese Pokémon prints: A3-228 プリン, A3-229 プクリン, A3-230 フシギバナex, and A3-231 ナッシーex.
- Added National Pokédex numbers 39, 40, 3, and 103; corrected Weaknesses to Fighting (+20), Fighting (+20), Fire (+20), and Fire (+20); supplied Retreat Costs 1, 2, 3, and 3.
- Completed ころがる (Colorless ×1, 20), ひっぱたく (Colorless ×2, 50), はっぱカッター (Grass ×1 + Colorless ×2, 60), ジャイアントブルーム (Grass ×2 + Colorless ×2, 100; heal 30 damage from this Pokémon), and トロピカルスイング (Grass ×1, 40+; flip a coin and add 40 damage on heads).
- Preserved and regression-checked A3-229's existing やすらぎのうた Ability: once during your turn, heal 20 HP from your Active Pokémon.
- Added all four IDs to the global coverage regression and per-print tests for identity, HP, type, stage, National Pokédex number, Weakness, Retreat, attack costs, damage, and effects.
- Audit delta: **1,327 complete / 2,231 incomplete → 1,331 complete / 2,227 incomplete**; missing Retreat Costs **2,209 → 2,205**; attack Energy-cost gaps **2,041 → 2,036**; missing explicit attack effect fields **2,035 → 2,030**. Missing Weakness fields remain **120** because source rows already had the +20 modifier; attack entries remain **3,451**; missing attack-list records remain **213**; Ability gaps remain **295**; Trainer effect details remain **123 / 324 complete**.
- Sources: Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-228 through /A3-231; card-face/attack cross-checks https://gamevika.com/en/ptcgp/card/a3-228-jigglypuff, https://gamevika.com/ja/ptcgp/card/a3-229-wigglytuff, https://gamevika.com/ja/ptcgp/card/a3-230-venusaur-ex, https://gamevika.com/ja/ptcgp/card/a3-231-exeggutor-ex, and https://tcgpocket.centropkmn.com/ja_JP/a3/231-exeggutor-ex. Official National Pokédex species numbers are 39, 40, 3, and 103.



## Verified Japanese detail batch — A3-232 / A3-233 / A3-234 / A3-235（2026-12-02）

- Completed four Japanese Pokémon ex prints: A3-232 カメックスex, A3-233 スターミーex, A3-234 ゲンガーex, and A3-235 カイリキーex.
- Added National Pokédex numbers 9, 121, 94, and 68; corrected Weaknesses to Lightning (+20), Lightning (+20), Darkness (+20), and Psychic (+20); supplied Retreat Costs 3, 0, 2, and 3. スターミーex explicitly has no Retreat Energy icons.
- Completed カメックスex's なみのり (Water ×1 + Colorless ×1, 40) and ハイドロバズーカ (Water ×2 + Colorless ×1, 100+; add 60 if two additional Water Energy are attached); スターミーex's ハイドロスプラッシュ (Water ×2, 90); ゲンガーex's ホロウショット (Psychic ×3, 100); and カイリキーex's メガトンパンチ (Fighting ×3, 120).
- Preserved and regression-checked ゲンガーex's existing かげのじゅばく Ability: while it is in the Active Spot, the opponent cannot play Supporter cards from hand.
- Added all four IDs to the global coverage regression and field-level tests for HP, type, stage, National Pokédex number, Weakness, Retreat, Energy costs, attack damage/effects, and the Gengar Ability registry.
- Audit delta: **1,331 complete / 2,227 incomplete → 1,335 complete / 2,223 incomplete**; missing Retreat Costs **2,205 → 2,201**; attack Energy-cost gaps **2,036 → 2,031**; missing explicit attack effect fields **2,030 → 2,025**. Null Weakness fields remain **120** because the source rows had non-null +20 modifiers; attack count remains **3,451**; missing attack-list records remain **213**; Ability field gaps remain **295**.
- Sources: official Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-232, /A3-233, /A3-234, and /A3-235; A3-232 complete energy/effect details https://wikiwiki.jp/poke-poke/カメックスex and https://tcgpocket.centropkmn.com/ja_JP/a3/232-blastoise-ex; A3-233 no-Retreat record https://wikiwiki.jp/poke-poke/スターミーex; A3-234 Ability text and stats https://www.pokemontcgpocket.app/ja/card/A3-234 and https://tcgpocket.centropkmn.com/ja_JP/a3/234-gengar-ex; A3-235 attack/Retreat cross-check https://wikiwiki.jp/poke-poke/カイリキーex and https://gamevika.com/ja/ptcgp/card/a3-235-machamp-ex. National Pokédex species numbers: 9, 121, 94, and 68.



## Verified Japanese detail batch — A3-236 / A3-237 / A3-238 / A3-239（2026-12-02）

- Completed four Japanese Pokémon ex prints: A3-236 ガラガラex, A3-237 プクリンex, A3-238 ルナアーラex, and A3-239 ソルガレオex.
- Added National Pokédex numbers 105, 40, 792, and 791; corrected Weaknesses to Grass (+20), Fighting (+20), Darkness (+20), and Fire (+20); supplied Retreat Costs 1, 2, 1, and 2.
- Completed ホネブーメラン (Fighting ×2, 80×; flip two coins and deal 80 per heads), スリーピーソング (Colorless ×3, 80; make the opponent's Active Pokémon Asleep), ルナブラスト (Psychic ×1 + Colorless ×2, 100), and ソルブレイク (Steel ×2, 120; also deal 10 damage to this Pokémon).
- Preserved and regression-checked A3-238 サイココネクト and A3-239 ライジングロード.
- Added all four IDs to the global coverage test and per-print field tests for identity, HP, type, stage, National Pokédex number, Weakness, Retreat, attack Energy costs, damage/effect text, and both Ability records.
- Audit delta: **1,335 complete / 2,223 incomplete → 1,339 complete / 2,219 incomplete**; missing Retreat Costs **2,201 → 2,197**; attack Energy-cost gaps **2,031 → 2,027**; missing explicit attack effect fields **2,025 → 2,021**. Weakness null count remains **120** because the source rows already contained non-null +20 modifiers; attack entries remain **3,451**; missing attack-list records remain **213**; Ability field gaps remain **295**.
- Sources: Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-236 through /A3-239; A3-236 card face and attack https://tcgpocket.centropkmn.com/ja_JP/a3/236-marowak-ex and https://gamevika.com/ja/ptcgp/card/a3-236-marowak-ex; A3-237 effect and retreat https://www.pokemontcgpocket.app/ja/card/A3-237 and https://wikiwiki.jp/poke-poke/プクリンex; A3-238 Ability and attack https://www.pokemontcgpocket.app/ja/card/A3-238 and https://tcgpocket.centropkmn.com/ja_JP/a3/238-lunala-ex; A3-239 Ability and attack https://www.pokemontcgpocket.app/ja/card/A3-239 and https://tcgpocket.centropkmn.com/ja_JP/a3/239-solgaleo-ex. National Pokédex numbers: Marowak 105, Wigglytuff 40, Lunala 792, and Solgaleo 791.



## Verified Japanese detail batch — A3-224 / A3-225 / A3-226 / A3-227（2026-12-02）

- Completed four previously omitted Japanese Pokémon prints: A3-224 ゴーリキー, A3-225 カイリキー, A3-226 カラカラ, and A3-227 ガラガラ.
- Added National Pokédex numbers 67, 68, 104, and 105; corrected Weaknesses to Psychic (+20), Psychic (+20), Grass (+20), and Grass (+20); supplied Retreat Costs 2, 2, 1, and 1.
- Completed かいりき (Fighting ×2, 50), パワープレス (Fighting ×2, 70+; add 50 if two additional Fighting Energy are attached), and ホネなぐり (Fighting ×1, 40).
- Restored A3-226's missing attack list with なきごえ (Colorless ×1, no fixed damage; the affected Pokémon's attacks do 20 less damage during the opponent's next turn). No numeric damage was invented for this effect-only attack.
- Added all four IDs to the global coverage regression and to per-print field tests for identity, HP, type, stage, Pokédex number, Weakness, Retreat, Energy cost, damage/effect text.
- Audit delta: **1,339 complete / 2,219 incomplete → 1,343 complete / 2,215 incomplete**; missing Retreat Costs **2,197 → 2,193**; missing attack-list records **213 → 212**; attack entries **3,451 → 3,452**; attack Energy-cost gaps **2,027 → 2,024**; missing explicit attack effect fields **2,021 → 2,018**. Weakness null count remains **120** because raw rows already contained +20; Ability field gaps remain **295**; Trainer effect text remains **123 / 324 complete**.
- Sources: Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3-224, /A3-225, /A3-226, and /A3-227; card-face and field cross-checks https://gamevika.com/ja/ptcgp/card/a3-224-machoke, https://gamevika.com/ja/ptcgp/card/a3-225-machamp, https://gamevika.com/ja/ptcgp/card/a3-226-cubone, and https://wikiwiki.jp/poke-poke/ガラガラ. National Pokédex species numbers: Machoke 67, Machamp 68, Cubone 104, and Marowak 105.



## Verified Japanese detail batch — A3B-051 / A3B-052 / A3B-053 / A3B-054（2026-12-02）

- Completed the four remaining field gaps on A3B-051 ミニリュウ, A3B-052 ハクリュー, A3B-053 カイリューex, and A3B-054 ジジーロン.
- Verified that all four are Dragon-type cards with no Weakness printed; recorded weaknessText as the explicit no-Weakness marker "—" rather than assigning a guessed type or +20 modifier. Their existing HP, evolution, attacks, Energy costs, effects, and Retreat Costs were already complete and remain unchanged.
- Added print-specific regression assertions for Japanese identity, National Pokédex number (147, 148, 149, 780), Dragon type, explicit no-Weakness marker, and absence of a Weakness modifier. Added all four print IDs to the global coverage regression.
- Audit delta: complete Pokémon detail records 1,343 → 1,347; incomplete records 2,215 → 2,211; missing Weakness fields 120 → 116. Retreat gaps, attack list gaps, attack Energy costs, attack effect fields, and Ability gaps are unchanged.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3b-051 through /A3b-054; Japanese Dragon card cross-checks https://wikiwiki.jp/poke-poke/空と海の導き, https://pocketdb.net/ja/cards/10/PK_10_008430_00, and https://game8.jp/pokemon-tcg-pocket/700671. All four official print pages show no Weakness; species numbers are 147, 148, 149, and 780.



## Verified Japanese detail batch — A4-001 / A4-002 / A4-003 / A4-004（2026-12-02）

- Completed four Japanese Pokémon prints from 空と海の導き: A4-001 ナゾノクサ, A4-002 クサイハナ, A4-003 キレイハナ, and A4-004 モンジャラ.
- Added National Pokédex numbers 43, 44, 182, and 114; corrected all four Weaknesses to Fire (+20); supplied Retreat Costs 1, 1, 1, and 2.
- Completed どくのこな (Grass ×1, 10; Poison the opponent's Active Pokémon), リーフステップ (Grass ×2, 40), はなびらのまい (Grass ×2, 60×; flip three coins, deal 60 per heads, then make this Pokémon Confused), and ねむりごな (Grass ×1 + Colorless ×1, 20; make the opponent's Active Pokémon Asleep).
- Added all four A4 print IDs to global coverage and per-print regression checks for identity, HP, type, stage, National Pokédex number, Weakness, Retreat, attack costs, damage, and effects.
- Audit delta: complete Pokémon detail records **1,347 → 1,351**; incomplete records **2,211 → 2,207**; missing Retreat Costs **2,193 → 2,189**; attack Energy-cost gaps **2,024 → 2,020**; missing explicit attack effect fields **2,018 → 2,014**. Null Weakness fields remain **116** because the raw records already contained non-null +20 modifiers; total attack entries remain **3,452**; missing attack-list records remain **212**; Ability field gaps remain **295**; Trainer effect details remain **123 / 324 complete**.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/A4-001, /A4-002, /A4-003, and /A4-004; A4-001 attack/retreat cross-check https://gamevika.com/ja/ptcgp/card/a4-001-oddish and https://tcgpocket.centropkmn.com/ja_JP/a4/001-oddish; A4-002 Energy/Retreat https://gamevika.com/ja/ptcgp/card/a4-002-gloom; A4-003 coin effect/energy https://gamevika.com/ja/ptcgp/card/a4-003-bellossom and https://tcgpocket.centropkmn.com/ja_JP/a4/003-bellossom; A4-004 Energy/Retreat https://gamevika.com/ja/ptcgp/card/a4-004-tangela. National Pokédex species numbers: Oddish 43, Gloom 44, Bellossom 182, and Tangela 114.

## Japanese card detail and battle parser check — A3B-055 through A3B-073（2026-12-02）

- Cross-checked A3B-055 through A3B-073 against their Japanese print references and the corresponding v5 collection/gameplay source records. No verified HP, type, stage, Weakness, Retreat Cost, Ability, attack-cost, damage, or printed-effect correction was needed in this checkpoint.
- Confirmed A3B-060 ペラップ's Weakness is 雷 +20; the earlier apparent 闘 mismatch came from an incorrect image read and was not applied.
- Added tests/card-japanese-detail-a3b-069-regression.js for the exact A3B-069 ボタン Supporter identity and effect.
- Added tests/card-japanese-detail-a3b-070-073-regression.js for the four alternate Eevee Grove Pokémon print records, including Glaceon's effect-only attack (no fixed damage printed).
- Added a generic battle-effect regression for the Glaceon wording “This attack does 50 damage to 1 of your opponent's Pokémon.” The existing shared opponent-Pokémon target selector and damage resolver already handle this effect, so no duplicate battle handler was introduced.
- These are regression-test additions and source cross-checks; they do not by themselves establish that the external Pages deployment or live browser smoke test has passed.


## Verified Japanese detail correction — A3B-082 / A3B-090 カイリューex（2026-12-02）

- Explicitly recorded that both alternate-art Dragonite ex prints have no Weakness ("—"), matching their individual Japanese print pages.
- Added National Pokédex #149 identity assertions for both IDs to the shared A3B Dragon no-Weakness regression fixture; retained the already complete HP, Dragon type, Stage 2, Retreat Cost, and ギガインパクト data.
- Added A3B-082 and A3B-090 to global Japanese detail coverage regression. Audit delta: **1,351 complete / 2,207 incomplete → 1,353 complete / 2,205 incomplete** Pokémon records; null Weakness fields **116 → 114**. Other current audit gaps remain: Retreat **2,189**, attack Energy costs **2,020**, attack effect fields **2,014**, missing attack lists **212**, Ability gaps **295**, Trainer effect complete **123 / 324**.
- Sources: Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3b-082 and https://www.pokemontcgpocket.app/ja/card/A3b-090; both card pages show no Weakness. National Pokédex #149: https://zukan.pokemon.co.jp/detail/0149. The card data pages are community-maintained; the National Pokédex page is official.


## Verified Japanese detail batch — A4-005 to A4-008（2026-12-02）

- Completed four Grass-type Japanese print records: A4-005 モジャンボ, A4-006 ストライク, A4-007 カイロス, and A4-008 チコリータ.
- Added National Pokédex numbers 465, 123, 127, and 152; corrected all four Weaknesses to Fire (+20); and supplied Retreat Costs 4, 1, 2, and 1 with matching Colorless Energy icons.
- Completed くさむすび (Grass ×2 + Colorless ×1, 10+; add 40 damage for each Energy in the opponent's Active Pokémon's Retreat Cost), きりさく (Colorless ×1, 20), ハサミギロチン (Grass ×2 + Colorless ×1, 70), and はっぱカッター (Grass ×1, 20). The latter three have no additional printed effect text.
- Added all four IDs to global Japanese detail coverage and field-level regressions for identity, HP, type, stage, National Pokédex number, Weakness/modifier, Retreat, attack Energy costs, damage, and exact Japanese effect text/empty effect fields.
- Audit delta: **1,353 complete / 2,205 incomplete → 1,357 complete / 2,201 incomplete**; missing Retreat Costs **2,189 → 2,185**; attack Energy-cost gaps **2,020 → 2,016**; missing explicit attack effect fields **2,014 → 2,010**. Null Weakness fields remain **114** because all four raw records contained the +20 modifier; missing attack-list records remain **212**; total attack entries remain **3,452**; Ability gaps remain **295**; Trainer effect text remains **123 / 324 complete** with 201 gaps; missing damage notation remains **0**.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/A4-005, /A4-006, /A4-007, and /A4-008; full-field card-face references https://tcgpocket.centropkmn.com/ja_JP/a4/005-tangrowth, /006-scyther, /007-pinsir, and /008-chikorita; cross-checks https://game8.jp/pokemon-tcg-pocket/708372, https://gamevika.com/ja/ptcgp/card/a4-005-tangrowth, https://gamevika.com/ja/ptcgp/card/a4-007-pinsir, and https://gamevika.com/ja/ptcgp/card/a4-008-chikorita; National Pokédex numbers verified from the matching card reference pages (465, 123, 127, and 152). Card databases are community-maintained.


## Verified Japanese detail batch — A4-009 to A4-012（2026-12-02）

- Completed four Grass-type Japanese print records: A4-009 ベイリーフ, A4-010 メガニウム, A4-011 レディバ, and A4-012 レディアン.
- Added National Pokédex numbers 153, 154, 165, and 166; corrected all four Weaknesses to Fire (+20); and supplied Retreat Costs 2, 3, 1, and 1 with matching Colorless Energy icons.
- Completed つるのムチ (Grass ×1 + Colorless ×1, 40), ブルームシャイン (Grass ×2 + Colorless ×1, 80; heal 20 damage from each of your Pokémon), むしくい (Grass ×1, 20), and パンチ (Grass ×1, 50). The three attacks other than ブルームシャイン have no additional printed effect text.
- Added all four IDs to global Japanese detail coverage and field-level regressions for identity, HP, type, stage, National Pokédex number, Weakness/modifier, Retreat, attack Energy costs, damage, and exact Japanese effect text/empty effect fields.
- Audit delta: **1,357 complete / 2,201 incomplete → 1,361 complete / 2,197 incomplete**; missing Retreat Costs **2,185 → 2,181**; attack Energy-cost gaps **2,016 → 2,012**; missing explicit attack effect fields **2,010 → 2,006**. Null Weakness fields remain **114** because all four raw records contained the +20 modifier; missing attack-list records remain **212**; total attack entries remain **3,452**; Ability gaps remain **295**; Trainer effect text remains **123 / 324 complete** with 201 gaps; missing damage notation remains **0**.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/A4-009, /A4-010, /A4-011, and /A4-012; full-field card-face references https://tcgpocket.centropkmn.com/ja_JP/a4/009-bayleef, /010-meganium, /011-ledyba, and /012-ledian; cross-checks https://gamevika.com/ja/ptcgp/card/a4-009-bayleef, https://gamevika.com/ja/ptcgp/card/a4-010-meganium, https://gamevika.com/ja/ptcgp/card/a4-011-ledyba, and https://gamevika.com/ja/ptcgp/card/a4-012-ledian. National Pokédex numbers 153, 154, 165, and 166 are shown on the corresponding card database pages. Card databases are community-maintained.


## Verified Japanese detail batch — A4-013 to A4-016（2026-12-02）

- Completed four Grass-type Japanese print records: A4-013 ハネッコ, A4-014 ポポッコ, A4-015 ワタッコ, and A4-016 ヒマナッツ.
- Added National Pokédex numbers 187, 188, 189, and 191; corrected all four Weaknesses to Fire (+20); and supplied Retreat Cost 1 for each.
- Completed たいあたり (Grass ×1, 20), タネばくだん (Grass ×1, 40), かいてんアタック (Grass ×1, 60), and ちょっとすいとる (Grass ×1, 20; heal 10 HP from this Pokémon).
- Verified the existing A4-015 コットンフライト Ability registry text, which removes the Retreat Energy cost of your Active Pokémon while Jumpluff is in play; added an exact Japanese Ability regression assertion without duplicating its registry entry.
- Added all four IDs to global Japanese detail coverage and field-level regressions for identity, HP, type, stage, National Pokédex number, Weakness/modifier, Retreat, attack Energy costs, damage, Ability text, and exact Japanese effect text/empty effect fields.
- Audit delta: **1,361 complete / 2,197 incomplete → 1,365 complete / 2,193 incomplete**; missing Retreat Costs **2,181 → 2,177**; attack Energy-cost gaps **2,012 → 2,008**; missing explicit attack effect fields **2,006 → 2,002**. Null Weakness fields remain **114** because all four raw records contained the +20 modifier; missing attack-list records remain **212**; total attack entries remain **3,452**; Ability gaps remain **295**; Trainer effect text remains **123 / 324 complete** with 201 gaps; missing damage notation remains **0**.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/A4-013, /A4-014, /A4-015, and /A4-016; full-field card-face references https://tcgpocket.centropkmn.com/ja_JP/a4/013-hoppip, /014-skiploom, /015-jumpluff, and /016-sunkern; cross-checks https://gamevika.com/ja/ptcgp/card/a4-013-hoppip, https://gamevika.com/ja/ptcgp/card/a4-014-skiploom, https://gamevika.com/ja/ptcgp/card/a4-015-jumpluff, and https://gamevika.com/ja/ptcgp/card/a4-016-sunkern. National Pokédex numbers 187, 188, 189, and 191 are shown on the matching card database pages. Card databases are community-maintained.


## Verified Japanese detail batch — A4-017 to A4-020（2026-12-02）

- Completed four Grass-type Japanese print records: A4-017 キマワリ, A4-018 ヤンヤンマ, A4-019 メガヤンマ, and A4-020 クヌギダマ.
- Added National Pokédex numbers 192, 193, 469, and 204; corrected Weaknesses to Fire (+20), Lightning (+20), Lightning (+20), and Fire (+20); and supplied Retreat Cost 1 for each.
- Completed ソーラービーム (Grass ×2, 70), とんぼがえり (Colorless ×2, 20; switch this Pokémon with one of your Benched Pokémon), むしのさざめき (Colorless ×2, 60), and ぶつかる (Colorless ×2, 30).
- Added all four IDs to global Japanese detail coverage and field-level regressions for identity, HP, type, stage, National Pokédex number, Weakness/modifier, Retreat, attack Energy costs, damage, and exact Japanese switch effect/blank effect fields.
- Audit delta: **1,365 complete / 2,193 incomplete → 1,369 complete / 2,189 incomplete**; missing Retreat Costs **2,177 → 2,173**; attack Energy-cost gaps **2,008 → 2,004**; missing explicit attack effect fields **2,002 → 1,998**. Null Weakness fields remain **114** because all four raw records contained the +20 modifier; missing attack-list records remain **212**; total attack entries remain **3,452**; Ability gaps remain **295**; Trainer effect text remains **123 / 324 complete** with 201 gaps; missing damage notation remains **0**.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/A4-017, /A4-018, /A4-019, and /A4-020; full-field card-face references https://tcgpocket.centropkmn.com/ja_JP/a4/017-sunflora, /018-yanma, /019-yanmega, and /020-pineco; cross-checks https://gamevika.com/ja/ptcgp/card/a4-017-sunflora, https://gamevika.com/ja/ptcgp/card/a4-018-yanma, and https://gamevika.com/ja/ptcgp/card/a4-019-yanmega. National Pokédex numbers 192, 193, 469, and 204 are listed on the matching A4 card references. Card databases are community-maintained.


## Verified Japanese detail batch — A4-021 to A4-024（2026-12-02）

- Completed four Grass-type Japanese print records: A4-021 ツボツボex, A4-022 ヘラクロス, A4-023 チェリンボ, and A4-024 チェリム.
- Added National Pokédex numbers 213, 214, 420, and 421; corrected all four Weaknesses to Fire (+20); and supplied Retreat Costs 1, 2, 1, and 1.
- Completed トリプルビンタ (Grass ×1, 20×; flip three coins and deal 20 damage per heads), いってんづき (Grass ×2, 40+; add 40 damage if this Pokémon has no damage), スイーツリレー (Grass ×1, 10+; add 20 damage if one of your Pokémon used スイーツリレー during your previous turn), and タネばくだん (Colorless ×1, 40).
- Verified and regression-tested the existing A4-021 かたいこうら Ability (reduce attack damage this Pokémon receives by 20) and A4-023 はりきりフルーツ Ability (if a Pokémon Tool is attached to this Pokémon, its attacks cost one fewer Grass Energy); no duplicate Ability registry entries were added.
- Added all four IDs to global Japanese detail coverage and field-level regressions for identity, HP, type, stage, National Pokédex number, Weakness/modifier, Retreat, attack Energy costs, damage, exact Japanese effects, and both Ability registry records.
- Audit delta: **1,369 complete / 2,189 incomplete → 1,373 complete / 2,185 incomplete**; missing Retreat Costs **2,173 → 2,169**; attack Energy-cost gaps **2,004 → 2,000**; missing explicit attack effect fields **1,998 → 1,994**. Null Weakness fields remain **114**; missing attack-list records remain **212**; total attack entries remain **3,452**; Ability gaps remain **295** because both A4 Abilities were already completed in the shared registry; Trainer effect text remains **123 / 324 complete** with 201 gaps; missing damage notation remains **0**.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/A4-021, /A4-022, /A4-023, and /A4-024; full-field card-face references https://tcgpocket.centropkmn.com/ja_JP/a4/021-shuckle-ex, /022-heracross, /023-cherubi, and /024-cherrim; cross-checks https://gamevika.com/ja/ptcgp/card/a4-021-shuckle-ex, https://gamevika.com/ja/ptcgp/card/a4-022-heracross, https://gamevika.com/ja/ptcgp/card/a4-023-cherubi, and https://gamevika.com/ja/ptcgp/card/a4-024-cherrim. National Pokédex numbers 213, 214, 420, and 421 are shown on the matching card database pages. Card databases are community-maintained.


## Verified Japanese detail batch — A4-025 to A4-028（2026-12-02）

- Completed four Fire-type Japanese print records: A4-025 ロコン, A4-026 キュウコン, A4-027 ヒノアラシ, and A4-028 マグマラシ.
- Added National Pokédex numbers 37, 38, 155, and 156; corrected all four Weaknesses to Water (+20); and supplied Retreat Cost 1 for each.
- Completed ひだね (Fire ×1 + Colorless ×1, 30), しゃくねつのいぶき (Fire ×2 + Colorless ×1, 120; this Pokémon cannot attack during your next turn), ほのお (Fire ×1, 20), and かえん (Fire ×1, 30).
- Added all four IDs to global Japanese detail coverage and field-level regressions for identity, HP, type, stage, National Pokédex number, Weakness/modifier, Retreat, attack Energy costs, damage, and exact Japanese effect/blank fields. A4-026's self-attack lock text is explicitly asserted.
- Audit delta: **1,373 complete / 2,185 incomplete → 1,377 complete / 2,181 incomplete**; missing Retreat Costs **2,169 → 2,165**; attack Energy-cost gaps **2,000 → 1,996**; missing explicit attack effect fields **1,994 → 1,990**. Null Weakness fields remain **114**; missing attack-list records remain **212**; total attack entries remain **3,452**; Ability gaps remain **295**; Trainer effect text remains **123 / 324 complete** with 201 gaps; missing damage notation remains **0**.
- Sources: individual Japanese print pages https://www.pokemontcgpocket.app/ja/card/A4-025, /A4-026, /A4-027, and /A4-028; full-field card-face references https://tcgpocket.centropkmn.com/ja_JP/a4/025-vulpix, /026-ninetales, /027-cyndaquil, and /028-quilava; cross-checks https://gamevika.com/ja/ptcgp/card/a4-025-vulpix and https://gamevika.com/ja/ptcgp/card/a4-028-quilava. National Pokédex numbers 37, 38, 155, and 156 are shown on the matching A4 card references. Card databases are community-maintained.


## Verified Japanese detail batch — A4-029 to A4-032（2026-12-02）

- Completed four Fire-type Japanese print records: A4-029 バクフーン, A4-030 マグマッグ, A4-031 マグカルゴ, and A4-032 ブビィ.
- Added National Pokédex numbers 157, 218, 219, and 240. Corrected A4-029 through A4-031 to Water Weakness (+20); explicitly recorded A4-032 as having no Weakness. Supplied Retreat Costs 2, 2, 3, and 0, with the matching Colorless Energy icons.
- Completed マグマパンチ (Fire ×2, 60), ふむ (Fire ×1 + Colorless ×1, 30), ぶちまけファイヤー (Fire ×1 + Colorless ×1; effect-only attack with three random selections at 50 damage per selection), and ぽかぽかトス (zero Energy cost; attach a Fire Energy from the Energy Zone to a Benched Basic Pokémon).
- Verified the existing A4-029 バーニングブレス Japanese Ability patch and kept it single-registered. A4-031's repeated random-target attack already uses the shared battle-effect handler; this batch adds exact print-field assertions rather than a duplicate handler.
- Updated the completeness audit so an explicitly present empty Energy-cost object represents a verified zero-Energy attack, rather than being treated as missing data. Added a focused fixture regression for this case.
- Added all four print IDs to global Japanese detail coverage and field-level regressions for identity, HP, type, stage, National Pokédex number, Weakness (including the explicit no-Weakness case), Retreat, exact Energy costs, damage/effect-only attacks, and Japanese effect text.
- Audit delta: **1,377 complete / 2,181 incomplete → 1,381 complete / 2,177 incomplete**; missing Retreat Costs **2,165 → 2,161**; missing attack Energy costs **1,996 → 1,994**; missing explicit attack effect fields **1,990 → 1,988**; missing Weakness fields **114 → 113**; Pokémon records missing attack lists **212 → 210**; attack entries **3,452 → 3,454**. Ability entries missing fields remain **295**; Trainer effect text remains **123 / 324 complete** with 201 gaps; missing damage notation remains **0**.
- Sources: Japanese print pages https://www.pokemontcgpocket.app/ja/card/A4-029, /A4-030, /A4-031, and /A4-032; full-field card references https://tcgpocket.centropkmn.com/ja_JP/a4/029-typhlosion, /030-slugma, /031-magcargo, and /032-magby; cross-checks https://gamevika.com/ja/ptcgp/card/a4-029-typhlosion, https://pokemonlore.com/ja/tcg-pocket/a4-030, https://gamevika.com/ja/ptcgp/card/a4-031-magcargo, and https://pokemonlore.com/ja/tcg-pocket/a4-032. National Pokédex numbers 157, 218, 219, and 240 were cross-checked with the official Pokémon Zukan pages https://zukan.pokemon.co.jp/detail/0157, /0218, /0219, and /0240. Card databases are community-maintained; Pokémon Zukan is the official species-number reference.


## Verified Japanese detail batch — A4-033 to A4-036（2026-12-02）

- Completed four Fire-type Japanese print records: A4-033 エンテイ, A4-034 ホウオウex, A4-035 ダルマッカ, and A4-036 ヒヒダルマ.
- Added National Pokédex numbers 244, 250, 554, and 555; corrected Entei, Darumaka, and Darmanitan to Water Weakness (+20), and Ho-Oh ex to Lightning Weakness (+20); supplied Retreat Costs 2, 2, 1, and 2.
- Completed ストロングフレア (Fire ×1 + Colorless ×3, 110; on tails, randomly discard 2 Energy from this Pokémon), フェニックスターボ (Colorless ×3, 80; take one Fire, Water, and Lightning Energy from the Energy Zone and attach them among Benched Basic Pokémon), はねまわる (Fire ×1 + Colorless ×1, 30), and ヒートブラスト (Fire ×1 + Colorless ×2, 70).
- Added all four IDs to global Japanese detail coverage and field-level regression checks for identity, HP, type, stage, National Pokédex number, exact Weakness and modifier, Retreat cost and Energy icons, attack names, Energy costs, damage, and Japanese effects.
- Audit delta: **1,381 complete / 2,177 incomplete → 1,385 complete / 2,173 incomplete**; missing Retreat Costs **2,161 → 2,157**; missing attack Energy costs **1,994 → 1,990**; missing explicit attack effect fields **1,988 → 1,984**. Null Weakness fields remain **113** because these four base records already contained a non-null +20 modifier; missing attack-list records remain **210**; attack entries remain **3,454**; Ability gaps remain **295**; Trainer effect text remains **123 / 324 complete** with 201 gaps; missing damage notation remains **0**.
- Sources: Japanese print card pages https://www.pokemontcgpocket.app/ja/card/A4-033, /A4-034, /A4-035, and /A4-036; full card-face references https://tcgpocket.centropkmn.com/ja_JP/a4/033-entei, /034-ho-oh-ex, /035-darumaka, and /036-darmanitan; secondary cross-checks https://gamevika.com/ja/ptcgp/card/a4-033-entei, /a4-034-ho-oh-ex, /a4-035-darumaka, and /a4-036-darmanitan. National Pokédex numbers 244, 250, 554, and 555 were cross-checked against the official Pokémon Zukan: https://zukan.pokemon.co.jp/detail/0244, /0250, /0554, and /0555. Card databases are community-maintained; Pokémon Zukan is the official species-number reference.


## Verified Japanese detail batch — A4-037 to A4-040（2026-12-03）

- Completed four Japanese Pokémon print records: A4-037 クイタラン, A4-038 ニョロモ, A4-039 ニョロゾ, and A4-040 ニョロトノ.
- Added National Pokédex numbers 631, 60, 61, and 186. Corrected A4-037 to Water Weakness (+20), and A4-038 through A4-040 to Lightning Weakness (+20). Supplied Retreat Costs 2, 1, 1, and 1.
- Completed あぶりやき (Fire ×2, 30+; add 60 damage if the opponent's Active Pokémon is Burned), みずでっぽう (Water ×1, 20), スプラッシュ (Water ×1, 30), and ハイパーボイス (Water ×1 + Colorless ×1, 60).
- Added A4-040's previously unregistered Japanese Ability とのさまエール to both the Cloudflare ESM registry and its audit JSON mirror. Its verified text increases damage to the opponent's Active Pokémon by 40 for attacks used by the player's Pokémon evolved from ニョロゾ while ニョロトノ is on the Bench. Added a regression that checks the exact Ability text and registry synchronization.
- Added all four IDs to global Japanese detail coverage and field-level regressions for identity, HP, type, stage, National Pokédex number, exact Weakness/modifier, Retreat cost and icons, attack Energy costs, damage, and exact Japanese effects.
- Audit delta: **1,385 complete / 2,173 incomplete → 1,389 complete / 2,169 incomplete**; missing Retreat Costs **2,157 → 2,153**; missing attack Energy costs **1,990 → 1,986**; missing explicit attack effect fields **1,984 → 1,980**; Ability entries missing fields **295 → 294**. Null Weakness fields remain **113** because all four raw records already contained a non-null +20 modifier; missing attack-list records remain **210**; attack entries remain **3,454**; missing damage notation remains **0**; Trainer effect text remains **123 / 324 complete** with 201 gaps.
- Sources: Japanese print pages https://www.pokemontcgpocket.app/ja/card/A4-037, /A4-038, /A4-039, and /A4-040; full card-face references https://tcgpocket.centropkmn.com/ja_JP/a4/037-heatmor, /038-poliwag, /039-poliwhirl, and /040-politoed; cross-checks https://gamepedia.jp/pokemon-tcgp/card/9639, https://gamevika.com/ja/ptcgp/card/a4-038-poliwag, /a4-039-poliwhirl, and /a4-040-politoed. National Pokédex numbers 631, 60, 61, and 186 were cross-checked against the official Pokémon Zukan pages https://zukan.pokemon.co.jp/detail/0631, /0060, /0061, and /0186. Card databases are community-maintained; Pokémon Zukan is the official species-number reference.


## Verified Japanese detail batch — A4-041 to A4-044（2026-12-03）

- Completed four Japanese Pokémon print records: A4-041 タッツー, A4-042 シードラ, A4-043 キングドラex, and A4-044 コイキング.
- Added National Pokédex numbers 116, 117, 230, and 129. Corrected all four Weakness fields to 雷 +20 and supplied Retreat Cost 1 with one 無色 Energy icon on each print.
- Completed ひっかける (Water ×1, 30), ひれカッター (Water ×2, 50), ストームジェイル (Water ×2, 90; the affected Pokémon cannot Retreat during the opponent's next turn), and はねてかわす (Water ×1, 10; on heads, prevent all attack damage and effects to this Pokémon during the opponent's next turn).
- Added all four IDs to global Japanese detail coverage and exact-field regressions for identity, HP, type, evolution stage, National Pokédex number, Weakness/modifier, Retreat Cost/icons, attack Energy costs, damage, and exact Japanese attack effects. No Ability patch was needed for these four prints.
- Audit delta: **1,389 complete / 2,169 incomplete → 1,393 complete / 2,165 incomplete**; missing Retreat Costs **2,153 → 2,149**; missing attack Energy costs **1,986 → 1,982**; missing explicit attack effect fields **1,980 → 1,976**. Null Weakness count remains **113** because these raw records already contained a non-null +20 modifier without the elemental Weakness type; missing attack-list records remain **210**; attack entries remain **3,454**; Ability entries missing fields remain **294**; missing damage notation remains **0**; Trainer effect text remains **123 / 324 complete** with 201 gaps.
- Sources: Japanese card pages https://www.pokemontcgpocket.app/ja/card/A4-041 through /A4-044; full card-face records https://tcgpocket.centropkmn.com/ja_JP/a4/041-horsea, /042-seadra, /043-kingdra-ex, and /044-magikarp. National Pokédex numbers 116, 117, 230, and 129 were cross-checked against official Pokémon Zukan pages https://zukan.pokemon.co.jp/detail/0116, /0117, /0230, and /0129. Card databases are community-maintained; Pokémon Zukan is the official species-number reference.


## Verified Japanese detail batch — A4-045 to A4-048（2026-12-03）

- Completed four Japanese Pokémon print records: A4-045 ギャラドス, A4-046 ワニノコ, A4-047 アリゲイツ, and A4-048 オーダイル.
- Added National Pokédex numbers 130, 158, 159, and 160. Corrected all four Weakness fields to 雷 +20; supplied Retreat Costs 3, 1, 2, and 3 with matching 無色 Energy icons.
- Completed あばれスイング (Water ×2, 20+; discard any number of your Benched Water Pokémon and add 40 damage for each), スプラッシュ (Water ×1, 20), かみつく (Water ×1 + Colorless ×1, 40), and はかいのうず (Water ×2 + Colorless ×1, 90; discard a random Energy from the opponent's Active Pokémon).
- Added all four IDs to global Japanese detail coverage and exact-field regressions for identity, HP, type, evolution stage, National Pokédex number, Weakness/modifier, Retreat Cost/icons, attack Energy costs, damage, and exact Japanese attack effects. No Ability patch was needed for these four prints.
- Audit delta: **1,393 complete / 2,165 incomplete → 1,397 complete / 2,161 incomplete**; missing Retreat Costs **2,149 → 2,145**; missing attack Energy costs **1,982 → 1,978**; missing explicit attack effect fields **1,976 → 1,972**. Null Weakness count remains **113** because these raw records already contained a non-null +20 modifier without the elemental Weakness type; missing attack-list records remain **210**; attack entries remain **3,454**; Ability entries missing fields remain **294**; missing damage notation remains **0**; Trainer effect text remains **123 / 324 complete** with 201 gaps.
- Sources: Japanese print card-face references https://tcgpocket.centropkmn.com/ja_JP/a4/045-gyarados, /046-totodile, /047-croconaw, and /048-feraligatr; matching Japanese card pages https://www.pokemontcgpocket.app/ja/card/A4-045 through /A4-048. National Pokédex numbers were cross-checked against official Pokémon Zukan pages https://zukan.pokemon.co.jp/detail/0130, /0158, /0159, and /0160. Card databases are community-maintained; Pokémon Zukan is the official species-number reference.


## Verified Japanese detail batch — A4-049 to A4-052（2026-12-03）

- Completed four Water-type Japanese print records: A4-049 マリル, A4-050 マリルリ, A4-051 ウパー, and A4-052 ヌオー. Existing HP, type, and evolution-stage values were retained after matching the correct print records.
- Added National Pokédex numbers 183, 184, 194, and 195; corrected all four Weakness fields from the value-only +20 placeholder to 雷 +20; supplied Retreat Costs 1, 2, 1, and 3 with matching 無色 Energy icons.
- Completed たいあたり (Colorless ×1, 10), しっぽでたたく (Water ×1 + Colorless ×2, 60), みずかけ (Water ×1 + Colorless ×1, 30), and なみのり (Water ×2 + Colorless ×1, 80). All four printed attacks have explicit empty effect-text fields.
- Added A4-050's existing あついしぼう Ability to the Japanese detail registry with the exact printed effect: damage from attacks by Fire or Water Pokémon is reduced by 30. The existing generic Ability parser/runtime already handles the two type gates; regression tests now prove Fire/Water damage is reduced and Lightning/Psychic damage is not.
- Added all four IDs to global Japanese detail coverage and exact-field regression checks for identity, HP, type, stage, National Pokédex number, Weakness/modifier, Retreat Cost/icons, attack Energy costs, damage, and effect fields. Added a battle damage-reduction regression for A4-050; no duplicate battle handler was added.
- Audit delta: **1,397 complete / 2,161 incomplete → 1,401 complete / 2,157 incomplete**; missing Retreat Costs **2,145 → 2,141**; missing attack Energy costs **1,978 → 1,974**; missing explicit attack effect fields **1,972 → 1,968**. Null Weakness fields remain **113** because the base records already contained a non-null +20 modifier; missing attack-list records remain **210**; attack entries remain **3,454**; Ability entries missing fields **294 → 293**; missing damage notation remains **0**; Trainer effect text remains **123 / 324 complete** with 201 gaps.
- Sources: Japanese print pages https://www.pokemontcgpocket.app/ja/card/A4-049 through /A4-052; full card-face references https://tcgpocket.centropkmn.com/ja_JP/a4/049-marill, /050-azumarill, /051-wooper, and /052-quagsire. National Pokédex numbers 183, 184, 194, and 195 were cross-checked against the official Pokémon Zukan pages https://zukan.pokemon.co.jp/detail/0183, /0184, /0194, and /0195. Card databases are community-maintained; Pokémon Zukan is the official species-number reference.


## Verified Japanese detail batch — A4-053 to A4-056（2026-12-03）

- Completed four Water-type Japanese print records: A4-053 ハリーセン, A4-054 サニーゴ, A4-055 テッポウオ, and A4-056 オクタン. Existing HP, type, and evolution-stage values were retained after matching the exact A4 print.
- Added National Pokédex numbers 211, 222, 223, and 224; corrected all four Weakness fields to 雷 +20; supplied Retreat Costs 2, 1, 1, and 2 with matching 無色 Energy icons.
- Completed どくばり (Water ×1, 20; Poison the opponent's Active Pokémon), ともだちをさがす (Colorless ×1; take a random Pokémon from the deck into the hand, with no printed numeric damage), みずでっぽう (Water ×1, 20), and オクタンほう (Water ×2, 50; the affected Active Pokémon's next attack attempt requires an opponent coin flip, tails fails, and the effect does not stack and lasts until that Pokémon leaves the Active Spot).
- Added all four IDs to global Japanese detail coverage and exact-field regression checks for identity, HP, type, evolution stage, National Pokédex number, Weakness/modifier, Retreat Cost/icons, exact attack Energy costs, damage/effect-only notation, and printed Japanese effects.
- Audit delta: **1,401 complete / 2,157 incomplete → 1,405 complete / 2,153 incomplete**; missing Retreat Costs **2,141 → 2,137**; missing attack-list records **210 → 209**; attack entries **3,454 → 3,455**; missing attack Energy costs **1,974 → 1,971**; missing explicit attack effect fields **1,968 → 1,965**. Null Weakness fields remain **113**; Ability entries missing fields remain **293**; missing damage notation remains **0**; Trainer effect text remains **123 / 324 complete** with 201 gaps.
- Gameplay review: A4-053 Poison Sting and A4-054 Find a Friend map to existing generic attack handlers. A4-056 Octazooka is now parsed as `defendingAttackFailureWhileActive`; the runtime requires an opponent coin flip on every attack attempt while the affected Pokémon stays Active, preserves the effect on both heads and tails, and clears it on retreat, forced switch, Ability switch, or self-switch. The existing serialized `attackFailureOnTailsUntilTurn` field carries this state into online board snapshots. Regression coverage verifies parser output, persistent lifetime, non-stacking behavior, and all Active-exit cleanup routes.
- Sources: Japanese print card-face pages https://tcgpocket.centropkmn.com/ja_JP/a4/053-qwilfish, /054-corsola, /055-remoraid, and /056-octillery; matching Japanese print records https://www.pokemontcgpocket.app/ja/card/A4-053 through /A4-056. National Pokédex numbers were cross-checked against Pokémon Zukan pages https://zukan.pokemon.co.jp/detail/0211, /0222, /0223, and /0224. Card databases are community-maintained; Pokémon Zukan is the official species-number reference.


## Octillery A4-056 battle effect follow-up — 2026-12-03

- Implemented and regression-tested the persistent Active attack-failure effect for オクタンほう. The attack effect is applied only to the same surviving Defending Active Pokémon after damage resolution.
- The affected Pokémon's every attack attempt triggers an opponent coin flip: heads allows the attack to continue and keeps the effect; tails ends that attack and the effect remains. It does not stack and is cleared as soon as the affected Pokémon leaves the Active Spot.
- Reused the already synchronized attack-failure state field, with a persistent sentinel value of 100000; no new online payload field was required. Explicitly clear the marker on Retreat, Sabrina/forced Active switch, Ability gust/switch routes, and attacks that switch their own user.
- Added `functions/octillery-attack-failure.mjs`, registered it in the Cloudflare Pages middleware and effect-support audit, and added `tests/octillery-attack-failure-regression.js`.
- Effect audit delta: unparsed attack candidates **179 → 178**; Ability candidates remain **65**; total candidates **244 → 243**; unique candidate IDs **242 → 241**.
- Validation: [regression and both audit artifacts](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/47020987769) and [Cloudflare Pages browser smoke](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/47021084995) — **success**.


## Verified Japanese detail batch — A4-057 to A4-060（2026-12-03）

- Completed four Water-type Japanese print records: A4-057 デリバード, A4-058 マンタイン, A4-059 スイクン, and A4-060 ヘイガニ. Existing HP, type, and Basic-stage values were retained after matching the A4 print.
- Added National Pokédex numbers 225, 226, 245, and 341. Delibird's Weakness is Steel (+20), not Lightning; Mantine, Suicune, and Corphish have Lightning (+20). Supplied Retreat Costs 1, 2, 1, and 1 with matching Colorless icons.
- Completed ずっこけドロー (Water ×1, 10; draw one card), ダイビング (Water ×3 + Colorless ×1, 80; on heads, prevent attack damage and effects to Mantine during the opponent's next turn), キュアストリーム (Water ×1 + Colorless ×2, 70; reduce damage from attacks used by the affected Defending Pokémon by 20 during the opponent's next turn), and はさむ (Water ×1 + Colorless ×1, 30).
- All non-empty printed effects match existing generic attack handlers: card draw, coin-gated next-turn attack protection, and next-turn Defending attack damage reduction. No duplicate battle handler was introduced.
- Added all four IDs to global Japanese detail coverage and exact-field regression checks for identity, HP, type, stage, National Pokédex number, exact Weakness/modifier, Retreat Cost/icons, Energy costs, damage, and Japanese attack effects.
- Audit delta: **1,405 complete / 2,153 incomplete → 1,409 complete / 2,149 incomplete**; missing Retreat Costs **2,137 → 2,133**; missing attack Energy costs **1,971 → 1,967**; missing explicit attack effect fields **1,965 → 1,961**. Null Weakness fields remain **113**; Pokémon missing attack lists **209**; attack entries remain **3,455**; Ability entries missing fields remain **293**; missing damage notation remains **0**; Trainer effect text remains **123 / 324 complete** with 201 gaps.
- Sources: Japanese card records https://www.pokemontcgpocket.app/ja/card/A4-057 through /A4-060; full print card-face references https://tcgpocket.centropkmn.com/ja_JP/a4/057-delibird, /058-mantine, /059-suicune, and /060-corphish. National Pokédex numbers 225, 226, and 341 were cross-checked against official Pokémon Zukan pages https://zukan.pokemon.co.jp/detail/0225, /0226, and /0341; Suicune #245 was cross-checked with https://zukan.pokemon.co.jp/detail/0245. Card databases are community-maintained; Pokémon Zukan is the official species-number reference.


## Verified Japanese detail batch — A4-061 to A4-064（2026-12-03）

- Completed A4-061 シザリガー, A4-062 コアルヒー, A4-063 スワンナ, and A4-064 チョンチー with exact Japanese HP, type, Stage, Pokédex number, Weakness, Retreat Cost, Energy cost, damage, and attack text.
- A4-061: Water / HP100 / Stage 1 / #342 / Lightning +20 / Retreat 2 / クラブハンマー Water ×2 + Colorless ×1, 70. Added the existing あらぶるハサミ Ability: once-per-turn on evolving from hand, optionally discard one random Energy from the opponent's Active Pokémon. ESM registry and JSON audit mirror were updated together, with parser/runtime regression coverage.
- A4-062: Water / HP60 / Basic / #580 / Lightning +20 / Retreat 1 / みずかけ Colorless ×1, 10.
- A4-063: Water / HP80 / Stage 1 / #581 / Lightning +20 / Retreat 0 / フェザーサイクロン Colorless ×2, 60; move all Energy from this Pokémon to one Benched Pokémon. Added an explicit regression for the untyped all-Energy wording using the existing generic move-energy handler.
- A4-064: Lightning / HP70 / Basic / #170 / Fighting +20 / Retreat 1 / ピッカリだま Lightning ×1, 10.
- Added all four IDs to global Japanese detail coverage and exact field-level regressions, including Swanna's zero Retreat Cost and Chinchou's Fighting Weakness (not Lightning).
- Audit delta: **1,409 complete / 2,149 incomplete → 1,413 complete / 2,145 incomplete**; missing Retreat Costs **2,133 → 2,129**; attack Energy-cost gaps **1,967 → 1,963**; attack effect-field gaps **1,961 → 1,957**; Ability entries missing fields **293 → 292**. Null Weakness fields remain **113**; Pokémon with no attack list remain **209**; attack entries remain **3,455**; missing damage notation remains **0**; Trainer effect text remains **123 / 324 complete** with 201 gaps.
- Sources: Japanese print cards https://www.pokemontcgpocket.app/ja/card/A4-061 through /A4-064 and card-face records https://tcgpocket.centropkmn.com/ja_JP/a4/061-crawdaunt, /062-ducklett, /063-swanna, and /064-chinchou. Pokémon Zukan species numbers: #342, #580, #581, and #170 respectively. The card pages are community-maintained card databases; National Pokédex numbers were cross-checked against the official Pokémon Zukan.

## Time Recall — previous-evolution attacks (2026-12-03)

- Implemented the shared Time Recall Ability for Celebi prints `b3-004`, `b4b-009`, `b4b-243`, and `pb-079`.
- While a friendly Celebi with Time Recall is in play (Active or Bench), an evolved friendly Pokémon may select attacks from the exact previous-evolution card IDs recorded beneath that instance. The evolved Pokémon still pays the attack's printed Energy cost using its own attached Energy.
- Player selection, CPU attack evaluation, attack execution, and battle-log naming use the same previous-evolution source. The execution path revalidates both the friendly Time Recall Ability and the stored evolution source before resolving an attack.
- Previous attacks with incomplete Energy costs, unsupported effect text, or collection-only source records are not exposed; this prevents the new Ability from bypassing existing effect-safety gates. Their own effect handlers can be added in later batches.
- Added `functions/time-recall.mjs` and `tests/time-recall-regression.js`; connected the patch to Cloudflare Pages middleware and the effect-support audit chain. Full CI verification follows this implementation commit.


## Verified Japanese detail batch — A4-065 to A4-068（2026-12-03）

- Completed A4-065 ランターンex, A4-066 ピチュー, A4-067 メリープ, and A4-068 モココ with exact Japanese card fields.
- A4-065: Lightning / HP150 / Stage 1 / #171 / Fighting +20 / Retreat 2 / シグナルフラッシュ Lightning ×1 + Colorless ×2, 80; on heads Paralyze the opposing Active, on tails Confuse it.
- A4-066: Lightning / HP30 / Basic / #172 / no Weakness / Retreat 0 / ぱちぱちトス has no Energy cost and no numeric damage; take one Lightning Energy from the Energy Zone and attach it to one Benched Basic Pokémon. The missing attack-list entry was added explicitly without inventing damage.
- A4-067: Lightning / HP60 / Basic / #179 / Fighting +20 / Retreat 1 / バチバチ Lightning ×1, 20.
- A4-068: Lightning / HP90 / Stage 1 / #180 / Fighting +20 / Retreat 2 / エレキック Lightning ×2, 50.
- Added all four IDs to global Japanese detail coverage and field-level regressions. The existing generic attack parser already handles Lanturn's heads/tails Special Conditions and Pichu's bench Basic Energy attachment; added parser regression for the Basic-only bench target. No duplicate battle handler was introduced.
- Audit delta: **1,413 complete / 2,145 incomplete → 1,417 complete / 2,141 incomplete**; Pokémon without attack lists **209 → 208**; attack entries **3,455 → 3,456**; missing Weakness fields **113 → 112** (Pichu's printed no-Weakness is now explicit); missing Retreat Costs **2,129 → 2,125**; attack Energy-cost gaps **1,963 → 1,960**; attack effect-field gaps **1,957 → 1,954**. Ability entries missing fields remain **292**; missing damage notation remains **0**; Trainer effect text remains **123 / 324 complete** with 201 gaps.
- Sources: Japanese A4 print pages https://www.pokemontcgpocket.app/ja/card/A4-065 through /A4-068; card-face references https://tcgpocket.centropkmn.com/ja_JP/a4/065-lanturn-ex, /066-pichu, /067-mareep, and /068-flaaffy. National Pokédex numbers 171, 172, 179, and 180 were cross-checked against official Pokémon Zukan pages https://zukan.pokemon.co.jp/detail/0171, /0172, /0179, and /0180. Card database pages are community-maintained; Pokémon Zukan is the official species-number reference.

## Victory Star — coin reroll (2026-12-03)

- Implemented the shared Victini Ability for prints `b3-025`, `b4b-044`, `b4b-267`, and `pb-049`.
- After a Fire Pokémon attack flips coins, the player is offered one optional complete reroll. The reroll flips exactly the number of coins from the original attack, including attacks whose original coin process was `until tails`.
- The once-per-turn restriction is shared across every friendly Victory Star copy: using one marks all friendly copies as used. Existing `abilityUsed` state is serialized in P2P board snapshots and refreshed at the start of the owner’s next turn.
- Attack resumption reuses the final coin result and carries forward completed pre-coin checks, so existing attack-disruption coins and hand-discard attack costs are not repeated. The Victory Star patch is deliberately applied after the persistent Octillery attack-failure patch, and its regression uses the same production middleware/audit order. CPU uses the Ability only when the first result misses a high-value coin condition or triggers a tails penalty.
- Added `functions/victory-star.mjs` and `tests/victory-star-regression.js`; wired the runtime patch into Cloudflare middleware and the effect-support audit.

## Klefki — Dismantling Keys (2026-12-03)

- Implemented the shared Bench Ability for Klefki prints `B1-120`, `B1-330`, `B4b-113`, and `B4b-311`.
- While Klefki is on the Bench, the Ability is available only when the opponent's Active Pokémon has a Pokémon Tool attached. Using it discards that Tool, then discards Klefki itself; an attached Tool on Klefki also goes to its owner's discard pile. Attached Energy leaves play with Klefki.
- This is a discard effect, not a Knock Out: it awards no points and does not run the Knock Out pipeline. The same resolver handles player and CPU turns and synchronizes the P2P board state.
- Added `functions/klefki-dismantling-keys.mjs` and `tests/klefki-dismantling-keys-regression.js`; connected the runtime patch after Victory Star in Cloudflare middleware and the effect-support audit.
- Audit delta: **235 → 232** total candidates; attacks remain **178**; Abilities **57 → 54**; unique candidate card IDs **233 → 230**. All 26 gameplay shards loaded and 3,377 cards were scanned in [CI run 47025677150](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/47025677150). The Pages browser smoke also passed in [run 47025756599](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/47025756599).
- Japanese effect text and print identities were cross-checked against the B1-120, B1-330, B4b-113, and B4b-311 Japanese card pages.

## Game8 Ilima + Snorlax / Dragonite deck — 2026-12-04
- Reference build: 12 card names / 20 cards. Key prints verified against gameplay shards: Snorlax A1-211, Dratini A1-183, Dragonite A1-185, Irida/Kai A2a-072, Iono A2b-069, Giratina ex A2b-035, Oricorio (Pom-Pom) A3-066, Ilima A3-149, Rare Candy A3-144, Giant Cape A2-147, Poké Ball PA-005, and Professor's Research PA-007.
- Added a Cloudflare Pages runtime fallback correction for Giratina ex A2b-035: Psychic type, Darkness weakness, Shining High pack, Broken-Space Bellow's Energy Zone attachment and end-turn rule, and Chaotic Impact's 20 self-damage. This corrects the prior static fallback that incorrectly identified it as Dragon type and omitted both effects.
- Added a focused regression covering Giratina's printed Ability and attack, Oricorio's ex-only attack damage protection, the three required Energy types (Psychic / Water / Lightning), and the reference deck's 20-card count.
- Fixed the Ilima / Iono P2P regression test's newline delimiter so the remote-effect method extraction executes; existing Ilima / Kai / Iono and Giant Cape tests now pass.
- Existing Dragonite and Rare Candy regression checks continue to pass.
- Full regression and card-effect audit passed on main in [run 47244720499](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/47244720499). The effect audit loaded 26/26 gameplay shards and scanned 3,377 cards; remaining effect-parser candidates are provisional and require per-card runtime comparison.

## Game8 Ilima deck — public 20-card registration verified (2026-12-04)
- Corrected Japanese effect-target comparison to ignore Japanese corner quotes around card names before detecting the target player. This fixes the false conflict on Oricorio A3-066 (「このポケモンは、相手の『ポケモンex』からワザのダメージを受けない。」 versus the source gameplay text), while preserving the conflict gate for real mismatches.
- Added an exact Japanese/English Oricorio Safeguard regression: the quoted Pokémon-ex clause must match the opponent target, then the parsed passive Ability prevents attacks from Pokémon ex but does not prevent attacks from non-ex Pokémon.
- Cloudflare Pages smoke test passed against runtime commit 33c9bae67d9a81f93d664fb94f3d8acaa1812ad6 in run 47246852348 (https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/47246852348):
  - all 5 card-data sets used by the list loaded;
  - the exact 12-card / 20-card Game8 list added and saved in the real deck builder;
  - every card was non-collection-only, ownership/playability issues were zero, and the saved deck contained exactly 20 cards with each requested copy count;
  - Dragonite cold-start add, Water + Lightning dual-Energy selection, Mewtwo/Palkia pack opening and battle attack smoke checks also passed.
- The current verification panel still records separate comparison warnings for Iono A2b-069 and Rare Candy A3-144 (Trainer effect-kind / effect-quantity comparisons). They are not deck-registration blockers: both runtime handlers were recognized and both cards were included in the saved 20-card deck. Keep these verification-warning cleanups separate from the now-passing playability path.
## Ilima / Kai / Iono — regular and two-star Trainer print verification (2026-12-04)

- Audited the six exact Trainer print IDs: Iono A2b-069 / A2b-088, Kai A2a-072 / A2a-087, and Ilima A3-149 / A3-191.
- Confirmed that the existing runtime alias registry maps both prints of each Trainer to the corresponding implemented effect (`t_iono`, `t_kai`, or `t_ilima`). The Japanese print-detail overlay already supplies Ilima's exact printed effect text to both A3-149 and A3-191; Kai and Iono have their Japanese effect text in the embedded print-detail records.
- Fixed a false verification conflict for Iono: the effect comparator recognized the English base verbs “shuffle” / “put” but missed inflected forms such as “shuffles”. It now recognizes the inflected forms when comparing the Japanese “山札にもどす” effect, without relaxing the Japanese-vs-English effect checks.
- Added exact-print regression coverage for all six IDs. The tests verify the regular and two-star print aliases and compare the Japanese card effect to the corresponding English source text; all six must finish with `verified` and no effect conflicts.
- The existing Ilima / Kai / Iono runtime regression continues to cover Ilima's return-to-hand and attached-card handling, Kai's 40-damage healing on Water-Energy-bearing Pokémon, and Iono's same-count hand shuffle/redraw in both local and online play.
- Validation: full GitHub Actions regression suite passed on `main` in [run 47250889591](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/47250889591). The separate Rare Candy A3-144 effect-comparison warning recorded above remains outside this six-print Trainer cleanup.



## Japanese print-data batch — A4-069 to A4-084（2026-12-06）

- Added guarded detail patches for 16 consecutive A4 Japanese prints: デンリュウ through アンノーン.
- Confirmed each print against its matching Japanese card-face image and an independent Japanese card-reference page; completed National Pokédex number, exact Weakness (including printed no-Weakness cases), Retreat Cost/icons, attack Energy cost, damage notation, and full attack effect.
- Added exact Japanese Ability text for A4-080 トゲキッス（てんのしゅくふく）, A4-083 エーフィex（サイコヒール）, and A4-084 アンノーン（GUARD [ガード]）.
- Added `tests/card-japanese-detail-a4-069-084-regression.js`, a single 16-print field regression that checks exact IDs, Japanese names, HP/type/stage, National Pokédex numbers, Weakness, Retreat, attack name/cost/damage/effect, Ability text, and rejection of unexpected previous Weakness/Retreat values.
- The latest gameplay-support audit (run 47651331247, main commit 1b688637c704387ec2f2c4b23a9a3d766bc3af5d) classifies A4-069 through A4-083 as eligible with no parser candidates. A4-084 remains blocked by its GUARD Ability; the new Japanese text patch does not claim to implement that battle Ability.
- **This is a Japanese print-data completion batch, not 16 strict complete passes.** No strict-pass manifest entries are added here; production battle regressions and the unresolved A4-084 Ability must be reviewed separately.
- Japanese card records: https://www.pokemontcgpocket.app/ja/card/A4-069, https://www.pokemontcgpocket.app/ja/card/A4-070, https://www.pokemontcgpocket.app/ja/card/A4-071, https://www.pokemontcgpocket.app/ja/card/A4-072, https://www.pokemontcgpocket.app/ja/card/A4-073, https://www.pokemontcgpocket.app/ja/card/A4-074, https://www.pokemontcgpocket.app/ja/card/A4-075, https://www.pokemontcgpocket.app/ja/card/A4-076, https://www.pokemontcgpocket.app/ja/card/A4-077, https://www.pokemontcgpocket.app/ja/card/A4-078, https://www.pokemontcgpocket.app/ja/card/A4-079, https://www.pokemontcgpocket.app/ja/card/A4-080, https://www.pokemontcgpocket.app/ja/card/A4-081, https://www.pokemontcgpocket.app/ja/card/A4-082, https://www.pokemontcgpocket.app/ja/card/A4-083, https://www.pokemontcgpocket.app/ja/card/A4-084.
- Matching card-face image pattern: `https://game.pokemontcgpocket.app/ja/tcgp/A4/{069–084}/high.webp`.


## Japanese print-data batch — A4-085 to A4-100（2026-12-07）

- Completed one grouped 16-print Japanese detail batch: A4-085 アンノーン through A4-100 ドンファンex.
- Added guarded values for National Pokédex number, exact Weakness type and +20 modifier, Retreat Cost/icons, complete Energy cost, damage notation, and attack effect text. Each print was checked against its matching card face and an independent Japanese card-reference record.
- Added the exact Japanese Ability record for A4-085 POWER [パワー]. This is a data correction only; its conditional team damage bonus remains a gameplay-audit candidate.
- Added `tests/card-japanese-detail-a4-085-100-regression.js`, which checks all 16 exact print IDs and every patched field in one batch, including the A4-085 Ability text and rejection of unexpected prior Weakness/Retreat values.
- Updated the global Japanese detail coverage regression to require all A4-069 through A4-100 records to be complete after their guarded patches.
- Latest gameplay-support audit on the pre-batch main commit `c7ab0075e6de29a3e6aa26128b9f51ba5c7999f9` reported **14 / 16 upper-bound eligible with no parser candidates**. A4-085 remains blocked by its POWER Ability candidate; A4-086 remains blocked by its previous-turn damage condition candidate. These are implementation/test tasks, not missing text data.
- **This batch improves Japanese detail completeness by 16 prints; it does not add 16 strict complete passes.** None of the 16 are added to the three-gate manifest. Strict passes remain unchanged until their production battle effects and print-specific regressions are reviewed.
- Independent Japanese print pages: https://tcgpocket.centropkmn.com/ja_JP/a4/085-unown, https://tcgpocket.centropkmn.com/ja_JP/a4/086-wobbuffet, https://tcgpocket.centropkmn.com/ja_JP/a4/087-girafarig, https://tcgpocket.centropkmn.com/ja_JP/a4/088-snubbull, https://tcgpocket.centropkmn.com/ja_JP/a4/089-granbull, https://tcgpocket.centropkmn.com/ja_JP/a4/090-munna, https://tcgpocket.centropkmn.com/ja_JP/a4/091-musharna, https://tcgpocket.centropkmn.com/ja_JP/a4/092-onix, https://tcgpocket.centropkmn.com/ja_JP/a4/093-sudowoodo, https://tcgpocket.centropkmn.com/ja_JP/a4/094-gligar, https://tcgpocket.centropkmn.com/ja_JP/a4/095-gliscor, https://tcgpocket.centropkmn.com/ja_JP/a4/096-swinub, https://tcgpocket.centropkmn.com/ja_JP/a4/097-piloswine, https://tcgpocket.centropkmn.com/ja_JP/a4/098-mamoswine, https://tcgpocket.centropkmn.com/ja_JP/a4/099-phanpy, and https://tcgpocket.centropkmn.com/ja_JP/a4/100-donphan-ex.
- Card database/secondary references are used to cross-check the matching Japanese print face; they are not represented as official Pokémon sources.


## Japanese print-data batch — A4-101 to A4-116（2026-12-07）

- Completed a grouped 16-print Japanese detail batch: A4-101 バルキー through A4-116 マニューラ.
- Verified the National Pokédex number, exact Weakness or explicit no-Weakness state, Weakness modifier, Retreat Cost/icons, attack Energy cost, damage notation, and complete Japanese attack effect for all 16 prints.
- A4-101 バルキー is explicitly recorded with no Weakness and zero Retreat Cost based on the matching Japanese card-face record; a conflicting secondary summary was not used.
- Added the missing A4-113 ヤミカラス attack entry with its coin-based hand-to-deck effect. Added A4-112 ブラッキーex ダークチェイス to both Ability registries.
- Added `tests/card-japanese-detail-a4-101-116-regression.js` covering all 16 prints, exact fields/effects, zero-cost cases, explicit no-Weakness, Ability text, and rejection of unexpected prior values.
- Updated the global Japanese detail coverage regression and the fixed summary assertions to the post-batch counts.
- The pre-batch gameplay-support audit on `99e393e9b3d9f6af6dd153a15831016225f69d72` classified all 16 prints as upper-bound gameplay eligible with no parser candidates. This does not satisfy the strict three-gate complete-pass standard: none of the 16 was added to the reviewed manifest because card-specific production battle regressions still need review.
- **This batch adds 16 Japanese-detail-complete prints, not 16 strict complete passes.**
- Japanese print/card-face cross-checks: https://tcgpocket.centropkmn.com/ja_JP/a4/101-tyrogue, /102-hitmontop, /103-larvitar, /104-pupitar, /105-binacle, /106-barbaracle, /107-zubat, /108-golbat, /109-crobat-ex, /110-spinarak, /111-ariados, /112-umbreon-ex, /113-murkrow, /114-honchkrow, /115-sneasel, and /116-weavile. Additional card-data checks: https://www.pokemontcgpocket.app/ja/card/A4-101 through /A4-116 and GameVika records for these prints. These are community-maintained card references, not official Pokémon sources.


## Japanese print-data batch — A4-117 to A4-132（2026-12-07）

- Completed a grouped 16-print Japanese detail batch: A4-117 デルビル through A4-132 ハピナス.
- Verified National Pokédex number, exact Weakness type and +20 modifier, Retreat Cost/icons, full attack Energy cost, damage notation, and Japanese attack effect text for all 16 prints.
- Added the missing A4-120 アブソル attack `とびこえる` (30 damage plus 30 to one opposing Benched Pokémon) and A4-131 ラッキー attack `まるまる` (coin heads prevents attack damage during the opponent's next turn).
- Added A4-119 バンギラス Ability `ぶんどりエナジー` effect text to both Japanese Ability registries.
- Added `tests/card-japanese-detail-a4-117-132-regression.js` and expanded the global Japanese-detail coverage regression to check all 16 exact print IDs.
- Refreshed the fixed Japanese audit expectations: 1,481 complete / 2,077 incomplete Pokémon detail records; 2,061 missing Retreat Costs; 200 Pokémon with no attack entries; 3,464 attacks; 1,902 missing attack Energy-cost fields; 1,896 missing attack effect-text fields; 286 Ability entries still missing details.
- The pre-batch effect-support audit on `4b4e6f2a0d70b393f616e0610033c18f58d1f3fd` classified all 16 prints as upper-bound eligible with complete gameplay fields, supported attack effects/Abilities, and no parser candidates. This is not strict complete-pass certification.
- **This batch adds 16 Japanese-detail-complete prints, not 16 strict complete passes.** Per-print production runtime and battle regression review remains required; no reviewed manifest entries were added.
- References: matching Japanese print pages https://www.pokemontcgpocket.app/ja/card/A4-117 through /A4-132; Game8 card pages for Houndour, Houndoom, Absol, Forretress, Steelix, Scizor, Skarmory ex, Mawile, Klink, Klang, Klinklang, Spearow, Fearow, Chansey, and Blissey; Japanese card-face cross-checks https://tcgpocket.centropkmn.com/ja_JP/a4/117-houndour through /132-blissey. National Pokédex numbers were cross-checked against Pokémon's species records. Card databases are secondary/community references, not represented as official TCG data sources.


## Japanese print-data and strict gameplay batch — A4-133 to A4-148（2026-12-07）

- Completed a grouped 16-print Japanese data, gameplay, and battle regression review: A4-133 ガルーラ through A4-148 ドーブル.
- Verified the exact print identity, Japanese name, HP, type, stage, National Pokédex number, Weakness and +20 modifier, Retreat Cost/icons, every attack name, Energy cost, damage notation, and full Japanese effect text for all 16 prints. A4-140 ホーホー and A4-141 ヨルノズク correctly use Lightning Weakness, not Fighting Weakness.
- Completed the previously missing attacks for A4-134 イーブイ（ともだちをさがす）, A4-142 エイパム（さるまね）, and A4-145 ヒメグマ（みつをなめる）; Ability detail records for A4-136 ポリゴン2（バグしんか）and A4-140 ホーホー（ふみん）are present in both registries.
- Added tests/a4-133-to-a4-147-generic-runtime-regression.js to exercise the production effect parser and runtime handlers for conditional damage, deck search, next-turn attack cost, coin failure, temporary protection, Sleep immunity, draw-until-hand-size, Paralysis, self-healing, multi-coin damage, and Tool-conditional damage. Existing dedicated tests cover A4-136 Porygon2 evolution and A4-148 Smeargle Energy-type conversion. The Japanese detail regression checks all 16 exact IDs and all printed fields/effects.
- Added 16 reviewed per-print manifest entries with explicit coveredEffects, exact print evidence, gameplay audit evidence, and corresponding regression test files. No reprint inheritance was used for this batch.
- **Strict three-gate result: all 16 / 16 passed.** This raises the strict complete-pass count from 111 to **127 / 3,882 (3.27%)**. Per-print audit output: docs/card-battle-regression-coverage.json; main audit commit: 320eb4d737b46d976a2379843adc8a2b7922cc69; main CI run: [47824288856](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/47824288856) — **success**.
- Exact Japanese card pages and card-face images were cross-checked using secondary/community-maintained card references. These are not claimed to be official Pokémon-hosted data sources; the printed Japanese card face remains the basis for the print-text comparison.

## Strict gameplay and battle regression checkpoint — A4-149 to A4-150（2026-12-08）

- Completed the first 2 prints in the requested A4-149–A4-164 batch: A4-149 ルギアex and A4-150 バッフロン.
- A4-149: verified HP150, 無色, たね, No.0249, 雷弱点+20, にげる2, エレメンタルブラスト (炎・水・雷各1 / 180 / 炎・水・雷を各1個ずつトラッシュ). The test checks the production resolver removes exactly one of each required Energy and preserves unrelated Energy.
- A4-150: verified HP100, 無色, たね, No.0626, 闘弱点+20, にげる2, れんぞくずつき (無色3 / 70× / ウラが出るまで投げてオモテ数×70). Removed the incorrect ten-flip cutoff; regression tests cover twelve heads followed by tails and immediate tails.
- Added exact-print Japanese-detail tests, production-runtime effect tests, and the dedicated A4-150 unbounded coin-until-tails runtime patch.
- The first attempt exposed stale fixed counts in the Japanese-detail regression, Pages middleware patch-count regressions, and static Pages generator. Updated all expectations together; the complete regression suite and static Pages generation then passed.
- **Strict three-gate result: A4-149 and A4-150 both pass.** Strict complete passes increase from 127 to **129 / 3,882 (3.32%)**. Exact per-print audit: run 47959088944; Pages validation: run 47959088912; PR #31.
- This is a partial checkpoint for the requested 16-print range. **A4-151–A4-164 remain unreviewed and are not counted as complete passes.** A4-162–A4-164 were located in the expanded A4 collection data (they are absent from the core A4 gameplay shard); they need their own direct gameplay/runtime coverage rather than being auto-approved as reprints.
- Japanese print references: https://www.pokemontcgpocket.app/ja/card/A4-149 through /A4-150 and https://tcgpocket.centropkmn.com/ja_JP/a4/149-lugia-ex through /150-bouffalant. Card database references are community-maintained, not represented as official Pokémon-hosted sources.



## 128-print grouped audit checkpoint — A1-104 to A1A-019（2026-12-10）

- Audit source commit: `93737ece9f6f81ec59c4cd95ebbfb1528aefc383`. GitHub Actions Regression tests run [48440503553](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/48440503553) — **success**. The 128-print grouped audit, 49 effect-bearing attack runtime checks, 9 Ability runtime checks, full test suite, Japanese-detail audit, gameplay-effect audit, and strict three-gate audit ran in the same regression job. No one-card-at-a-time CI runs were started.
- Exact batch membership: A1-104–A1-184, A1-186–A1-204, A1-206–A1-209, A1-211–A1-215, and A1A-001–A1A-019. The frozen fixture contains exactly 128 unique print IDs; the grouped test asserts the exact ordered ID list and rejects duplicates.
- Japanese-detail gate: **128 / 128** have embedded Japanese records with all currently required fields present and no field gaps in the Japanese coverage audit. The grouped regression checks Japanese name, HP, type, evolution stage, Weakness, Retreat Cost and Retreat icons, National Pokédex number, attack/Ability counts, attack Energy costs, printed base damage, and parser mapping. The fixture includes 130 attacks and 9 Ability prints. Seven conditional damage formulas are checked with the production damage-preview method.
- Gameplay gate: **128 / 128** have per-print gameplay audit records, are upper-bound eligible, and have **0** generic effect-parser candidates. This remains an upper-bound/parser result; it is not by itself proof of correct production implementation.
- Battle runtime evidence: all **49 / 49** effect-bearing attack entries in the fixture are exercised through production `battle.attack`; all **9 / 9** Ability prints pass the grouped production Ability-runtime regression. Both grouped runtime tests passed in run `48440503553`.
- Strict certification: the strict report for this same commit classifies all 128 as `fields-complete-but-exact-print-not-reviewed`, `upper-bound-eligible-needs-runtime-confirmation`, and `test-file-reference-only-not-proof`. The frozen fixture does not retain an individual Japanese card-face/reference evidence URL for each print, and a grouped parser/runtime test does not replace the per-print reviewed manifest attestation required by the strict standard. Therefore **0 / 128** are added to `docs/card-battle-regression-coverage.json`; the strict complete-pass total remains **129 / 3,882 (3.32%)**. No eligibility or test-reference result has been promoted into a strict pass.
- Batch files: `tests/a1-a1a-128-card-batch-regression.js`, `tests/a1-a1a-coin-damage-runtime-regression.js`, `tests/a1-a1a-ability-runtime-regression.js`, and `tests/fixtures/a1-a1a-128-gameplay.json`.
- Whole-catalogue snapshot from the same strict audit: **3,882 / 3,882** catalogue prints classified; **0** unclassified; **1,497** additional prints have complete required fields but lack strict exact-print review; **2,256** are missing required print fields or still need classification; **2,353** gameplay upper-bound-eligible; **215** provisional parser candidates; **1,582** have test-file ID references (discovery hints only); **261** test files scanned; **129** reviewed manifest entries.
- Next action for these 128: attach exact Japanese print evidence per ID, verify every printed attack and Ability against that print, then review the exact production runtime paths and effect-specific tests before adding each individual manifest entry. Until then, all 128 remain pending strict certification.


## 2026-12-17 — A4B Kotone / Silver reprints certified

- A4B-332 and A4B-333 Kotone plus A4B-336 and A4B-337 Silver have passed all strict three-gate checks. The base effects are reused only after individual exact-print card-face and effect-text verification.
- The four new records increased the strict complete-pass total from **162** to **166 / 3,882 (4.28%)**. The audit confirms zero missing Japanese detail records, 161 complete Trainer effect-text records / 163 gaps, and 34 / 34 audited exact Trainer runtime print records ready.
- CI run 49978399646: full regression suite, static Pages build/patch generation, Japanese detail audit, effect support audit and strict complete-pass audit all passed.
- Next A4B priority: Erika, Giovanni, Sabrina, Iono, Leaf and Professor's Research exact prints where verified existing handlers can be reused; then new-effect groups such as Eevee Bag, Pokémon Communication, Fossil variants, Irida, Cyrus, Mars, Lusamine, Red and the unhandled Tools.
