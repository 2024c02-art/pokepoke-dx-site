'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

function method(source,signature){
  const start=source.indexOf(signature);
  assert.ok(start>=0,'source method not found: '+signature);
  const end=source.indexOf('\n      },',start);
  assert.ok(end>start,'source method end not found: '+signature);
  return source.slice(start,end+8);
}

const html=fs.readFileSync('index.html','utf8');
const supplementStart=html.indexOf('const CARD_DATA_SUPPLEMENT = {');
const supplementEnd=html.indexOf('\n    };',supplementStart);
assert.ok(supplementStart>=0&&supplementEnd>supplementStart);
const supplement=html.slice(supplementStart,supplementEnd);
const parserContext={
  energyMap:{G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'},
  energyEffectType(value){
    const key=String(value||'').trim().toUpperCase();
    return this.energyMap[key]||({GRASS:'Grass',FIRE:'Fire',WATER:'Water',LIGHTNING:'Lightning',PSYCHIC:'Psychic',FIGHTING:'Fighting',DARKNESS:'Darkness',METAL:'Metal',COLORLESS:'Colorless',DRAGON:'Dragon'})[key]||null;
  }
};
const parseEffect=new Function('return ({'+method(supplement,'parseGenericEffect(text) {')+'}).parseGenericEffect;')();
const parseAbility=new Function('return ({'+method(supplement,'parseGenericAbility(text) {')+'}).parseGenericAbility;')();
parserContext.parseGenericEffect=text=>parseEffect.call(parserContext,text);

const candidates=[
  ['a1-047','attack','Flip 3 coins. Take an amount of [R] Energy from your Energy Zone equal to the number of heads and attach it to your Benched [R] Pokémon in any way you like.'],
  ['a1-205','attack',"Choose 1 of your opponent's Pokémon's attacks and use it as this attack. If this Pokémon doesn't have the necessary Energy to use that attack, this attack does nothing."],
  ['a1-210','attack',"Flip a coin. If heads, your opponent shuffles their Active Pokémon back into their deck."],
  ['a1a-032','attack',"Choose 1 of your opponent's Active Pokémon's attacks and use it as this attack."],
  ['a2-034','ability',"Prevent all effects of attacks used by your opponent's Pokémon done to this Pokémon."],
  ['a2-075','attack','Take a [P] Energy from your Energy Zone and attach it to Mesprit or Azelf.'],
  ['a2-114','ability',"If any damage is done to this Pokémon by attacks, flip a coin. If heads, this Pokémon takes −100 damage from that attack."],
  ['a2-142','attack',"Flip a coin. If heads, put your opponent's Active Pokémon into their hand."],
  ['a3-027','attack',"Flip 2 coins. This attack does 70 damage for each heads. If at least 1 of them is heads, your opponent's Active Pokémon is now Burned."],
  ['a3-127','attack',"During your opponent's next turn, this Pokémon takes +30 damage from attacks."],
  ['a3-140','attack',"During your opponent's next turn, attacks used by the Defending Pokémon cost 1 [C] more, and its Retreat Cost is 1 [C] more."]
];
for(const [id,kind,text] of candidates){
  const parsed=(kind==='ability'?parseAbility:parseEffect).call(parserContext,text);
  console.log('CANDIDATE',id,kind,JSON.stringify(parsed));
}

const markerNames=[
  'resolveMoltresAbility','copiedAttackIdx','copyOpponentAttack','copyAttack',
  'shuffleOpponentActive','shuffleActive','shuffleOpponent','shuffleDeck',
  'resolveKnockout','applyOpponentBenchDamage','attackChoice','pendingAttackChoice',
  'chooseAttack','requiredEnergy','energyCost','moveCardToDeck','deck.unshift',
  'deck.push','hand.push','resolveSearch','resolveRandomDeckSearch'
];
for(const marker of markerNames){
  const indexes=[];
  let from=0;
  while(indexes.length<5){
    const index=html.indexOf(marker,from);
    if(index<0)break;
    indexes.push(index);from=index+marker.length;
  }
  console.log('MARKER',marker,JSON.stringify(indexes));
  if(indexes.length&&['resolveMoltresAbility','copiedAttackIdx','shuffleOpponentActive','shuffleActive','attackChoice'].includes(marker)){
    for(const index of indexes.slice(0,2)){
      console.log('SNIPPET',marker,html.slice(Math.max(0,index-420),Math.min(html.length,index+1000)).replace(/\s+/g,' '));
    }
  }
}

const attack=method(html,'attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
console.log('ATTACK_METHOD_LENGTH',attack.length);
for(const marker of ['copiedAttackIdx','shuffle','returnToDeck','deck','coinCount','randomOpponentPokemonDamage']){
  const index=attack.indexOf(marker);
  if(index>=0)console.log('ATTACK_SNIPPET',marker,attack.slice(Math.max(0,index-450),Math.min(attack.length,index+1200)).replace(/\s+/g,' '));
}

for(const marker of ['isGenomeHack','c_moltres_ex','c_ditto','c_aerodactyl','returnToDeck','opp.deck.push','opp.hand.push']){
  const index=attack.indexOf(marker);
  console.log('ATTACK_MARKER',marker,index);
  if(index>=0)console.log('ATTACK_DETAIL',marker,attack.slice(Math.max(0,index-500),Math.min(attack.length,index+1700)).replace(/\s+/g,' '));
}
for(const marker of ['c_moltres_ex','c_ditto','c_aerodactyl','c_mew_ex','isGenomeHack']){
  const index=html.indexOf(marker);
  console.log('HTML_MARKER',marker,index);
  if(index>=0)console.log('HTML_DETAIL',marker,html.slice(Math.max(0,index-300),Math.min(html.length,index+850)).replace(/\s+/g,' '));
}
console.log('Card-effect candidate source investigation completed.');
