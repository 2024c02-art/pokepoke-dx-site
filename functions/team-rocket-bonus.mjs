const PARSER_ANCHOR = "        const clauses=t.split(/(?<=\\.)\\s+(?=[A-Z])/);";
const PARSER_INSERT = "        if((m=t.match(/^If you haven't gotten any points, this attack does (\\d+) more damage\\.?$/i)))return {bonusIfNoPoints:Number(m[1])};\n        if((m=t.match(/^If your opponent's Active Pokémon has .?Team Rocket.? in its name, this attack does (\\d+) more damage\\.?$/i)))return {bonusVsTeamRocketOpponentActive:Number(m[1])};\n        if((m=t.match(/^If your opponent has gotten exactly (\\d+) points?, this attack does (\\d+) more damage\\.?$/i)))return {bonusIfOpponentHasExactPoints:Number(m[1]),bonusIfOpponentHasExactPointsDamage:Number(m[2])};\n        if((m=t.match(/^If your opponent has exactly (.+) cards in their hand, this attack does (\\d+) more damage$/i))){const sizes=(m[1].match(/\\d+/g)||[]).map(Number);if(sizes.length)return {bonusIfOpponentHandSize:sizes,bonusIfOpponentHandSizeDamage:Number(m[2])};}\n        if((m=t.match(/^If you have the same number of cards in your hand as your opponent, this attack does (\\d+) more damage$/i)))return {bonusIfHandsMatchDamage:Number(m[1])};\n        if((m=t.match(/^If this Pokémon and your opponent's Active Pokémon have 1 or more of the same type of Energy attached, this attack does (\\d+) more damage$/i)))return {bonusIfSharedEnergyType:Number(m[1])};\n        if((m=t.match(/^If this (?:Pokémon|Pokemon) has any \\[([A-Za-z]+)\\] Energy attached, this attack does (\\d+) more damage$/i))){const energyType=energyTypeFromText(m[1]);if(energyType)return {bonusIfSelfHasEnergyType:energyType,bonusIfSelfHasEnergyTypeDamage:Number(m[2])};}\n";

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

const TEAM_ROCKET_DAMAGE_BLOCK = `        const attackerBoard=side==='player'?this.p:this.o;
        const noPointsBonus=Number(atk.genericEffect?.bonusIfNoPoints)||0;
        if(noPointsBonus>0&&Number(attackerBoard?.points||0)===0){
          dmg+=noPointsBonus;
        }
        const teamRocketBonus=Number(atk.genericEffect?.bonusVsTeamRocketOpponentActive)||0;
        const opponentBoard=side==='player'?this.o:this.p;
        if(teamRocketBonus>0&&opponentBoard?.active===defInst&&/(?:team\\s+rocket|ロケット団)/i.test(String(defC?.name||''))){
          dmg+=teamRocketBonus;
        }
        const exactPointsRequirement=atk.genericEffect?.bonusIfOpponentHasExactPoints;
        const exactPointsBonus=Number(atk.genericEffect?.bonusIfOpponentHasExactPointsDamage)||0;
        if(exactPointsRequirement!=null&&exactPointsBonus>0&&Number(opponentBoard?.points||0)===Number(exactPointsRequirement)){
          dmg+=exactPointsBonus;
        }
        const requiredOpponentHandSizes=atk.genericEffect?.bonusIfOpponentHandSize;
        if(Array.isArray(requiredOpponentHandSizes)&&requiredOpponentHandSizes.includes((opponentBoard?.hand||[]).length)){
          dmg+=Number(atk.genericEffect?.bonusIfOpponentHandSizeDamage)||0;
        }
        const matchingHandBonus=Number(atk.genericEffect?.bonusIfHandsMatchDamage)||0;
        const attackingHand=attackerBoard?.hand;
        const defendingHand=opponentBoard?.hand;
        if(matchingHandBonus>0&&Array.isArray(attackingHand)&&Array.isArray(defendingHand)&&attackingHand.length===defendingHand.length){
          dmg+=matchingHandBonus;
        }
        const sharedEnergyBonus=Number(atk.genericEffect?.bonusIfSharedEnergyType)||0;
        const attackingEnergyTypes=attInst?.energies;
        const defendingEnergyTypes=opponentBoard?.active?.energies;
        if(sharedEnergyBonus>0&&Array.isArray(attackingEnergyTypes)&&Array.isArray(defendingEnergyTypes)&&attackingEnergyTypes.some(energy=>defendingEnergyTypes.includes(energy))){
          dmg+=sharedEnergyBonus;
        }
        const selfEnergyType=atk.genericEffect?.bonusIfSelfHasEnergyType;
        const selfEnergyTypeDamage=Number(atk.genericEffect?.bonusIfSelfHasEnergyTypeDamage)||0;
        if(selfEnergyType&&selfEnergyTypeDamage>0&&Array.isArray(attInst?.energies)&&attInst.energies.includes(selfEnergyType)){
          dmg+=selfEnergyTypeDamage;
        }
` + ACTIVE_ONLY_WEAKNESS_BLOCK;

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const duplicate = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : duplicate < 0 ? 1 : 2;
  if (count !== 1) throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  return source.replace(needle, replacement);
}

export function patchTeamRocketBonus(html) {
  if(typeof html!=='string')throw new TypeError('Expected HTML source text.');
  let patched=replaceExactlyOnce(html,PARSER_ANCHOR,PARSER_INSERT+PARSER_ANCHOR,'generic-effect parser');
  patched=replaceExactlyOnce(patched,ACTIVE_ONLY_WEAKNESS_BLOCK,TEAM_ROCKET_DAMAGE_BLOCK,'Active-only damage calculation');
  return patched;
}

export { PARSER_ANCHOR, ACTIVE_ONLY_WEAKNESS_BLOCK };
