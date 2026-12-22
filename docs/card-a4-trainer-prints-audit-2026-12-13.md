# A4 Trainer print audit — 2026-12-13

## Scope

This review covers the 11 Trainer prints A4-151–A4-161 and the six alternate-art prints A4-196–A4-201. Each print remains a separate catalogue identity.

The Japanese effect transcription has been added to `functions/japanese-card-detail-field-patches.mjs`. The new regression test is `tests/card-japanese-detail-a4-trainers-regression.js`.

## Evidence policy

The card detail pages at `pokemontcgpocket.app` explicitly identify themselves as a community-maintained card database, not an official Pokémon source. Their transcriptions were used as a cross-check, not described as official evidence.

### Card-face image inspection

- **Japanese game-host card faces opened and read directly (9/17):** A4-151, A4-153, A4-154, A4-155, A4-156, A4-157, A4-160, A4-161, and A4-196. These resolve through the game's `game.pokemontcgpocket.app/ja/tcgp/A4/{number}/high.webp` image path.
- **Secondary exact-print images opened (8/17):** A4-152 (Gamepedia card-face mirror), A4-158 and A4-159 (Limitless English card-face images), A4-197 (Famitsu card image), and A4-198–A4-201 (Limitless English card-face images). These support artwork / print-identity and effect-family cross-checks; they are not counted as Japanese official card-face image verification.
- All 17 print IDs have a matching card image inspected, but only 9/17 have a directly inspected Japanese game-host card face. For the other prints, Japanese effect transcription is cross-checked against print-specific community database records; that is not an official Pokémon-hosted Japanese text source.
- A4-152's visible printed text says 炎エネルギー. An image-search caption incorrectly described 水エネルギー; the card-face text and Japanese card record were followed instead.
- A4-158 and A4-159 use print-specific Japanese record text plus exact-print English card images; the Japanese game-host image endpoint was not accessible during this audit. A4-197–A4-201 have their own exact-print image references; their text is cross-checked by print-specific Japanese records and the base/alternate pairing.

## Per-print transcription

| Print ID | Japanese name | Kind | Japanese effect text recorded |
|---|---|---|---|
| A4-151 | エレメンタルつけかえ | グッズ | 自分のベンチポケモンから炎または水または雷エネルギーを1個選び、バトルポケモンにつけ替える。 |
| A4-152 | ゼニガメじょうろ | グッズ | 相手のバトルポケモンから炎エネルギーを1個トラッシュ。 |
| A4-153 | 鋼鉄のまえかけ | ポケモンのどうぐ | このカードをつけている鋼ポケモンが、相手のポケモンから受けるワザのダメージを-10し、特殊状態にならず、受けている特殊状態は、すべて回復。 |
| A4-154 | ダークペンダント | ポケモンのどうぐ | このカードをつけている悪ポケモンが、バトル場で相手のポケモンからワザのダメージを受けたとき、相手の手札をランダムに1枚、オモテを見て、相手の山札にもどす。 |
| A4-155 | レスキュースカーフ | ポケモンのどうぐ | このカードをつけているポケモンが、相手のポケモンからワザのダメージを受けてきぜつしたとき、トラッシュせず、手札にもどす。 |
| A4-156 | イツキ | サポート | この番、このカードを使ったあとに、ワザ・特性・トレーナーズの効果で自分が次に投げるコインは、最初の1回だけ、必ずオモテになる。 |
| A4-157 | コトネ | サポート | ダメージを受けている自分のバトルポケモンを、ベンチポケモンと入れ替える。 |
| A4-158 | シルバー | サポート | 相手の手札のオモテをすべて見て、その中からサポートを1枚選び、山札にもどす。 |
| A4-159 | 釣り人 | サポート | コインを3回投げ、オモテの数ぶん、自分のトラッシュから水ポケモンがランダムに選ばれ、そのカードを手札に加える。 |
| A4-160 | ミカン | サポート | 次の相手の番、自分の「ハガネール」「エアームドex」全員が、相手のポケモンから受けるワザのダメージを-50する。 |
| A4-161 | やまおとこ | サポート | 自分の場の闘ポケモンの数ぶん、自分の山札を上から見て、好きな順番に入れ替えて、山札の上にもどす。 |
| A4-196 | イツキ | サポート | A4-156 と同じ効果文を印刷。 |
| A4-197 | コトネ | サポート | A4-157 と同じ効果文を印刷。 |
| A4-198 | シルバー | サポート | A4-158 と同じ効果文を印刷。 |
| A4-199 | 釣り人 | サポート | A4-159 と同じ効果文を印刷。 |
| A4-200 | ミカン | サポート | A4-160 と同じ効果文を印刷。 |
| A4-201 | やまおとこ | サポート | A4-161 と同じ効果文を印刷。 |

## Exact-print references

The community-maintained Japanese record URLs are retained per print ID in the embedded detail data:

- A4-151–A4-161: `https://www.pokemontcgpocket.app/ja/card/A4-{151..161}`
- A4-196–A4-201: `https://www.pokemontcgpocket.app/ja/card/A4-{196..201}`

The card-face image URLs used for manual visual checks follow the game-asset pattern:

- `https://game.pokemontcgpocket.app/ja/tcgp/A4/151/high.webp`
- A4-152 card-face mirror: `https://tfi.gamepedia.jp/image/w%3D1200%2Ch%3D630%2Cfit%3Dpad%2Cf%3Dwebp/images.gamepedia.jp/pokemon/pokeca/cards/png/%E3%82%BC%E3%83%8B%E3%82%AC%E3%83%A1%E3%81%98%E3%82%87%E3%81%86%E3%82%8D_1.png`
- A4-197 Famitsu card image: `https://cimg.kgl-systems.io/camion/files/famitsu/48504/ae676170f8aaf555d9cf94c38eb01fc18.png?x=767`
- A4-158 English exact-print face: `https://limitlesstcg.nyc3.cdn.digitaloceanspaces.com/pocket/A4/A4_158_EN.webp`
- A4-159 English exact-print face: `https://limitlesstcg.nyc3.cdn.digitaloceanspaces.com/pocket/A4/A4_159_EN.webp`
- A4-198 English alternate-art face: `https://limitlesstcg.nyc3.cdn.digitaloceanspaces.com/pocket/A4/A4_198_EN.webp`
- A4-199 English alternate-art face: `https://limitlesstcg.nyc3.cdn.digitaloceanspaces.com/pocket/A4/A4_199_EN.webp`
- A4-200 English alternate-art face: `https://limitlesstcg.nyc3.cdn.digitaloceanspaces.com/pocket/A4/A4_200_EN.webp`
- A4-201 English alternate-art face: `https://limitlesstcg.nyc3.cdn.digitaloceanspaces.com/pocket/A4/A4_201_EN.webp`
- `https://game.pokemontcgpocket.app/ja/tcgp/A4/153/high.webp`
- `https://game.pokemontcgpocket.app/ja/tcgp/A4/154/high.webp`
- `https://game.pokemontcgpocket.app/ja/tcgp/A4/155/high.webp`
- `https://game.pokemontcgpocket.app/ja/tcgp/A4/156/high.webp`
- `https://game.pokemontcgpocket.app/ja/tcgp/A4/157/high.webp`
- `https://game.pokemontcgpocket.app/ja/tcgp/A4/160/high.webp`
- `https://game.pokemontcgpocket.app/ja/tcgp/A4/161/high.webp`
- `https://game.pokemontcgpocket.app/ja/tcgp/A4/196/high.webp`

## Effect-family implementation requirements

The transcription must not be treated as proof that the production battle runtime implements the effect. The required behavior still needs card-specific runtime coverage:

1. **エレメンタルつけかえ** — choose one of the user's Benched Pokémon with a Fire, Water, or Lightning Energy and move exactly one such Energy to the user's Active Pokémon.
2. **ゼニガメじょうろ** — discard one Fire Energy attached to the opponent's Active Pokémon; do not discard a different Energy type.
3. **鋼鉄のまえかけ** — on the attached Metal Pokémon, reduce incoming attack damage by 10, prevent Special Conditions, and clear existing Special Conditions.
4. **ダークペンダント** — only when the attached Darkness Pokémon is Active and receives attack damage, reveal and randomly select one card from the attacker-side hand, then shuffle that card into that side's deck.
5. **レスキュースカーフ** — trigger only when the attached Pokémon is Knocked Out by attack damage from an opponent's Pokémon; implement the exact return-to-hand handling of the Pokémon and its attached/evolution cards.
6. **イツキ** — the next coin flipped by the user this turn after playing this Supporter is heads once, regardless of whether the flip comes from an attack, Ability, or Trainer effect.
7. **コトネ** — switch the user's damaged Active Pokémon with a Benched Pokémon without performing a Retreat.
8. **シルバー** — reveal the opponent's full hand, let the player select one Supporter, and shuffle the chosen Supporter into the opponent's deck.
9. **釣り人** — flip three coins, then randomly recover up to the number of heads in Water Pokémon from the user's discard pile.
10. **ミカン** — during the opponent's next turn, reduce attack damage to the user's Steelix and Skarmory ex by 50; expire after that turn.
11. **やまおとこ** — count the user's Fighting Pokémon in play, inspect that many cards from the top of the user's deck, and return those cards in the chosen order.

The six alternate prints must each be exercised through their own print ID. A shared card name or matching transcription is not an automatic gameplay pass.

## Strict complete-pass status

- Japanese effect-text fields have been populated for **17 / 17** print IDs.
- After this batch, the Japanese detail audit reports **144 / 324** Trainer prints with effect text complete (up from 127), and **180 / 324** effect-text gaps (down from 197). This is a text-field completeness metric only.
- Matching exact-print card images inspected: **17 / 17**. Directly readable Japanese game-host card faces: **9 / 17**; secondary image cross-checks: **8 / 17**.
- Gameplay implementation gate: **pending for all 17** in this batch. The new Japanese-detail regression does not prove battle-runtime effect handling.
- Reviewed per-print battle regression gate: **pending for all 17** in this batch.
- Strict complete passes added by this audit: **0**. No entries were added to `docs/card-battle-regression-coverage.json`.
- Regression / Japanese detail audit / effect-support audit / strict audit: [GitHub Actions run 49086501713](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/49086501713), commit `b42bd0da67fa8ecc2716e9a33352414a9793f79a` — **success**. The audit reports 3,882 catalogue prints and 132 strict complete passes overall; none of the 17 prints in this batch is newly certified.
- Cloudflare Pages static HTML validation: [run 49086501687](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/49086501687) — **success**.

Do not add these 17 IDs to `docs/card-battle-regression-coverage.json` until exact-print verification, production runtime behavior, and print-specific battle regression all pass on the same audited commit.


## Strict three-gate certification continuation — A4 Trainers and alternate prints (2026-12-17)

- Reviewed the remaining eight A4 Trainer prints individually: **A4-152, A4-158, A4-159, A4-197, A4-198, A4-199, A4-200, and A4-201**. For each print, the Japanese card-face image was opened and checked against its exact print number, name, type/rarity marking, and printed effect text. The face-image URLs and independent Japanese card-record URLs are stored in the corresponding per-print entries in `docs/card-battle-regression-coverage.json`.
- The eight exact-print text records were already complete in the Japanese field registry. The latest strict audit before this attestation reported no Japanese field gaps for any of the eight.
- The production effect audit on main commit `4c20fcf1094e2c513d8593a0630a64d467790204` (Regression run [49797010047](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/49797010047)) reports all 17 A4 Trainer print mappings as `runtimeReady=true`, with no missing required handlers. The production runtime implementations are in `functions/a4-trainer-effects.mjs`.
- `tests/a4-trainer-effects-runtime-regression.js` has exact print-ID dispatch cases for all 17 A4 prints, including these eight; the same test exercises the actual production handlers for Squirtle Sprinkler, Silver, Fisherman, Kotone, Mikan, and Mountain Man. The Japanese detail regression covers the matching per-print text records.
- Added individual manifest attestations and evidence records for the eight reviewed prints. The six alternate prints (A4-197–A4-201, except A4-196 which was certified earlier) are treated as distinct print IDs; matching base-card effects are not used as a substitute for checking their own Japanese card face and dispatch mapping.
- Sources for these card-face checks are community-maintained card databases/mirrors. They are not described as official Pokémon-hosted pages; the visual checks are of the reproduced Japanese card faces themselves.
- The new manifest entries must be confirmed by the pull-request and post-merge strict three-gate audits before the public total is advanced.


## Strict three-gate certification continuation — A4a Trainer prints (2026-12-17)

- Individually reviewed all eight A4a Trainer prints: **A4a-067, A4a-068, A4a-069, A4a-070, A4a-071, A4a-083, A4a-084, and A4a-085**. Each Japanese card face was opened and checked for card name, print number from its matching card page, Trainer subtype/rarity, and printed effect. The exact image URLs, Japanese card pages, and independent Japanese guide pages are recorded per print in `docs/card-battle-regression-coverage.json`.
- The three alternate prints are treated separately: A4a-083 (アカネ) maps to the Akane effect, A4a-084 (旅の行商人) maps to Traveling Merchant, and A4a-085 (マツバ) maps to Morty. Each alternate has its own image and its own exact print-ID `execTrainer` dispatch assertion; only the handler implementation is shared with its base print.
- The Japanese detail field registry contains all eight per-print Japanese names, Trainer classifications, and complete card-effect text. The production regression now asserts the complete expected Japanese effect text for each exact A4a print ID, in addition to existing base/alternate text equality assertions.
- The production runtime implementations are in `functions/a4a-trainer-effects.mjs`; Memory Light uses the shared Time Recall engine in `functions/time-recall.mjs`. The print-to-effect registry is defined in `functions/card-verification-playability.mjs` and the eight exact print IDs are exercised through `tests/a4-trainer-effects-runtime-regression.js`.
- The production card-effect audit has been extended to emit per-print rows for all eight A4a Trainers, including exact mapping, required handlers, alternate relationships, and direct-dispatch checks. This was missing from the previous audit despite the handlers and test cases already existing.
- Image and card-page hosting are community-maintained mirrors/guides, not official Pokémon-hosted endpoints. The card faces themselves are reproductions of printed Japanese cards; source provenance is explicitly recorded per print and is not represented as an official server source.
- These eight manifest attestations are pending same-commit CI: all 281 regression tests, card-effect audit, Japanese card detail audit, and strict three-gate audit must pass before the overall complete-pass total is advanced.


## A4B Trainer exact-print continuation — Elemental Switch and Rare Candy (2026-12-17)

- Individually opened the Japanese A4B card faces for **A4b-310**, **A4b-311**, **A4b-314**, **A4b-315**, and **A4b-379**. The exact print IDs, Japanese names, Trainer/Goods classification, printed effects, and illustrator credit were checked from each print's own card face; the card pages and individual image URLs are recorded in the coverage manifest.
- A4b-310 and A4b-311 are separately mapped to the existing Elemental Switch resolver. Their own Japanese detail text is recorded per print, and `tests/a4-trainer-effects-runtime-regression.js` exercises both exact IDs through production `execTrainer` dispatch.
- A4b-314, A4b-315, and the Crown Rare A4b-379 are each mapped to the existing Rare Candy resolver. The regression covers print-ID recognition and production target-selector opening; the existing Rare Candy resolver retains the timing and matching evolution-line rules.
- The image service and Japanese detail pages are community-maintained game-card mirrors. The full card-face assets were inspected, but the metadata pages are not represented as official Pokémon-hosted sources. Per-print source notes preserve that provenance.
- These five entries are submitted to the strict three-gate audit. They count as complete only when same-commit CI confirms Japanese detail coverage, exact Trainer runtime mapping, and the referenced regression tests.


## A4B Kotone / Silver exact Supporter prints — certified (2026-12-17)

- **A4B-332 / A4B-333 コトネ**: each print's card face, Japanese name, Supporter subtype and wording were checked independently. Both print IDs are mapped to the existing A4 Kotone handler because the printed effect matches A4-157.
- **A4B-336 / A4B-337 シルバー**: each print's card face, Japanese name, Supporter subtype and wording were checked independently. Both print IDs are mapped to the existing A4 Silver handler because the printed effect matches A4-158.
- All four exact IDs pass production execTrainer dispatch tests and their Japanese print-specific effect text is compared directly with its base print. Existing Kotone Active/Bench replacement and Silver opponent-hand Supporter selection/deck-return resolver regressions remain in the suite.
- Same-commit CI run **49978399646** passed all 282 scanned test files, static HTML generation, Japanese card-detail audit, card-effect support audit, and strict three-gate audit. The four manifest records each passed all three strict gates.
- Strict complete-pass total after this batch: **166 / 3,882 (4.28%)**. Japanese Trainer effect-text field coverage: **161 complete / 163 gaps**. Exact A4/A4A/A4B Trainer runtime audit: **34 / 34 ready**.
- Source pages and images are community-maintained game-card mirrors; they are retained as per-print evidence but are not described as official Pokémon-hosted endpoints.


## A4B Sabrina exact Supporter prints — 2026-12-17

- Individually opened the Japanese game-hosted card faces for **A4b-338** and **A4b-339**. Both show ナツメ, Supporter, illustrator Yuu Nishida, and the printed instruction: 「相手のバトルポケモンをベンチポケモンと入れ替える。[バトル場に出すポケモンは相手が選ぶ。]」. A4b-339 is the parallel-foil print; it has its own image URL and card record.
- Cross-referenced the exact-print Japanese records for A4b-338 and A4b-339, and confirmed that both are Sabrina/Natsume versions of the existing A1-225/A1-272 Supporter effect. The two A4B IDs are separate catalogue print identities and are not combined for certification.
- Both exact IDs map to the existing production `t_sabrina` handler in `functions/card-verification-playability.mjs`; no new gameplay implementation was necessary. The existing `execTrainer` branch lets the opponent choose their own new Active Pokémon, using `chooseOwnActiveIndex` against CPU and a `REMOTE_EFFECT: sabrina` handoff online. `resolveSabrina` performs the Active/Bench swap and clears the old Active's special condition.
- Added exact print-ID dispatch cases for both A4B records, a direct regression for the real `resolveSabrina` method, and a P2P handoff check for each exact print. The per-print manifest entries preserve the individual card-face image, exact Japanese record page, independent Japanese cross-reference and provenance note.
- Provenance: the Japanese record pages are community-maintained card databases. The game-hosted card-face images were inspected directly; the text-record pages are not described as official Pokémon-hosted metadata sources.
- Both prints are proposed for strict three-gate certification only after the same-commit regression suite, Japanese detail audit, effect-support audit, and strict complete-pass audit succeed.

## A4B Iono / ナンジャモ exact Supporter prints — certified (2026-12-17)

- **A4b-340 and A4b-341 ナンジャモ** are recorded as separate physical print IDs. Their Japanese card records were checked individually for collector number, card name, Supporter subtype, complete printed effect, and illustrator credit (saino misaki). Each print's distinct game-hosted card-face asset URL, Japanese record page, and independent Japanese cross-reference are retained in `docs/card-battle-regression-coverage.json`.
- The printed effect is: each player returns all cards in their own hand to their deck, then draws the same number of cards they returned. Both exact print IDs use the existing production `t_iono` handler in `functions/ilima-kai-iono-trainers.mjs`; the individual mappings are present in `functions/card-verification-playability.mjs`.
- `tests/a4-trainer-effects-runtime-regression.js` dispatches each exact print ID through the production `execTrainer` path and checks the local two-board hand return and equal-count redraw. `tests/ilima-kai-iono-trainers-regression.js` verifies each exact print maps to `t_iono`, uses the online remote-effect handoff, redraws the local hand, and does not inspect or mutate the opponent's private hand. The receiver-side private-hand redraw and board acknowledgement are also covered.
- The strict runtime audit in `scripts/audit-card-effect-support.js` now includes both exact IDs, the `t_iono` handlers, and the Iono runtime marker. This raised the A4/A4A/A4B exact Trainer runtime mapping audit from 36/36 to **38/38**.
- Same-commit CI run **50044311738** passed all regression tests, static Pages HTML generation, Japanese card-detail coverage, effect-support audit, and strict three-gate certification. Cloudflare Pages validation run **50044311804** also succeeded. The strict audit independently records both A4B prints as complete passes.
- Strict complete-pass total after this batch: **170 / 3,882 (4.38%)**. The Japanese Trainer effect-text field audit remains **163 complete / 161 gaps out of 324 Trainer print records**; this field-coverage metric is separate from the strict three-gate complete-pass total.
- Provenance: the Japanese card-record and independent guide pages are community-maintained databases, not official Pokémon-hosted metadata endpoints. The per-print game-hosted card-face asset URLs are preserved as distinct evidence; the metadata pages are not represented as official Pokémon sources.

## A4B Kai / カイ exact Supporter prints — certified (2026-12-22)

- **A4b-330 and A4b-331 カイ** were checked as separate physical prints. Each print's card face and individual Japanese card record confirm its own collector number, Supporter subtype, illustrator Atsushi Furusawa, and the effect: 「水エネルギーがついている自分のポケモン全員のHPを40回復。」 The distinct game-hosted card-face asset URLs and separate Japanese-language card references are retained in the manifest.
- The two A4B prints carry the same effect as A2a-072 / A2a-087. Both exact IDs are mapped independently to the existing production `t_kai` effect in `functions/card-verification-playability.mjs`; no duplicate or guessed gameplay resolver was introduced.
- The production `execTrainer` regression exercises each exact physical print. It verifies that the Active and Benched Pokémon with attached Water Energy each recover 40 HP, healing does not exceed maximum HP, Pokémon without Water Energy remain unchanged, the Supporter allowance is consumed, and the exact print ID is placed in the discard pile.
- `tests/card-japanese-detail-a4b-trainers-regression.js` verifies the Japanese card name, Supporter subtype, effect text, distinct card-face URL and individual Japanese reference for both prints. The strict effect-support audit also checks both exact print-to-handler mappings.
- Same-commit CI run **50957274877** passed the full regression suite, static HTML generation, Japanese card-detail audit, effect-support audit, and strict three-gate complete-pass audit. The A4/A4A/A4B exact Trainer runtime audit is now **42 / 42 ready**.
- Strict complete-pass total after this batch: **174 / 3,882 (4.48%)**. Japanese Trainer effect-text coverage is **167 complete / 157 gaps out of 324 Trainer print records**. These are separate measures: full strict certification still requires all three audit gates for each print.
- Provenance: the per-print Japanese card-record and independent reference pages are community-maintained card databases, not official Pokémon-hosted metadata endpoints. Each distinct game-hosted card-face asset URL is preserved separately in the evidence manifest.

## A4B Mars / マーズ exact Supporter prints — audited (2026-12-23)

- **A4b-344 and A4b-345 マーズ** were checked as separate physical prints. Each has its own collector number, game-hosted card-face image URL, Japanese card-record URL and independent Japanese-language reference. Both are Supporter prints with the same effect as A2-155 / A2-195: 「相手の手札をすべて山札にもどす。相手は相手自身の勝つために必要な残りポイントの数ぶん、山札を引く。」
- The two A4B IDs map independently to the production `t_a4_mars` handler. It shuffles the opponent's full hand into their deck, then draws `max(0, 3 - opponent.points)` cards. In online play, the receiving client performs the shuffle and draw on its own private hand using its own points; the sender does not inspect or mutate that hand.
- Regression coverage checks both exact IDs at 0, 1, 2 and 3 opponent points, shuffled-hand order, deck exhaustion, CPU use, Supporter consumption, exact-print discard, and the online remote-effect acknowledgement.
- Provenance: the card-face asset is game-hosted, while the per-print Japanese record and independent reference pages are community-maintained card databases, not official Pokémon-hosted metadata endpoints. These sources are not described as official metadata.

