const PARSER_ANCHOR = "        const clauses=t.split(/(?<=\\.)\\s+(?=[A-Z])/);";
const PARSER_INSERT = "        if(/^This attack's damage isn't affected by Weakness or by any effects on your opponent's Active (?:Pokémon|Pokemon)$/i.test(t))return {ignoreOpponentActiveEffects:true};\n";
const CALC_DEFENDER_ANCHOR = "        const attC = CARD_MAP[attInst.cardId], defC = CARD_MAP[defInst.cardId];";
const ACTIVE_ONLY_WEAKNESS_BLOCK = `        // Keep previews and actual damage on one Active-only Weakness rule.
        // CPU target evaluation also previews Benched Pokémon; those must never
        // receive the +20 bonus because Weakness applies only in the Active Spot.
        const weaknessResult=this.attackDamageWithActiveWeakness(
          defInst,dmg,attC.type,attC.isEx,!!atk.genericEffect?.ignoreWeakness
        );
        return {
          final:weaknessResult.final,
          isWeak:weaknessResult.isWeak,
          isProtected:this.isAttackProtected(defInst)
        };`;
const ACTIVE_ONLY_WEAKNESS_REPLACEMENT = `        const weaknessResult=ignoreDefendingActiveEffects
          ?{final:Math.max(0,Number(dmg)||0),isWeak:false}
          :this.attackDamageWithActiveWeakness(
            defInst,dmg,attC.type,attC.isEx,!!atk.genericEffect?.ignoreWeakness
          );
        return {
          final:weaknessResult.final,
          isWeak:weaknessResult.isWeak,
          isProtected:this.isAttackProtected(defInst)&&!ignoreDefendingActiveEffects
        };`;
const APPLY_DAMAGE_ANCHOR = "        const damageToApply=this.preventFirstAttackDamage(opp.active,dmg,opponentActiveProtected);";


function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const duplicate = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : duplicate < 0 ? 1 : 2;
  if (count !== 1) throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  return source.replace(needle, replacement);
}

export function patchIgnoreActiveDefendingEffects(html) {
  if(typeof html!=='string')throw new TypeError('Expected HTML source text.');
  let patched=replaceExactlyOnce(html,PARSER_ANCHOR,PARSER_INSERT+PARSER_ANCHOR,'generic-effect parser');
  patched=replaceExactlyOnce(patched,CALC_DEFENDER_ANCHOR,
    CALC_DEFENDER_ANCHOR+"\n        const ignoreDefendingActiveEffects=!!(atk.genericEffect?.ignoreOpponentActiveEffects&&defInst===opp.active);",
    'damage preview defender context');
  patched=replaceExactlyOnce(patched,ACTIVE_ONLY_WEAKNESS_BLOCK,ACTIVE_ONLY_WEAKNESS_REPLACEMENT,
    'Active-only Weakness and defending-effect calculation');
  patched=replaceExactlyOnce(patched,APPLY_DAMAGE_ANCHOR,
    "        const damageToApply=this.preventFirstAttackDamage(opp.active,dmg,opponentActiveProtected||!!ge.ignoreOpponentActiveEffects);",
    'first-hit prevention bypass for the attack text');
  return patched;
}