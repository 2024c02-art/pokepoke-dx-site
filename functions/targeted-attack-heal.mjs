const PARSER_ANCHOR = "        const clauses=t.split(/(?<=\\.)\\s+(?=[A-Z])/);";
const PARSER_INSERT = "        if((m=t.match(/^Heal (\\d+) damage from 1 of your Benched (?:Pokémon|Pokemon)$/i)))return {healOwnPokemonTarget:Number(m[1]),healOwnPokemonTargetZone:'bench'};\n        if((m=t.match(/^Heal (\\d+) damage from 1 of your (?:Pokémon|Pokemon)$/i)))return {healOwnPokemonTarget:Number(m[1])};\n";
const SELF_DAMAGE_AMOUNT = "        const genericSelfPokemonDamageTarget=Number(atk.genericEffect?.selfPokemonDamageTarget||0);";
const SELF_DAMAGE_PICK = "        const pickKind = genericOpponentPokemonDamage>0 ? 'oppPokemon' : genericSelfPokemonDamageTarget>0 ? 'ownPokemon' :";
const OWN_TARGETS = "          const targets=[...(s.active?[{z:'active',i:0,inst:s.active}]:[]),...s.bench.map((inst,i)=>({z:'bench',i,inst}))];";
const CPU_SCORE = "              const score=(t.inst.hp<=genericSelfPokemonDamageTarget?1000:0)-t.inst.hp+(t.z==='active'?5:0);";
const UI_TITLE = "            ui.openSelectModal(\`\${attackLabel}：ダメージを受ける自分のポケモンを選択\`,html,true);";
const HEAL_EXECUTION = [
  "        if(ge.healOwnPokemonTarget>0&&choice?.targetZone){",
  "          const target=choice.targetZone==='active'?s.active:s.bench[choice.targetIndex];",
  "          if(target&&(ge.healOwnPokemonTargetZone!=='bench'||choice.targetZone==='bench')&&Number(target.hp)<Number(target.maxHp)){",
  "            const amount=Math.min(Number(ge.healOwnPokemonTarget),Math.max(0,Number(target.maxHp)-Number(target.hp)));",
  "            if(amount>0){target.hp=Number(target.hp)+amount;this.log(\`ワザの効果！自分の\${getCardDisplayName(CARD_MAP[target.cardId])}のHPを\${amount}回復！\`);}",
  "          }",
  "        }",
  ""
].join('\n');

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const duplicate = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : duplicate < 0 ? 1 : 2;
  if (count !== 1) throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  return source.replace(needle, replacement);
}

export function patchTargetedAttackHeal(html) {
  if(typeof html!=='string')throw new TypeError('Expected HTML source text.');
  let patched=replaceExactlyOnce(html,PARSER_ANCHOR,PARSER_INSERT+PARSER_ANCHOR,'generic-effect parser');
  patched=replaceExactlyOnce(patched,SELF_DAMAGE_AMOUNT,
    "        const genericHealOwnPokemonTarget=Number(atk.genericEffect?.healOwnPokemonTarget||0);\n"+SELF_DAMAGE_AMOUNT,
    'own-Pokémon target amount');
  patched=replaceExactlyOnce(patched,SELF_DAMAGE_PICK,
    "        const pickKind = genericOpponentPokemonDamage>0 ? 'oppPokemon' : (genericSelfPokemonDamageTarget>0||genericHealOwnPokemonTarget>0) ? 'ownPokemon' :",
    'own-Pokémon target selection');
  patched=replaceExactlyOnce(patched,OWN_TARGETS,
    "          const targets=[...(s.active?[{z:'active',i:0,inst:s.active}]:[]),...s.bench.map((inst,i)=>({z:'bench',i,inst}))].filter(t=>(genericHealOwnPokemonTarget>0?Number(t.inst.hp)<Number(t.inst.maxHp):true)&&(atk.genericEffect?.healOwnPokemonTargetZone!=='bench'||t.z==='bench'));",
    'own-Pokémon eligible target list');
  patched=replaceExactlyOnce(patched,CPU_SCORE,
    "              const score=genericHealOwnPokemonTarget>0?(Number(t.inst.maxHp)-Number(t.inst.hp))*10+(t.z==='active'?5:0):(t.inst.hp<=genericSelfPokemonDamageTarget?1000:0)-t.inst.hp+(t.z==='active'?5:0);",
    'CPU own-Pokémon target scoring');
  patched=replaceExactlyOnce(patched,UI_TITLE,
    "            ui.openSelectModal(\`\${attackLabel}：\${genericHealOwnPokemonTarget>0?'HPを回復する':'ダメージを受ける'}自分のポケモンを選択\`,html,true);",
    'own-Pokémon target selection title');
  patched=replaceExactlyOnce(patched,"        if(ge.selfPokemonDamageTarget>0&&choice?.targetZone){",
    HEAL_EXECUTION+"        if(ge.selfPokemonDamageTarget>0&&choice?.targetZone){",
    'attack healing execution');
  return patched;
}
