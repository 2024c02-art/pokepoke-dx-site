const ABILITY_TYPE_ANCHOR = "        const typeOf=code=>this.energyMap[String(code||'').toUpperCase()]||({grass:'Grass',fire:'Fire',water:'Water',lightning:'Lightning',psychic:'Psychic',fighting:'Fighting',darkness:'Darkness',metal:'Metal',colorless:'Colorless'})[String(code||'').toLowerCase()]||null;";
const ABILITY_TYPE_INSERT = "        if((m=t.match(/^Once during your turn, you may discard (?:1|a) \\[([A-Za-z]+)\\] Energy from this (?:Pokémon|Pokemon) in order to use this Ability\\. During this turn, attacks used by your \\[([A-Za-z]+)\\] (?:Pokémon|Pokemon) do \\+(\\d+) damage to your opponent's Active (?:Pokémon|Pokemon)$/i)))return {action:'passionateVoice',energyType:typeOf(m[1]),targetPokemonType:typeOf(m[2]),damageBonus:Number(m[3])};\n";
const OWN_ENEMY_ANCHOR = "        const own=[...(board.active?[{z:'active',i:0,inst:board.active}]:[]),...board.bench.map((p,index)=>({z:'bench',i:index,inst:p}))],enemy=[...(opp.active?[{z:'active',i:0,inst:opp.active}]:[]),...opp.bench.map((p,index)=>({z:'bench',i:index,inst:p}))];";
const CPU_GUARD_INSERT = [
  "        if(ge.action==='passionateVoice'&&side==='opp'){",
  "          const active=board.active,activeCard=active&&CARD_MAP[active.cardId];",
  "          if(!active||activeCard?.type!==ge.targetPokemonType)return false;",
  "          const remainingEnergies=[...(active.energies||[])];",
  "          if(active===inst){const energyIndex=remainingEnergies.indexOf(ge.energyType);if(energyIndex<0)return false;remainingEnergies.splice(energyIndex,1);}",
  "          const simulatedActive={...active,energies:remainingEnergies};",
  "          if(!(activeCard.attacks||[]).some(attack=>Number(attack.damage||0)>0&&this.canPay(simulatedActive,attack.cost||[])))return false;",
  "        }",
  ""
].join("\n");
const STATUS_BRANCH_ANCHOR = "        else if(ge.action==='applyOpponentStatus'||ge.action==='applyOpponentStatusIfHeads'){";
const PASSIONATE_BRANCH_INSERT = [
  "        else if(ge.action==='passionateVoice'){",
  "          const energyIndex=inst.energies.indexOf(ge.energyType);",
  "          if(energyIndex<0){if(side==='player')ui.toast('この特性を使うには、このポケモンに炎エネルギーが必要です');return false;}",
  "          inst.energies.splice(energyIndex,1);",
  "          const bonus=Math.max(0,Number(ge.damageBonus)||50);",
  "          board.fireAttackDamageBonus=Math.min(500,Math.max(0,Number(board.fireAttackDamageBonus)||0)+bonus);",
  "          this.log(ability.name+'！この番、自分の炎ポケモンのワザが相手のバトルポケモンに与えるダメージ＋'+bonus+'！');",
  "        }",
].join("\n");
const WEAKNESS_ANCHOR = "        const weaknessResult=ignoreDefendingActiveEffects";
const DAMAGE_INSERT = "        if(attC.type==='Fire'&&dmg>0&&Number(s.fireAttackDamageBonus||0)>0)dmg+=Number(s.fireAttackDamageBonus);\n";
const START_TURN_ANCHOR = "        s.supporterUsed = false; s.retreated = false; s.retreatDiscount = 0; s.dmgBonus = 0;";
const START_TURN_REPLACEMENT = START_TURN_ANCHOR+"\n        s.fireAttackDamageBonus=0;";
const SIDE_INIT_ANCHOR = "          retreated: false, retreatDiscount: 0, dmgBonus: 0";
const SIDE_INIT_REPLACEMENT = "          retreated: false, retreatDiscount: 0, dmgBonus: 0, fireAttackDamageBonus: 0";
const REMOTE_SNAPSHOT_ANCHOR = "          sweetsRelayUses: Number(this.o.sweetsRelayUses||0),";
const REMOTE_SNAPSHOT_REPLACEMENT = REMOTE_SNAPSHOT_ANCHOR+"\n          fireAttackDamageBonus: Number(this.o.fireAttackDamageBonus||0),";
const LOCAL_SNAPSHOT_ANCHOR = "          sweetsRelayUses: Number(this.p.sweetsRelayUses||0),";
const LOCAL_SNAPSHOT_REPLACEMENT = LOCAL_SNAPSHOT_ANCHOR+"\n          fireAttackDamageBonus: Number(this.p.fireAttackDamageBonus||0),";
const NORMALIZE_VAR_ANCHOR = "        const sweetsRelayUses=Number(board.sweetsRelayUses||0);";
const NORMALIZE_VAR_REPLACEMENT = NORMALIZE_VAR_ANCHOR+"\n        const fireAttackDamageBonus=Number(board.fireAttackDamageBonus||0);";
const NORMALIZE_VALIDATION_ANCHOR = "           !Number.isInteger(sweetsRelayUses)||sweetsRelayUses<0||sweetsRelayUses>1000)return null;";
const NORMALIZE_VALIDATION_REPLACEMENT = "           !Number.isInteger(sweetsRelayUses)||sweetsRelayUses<0||sweetsRelayUses>1000||\n           !Number.isInteger(fireAttackDamageBonus)||fireAttackDamageBonus<0||fireAttackDamageBonus>500)return null;";
const NORMALIZE_CLEAN_PATTERN = /(          lastKOByOpponentAttack:\{turn:koTurn,types:\[\.\.\.new Set\(koTypes\)\]\}, sweetsRelayUsedTurn, sweetsRelayUses)(,\s*nextTurnTeamAttackDamageBonus,nextTurnTeamAttackDamageBonusUntilTurn)?(\s*};)/g;
const REMOTE_APPLY_ANCHOR = "        this.o.sweetsRelayUses = clean.sweetsRelayUses;";
const REMOTE_APPLY_REPLACEMENT = REMOTE_APPLY_ANCHOR+"\n        this.o.fireAttackDamageBonus = clean.fireAttackDamageBonus;";
const LOCAL_APPLY_ANCHOR = "        this.p.sweetsRelayUses = clean.sweetsRelayUses;";
const LOCAL_APPLY_REPLACEMENT = LOCAL_APPLY_ANCHOR+"\n        this.p.fireAttackDamageBonus = clean.fireAttackDamageBonus;";
const MARKER = "/* Skeledirge Passionate Voice shared damage boost v1 */";

function replaceExactlyOnce(source,needle,replacement,label) {
  const first = source.indexOf(needle);
  const duplicate = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : duplicate < 0 ? 1 : 2;
  if (count !== 1) throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  return source.replace(needle, replacement);
}

export function patchPassionateVoice(html){
  if(typeof html!=='string')throw new TypeError('Expected HTML source text.');
  if(html.includes(MARKER))return html;
  let patched=replaceExactlyOnce(html,ABILITY_TYPE_ANCHOR,ABILITY_TYPE_ANCHOR+'\n'+ABILITY_TYPE_INSERT,'generic Ability parser');
  patched=replaceExactlyOnce(patched,OWN_ENEMY_ANCHOR,OWN_ENEMY_ANCHOR+'\n'+CPU_GUARD_INSERT,'generic Ability target setup');
  patched=replaceExactlyOnce(patched,STATUS_BRANCH_ANCHOR,PASSIONATE_BRANCH_INSERT+'\n'+STATUS_BRANCH_ANCHOR,'generic Ability resolver');
  patched=replaceExactlyOnce(patched,WEAKNESS_ANCHOR,DAMAGE_INSERT+WEAKNESS_ANCHOR,'Active attack damage calculation');
  patched=replaceExactlyOnce(patched,START_TURN_ANCHOR,START_TURN_REPLACEMENT,'turn-start effect cleanup');
  patched=replaceExactlyOnce(patched,SIDE_INIT_ANCHOR,SIDE_INIT_REPLACEMENT,'side state initialization');
  patched=replaceExactlyOnce(patched,REMOTE_SNAPSHOT_ANCHOR,REMOTE_SNAPSHOT_REPLACEMENT,'online remote snapshot');
  patched=replaceExactlyOnce(patched,LOCAL_SNAPSHOT_ANCHOR,LOCAL_SNAPSHOT_REPLACEMENT,'online local snapshot');
  patched=replaceExactlyOnce(patched,NORMALIZE_VAR_ANCHOR,NORMALIZE_VAR_REPLACEMENT,'online state normalization');
  patched=replaceExactlyOnce(patched,NORMALIZE_VALIDATION_ANCHOR,NORMALIZE_VALIDATION_REPLACEMENT,'online state validation');
  const normalizedBoardMatches=patched.match(NORMALIZE_CLEAN_PATTERN)||[];
  if(normalizedBoardMatches.length!==1)throw new Error('Expected one online normalized board anchor; found '+normalizedBoardMatches.length+'.');
  patched=patched.replace(NORMALIZE_CLEAN_PATTERN,'$1$2, fireAttackDamageBonus$3');
  patched=replaceExactlyOnce(patched,REMOTE_APPLY_ANCHOR,REMOTE_APPLY_REPLACEMENT,'remote board application');
  patched=replaceExactlyOnce(patched,LOCAL_APPLY_ANCHOR,LOCAL_APPLY_REPLACEMENT,'local shadow board application');
  return patched.replace("      resolveGenericAbility(side,z,i,targetZone=null,targetIndex=0,handCardIndex=null) {","      "+MARKER+"\n      resolveGenericAbility(side,z,i,targetZone=null,targetIndex=0,handCardIndex=null) {");
}

export {ABILITY_TYPE_ANCHOR,OWN_ENEMY_ANCHOR,WEAKNESS_ANCHOR};
