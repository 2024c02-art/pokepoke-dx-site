// Runtime regression for Purrloin-style discard of the opponent Active's Pokémon Tool.
'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {patchDiscardOpponentTools}=await import('../functions/discard-opponent-tools.mjs');
  const html=fs.readFileSync('index.html','utf8');
  const patched=patchDiscardOpponentTools(html);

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
  assert.deepEqual(
    parseGenericEffect.call({parseGenericEffect},'Discard all Pokémon Tools from your opponent\'s Active Pokémon.'),
    {discardOpponentActiveToolsBeforeDamage:true}
  );

  const attack=method(patched,'attack','\n      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
  const start=attack.indexOf('        if(ge.discardOpponentActiveToolsBeforeDamage&&opp.active?.tool){');
  const end=attack.indexOf('        const prev = this.calcDamagePreview',start);
  assert.ok(start>=0&&end>start,'attack must execute tool discard before damage preview');
  const code=attack.slice(start,end);
  const execute=new Function('opp','CARD_MAP','getCardDisplayName','ge',
    'return function(){'+code+'};')(
      null,{tool_one:{name:'Lucky Mittens'}},card=>card?.name||'カード',
      {discardOpponentActiveToolsBeforeDamage:true}
    );
  const logs=[];
  const opponent={active:{tool:'tool_one'},discard:[]};
  execute.call({log(line){logs.push(line);}},opponent);
  assert.equal(opponent.active.tool,null,'the opponent Active Tool must be detached');
  assert.deepEqual(opponent.discard,['tool_one'],'the discarded Tool must enter the opponent discard pile');
  assert.equal(logs.length,1);

  const withoutTool={active:{tool:null},discard:[]};
  execute.call({log(line){logs.push(line);}},withoutTool);
  assert.equal(withoutTool.discard.length,0,'there is no discard when the Active has no Tool');
  assert.equal(logs.length,1);

  console.log('Opponent Active Pokémon Tool discard regressions passed.');
})().catch(error=>{
  console.error(error);
  process.exitCode=1;
});
