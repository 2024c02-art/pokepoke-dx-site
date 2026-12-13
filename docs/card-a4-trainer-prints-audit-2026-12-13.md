# A4 Trainer print audit — 2026-12-13

## Scope

This review covers the 11 Trainer prints A4-151–A4-161 and the six alternate-art prints A4-196–A4-201. Each print remains a separate catalogue identity.

The Japanese effect transcription has been added to `functions/japanese-card-detail-field-patches.mjs`. The new regression test is `tests/card-japanese-detail-a4-trainers-regression.js`.

## Evidence policy

The card detail pages at `pokemontcgpocket.app` explicitly identify themselves as a community-maintained card database, not an official Pokémon source. Their transcriptions were used as a cross-check, not described as official evidence.

The card-face images linked from those pages resolve to the game's card-art host, `game.pokemontcgpocket.app/ja/tcgp/A4/{collector-number}/high.webp`. The following card faces were opened and visually checked in this review:

- A4-151, A4-152 (card-face mirror), A4-153, A4-154, A4-155, A4-156, A4-157, A4-160, A4-161, A4-196, and A4-197 (Famitsu card image).

Direct visual inspection was not completed for A4-158, A4-159, A4-198, A4-199, A4-200, and A4-201. Their text transcriptions agree with the corresponding Japanese record pages, but they remain pending a direct exact-print image check. For A4-152, the card-face image itself says 炎エネルギー; an image-search caption described 水エネルギー, which was rejected because it conflicts with the visible printed text. The alternate-print text matches also remain provisional until each distinct alternate-art image has been checked directly.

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
- Base-print card-face visual checks: **9 / 11**; alternate-print image checks: **2 / 6** (A4-196 via the game asset host and A4-197 via a Famitsu card image), for **11 / 17 overall**.
- Alternate-print direct visual checks still pending: **A4-197–A4-201**.
- Gameplay implementation gate: **pending for all 17** in this batch.
- Reviewed per-print battle regression gate: **pending for all 17** in this batch.
- Strict complete passes added by this audit: **0**.

Do not add these 17 IDs to `docs/card-battle-regression-coverage.json` until exact-print verification, production runtime behavior, and print-specific battle regression all pass on the same audited commit.
