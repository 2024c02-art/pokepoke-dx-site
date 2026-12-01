const ORIGINAL_WEAKNESS_BLOCK = `        const isWeak = !atk.genericEffect?.ignoreWeakness && defC.weakness && defC.weakness !== 'None' && defC.weakness === attC.type && dmg > 0;
        if (isWeak) dmg += 20;
        const final=this.attackDamageAfterDefenses(defInst,dmg,attC.type,attC.isEx);
        return { final, isWeak: isWeak && final>0, isProtected:this.isAttackProtected(defInst) };`;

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

export function patchWeaknessPreview(html) {
  if (typeof html !== 'string') throw new TypeError('Expected HTML source text.');
  const first = html.indexOf(ORIGINAL_WEAKNESS_BLOCK);
  const duplicate = first < 0 ? -1 : html.indexOf(ORIGINAL_WEAKNESS_BLOCK, first + ORIGINAL_WEAKNESS_BLOCK.length);
  const matches = first < 0 ? 0 : duplicate < 0 ? 1 : 2;
  if (matches !== 1) {
    throw new Error(`Expected one original damage-preview Weakness block; found ${matches}.`);
  }
  return html.replace(ORIGINAL_WEAKNESS_BLOCK, ACTIVE_ONLY_WEAKNESS_BLOCK);
}

export { ORIGINAL_WEAKNESS_BLOCK, ACTIVE_ONLY_WEAKNESS_BLOCK };
