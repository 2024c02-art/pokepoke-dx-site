// Runtime regression for Mew/Noctowl-style attacks that reveal the opponent's hand.
'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {patchRevealOpponentHand}=await import('../functions/reveal-opponent-hand.mjs');
  const html=fs.readFileSync('index.source.html','utf8');
  const patched=patchRevealOpponentHand(html);

  function method(source,name,signature){
    const start=source.indexOf(signature||('\n      '+name+'('));
    assert.ok(start>=0,'missing method: '+name);
    const end=source.indexOf('\n      },',start);
    assert.ok(end>start,'could not find method end: '+name);
    return source.slice(start,end+8);
  }

  const supplementStart=patched.indexOf('const CARD_DATA_SUPPLEMENT = {');
  const supplementEnd=patched.indexOf('\n    };',supplementStart);
  assert.ok(supplementStart>=0&&supplementEnd>supplementStart,'CARD_DATA_SUPPLEMENT must exist');
  const supplement=patched.slice(supplementStart,supplementEnd);
  const parserMethod=method(supplement,'parseGenericEffect');
  const parseGenericEffect=new Function('return ({'+parserMethod+'}).parseGenericEffect;')();
  const parserContext={parseGenericEffect};
  assert.deepEqual(
    parseGenericEffect.call(parserContext,'Your opponent reveals their hand.'),
    {revealOpponentHand:true},
    'the printed reveal-hand sentence must be recognized'
  );

  const abilityMethod=method(patched,'resolveOnBenchAbility');
  assert.match(abilityMethod,/revealOpponentHandForSide\(side,opp\)/,
    'the existing on-Bench Ability must use the shared reveal helper');
  const attackMethod=method(patched,'attack','\n      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
  assert.match(attackMethod,/if\(ge\.revealOpponentHand\)this\.revealOpponentHandForSide\(side,opp\)/,
    'attack execution must trigger the reveal after Knockout handling');

  const openCalls=[];
  const ui={
    renderMiniCard(id){return '<mini>'+id+'</mini>';},
    openSelectModal(title,html){openCalls.push({title,html});}
  };
  const helperMethod=method(patched,'revealOpponentHandForSide');
  const helper=new Function('ui','getCardDisplayName',
    'return ({'+helperMethod+'}).revealOpponentHandForSide;')(ui,card=>card?.name||'Pokémon');

  const logs=[];
  const battle={log(line){logs.push(line);}};
  const opponent={hand:['trainer-one','pokemon-two']};
  assert.equal(helper.call(battle,'player',opponent),2);
  assert.equal(openCalls.length,1);
  assert.equal(openCalls[0].title,'相手の手札を公開');
  assert.match(openCalls[0].html,/trainer-one/);
  assert.match(openCalls[0].html,/pokemon-two/);

  const emptyOpponent={hand:[]};
  assert.equal(helper.call(battle,'player',emptyOpponent),0);
  assert.equal(openCalls.length,2);
  assert.match(openCalls[1].html,/相手の手札はありません/);

  const playerBoard={hand:['hidden-card']};
  assert.equal(helper.call(battle,'opp',playerBoard),1);
  assert.equal(openCalls.length,2,'the CPU sees the hand; the player should not receive a reveal modal');
  assert.deepEqual(logs,['相手の手札を確認した！']);

  console.log('Opponent-hand reveal parser and runtime regressions passed.');
})().catch(error=>{
  console.error(error);
  process.exitCode=1;
});
