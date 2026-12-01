const PARSER_ANCHOR = "        const clauses=t.split(/(?<=\\.)\\s+(?=[A-Z])/);";
const PARSER_INSERT = "        if(/^This attack's damage isn't affected by Weakness or by any effects on your opponent's Active (?:Pokémon|Pokemon)$/i.test(t))return {ignoreWeakness:true,ignoreOpponentActiveEffects:true};\n";
const CALC_DEFENDER_ANCHOR = "        const attC = CARD_MAP[attInst.cardId], defC = CARD_MAP[defInst.cardId];";
const CALC_WEAKNESS_ANCHOR = "        const isWeak = !atk.genericEffect?.ignoreWeakness && defC.weakness && defC.weakness !== 'None' && defC.weakness === attC.type && dmg > 0;";
const CALC_FINAL_ANCHOR = "        const final=this.attackDamageAfterDefenses(defInst,dmg,attC.type,attC.isEx);";
const CALC_RETURN_ANCHOR = "        return { final, isWeak: isWeak && final>0, isProtected:this.isAttackProtected(defInst) };";
const APPLY_DAMAGE_ANCHOR = "        const damageToApply=this.preventFirstAttackDamage(opp.active,dmg,opponentActiveProtected);";

function replaceExactlyOnce(source, needle, replacement, label) {
  const count=source.split(needle).length-1;
  if(count!==1)throw new Error('Expected one '+label+' anchor; found '+count+'.');
  return source.replace(needle,replacement);
}

export function patchIgnoreActiveDefendingEffects(html) {
  if(typeof html!=='string')throw new TypeError('Expected HTML source text.');
  let patched=replaceExactlyOnce(html,PARSER_ANCHOR,PARSER_INSERT+PARSER_ANCHOR,'generic-effect parser');
  patched=replaceExactlyOnce(patched,CALC_DEFENDER_ANCHOR,
    CALC_DEFENDER_ANCHOR+"\n        const ignoreDefendingActiveEffects=!!(atk.genericEffect?.ignoreOpponentActiveEffects&&defInst===opp.active);",
    'damage preview defender context');
  patched=replaceExactlyOnce(patched,CALC_WEAKNESS_ANCHOR,
    CALC_WEAKNESS_ANCHOR.replace("!atk.genericEffect?.ignoreWeakness","!atk.genericEffect?.ignoreWeakness&&!ignoreDefendingActiveEffects"),
    'Weakness calculation');
  patched=replaceExactlyOnce(patched,CALC_FINAL_ANCHOR,
    "        const final=ignoreDefendingActiveEffects?Math.max(0,Number(dmg)||0):this.attackDamageAfterDefenses(defInst,dmg,attC.type,attC.isEx);",
    'defending Active damage-effect bypass');
  patched=replaceExactlyOnce(patched,CALC_RETURN_ANCHOR,
    "        return { final, isWeak: isWeak && final>0, isProtected:this.isAttackProtected(defInst)&&!ignoreDefendingActiveEffects };",
    'damage preview protection result');
  patched=replaceExactlyOnce(patched,APPLY_DAMAGE_ANCHOR,
    "        const damageToApply=this.preventFirstAttackDamage(opp.active,dmg,opponentActiveProtected||!!ge.ignoreOpponentActiveEffects);",
    'first-hit prevention bypass for the attack text');
  return patched;
}
