'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');
const {patchRandomEnergyAttachment}=require('../functions/random-energy-attachment.mjs');

const source=fs.readFileSync('index.source.html','utf8');
const patched=patchRandomEnergyAttachment(source);

function method(source,name,signature){
  const start=source.indexOf(signature||('\n      '+name+'('));
  assert.ok(start>=0,'missing method: '+name);
  const end=source.indexOf('\n      },',start);
  assert.ok(end>start,'could not find method end: '+name);
  return source.slice(start,end+8);
}

const supplementStart=patched.indexOf('const CARD_DATA_SUPPLEMENT = {');
const supplementEnd=patched.indexOf('\n    };',supplementStart);
assert.ok(supplementStart>=0&&supplementEnd>supplementStart,'CARD_DATA_SUPPLEMENT exists');
const parserMethod=method(patched.slice(supplementStart,supplementEnd),'parseGenericEffect');
const parse=new Function('return ({'+parserMethod+'}).parseGenericEffect;')();
const parserContext={
  energyMap:{G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'},
  energyEffectType(code){return this.energyMap[String(code||'').trim().toUpperCase()]||null;}
};
const effectText='Take a random Energy from among [G], [R], [W], [L], [P], [F], [D], and [M] Energy from your Energy Zone and attach it to 1 of your Benched Pokémon.';
const effect=parse.call(parserContext,effectText);
assert.deepEqual(effect,{
  attachEnergyFromZone:1,
  attachEnergyRandomType:true,
  attachEnergyRandomTypes:['Grass','Fire','Water','Lightning','Psychic','Fighting','Darkness','Metal'],
  attachEnergyTarget:'bench'
},'Sableye Jeweled Gift must parse the random Energy-zone attachment and Bench target');

const attack=method(patched,'attack','\n      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
const start=attack.indexOf('if(ge.attachEnergyFromZone>0){');
const end=attack.indexOf('\n        if(ge.moveEnergyToBench&&choice&&choice.bench>=0',start);
assert.ok(start>=0&&end>start,'Energy Zone attachment resolver exists');
const attachBlock=attack.slice(start,end);
const resolve=new Function('ge','s','choice','side','CARD_MAP','TYPE_META','getCardDisplayName',
  'return function(){'+attachBlock+'};');

const CARD_MAP={target:{name:'Bench Target'},other:{name:'Other Bench'}};
const TYPE_META={Grass:{code:'草'},Fire:{code:'炎'},Water:{code:'水'},Lightning:{code:'雷'}};
const display=card=>card?.name||'Unknown';
const originalRandom=Math.random;
try{
  for(const side of ['player','opp']){
    const chosen={cardId:'target',energies:['Colorless']};
    const unchosen={cardId:'other',energies:[]};
    const board={energyTypes:['Water','Fire'],active:{cardId:'other',energies:[]},bench:[unchosen,chosen]};
    const logs=[],auras=[];
    const context={
      nightmareAura(currentSide,target,type){auras.push({side:currentSide,target,type});},
      log(message){logs.push(message);}
    };
    Math.random=()=>0.99;
    resolve(effect,board,{bench:1},side,CARD_MAP,TYPE_META,display).call(context);
    assert.deepEqual(chosen.energies,['Colorless','Fire'],side+' must attach one random available Energy to the selected Bench Pokémon');
    assert.deepEqual(unchosen.energies,[],side+' must not attach Energy to a non-selected Bench Pokémon');
    assert.deepEqual(auras,[{side,target:chosen,type:'Fire'}],side+' must invoke the existing Energy attachment visual/state hook');
    assert.deepEqual(logs,['ワザの効果でBench Targetに炎エネルギーを1個つけた！']);
  }

  // Random selection is limited to Energy types that actually exist in the Energy Zone.
  {
    const target={cardId:'target',energies:[]};
    const board={energyTypes:['Colorless'],active:null,bench:[target]};
    const logs=[];
    resolve(effect,board,{bench:0},'player',CARD_MAP,TYPE_META,display).call({
      nightmareAura(){throw new Error('No Energy should be attached when no allowed type is in the Energy Zone');},
      log(message){logs.push(message);}
    });
    assert.deepEqual(target.energies,[]);
    assert.deepEqual(logs,[]);
  }

  // No empty type pool means no attachment and no misleading fixed-type toast.
  {
    const target={cardId:'target',energies:[]};
    const board={energyTypes:[],active:null,bench:[target]};
    resolve(effect,board,{bench:0},'player',CARD_MAP,TYPE_META,display).call({
      nightmareAura(){throw new Error('No Energy should be attached from an empty Energy Zone');},
      log(){},
    });
    assert.deepEqual(target.energies,[]);
  }

  // A missing/invalid Bench target never redirects this effect to the Active Pokémon.
  {
    const active={cardId:'other',energies:[]};
    const board={energyTypes:['Fire'],active,bench:[]};
    resolve(effect,board,{bench:-1},'player',CARD_MAP,TYPE_META,display).call({
      nightmareAura(){throw new Error('Energy must not attach without a selected Bench target');},
      log(){}
    });
    assert.deepEqual(active.energies,[]);
  }
}finally{
  Math.random=originalRandom;
}

console.log('All random Energy-zone Bench attachment regressions passed.');
