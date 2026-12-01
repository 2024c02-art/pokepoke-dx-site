'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {patchMoltresInfernoDance}=await import('../functions/moltres-inferno-dance.mjs');
  const source=fs.readFileSync('index.html','utf8');
  const patched=patchMoltresInfernoDance(source);
  assert.match(patched,/Moltres ex Inferno Dance runtime patch v1/);
  assert.match(patched,/const coinFlips = \[Math\.random\(\) < 0\.5, Math\.random\(\) < 0\.5, Math\.random\(\) < 0\.5\]/,
    'Inferno Dance must flip exactly three coins');
  assert.match(patched,/this\.resolveMoltresAbility\(side, z, i, heads\)/,
    'the number of heads must determine the number of Fire Energy attachments');
  assert.doesNotMatch(patched,/this\.resolveMoltresAbility\(side, z, i, fireTargets\[0\]\.bi\)/,
    'the old one-energy-only Ability path must be removed');

  const start=patched.indexOf('resolveMoltresAbility(side, sourceZ, sourceI, energyCount = null, benchIndex = null) {');
  const end=patched.indexOf('\n      }, resolveMiraidonAbility',start);
  console.log('MOLTRES_PATCH_DEBUG',JSON.stringify({start,end,signature:patched.indexOf('resolveMoltresAbility'),marker:patched.indexOf('Moltres ex Inferno Dance runtime patch v1'),snippet:patched.slice(Math.max(0,patched.indexOf('Moltres ex Inferno Dance runtime patch v1')-80),patched.indexOf('Moltres ex Inferno Dance runtime patch v1')+160)}));
  assert.ok(start>=0&&end>start,'patched Moltres resolver exists');
  const methodSource=patched.slice(start,end+9);
  const CARD_MAP={
    moltres:{name:'ファイヤーex',type:'Fire'},
    fireA:{name:'リザードン',type:'Fire'},
    fireB:{name:'ファイヤー',type:'Fire'},
    water:{name:'カメックス',type:'Water'}
  };
  const sounds=[];
  const uiState={opened:[],closed:0};
  const sound={energy(){sounds.push('energy');}};
  const ui={
    renderMiniCard(id){return '<mini>'+id+'</mini>';},
    openSelectModal(title,html){uiState.opened.push({title,html});},
    closeSelectModal(){uiState.closed++;}
  };
  const getCardDisplayName=card=>card?.name||'Unknown';
  const resolve=new Function('CARD_MAP','getCardDisplayName','sound','ui',
    'return ({'+methodSource+'}).resolveMoltresAbility;')(
      CARD_MAP,getCardDisplayName,sound,ui
    );

  function makeBattle(sourceZone='active',isOnlineP2P=true){
    const source={cardId:'moltres',abilityUsed:false,energies:[]};
    const fireA={cardId:'fireA',energies:[]};
    const water={cardId:'water',energies:[]};
    const fireB={cardId:'fireB',energies:[]};
    const board={active:source,bench:[fireA,water,fireB],discard:[],deck:[],hand:[]};
    const logs=[];
    const battle={
      p:board,o:{active:null,bench:[]},isOnlineP2P,
      log(message){logs.push(message);},
      render(){this.renderCount=(this.renderCount||0)+1;},
      syncToPeer(value){this.syncCalls=(this.syncCalls||[]).concat([value]);}
    };
    return {battle,source,fireA,fireB,water,logs,sourceZone};
  }

  // Three heads can be distributed across different Benched Fire Pokémon.
  {
    const state=makeBattle();
    resolve.call(state.battle,'player','active',0,3);
    assert.equal(state.source.abilityUsed,true,'using Inferno Dance consumes the once-per-turn Ability');
    assert.equal(state.source.infernoDanceEnergyRemaining,3);
    assert.deepEqual(state.fireA.energies,[]);
    assert.equal(uiState.opened.length,1,'player must be asked to allocate the first Energy');
    assert.match(uiState.opened[0].title,/残り3個/);
    assert.match(uiState.opened[0].html,/null,0\)/);
    assert.match(uiState.opened[0].html,/null,2\)/);
    assert.doesNotMatch(uiState.opened[0].html,/null,1\)/,'non-Fire Bench Pokémon must not be selectable');

    resolve.call(state.battle,'player','active',0,null,0);
    assert.deepEqual(state.fireA.energies,['Fire']);
    assert.equal(state.source.infernoDanceEnergyRemaining,2);
    assert.equal(uiState.opened.length,2,'a new choice is required for the second Energy');

    resolve.call(state.battle,'player','active',0,null,2);
    assert.deepEqual(state.fireB.energies,['Fire']);
    assert.equal(state.source.infernoDanceEnergyRemaining,1);

    resolve.call(state.battle,'player','active',0,null,2);
    assert.deepEqual(state.fireB.energies,['Fire','Fire']);
    assert.equal(Object.hasOwn(state.source,'infernoDanceEnergyRemaining'),false);
    assert.equal(uiState.closed,1,'the allocation chooser closes after the final Energy');
    assert.equal(state.battle.renderCount,1);
    assert.deepEqual(state.battle.syncCalls,[false]);
    assert.deepEqual(sounds,['energy','energy','energy']);
  }

  // Zero heads still consumes the Ability but attaches no Energy.
  {
    const state=makeBattle();
    resolve.call(state.battle,'player','active',0,0);
    assert.equal(state.source.abilityUsed,true);
    assert.deepEqual(state.fireA.energies,[]);
    assert.equal(Object.hasOwn(state.source,'infernoDanceEnergyRemaining'),false);
    assert.equal(uiState.opened.length,3,'zero heads must not open an allocation chooser');
    assert.equal(state.battle.renderCount,1);
    assert.deepEqual(state.battle.syncCalls,[false]);
  }

  // The CPU can legally put all Energy on one Benched Fire Pokémon.
  {
    const state=makeBattle('active',false);
    state.battle.o=state.battle.p;
    resolve.call(state.battle,'opp','active',0,2);
    assert.equal(state.source.abilityUsed,true);
    assert.deepEqual(state.fireA.energies,['Fire','Fire']);
    assert.deepEqual(state.fireB.energies,[]);
    assert.equal(Object.hasOwn(state.source,'infernoDanceEnergyRemaining'),false);
    assert.equal(state.battle.renderCount,1);
    assert.deepEqual(sounds.slice(-2),['energy','energy']);
  }

  // Invalid targets cannot consume an Energy intended for a Fire Pokémon.
  {
    const state=makeBattle();
    resolve.call(state.battle,'player','active',0,1);
    const before=state.source.infernoDanceEnergyRemaining;
    resolve.call(state.battle,'player','active',0,null,1);
    assert.equal(state.source.infernoDanceEnergyRemaining,before);
    assert.deepEqual(state.water.energies,[]);
  }

  // The same allocation path works when Moltres ex itself is on the Bench.
  {
    const source={cardId:'moltres',abilityUsed:false,energies:[]};
    const fire={cardId:'fireA',energies:[]};
    const board={active:{cardId:'water',energies:[]},bench:[source,fire]};
    const battle={p:board,o:{},isOnlineP2P:false,log(){},render(){},syncToPeer(){}};
    resolve.call(battle,'player','bench',0,1);
    assert.equal(source.abilityUsed,true);
    resolve.call(battle,'player','bench',0,null,1);
    assert.deepEqual(fire.energies,['Fire']);
  }

  console.log('All Moltres ex Inferno Dance three-coin and multi-target Energy allocation regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
