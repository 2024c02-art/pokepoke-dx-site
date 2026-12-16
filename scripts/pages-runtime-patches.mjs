import { patchWeaknessPreview } from '../functions/weakness-preview.mjs';
import { patchTeamRocketBonus } from '../functions/team-rocket-bonus.mjs';
import { patchRandomActiveEvolution } from '../functions/random-active-evolution.mjs';
import { patchA4_136BuggyEvolution } from '../functions/a4-136-buggy-evolution.mjs';
import { patchA4_148SmeargleEnergyTypeChange } from '../functions/a4-148-smeargle-energy-type-change.mjs';
import { patchTargetedAttackHeal } from '../functions/targeted-attack-heal.mjs';
import { patchIgnoreActiveDefendingEffects } from '../functions/ignore-active-defending-effects.mjs';
import { patchRandomEnergyAttachment } from '../functions/random-energy-attachment.mjs';
import { patchDunsparceEvolutionEnergyDiscard } from '../functions/dunsparce-evolution-energy-discard.mjs';
import { patchRandomBothPokemon } from '../functions/random-both-pokemon.mjs';
import { patchRandomOpponentPokemonDamage } from '../functions/random-opponent-pokemon-damage.mjs';
import { patchRevealOpponentHand } from '../functions/reveal-opponent-hand.mjs';
import { patchDiscardOpponentTools } from '../functions/discard-opponent-tools.mjs';
import { patchJapaneseAbilityDetails } from '../functions/japanese-ability-details.mjs';
import { patchJapaneseCardDetailFields } from '../functions/japanese-card-detail-field-patches.mjs';
import { patchCheckupAbilityKnockout } from '../functions/checkup-ability-ko.mjs';
import { patchEnergyBlender } from '../functions/energy-blender.mjs';
import { patchMoltresInfernoDance } from '../functions/moltres-inferno-dance.mjs';
import { patchNextTurnTeamAttackBonus } from '../functions/next-turn-team-attack-bonus.mjs';
import { patchPackDataProxyRuntime } from '../functions/pack-data-proxy-runtime.mjs';
import { patchPackCatalogueRuntime } from '../functions/pack-catalogue-runtime.mjs';
import { patchPackCardIndex } from '../functions/pack-card-index.mjs';
import { patchDeckBuilderFilterCache } from '../functions/deck-builder-filter-cache.mjs';
import { patchCardPointExchangePricing } from '../functions/card-point-exchange-pricing.mjs';
import { patchAccountDataProtection } from '../functions/account-data-protection.mjs';
import { patchDeckRefreshPlayability } from '../functions/deck-refresh-playability.mjs';
import { patchCardCatalogueSetKeyNormalization } from '../functions/card-catalogue-set-key-normalization.mjs';
import { patchCelesteelaUltraThrusters } from '../functions/celesteela-ultra-thrusters.mjs';
import { patchActiveDarknessRetreatReduction } from '../functions/bombirdier-retreat-reduction.mjs';
import { patchPassionateVoice } from '../functions/passionate-voice.mjs';
import { patchPassimianOffroadPass } from '../functions/passimian-offroad-pass.mjs';
import { patchPackOpenCancellation } from '../functions/pack-open-cancellation.mjs';
import { patchPackOpeningCinematic } from '../functions/pack-opening-cinematic.mjs';
import { patchSupplementalCardDataParserBinding } from '../functions/supplemental-card-data-binding.mjs';
import { patchRareCandyCrossSetPreload } from '../functions/rare-candy-cross-set-preload.mjs';
import { patchGiratinaExCardData } from '../functions/giratina-ex-card-data.mjs';
import { patchCardVerificationPlayability } from '../functions/card-verification-playability.mjs';
import { patchSkullFossilRuntime } from '../functions/skull-fossil-runtime.mjs';
import { patchIlimaKaiIonoTrainers } from '../functions/ilima-kai-iono-trainers.mjs';
import { patchAttackEffectInitializationOrder } from '../functions/attack-effect-initialization-order.mjs';
import { patchBenchDamageFormula } from '../functions/bench-damage-formula.mjs';
import { patchBattleAttackAvailability } from '../functions/battle-attack-availability.mjs';
import { patchBattleAttackState } from '../functions/battle-attack-state.mjs';
import { patchOctilleryAttackFailure } from '../functions/octillery-attack-failure.mjs';
import { patchTimeRecallAttacks } from '../functions/time-recall.mjs';
import { patchVictoryStarReroll } from '../functions/victory-star.mjs';
import { patchKlefkiDismantlingKeys } from '../functions/klefki-dismantling-keys.mjs';
import { patchCopyOpponentActiveAttack } from '../functions/copy-opponent-active-attack.mjs';
import { patchBasicPokemonAbilitySuppression } from '../functions/basic-pokemon-ability-suppression.mjs';
import { patchTwoTypeEnergyDiscard } from '../functions/two-type-energy-discard.mjs';
import { patchA4_150UnboundedCoinUntilTails } from '../functions/a4-150-unbounded-coin-until-tails.mjs';
import { patchCoinEnergyAttachment } from '../functions/coin-energy-attachment.mjs';
import { patchMoltresThreeCoinEnergyDistribution } from '../functions/moltres-three-coin-energy-distribution.mjs';
import { patchAttackTargetChoicePrompt } from '../functions/attack-target-choice-prompt.mjs';
import { patchMatsumotoHitotoshiiCard } from '../functions/matsumoto-hitotoshii-card.mjs';
import { patchMatsumotoRaidLobby } from '../functions/matsumoto-raid-lobby.mjs';
import { patchMatsumotoRaidSoloBattle } from '../functions/matsumoto-raid-solo-battle.mjs';
import { patchMatsumotoRaidCoopBattle } from '../functions/matsumoto-raid-coop-battle.mjs';
import { patchMatsumotoRaidBerryItems } from '../functions/matsumoto-raid-berry-items.mjs';
import { patchMatsumotoRaidHostDisconnect } from '../functions/matsumoto-raid-host-disconnect.mjs';
import { patchMatsumotoRaidParticipantDisconnect } from '../functions/matsumoto-raid-player-disconnect.mjs';
import { patchHourglassPointConversion } from '../functions/hourglass-point-conversion.mjs';
import { patchMatsumotoRaidTeamBoard } from '../functions/matsumoto-raid-team-board.mjs';
import { patchMiyagawaRaidBoss } from '../functions/miyagawa-raid-boss.mjs';
import { patchBattleOpeningTurnCoinToss } from '../functions/battle-opening-turn-coin-toss.mjs';
import { patchMantykeSplashyTossRuntime } from '../functions/mantyke-splashy-toss-runtime.mjs';
import { patchA4TrainerEffects } from '../functions/a4-trainer-effects.mjs';
import { patchA4aTrainerEffects } from '../functions/a4a-trainer-effects.mjs';
import { patchSupportNavigation } from '../functions/support-navigation.mjs';

export const HTML_RUNTIME_PATCHES = [
    ['weakness preview', patchWeaknessPreview],
    ['Team Rocket bonus', patchTeamRocketBonus],
    ['random Active evolution', patchRandomActiveEvolution],
    ['A4-136 Porygon2 Buggy Evolution', patchA4_136BuggyEvolution],
    ['A4-148 Smeargle Energy type change', patchA4_148SmeargleEnergyTypeChange],
    ['targeted attack healing', patchTargetedAttackHeal],
    ['Active defending effects', patchIgnoreActiveDefendingEffects],
    ['random Energy attachment', patchRandomEnergyAttachment],
    ['Dunsparce evolution discard', patchDunsparceEvolutionEnergyDiscard],
    ['random damage to both boards', patchRandomBothPokemon],
    ['random opponent Pokémon damage across both zones', patchRandomOpponentPokemonDamage],
    ['opponent hand reveal', patchRevealOpponentHand],
    ['opponent Tool discard', patchDiscardOpponentTools],
    ['Japanese Ability details', patchJapaneseAbilityDetails],
    ['Japanese card detail fields', patchJapaneseCardDetailFields],
    ['Checkup Ability Knock Out', patchCheckupAbilityKnockout],
    ['Energy Blender', patchEnergyBlender],
    ['Moltres ex Inferno Dance', patchMoltresInfernoDance],
    ['next-turn team attack bonus', patchNextTurnTeamAttackBonus],
    ['Celesteela Ultra Thrusters', patchCelesteelaUltraThrusters],
    ['Bombirdier Retreat reduction', patchActiveDarknessRetreatReduction],
    ['Skeledirge Passionate Voice', patchPassionateVoice],
    ['Passimian Off-Road Pass', patchPassimianOffroadPass],
    ['pack card-data loader', patchPackDataProxyRuntime],
    ['pack catalogue runtime', patchPackCatalogueRuntime],
    ['cached pack-to-card index', patchPackCardIndex],
    ['card catalogue set-key normalization', patchCardCatalogueSetKeyNormalization],
    ['pack opening request cancellation', patchPackOpenCancellation],
    ['pack opening cinematic', patchPackOpeningCinematic],
    ['supplemental card data parser method binding', patchSupplementalCardDataParserBinding],
    ['Rare Candy cross-set gameplay preload', patchRareCandyCrossSetPreload],
    ['Giratina ex A2b-035 exact card gameplay data', patchGiratinaExCardData],
    ['card verification/playability separation', patchCardVerificationPlayability],
    ['Ilima, Kai, Iono and Giant Cape Trainer effects', patchIlimaKaiIonoTrainers],
    ['generic attack effect initialization order', patchAttackEffectInitializationOrder],
    ['exclusive per-Bench damage formulas', patchBenchDamageFormula],
    ['battle attack availability', patchBattleAttackAvailability],
    ['battle attack state unification', patchBattleAttackState],
    ['Octillery persistent Active attack-failure effect', patchOctilleryAttackFailure],
    ['Time Recall previous-evolution attacks', patchTimeRecallAttacks],
    ['Victory Star coin reroll', patchVictoryStarReroll],
    ['Klefki Dismantling Keys', patchKlefkiDismantlingKeys],
    ['Genome Hacking / Foul Play attack copy', patchCopyOpponentActiveAttack],
    ['Alolan Muk Basic Pokémon Ability suppression', patchBasicPokemonAbilitySuppression],
    ['two-type Energy discard', patchTwoTypeEnergyDiscard],
    ['A4-150 continuous coin-until-tails resolution', patchA4_150UnboundedCoinUntilTails],
    ['coin-gated Energy Zone attachment', patchCoinEnergyAttachment],
    ['Moltres ex three-coin Bench Energy distribution', patchMoltresThreeCoinEnergyDistribution],
    ['attack target choice prompt preservation', patchAttackTargetChoicePrompt],
    ['cached deck-builder card filtering', patchDeckBuilderFilterCache],
    ['private Matsumoto Hitoshii special card', patchMatsumotoHitotoshiiCard],
    ['Skull Fossil / Cranidos gameplay', patchSkullFossilRuntime],
    ['Matsumoto Raid lobby', patchMatsumotoRaidLobby],
    ['Matsumoto Raid solo battle', patchMatsumotoRaidSoloBattle],
    ['Matsumoto Raid co-op battle', patchMatsumotoRaidCoopBattle],
    ['Matsumoto Raid dual berry equipment', patchMatsumotoRaidBerryItems],
    ['Matsumoto Raid host disconnect recovery', patchMatsumotoRaidHostDisconnect],
    ['Matsumoto Raid participant disconnect recovery', patchMatsumotoRaidParticipantDisconnect],
    ['hourglass to pack-points conversion', patchHourglassPointConversion],
    ['Matsumoto Raid teammate board visibility', patchMatsumotoRaidTeamBoard],
    ['Miyagawa Daikou raid boss and special-condition coins', patchMiyagawaRaidBoss],
    ['CPU and raid opening coin toss', patchBattleOpeningTurnCoinToss],
    ['Mantyke Splashy Toss attack-time effect fallback', patchMantykeSplashyTossRuntime],
    ['A4 Trainer effects', patchA4TrainerEffects],
    ['A4A Trainer effects', patchA4aTrainerEffects],
    ['support navigation and unread reply badge', patchSupportNavigation],
    ['card point exchange price parity', patchCardPointExchangePricing],
    ['all-profile backup and storage failure protection', patchAccountDataProtection],
    ['deck refresh gameplay preload before battle validation', patchDeckRefreshPlayability]
  ];
