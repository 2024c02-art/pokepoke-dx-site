# Mantyke completion review — 2026-12-11

## Exact print IDs

- A4A-023 — 未知なる水域, base print.
- A4A-105 — 未知なる水域, crown alternate artwork.
- B2-210 — 夢幻パレード, shiny alternate artwork.

Each Japanese print has its own detail record. A4A-105 and B2-210 reuse gameplay only after a complete Japanese print fingerprint matches A4A-023.

## Verified Japanese fields

All three prints are recorded as タマンタ, National Pokédex No.0458, Water type, Basic, HP30, no Weakness, zero Retreat Cost, and no Ability.

The attack is ざぶざぶトス, with zero Energy cost and no printed base damage. Its complete Japanese text is:

自分のエネルギーゾーンから水エネルギーを1個出し、ベンチのたねポケモンにつける。

The card-detail pages are community-maintained references, not the official Pokémon website. The Japanese text and stats were cross-checked against the print-specific records and card-face imagery; the National Pokédex number was checked against the official Pokémon Pokédex.

## Runtime issue corrected

The production parser already recognised Splashy Toss, and the attack resolver already supported attaching Energy from the Energy Zone to a Benched Basic Pokémon. The blocker was the exact-reprint fingerprint: an explicit empty Energy-cost object was rejected as if the cost field were missing.

The fingerprint now treats an explicit empty object as a complete zero-Energy cost, while a missing or invalid cost field is still rejected. A4A-105 and B2-210 can reuse the A4A-023 gameplay only after the full print fingerprint matches.

## Regression coverage

The new Japanese-detail test checks the three exact print IDs independently, confirms the Japanese field-completeness audit, validates zero-cost fingerprinting, rejects a missing cost or changed effect, and tests the reprint-inheritance helper.

The production-runtime test exercises the production parser, attack-availability gate, own-Bench Basic-only target selector, player target-choice continuation, and Energy Zone attachment resolver. It covers player and CPU paths, any Basic type, evolved-target exclusion, missing Water Energy, and an empty eligible-target list.

## References

- A4a-023: https://www.pokemontcgpocket.app/ja/card/A4a-023
- A4a-105: https://www.pokemontcgpocket.app/ja/card/A4a-105
- B2-210: https://pokemontcgpocket.app/ja/card/B2-210
- Japanese reference: https://game8.jp/pokemon-tcg-pocket/713427
- Alternate print reference: https://game8.jp/pokemon-tcg-pocket/713543
- Official National Pokédex: https://zukan.pokemon.co.jp/detail/0458
- In-game card-face asset references:
  - https://game.pokemontcgpocket.app/ja/tcgp/A4a/023/high.webp
  - https://game.pokemontcgpocket.app/ja/tcgp/A4a/105/high.webp
  - https://game.pokemontcgpocket.app/ja/tcgp/B2/210/high.webp

A strict complete-pass count will only be accepted after all cited tests and the full suite pass in the same CI run.
