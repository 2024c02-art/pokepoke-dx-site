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

function replaceManyExactlyOnce(source, operations, label) {
  const counts = new Map(operations.map(operation => [operation.needle, 0]));
  const escape = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(operations.map(operation => escape(operation.needle)).join('|'), 'g');
  const result = source.replace(pattern, match => {
    const operation = operations.find(item => item.needle === match);
    if (!operation) return match;
    counts.set(match, counts.get(match) + 1);
    return operation.replacement;
  });
  for (const operation of operations) {
    const count = counts.get(operation.needle);
    if (count !== 1) throw new Error('Expected one ' + operation.label + ' anchor; found ' + count + '.');
  }
  return result;
}
export function patchPassionateVoice(html){
  if(typeof html!=='string')throw new TypeError('Expected HTML source text.');
  if(html.includes(MARKER))return html;
  const methodMarkerAnchor = "      resolveGenericAbility(side,z,i,targetZone=null,targetIndex=0,handCardIndex=null) {";
  let patched=replaceManyExactlyOnce(html,[
    {
      needle:ABILITY_TYPE_ANCHOR,
      replacement:ABILITY_TYPE_ANCHOR+'\n'+ABILITY_TYPE_INSERT,
      label:'generic Ability parser'
    },
    {
      needle:OWN_ENEMY_ANCHOR,
      replacement:OWN_ENEMY_ANCHOR+'\n'+CPU_GUARD_INSERT,
      label:'generic Ability target setup'
    },
    {
      needle:STATUS_BRANCH_ANCHOR,
      replacement:PASSIONATE_BRANCH_INSERT+'\n'+STATUS_BRANCH_ANCHOR,
      label:'generic Ability resolver'
    },
    {
      needle:WEAKNESS_ANCHOR,
      replacement:DAMAGE_INSERT+WEAKNESS_ANCHOR,
      label:'Active attack damage calculation'
    },
    {
      needle:START_TURN_ANCHOR,
      replacement:START_TURN_REPLACEMENT,
      label:'turn-start effect cleanup'
    },
    {
      needle:SIDE_INIT_ANCHOR,
      replacement:SIDE_INIT_REPLACEMENT,
      label:'side state initialization'
    },
    {
      needle:REMOTE_SNAPSHOT_ANCHOR,
      replacement:REMOTE_SNAPSHOT_REPLACEMENT,
      label:'online remote snapshot'
    },
    {
      needle:LOCAL_SNAPSHOT_ANCHOR,
      replacement:LOCAL_SNAPSHOT_REPLACEMENT,
      label:'online local snapshot'
    },
    {
      needle:NORMALIZE_VAR_ANCHOR,
      replacement:NORMALIZE_VAR_REPLACEMENT,
      label:'online state normalization'
    },
    {
      needle:NORMALIZE_VALIDATION_ANCHOR,
      replacement:NORMALIZE_VALIDATION_REPLACEMENT,
      label:'online state validation'
    },
    {
      needle:REMOTE_APPLY_ANCHOR,
      replacement:REMOTE_APPLY_REPLACEMENT,
      label:'remote board application'
    },
    {
      needle:LOCAL_APPLY_ANCHOR,
      replacement:LOCAL_APPLY_REPLACEMENT,
      label:'local shadow board application'
    },
    {
      needle:methodMarkerAnchor,
      replacement:'      '+MARKER+'\n'+methodMarkerAnchor,
      label:'generic Ability runtime patch marker'
    }
  ],'Skeledirge Passionate Voice');
  const normalizedBoardMatches=patched.match(NORMALIZE_CLEAN_PATTERN)||[];
  if(normalizedBoardMatches.length!==1)throw new Error('Expected one online normalized board anchor; found '+normalizedBoardMatches.length+'.');
  patched=patched.replace(NORMALIZE_CLEAN_PATTERN,'$1$2, fireAttackDamageBonus$3');
  return patched;
}

export {ABILITY_TYPE_ANCHOR,OWN_ENEMY_ANCHOR,WEAKNESS_ANCHOR};
