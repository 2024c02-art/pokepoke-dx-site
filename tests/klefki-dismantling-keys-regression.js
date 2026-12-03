'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {patchKlefkiDismantlingKeys,MARKER}=await import('../functions/klefki-dismantling-keys.mjs');
  const source=fs.readFileSync('index.html','utf8');
  const html=patchKlefkiDismantlingKeys(source);
  assert.notEqual(html,source,'Klefki runtime patch must apply');
  assert.ok(html.includes(MARKER),'Klefki patch marker must be present');
  assert.equal(patchKlefkiDismantlingKeys(html),html,'Klefki patch must be idempotent');

  const abilityStart=html.indexOf('\n      parseGenericAbility(');
  const abilityEnd=html.indexOf('\n      },',abilityStart);
  assert.ok(abilityStart>=0&&abilityEnd>abilityStart,'generic Ability parser exists');
  const abilitySource=html.slice(abilityStart+7,abilityEnd+8);
  const parseGenericAbility=new Function('return ({'+abilitySource+'}).parseGenericAbility;')();
  const effectText="Once during your turn, if this Pokémon is on your Bench, you may discard all Pokémon Tools from your opponent's Active Pokémon. If you do, discard this Pokémon.";
  const parsed=parseGenericAbility.call({energyMap:{},energyEffectType:()=>null},effectText);
  assert.deepEqual(parsed,{action:'discardOpponentActiveToolsThenSelfDiscard',requiresBench:true},
    'Dismantling Keys exact English gameplay text must parse');

  const methodStart=html.indexOf('      resolveGenericAbility(side,z,i,targetZone=null,targetIndex=0,handCardIndex=null) {');
  const methodEnd=html.indexOf('\n      useAbility(side, z, i) {',methodStart);
  assert.ok(methodStart>=0&&methodEnd>methodStart,'generic Ability resolver exists');
  const methodSource=html.slice(methodStart,methodEnd).trim();
  const CARD_MAP={
    klefki:{name:'クレッフィ',category:'Pokemon',ability:{name:'ぶんかいのカギ',passive:false,genericEffect:parsed}},
    opponentTool:{name:'相手のどうぐ',category:'Trainer',subType:'Tool'},
    ownTool:{name:'自分のどうぐ',category:'Trainer',subType:'Tool'},
    active:{name:'自分のバトルポケモン',category:'Pokemon'},
    opponent:{name:'相手のバトルポケモン',category:'Pokemon'}
  };
  const calls={toasts:[],logs:[],render:0,sync:0,ko:0};
  const ui={toast(message){calls.toasts.push(message);}};
  const sound={energy(){}};
  const battleVfx={triggerBurst(){}};
  const displayName=card=>card?.name||'不明なカード';
  const resolver=new Function('CARD_MAP','TYPE_META','ui','sound','battleVfx','getCardDisplayName',
    'return ({'+methodSource+'}).resolveGenericAbility;')(
      CARD_MAP,{},ui,sound,battleVfx,displayName
    );
  const makePokemon=(cardId,extra={})=>({
    cardId,energies:[],tool:null,hp:50,maxHp:50,statusEffects:[],abilityUsed:false,...extra
  });
  function makeBattle(klefkiOnBench=true,opponentHasTool=true){
    const klefki=makePokemon('klefki',{energies:['Psychic'],tool:'ownTool'});
    const player={
      active:makePokemon('active'),
      bench:klefkiOnBench?[klefki]:[],
      discard:[],hand:[],deck:[],energyTypes:['Psychic'],points:0
    };
    const opponent={
      active:makePokemon('opponent',{tool:opponentHasTool?'opponentTool':null}),
      bench:[],discard:[],hand:[],deck:[],energyTypes:['Fire'],points:0
    };
    const ctx={
      p:player,o:opponent,turn:4,isOnlineP2P:true,
      log(message){calls.logs.push(message);},
      render(){calls.render++;},
      syncToPeer(passTurn){calls.sync++;assert.equal(passTurn,false);},
      checkKO(){calls.ko++;}
    };
    return {ctx,klefki,player,opponent};
  }

  // No opposing Active Tool means the Ability is not spent and nothing leaves play.
  let state=makeBattle(true,false);
  assert.equal(resolver.call(state.ctx,'player','bench',0),false);
  assert.equal(state.player.bench.length,1);
  assert.equal(state.player.discard.length,0);
  assert.equal(state.opponent.discard.length,0);
  assert.equal(state.klefki.abilityUsed,false);

  // The Bench-only Ability cannot be used from the Active Spot.
  state=makeBattle(true,true);
  state.ctx.p.active=state.klefki;
  assert.equal(resolver.call(state.ctx,'player','active',0),false);
  assert.equal(state.opponent.active.tool,'opponentTool');
  assert.equal(state.klefki.abilityUsed,false);

  // Successful use discards the opponent's Active Tool and Klefki itself.
  state=makeBattle(true,true);
  assert.equal(resolver.call(state.ctx,'player','bench',0),true);
  assert.equal(state.opponent.active.tool,null);
  assert.deepEqual(state.opponent.discard,['opponentTool']);
  assert.equal(state.player.bench.length,0);
  assert.deepEqual(state.player.discard,['ownTool','klefki'],
    'Klefki and its attached Tool must both enter the owner discard pile');
  assert.deepEqual(state.klefki.energies,[],
    'Energy attached to the discarded Klefki must not remain in play');
  assert.equal(state.klefki.abilityUsed,true);
  assert.equal(state.player.points,0);
  assert.equal(state.opponent.points,0);
  assert.equal(calls.ko,0,'discarding Klefki is not a Knock Out and awards no points');
  assert.equal(calls.sync,1,'the changed board must synchronize in P2P play');

  // The CPU/opponent side uses the same resolver and discards the player's Active Tool.
  calls.logs.length=0;calls.render=0;calls.sync=0;
  const cpuKlefki=makePokemon('klefki',{energies:['Psychic']});
  const cpuBoard={
    active:makePokemon('opponent'),
    bench:[cpuKlefki],discard:[],hand:[],deck:[],energyTypes:['Psychic'],points:0
  };
  const userBoard={
    active:makePokemon('active',{tool:'opponentTool'}),
    bench:[],discard:[],hand:[],deck:[],energyTypes:['Fire'],points:0
  };
  const cpuContext={
    p:userBoard,o:cpuBoard,turn:7,isOnlineP2P:false,
    log(message){calls.logs.push(message);},render(){calls.render++;},syncToPeer(){calls.sync++;}
  };
  assert.equal(resolver.call(cpuContext,'opp','bench',0),true);
  assert.equal(userBoard.active.tool,null);
  assert.deepEqual(userBoard.discard,['opponentTool']);
  assert.equal(cpuBoard.bench.length,0);
  assert.deepEqual(cpuBoard.discard,['klefki']);

  console.log('Klefki Dismantling Keys parser, Bench-only gate, Tool discard, self-discard, CPU, and P2P regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
