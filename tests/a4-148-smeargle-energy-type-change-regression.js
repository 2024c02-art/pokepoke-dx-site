'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {patchRandomActiveEvolution}=await import('../functions/random-active-evolution.mjs');
  const {patchA4_148SmeargleEnergyTypeChange}=await import('../functions/a4-148-smeargle-energy-type-change.mjs');
  const html=patchA4_148SmeargleEnergyTypeChange(patchRandomActiveEvolution(fs.readFileSync('index.html','utf8')));

  function method(source,name,signature){
    const start=source.indexOf(signature||('\n      '+name+'('));
    assert.ok(start>=0,'missing method: '+name);
    const end=source.indexOf('\n      },',start);
    assert.ok(end>start,'could not find method end: '+name);
    return source.slice(start,end+8);
  }

  const energyMap={G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'};
  const parse=new Function('return ({'+method(html,'parseGenericEffect')+'}).parseGenericEffect;')();
  const attackText="Change the type of a random Energy attached to your opponent's Active Pokémon to 1 of the following at random: [G], [R], [W], [L], [P], [F], [D], or [M].";
  const effect=parse.call({
    energyMap,
    energyEffectType(value){return energyMap[String(value||'').trim().toUpperCase()]||null;}
  },attackText);
  assert.deepEqual(effect,{
    changeRandomOpponentActiveEnergyType:['Grass','Fire','Water','Lightning','Psychic','Fighting','Darkness','Metal']
  },'Smeargle must parse the exact eight allowed replacement types and exclude Colorless');

  const attack=method(html,'attack','\n      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
  const start=attack.indexOf('if(!opponentActiveProtected&&Array.isArray(ge.changeRandomOpponentActiveEnergyType)');
  const end=attack.indexOf('\n        if(!opponentActiveProtected&&opp.active===defendingInst&&defendingInst.hp>0&&ge.halveOpponentActiveRemainingHp)',start);
  assert.ok(start>=0&&end>start,'the type-change resolver must execute inside the production attack flow');

  const damageApplication=attack.indexOf('opp.active.hp -= damageToApply;',start);
  assert.ok(damageApplication>0&&start>damageApplication,
    'Smeargle effect must run after the printed attack damage has been applied');

  const resolverSource=attack.slice(start,end);
  const resolve=new Function('ge','opp','defendingInst','opponentActiveProtected','TYPE_META',
    'return function(){'+resolverSource+'};');

  const TYPE_META={
    Grass:{code:'草'},Fire:{code:'炎'},Water:{code:'水'},Lightning:{code:'雷'},
    Psychic:{code:'超'},Fighting:{code:'闘'},Darkness:{code:'悪'},Metal:{code:'鋼'},Colorless:{code:'無'}
  };
  const oldRandom=Math.random;
  try{
    // Player Smeargle: select one random attached Energy, then one random allowed replacement type.
    {
      const active={energies:['Fire','Water','Colorless']};
      const opp={active};
      const logs=[];
      Math.random=(()=>{const values=[0.66,0.99];let i=0;return()=>values[i++];})();
      resolve(effect,opp,active,false,TYPE_META).call({log(message){logs.push(message);}});
      assert.deepEqual(active.energies,['Fire','Metal','Colorless']);
      assert.equal(logs.length,1);
      assert.match(logs[0],/水エネルギー1個のタイプを鋼に変更/);
    }

    // CPU Smeargle: the same resolver acts on the player's Active Pokémon.
    {
      const playerActive={energies:['Grass','Fire']};
      const cpuBoard={active:playerActive};
      Math.random=(()=>{const values=[0,0.5];let i=0;return()=>values[i++];})();
      resolve(effect,cpuBoard,playerActive,false,TYPE_META).call({log(){}});
      assert.deepEqual(playerActive.energies,['Psychic','Fire']);
    }

    // An Active Pokémon with no attached Energy is unchanged and produces no effect log.
    {
      const active={energies:[]};
      const logs=[];
      let calls=0;
      Math.random=()=>{calls++;return 0;};
      resolve(effect,{active},active,false,TYPE_META).call({log(message){logs.push(message);}});
      assert.deepEqual(active.energies,[]);
      assert.equal(calls,0);
      assert.deepEqual(logs,[]);
    }

    // Attack protection prevents the Energy change, and an Active replacement is never altered by a stale target.
    {
      const protectedActive={energies:['Water']};
      resolve(effect,{active:protectedActive},protectedActive,true,TYPE_META).call({log(){throw new Error('protected target must not be changed');}});
      assert.deepEqual(protectedActive.energies,['Water']);
      const original={energies:['Fire']},replacement={energies:['Grass']};
      resolve(effect,{active:replacement},original,false,TYPE_META).call({log(){throw new Error('stale target must not be changed');}});
      assert.deepEqual(original.energies,['Fire']);
      assert.deepEqual(replacement.energies,['Grass']);
    }
  }finally{
    Math.random=oldRandom;
  }

  console.log('A4-148 Smeargle random opponent Active Energy type-change player, CPU, empty-target, protection, and target-identity regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
