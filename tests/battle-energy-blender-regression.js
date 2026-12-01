'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

function extractMethod(html,name,signature){
  const start=html.indexOf(signature||('\n      '+name+'('));
  assert.ok(start>=0,'missing method: '+name);
  const end=html.indexOf('\n      },',start);
  assert.ok(end>start,'could not find method end: '+name);
  return html.slice(start,end+8);
}

(async()=>{
  const {patchEnergyBlender}=await import('../functions/energy-blender.mjs');
  const source=fs.readFileSync('index.html','utf8');
  const html=patchEnergyBlender(source);
  assert.equal(patchEnergyBlender(html),html,'Energy Blender runtime patch must be idempotent');

  const supplementStart=html.indexOf('const CARD_DATA_SUPPLEMENT = {');
  const supplementEnd=html.indexOf('\n    };',supplementStart);
  assert.ok(supplementStart>=0&&supplementEnd>supplementStart,'card data parser object exists');
  const supplement=html.slice(supplementStart,supplementEnd);
  const parsed=new Function('return ({'+extractMethod(supplement,'parseGenericEffect')+'}).parseGenericEffect;')();
  const parserContext={energyMap:{G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'},energyEffectType(){return null;}};
  assert.deepEqual(parsed.call(parserContext,'You may move any amount of Energy from your Pokémon in play to your other Pokémon in any way you like.'),
    {moveEnergyAnyAmount:true});

  const attackMethod=extractMethod(html,'attack','\\n      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
  assert.match(attackMethod,/moveEnergyAnyAmount&&!choice\\?\\.energyBlenderResolved/,
    'the attack flow must request the optional Energy Blender transfers before resolving the attack');
  assert.match(attackMethod,/applyEnergyBlenderMoves\\(side,choice\\.energyBlenderMoves\\|\\|\\[\\]\\)/,
    'the selected Energy transfers must be applied in attack resolution');

  const CARD_MAP={
    source:{name:'Source'},
    destination:{name:'Destination'},
    other:{name:'Other'}
  };
  const names=id=>CARD_MAP[id]?.name||'Pokémon';
  const meta={Grass:{code:'草'},Fire:{code:'炎'},Water:{code:'水'}};
  const ui={
    lastModal:null,
    lastToast:null,
    toast(message){this.lastToast=message;},
    renderMiniCard(id){return '<card>'+id+'</card>';},
    openSelectModal(title,body){this.lastModal={title,body};}
  };
  const methods=['beginEnergyBlenderChoice','showEnergyBlenderSources','selectEnergyBlenderSource','selectEnergyBlenderDestination','finishEnergyBlenderChoice','applyEnergyBlenderMoves'];
  const fns=Object.fromEntries(methods.map(name=>[name,new Function('CARD_MAP','getCardDisplayName','TYPE_META','escapeHtml','ui',
    'return ({'+extractMethod(html,name)+'})['+JSON.stringify(name)+'];')(
      CARD_MAP,names,meta,String,ui
    )]));
  const p={
    active:{cardId:'source',energies:['Fire','Water']},
    bench:[{cardId:'destination',energies:[]},{cardId:'other',energies:['Grass']}]
  };
  const battle={
    p,o:{active:{cardId:'other',energies:[]},bench:[]},sessionId:'test-session',
    pendingEnergyBlender:null,actionLocked:false,
    render(){},log(message){(this.logs||(this.logs=[])).push(message);},
    attack(side,atkIdx,copiedAttackIdx,choice){this.lastAttack={side,atkIdx,copiedAttackIdx,choice};},
    ...fns
  };
  battle.beginEnergyBlenderChoice('player',0,null,{attackStatusResolved:true});
  assert.equal(battle.actionLocked,true);
  assert.match(ui.lastModal.title,/移動するエネルギー/);
  assert.match(ui.lastModal.body,/selectEnergyBlenderSource/);
  battle.selectEnergyBlenderSource('active',0,0);
  assert.match(ui.lastModal.title,/移動先/);
  assert.match(ui.lastModal.body,/selectEnergyBlenderDestination/);
  battle.selectEnergyBlenderDestination('bench',0);
  battle.selectEnergyBlenderSource('bench',1,0);
  battle.selectEnergyBlenderDestination('active',0);
  assert.equal(battle.pendingEnergyBlender.moves.length,2);
  battle.finishEnergyBlenderChoice();
  assert.equal(battle.actionLocked,false);
  assert.equal(battle.pendingEnergyBlender,null);
  assert.equal(battle.lastAttack.choice.energyBlenderResolved,true);
  assert.equal(battle.lastAttack.choice.energyBlenderMoves.length,2);

  const transferBoard={
    active:{cardId:'source',energies:['Fire','Water']},
    bench:[{cardId:'destination',energies:[]},{cardId:'other',energies:['Grass']}]
  };
  const transferContext={p:transferBoard,o:null,logs:[],log(message){this.logs.push(message);}};
  const moved=fns.applyEnergyBlenderMoves.call(transferContext,'player',[
    {sourceZone:'active',sourceIndex:0,energyIndex:0,energyType:'Fire',destinationZone:'bench',destinationIndex:0},
    {sourceZone:'bench',sourceIndex:1,energyIndex:0,energyType:'Grass',destinationZone:'active',destinationIndex:0},
    {sourceZone:'active',sourceIndex:0,energyIndex:1,energyType:'Water',destinationZone:'bench',destinationIndex:0}
  ]);
  assert.equal(moved,3,'multiple transfers between Active and Bench must be supported');
  assert.deepEqual(transferBoard.active.energies,['Grass']);
  assert.deepEqual(transferBoard.bench[0].energies,['Fire','Water']);
  assert.deepEqual(transferBoard.bench[1].energies,[]);
  assert.equal(transferContext.logs.length,3);

  const protectedBoard={
    active:{cardId:'source',energies:['Fire']},
    bench:[{cardId:'destination',energies:[]}]
  };
  const skipped=fns.applyEnergyBlenderMoves.call({p:protectedBoard,o:null,log(){}},'player',[
    {sourceZone:'active',sourceIndex:0,energyType:'Fire',destinationZone:'active',destinationIndex:0},
    {sourceZone:'bench',sourceIndex:0,energyType:'Grass',destinationZone:'active',destinationIndex:0}
  ]);
  assert.equal(skipped,0,'same-Pokémon and unavailable-Energy transfers must be ignored');
  assert.deepEqual(protectedBoard.active.energies,['Fire']);

  console.log('All Energy Blender parser, player-choice, and transfer regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
