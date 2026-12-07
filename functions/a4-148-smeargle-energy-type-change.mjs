const PARSER_ANCHOR = "        const clauses=t.split(/(?<=\\.)\\s+(?=[A-Z])/);";
const PARSER_INSERT = [
  "        const randomAttachedEnergyTypeMatch=t.match(/^Change the type of a random Energy attached to your opponent's Active (?:Pokémon|Pokemon) to 1 of the following at random:\\s*(.+)$/i);",
  "        if(randomAttachedEnergyTypeMatch){",
  "          const types=[...randomAttachedEnergyTypeMatch[1].matchAll(/\\[([A-Za-z]+)\\]/g)].map(match=>this.energyEffectType(match[1])).filter(Boolean);",
  "          if(types.length===8&&new Set(types).size===8&&!types.includes('Colorless'))return {changeRandomOpponentActiveEnergyType:types};",
  "        }"
].join('\n')+'\n';
const ATTACK_ANCHOR = "        if(!opponentActiveProtected&&opp.active===defendingInst&&defendingInst.hp>0&&ge.halveOpponentActiveRemainingHp){";
const ATTACK_INSERT = [
  "        if(!opponentActiveProtected&&Array.isArray(ge.changeRandomOpponentActiveEnergyType)&&ge.changeRandomOpponentActiveEnergyType.length&&opp.active===defendingInst&&Array.isArray(defendingInst.energies)&&defendingInst.energies.length){",
  "          const types=ge.changeRandomOpponentActiveEnergyType.filter(type=>typeof type==='string'&&type!=='Colorless');",
  "          if(types.length){",
  "            const energyIndex=Math.floor(Math.random()*defendingInst.energies.length);",
  "            const previousType=defendingInst.energies[energyIndex];",
  "            const nextType=types[Math.floor(Math.random()*types.length)];",
  "            if(nextType){",
  "              defendingInst.energies[energyIndex]=nextType;",
  "              this.log('ワザの効果！相手のバトルポケモンについている'+(TYPE_META[previousType]?.code||previousType)+'エネルギー1個のタイプを'+(TYPE_META[nextType]?.code||nextType)+'に変更！');",
  "            }",
  "          }",
  "        }",
  ""
].join('\n');
const PATCH_MARKER = "/* A4-148 Smeargle Energy Type Change runtime v1 */";
function replaceExactlyOnce(source,needle,replacement,label){
  const first=source.indexOf(needle);
  const second=first<0?-1:source.indexOf(needle,first+needle.length);
  const count=first<0?0:second<0?1:2;
  if(count!==1)throw new Error("Expected one "+label+" anchor; found "+count+".");
  return source.replace(needle,replacement);
}
export function patchA4_148SmeargleEnergyTypeChange(html){
  if(typeof html!=="string")throw new TypeError("Expected HTML source text.");
  if(html.includes(PATCH_MARKER))return html;
  let patched=replaceExactlyOnce(html,PARSER_ANCHOR,PARSER_INSERT+PARSER_ANCHOR,"generic attack effect parser");
  patched=replaceExactlyOnce(patched,ATTACK_ANCHOR,ATTACK_INSERT+ATTACK_ANCHOR,"post-damage effect resolver");
  const attackStart=patched.indexOf("\n      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {");
  const attackEnd=patched.indexOf("\n      },",attackStart);
  if(attackStart<0||attackEnd<0)throw new Error("Could not locate the attack resolver end.");
  return patched.slice(0,attackEnd)+"\n"+PATCH_MARKER+patched.slice(attackEnd);
}
export { PARSER_ANCHOR, ATTACK_ANCHOR };
