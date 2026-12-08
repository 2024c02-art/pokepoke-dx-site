'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {HTML_RUNTIME_PATCHES}=await import('../scripts/pages-runtime-patches.mjs');
  let html=fs.readFileSync('index.html','utf8');
  for(const [name,applyPatch] of HTML_RUNTIME_PATCHES){
    const next=applyPatch(html);
    assert.equal(typeof next,'string',name+' must return HTML source');
    html=next;
  }

  function method(source,name,signature,endMarker='\n      },'){
    const start=source.indexOf(signature||('\n      '+name+'('));
    assert.ok(start>=0,'missing production method: '+name);
    const end=source.indexOf(endMarker,start);
    assert.ok(end>start,'could not isolate production method: '+name);
    return source.slice(start,end+(endMarker==='\n      },'?8:0));
  }

  const energyMap={
    G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',
    F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless',
    GRASS:'Grass',FIRE:'Fire',WATER:'Water',LIGHTNING:'Lightning',
    PSYCHIC:'Psychic',FIGHTING:'Fighting',DARKNESS:'Darkness',METAL:'Metal',COLORLESS:'Colorless'
  };
  const parserContext={
    energyMap,
    energyEffectType(value){
      const key=String(value||'').trim().toUpperCase();
      return energyMap[key]||null;
    }
  };
  const parseGenericEffect=new Function(
    'return ({'+method(html,'parseGenericEffect')+'}).parseGenericEffect;'
  )();
  const parseCost=new Function(
    'return ({'+method(html,'parseCost')+'}).parseCost;'
  )();

  // A4-149: verify the exact three typed Energy requirements and discard effect.
  {
    const effect=parseGenericEffect.call(parserContext,
      'Discard a [R], [W], and [L] Energy from this Pokémon.');
    assert.deepEqual(effect,{discardEnergyTypes:['Fire','Water','Lightning']});
    assert.deepEqual(parseCost.call(parserContext,'RWL'),['Fire','Water','Lightning'],
      'Elemental Blast must require one Fire, one Water, and one Lightning Energy');

    const attackMethod=method(html,'attack',
      '\n      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {',
      '\n      runCpuTurn() {');
    const effectStart=attackMethod.indexOf('if(Array.isArray(ge.discardEnergyTypes)&&ge.discardEnergyTypes.length)this.discardSpecificEnergyTypes(s.active,ge.discardEnergyTypes,getCardDisplayName(attC));');
    const effectEnd=attackMethod.indexOf('\n        if(ge.discardEnergy){',effectStart);
    assert.ok(effectStart>=0&&effectEnd>effectStart,
      'Lugia exact Energy discard must be invoked from the production attack effect resolver');
    const discardEffect=new Function('ge','s','attC','getCardDisplayName',
      'return function(){'+attackMethod.slice(effectStart,effectEnd)+'};'
    )(effect,{active:null},{name:'ルギアex'},card=>card?.name||'ポケモン');

    const pokemon={energies:['Fire','Water','Lightning','Colorless','Water','Psychic']};
    const logs=[];
    const discardSpecificEnergyTypes=new Function(
      'return ({'+method(html,'discardSpecificEnergyTypes','\n      discardSpecificEnergyTypes(inst, energyTypes, sourceName) {')+'}).discardSpecificEnergyTypes;'
    )();
    const battleContext={
      discardSpecificEnergyTypes(inst,types,name){
        return discardSpecificEnergyTypes.call(this,inst,types,name);
      },
      log(message){logs.push(message);}
    };
    // The production attack resolver reads the attacker's active Pokémon from its side state.
    const sideState={active:pokemon};
    const effectForPokemon=new Function('ge','s','attC','getCardDisplayName',
      'return function(){'+attackMethod.slice(effectStart,effectEnd)+'};'
    )(effect,sideState,{name:'ルギアex'},card=>card?.name||'ポケモン');
    effectForPokemon.call(battleContext);
    assert.deepEqual(pokemon.energies,['Colorless','Water','Psychic'],
      'Elemental Blast must discard exactly one Fire, one Water, and one Lightning Energy');
    assert.ok(logs.some(message=>message.includes('炎・水・雷エネルギーをトラッシュ')),
      'the production resolver must log the three typed Energy discards');
    void discardEffect;
  }

  // A4-150: Continuous Headbutt must keep flipping until tails, without an artificial ten-flip cap.
  {
    const effect=parseGenericEffect.call(parserContext,
      'Flip a coin until you get tails. This attack does 70 damage for each heads.');
    assert.deepEqual(effect,{coinUntilTails:true,coinDamagePerHeads:70});
    assert.deepEqual(parseCost.call(parserContext,'CCC'),['Colorless','Colorless','Colorless'],
      'Continuous Headbutt must require three Colorless Energy');

    const attackMethod=method(html,'attack',
      '\n      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {',
      '\n      runCpuTurn() {');
    const coinStart=attackMethod.indexOf('const coinEffect=atk.genericEffect||{};');
    const coinEnd=attackMethod.indexOf('\n        if(!isGenomeHack',coinStart);
    assert.ok(coinStart>=0&&coinEnd>coinStart,'production attack coin-roll block exists');
    const rollCoins=new Function('ge','s','atk',
      attackMethod.slice(coinStart,coinEnd)+'\nreturn {atk,coinHeads,coinRolls};'
    );
    const oldRandom=Math.random;
    try{
      // Twelve heads followed by tails proves the full effect no longer stops at ten flips.
      const sequence=[...Array(12).fill(0.1),0.99];
      let next=0;
      Math.random=()=>sequence[next++]??0.99;
      const logs=[];
      const result=rollCoins.call({log(message){logs.push(message);}},
        effect,{active:{energies:[]},bench:[]},
        {name:'Continuous Headbutt',damage:70,genericEffect:effect});
      assert.equal(result.coinHeads,12);
      assert.equal(result.coinRolls,13);
      assert.equal(result.atk.damage,840);
      assert.ok(logs.some(message=>message.includes('オモテ12回／13回')),
        'the production attack resolver must record all thirteen flips');
    }finally{
      Math.random=oldRandom;
    }

    const saved=Math.random;
    try{
      Math.random=()=>0.99;
      const failed=rollCoins.call({log(){}},effect,{active:{energies:[]},bench:[]},
        {name:'Continuous Headbutt',damage:70,genericEffect:effect});
      assert.equal(failed.coinHeads,0);
      assert.equal(failed.coinRolls,1);
      assert.equal(failed.atk.damage,0);
    }finally{
      Math.random=saved;
    }
  }

  console.log('A4-149 Lugia typed-Energy discard and A4-150 Buffalant unlimited coin-until-tails production runtime regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
