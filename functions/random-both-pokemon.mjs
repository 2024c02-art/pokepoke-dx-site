const PARSER_ANCHOR = '        const clauses=t.split(/(?<=\\.)\\s+(?=[A-Z])/);';
const PARSER_INSERT = "        if((m=t.match(/^1 other (?:Pokémon|Pokemon) \\(either yours or your opponent['’]s\\) is chosen at random (\\d+) times?\\. For each time a (?:Pokémon|Pokemon) was chosen, do (\\d+) damage to it$/i)))return {randomBothPokemonDamage:Number(m[2]),randomBothPokemonDamageCount:Number(m[1])};\n";

const ATTACK_ANCHOR = '\n      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {';
const ATTACK_HELPER = [
  "      applyRandomBothPokemonDamage(side, attackingInst, attackerCard, effect) {",
  "        const ownBoard=side==='player'?this.p:this.o;",
  "        const opponentBoard=side==='player'?this.o:this.p;",
  "        const hitCount=Math.max(1,Math.min(10,Number(effect?.randomBothPokemonDamageCount)||1));",
  "        const baseDamage=Math.max(0,Number(effect?.randomBothPokemonDamage)||0);",
  "        let hitTotal=0;",
  "        for(let hit=0;hit<hitCount;hit++){",
  "          const targets=[",
  "            ...(ownBoard?.active?[{owner:'self',zone:'active',index:0,inst:ownBoard.active}]:[]),",
  "            ...(ownBoard?.bench||[]).map((inst,index)=>({owner:'self',zone:'bench',index,inst})),",
  "            ...(opponentBoard?.active?[{owner:'opponent',zone:'active',index:0,inst:opponentBoard.active}]:[]),",
  "            ...(opponentBoard?.bench||[]).map((inst,index)=>({owner:'opponent',zone:'bench',index,inst}))",
  "          ].filter(target=>target.inst&&target.inst!==attackingInst&&Number(target.inst.hp)>0);",
  "          if(!targets.length)break;",
  "          const target=targets[Math.floor(Math.random()*targets.length)];",
  "          const targetCard=CARD_MAP[target.inst.cardId]||{};",
  "          let damageResult;",
  "          if(target.owner==='opponent'){",
  "            damageResult=this.attackDamageWithActiveWeakness(target.inst,baseDamage,attackerCard?.type,!!attackerCard?.isEx,!!effect?.ignoreWeakness);",
  "          }else{",
  "            damageResult={final:this.attackDamageAfterDefenses(target.inst,baseDamage,attackerCard?.type,false),isWeak:false};",
  "          }",
  "          const amount=this.preventFirstAttackDamage(target.inst,damageResult.final,false);",
  "          target.inst.hp=Number(target.inst.hp)-amount;",
  "          hitTotal++;",
  "          if(target.zone==='active'&&amount>0){",
  "            const displaySide=target.owner==='self'?(side==='player'?'player-active':'opp-active'):(side==='player'?'opp-active':'player-active');",
  "            this.showDmg(displaySide,amount,!!damageResult.isWeak);",
  "          }",
  "          const ownerLabel=target.owner==='self'?'自分の':'相手の';",
  "          const weakLabel=damageResult.isWeak?'（弱点+20）':'';",
  "          this.log('ワザの効果！'+ownerLabel+getCardDisplayName(targetCard)+'に'+amount+'ダメージ'+weakLabel+'！');",
  "        }",
  "        return {hitTotal,hitCount};",
  "      },",
  ""
].join('\n');
const RANDOM_BOTH_HANDLER = [
  "        if(ge.randomBothPokemonDamage>0){",
  "          const result=this.applyRandomBothPokemonDamage(side,attackingInst,attC,ge);",
  "          this.log('ワザの効果！合計'+result.hitTotal+'回ランダムにポケモンが選ばれた。');",
  "        }",
  ""
].join('\n');
const RANDOM_BOTH_ANCHOR = '        if(ge.selfPokemonDamageTarget>0&&choice?.targetZone){';

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const duplicate = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : duplicate < 0 ? 1 : 2;
  if (count !== 1) throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  return source.replace(needle, replacement);
}

export function patchRandomBothPokemon(html) {
  if(typeof html!=='string')throw new TypeError('Expected HTML source text.');
  let patched=html;
  patched=replaceExactlyOnce(patched,PARSER_ANCHOR,PARSER_INSERT+PARSER_ANCHOR,'generic-effect parser');
  patched=replaceExactlyOnce(patched,ATTACK_ANCHOR,'\n'+ATTACK_HELPER+ATTACK_ANCHOR,'Battle helper');
  patched=replaceExactlyOnce(patched,RANDOM_BOTH_ANCHOR,RANDOM_BOTH_HANDLER+RANDOM_BOTH_ANCHOR,'attack execution');
  return patched;
}
