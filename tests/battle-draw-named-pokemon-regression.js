// Regression coverage for attack draws based on named Pokémon in play.
'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');

function method(name){
  const start=html.indexOf('\n      '+name+'(');
  assert.ok(start>=0,'missing method: '+name);
  const end=html.indexOf('\n      },',start);
  assert.ok(end>start,'could not find method end: '+name);
  return html.slice(start,end+8);
}

const energyMap={G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'};
const parse=new Function('return ({'+method('parseGenericEffect')+'}).parseGenericEffect;')();
const parsed=parse.call({energyMap,energyEffectType(code){return energyMap[String(code||'').toUpperCase()]||null;}},
  'Draw a card for each Poochyena you have in play');
assert.deepEqual(parsed,{drawCardsPerNamedPokemonInPlay:1,drawCardsPokemonName:'Poochyena'});

const CARD_MAP={
  p1:{name:'Poochyena',sourceNameEN:'Poochyena'},
  p2:{name:'Poochyena',sourceNameEN:'Poochyena'},
  mightyena:{name:'Mightyena',sourceNameEN:'Mightyena'},
  rockruff:{name:'Rockruff',sourceNameEN:'Rockruff'}
};
const count=new Function('CARD_MAP','return ({'+method('countNamedPokemonInPlay')+'}).countNamedPokemonInPlay;')(CARD_MAP);
const drawForEach=new Function('CARD_MAP','getCardDisplayName',
  'return ({'+method('drawForEachNamedPokemonInPlay')+'}).drawForEachNamedPokemonInPlay;'
)(CARD_MAP,card=>card?.name||'Pokémon');

function inst(cardId){return {cardId};}
function makeBattle(){
  return {
    p:{active:inst('p1'),bench:[inst('p2'),inst('mightyena')],hand:[],deck:['a','b','c','d']},
    o:{active:inst('rockruff'),bench:[inst('p1')],hand:[],deck:['e','f']},
    countNamedPokemonInPlay:count.bind(null),
    drawCards(side,amount){
      const board=side==='player'?this.p:this.o;
      const n=Math.min(Math.max(0,amount),board.deck.length,10-board.hand.length);
      board.hand.push(...board.deck.splice(0,n));
    },
    log(message){this.lastLog=message;}
  };
}

let battle=makeBattle();
assert.equal(count.call(battle,'player','Poochyena'),2,'count Active and Bench Pokémon with the exact name');
assert.equal(count.call(battle,'opp','Poochyena'),1,'count the selected player only');
assert.equal(count.call(battle,'player','Mightyena'),1,'evolutions are not counted as the Basic Pokémon name');
assert.equal(drawForEach.call(battle,'player','Poochyena'),2);
assert.equal(battle.p.hand.length,2);
assert.equal(battle.p.deck.length,2);

battle=makeBattle();
battle.p.hand=Array(9).fill('held');
assert.equal(drawForEach.call(battle,'player','Poochyena'),1,'hand limit should cap actual cards drawn');
assert.equal(battle.p.hand.length,10);

battle=makeBattle();
battle.p.active=inst('mightyena');
battle.p.bench=[inst('rockruff')];
assert.equal(drawForEach.call(battle,'player','Poochyena'),0,'no matching Pokémon means no cards are drawn');
assert.equal(battle.p.hand.length,0);

assert.match(html,/if\\(ge\\.drawCardsPerNamedPokemonInPlay>0&&ge\\.drawCardsPokemonName\\)this\\.drawForEachNamedPokemonInPlay\\(side,ge\\.drawCardsPokemonName\\);/);
console.log('All named-Pokémon attack draw regressions passed.');
