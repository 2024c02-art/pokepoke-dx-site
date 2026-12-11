# A4 Trainer effects: 17 individual print checks

This batch covers A4-151 through A4-161 and the six separate illustration prints A4-196 through A4-201. Every print ID has its own Japanese-detail record, reference URL, runtime resolver mapping, and regression assertion. Alternate art is not accepted by card name alone.

| Print ID | Japanese card name | Runtime resolver |
|---|---|---|
| A4-151 | エレメンタルつけかえ | `t_elemental_switch` |
| A4-152 | ゼニガメじょうろ | `t_squirt_bottle` |
| A4-153 | 鋼鉄のまえかけ | `t_steel_apron` |
| A4-154 | ダークペンダント | `t_dark_pendant` |
| A4-155 | レスキュースカーフ | `t_rescue_scarf` |
| A4-156 | イツキ | `t_itsuki` |
| A4-157 | コトネ | `t_kotone` |
| A4-158 | シルバー | `t_silver` |
| A4-159 | 釣り人 | `t_fisherman` |
| A4-160 | ミカン | `t_mikan` |
| A4-161 | やまおとこ | `t_hiker` |
| A4-196 | イツキ | `t_itsuki` |
| A4-197 | コトネ | `t_kotone` |
| A4-198 | シルバー | `t_silver` |
| A4-199 | 釣り人 | `t_fisherman` |
| A4-200 | ミカン | `t_mikan` |
| A4-201 | やまおとこ | `t_hiker` |

## Effect rules implemented

- Elemental Switch moves one Fire, Water, or Lightning Energy from one Benched Pokémon to the Active Pokémon.
- Squirtle Watering Can discards one Fire Energy from the opponent's Active Pokémon.
- Steel Apron attaches only to a Metal Pokémon, removes existing Special Conditions, prevents new Special Conditions, and reduces opponent Pokémon attack damage by 10.
- Dark Pendant attaches only to a Darkness Pokémon. It triggers only when the attached Pokémon is Active and actually receives positive damage from an opponent Pokémon attack; one random opponent hand card is revealed, returned to deck, and shuffled.
- Rescue Scarf returns the Knocked Out Pokémon and its evolution stack to hand only when opponent attack damage caused the Knock Out. The Tool itself is discarded and normal Knock Out points are still awarded.
- Itsuki guarantees only the first subsequent coin flip this turn; later flips return to normal probability.
- Kotone switches a damaged Active Pokémon with a Benched Pokémon.
- Silver reveals the opponent's hand and allows one Supporter to be selected and shuffled into the opponent's deck.
- Fisherman flips three coins and randomly recovers one Water Pokémon from the discard pile per Heads.
- Mikan reduces damage from opposing Pokémon attacks by 50 for the player's Steelix and Skarmory ex during the opponent's next turn.
- Hiker inspects and reorders the top card count equal to the number of Fighting Pokémon in play.

## Print-specific evidence

Each row is anchored to its own Japanese card-page record at `https://www.pokemontcgpocket.app/ja/card/{PRINT_ID}`. The regression suite checks all 17 IDs, their names, the effect text, and their separate resolver mapping.

These card-page and independent card-list references are community lookup sources. They do not substitute for a final visual comparison against an official in-game card face. The strict audit's official-content gate must remain pending until that comparison is documented.
