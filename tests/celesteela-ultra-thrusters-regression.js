'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

function extractMethod(source, name, signature) {
  const start = source.indexOf(signature || ('\n      ' + name + '('));
  assert.ok(start >= 0, 'missing method: ' + name);
  const end = source.indexOf('\n      },', start);
  assert.ok(end > start, 'could not find method end: ' + name);
  return source.slice(start, end + 8);
}

(async () => {
  const { patchCelesteelaUltraThrusters } = await import('../functions/celesteela-ultra-thrusters.mjs');
  const source = fs.readFileSync('index.html', 'utf8');
  const html = patchCelesteelaUltraThrusters(source);
  assert.equal(patchCelesteelaUltraThrusters(html), html, 'the Ultra Thrusters patch must be idempotent');

  assert.ok(html.includes("specialTags:Array.isArray(g.special_tags)?g.special_tags.map(tag=>String(tag)):[]"),
    'supplemental gameplay records must retain special_tags');
  assert.ok(html.includes("card.specialTags=Array.isArray(enDetail.specialTags)"),
    'special tags must be stored on the playable card object');
  assert.ok(html.includes("playablePeer.specialTags||playablePeer.enDetail?.specialTags"),
    'reprinted playable cards must inherit special tags');

  const supplementStart = html.indexOf('const CARD_DATA_SUPPLEMENT = {');
  const supplementEnd = html.indexOf('\n    };', supplementStart);
  assert.ok(supplementStart >= 0 && supplementEnd > supplementStart, 'card-data parser object exists');
  const supplement = html.slice(supplementStart, supplementEnd);
  const parseAbility = new Function('return ({' + extractMethod(supplement, 'parseGenericAbility') + '}).parseGenericAbility;')();
  const parserContext = {
    energyMap: { G:'Grass', R:'Fire', W:'Water', L:'Lightning', P:'Psychic', F:'Fighting', D:'Darkness', M:'Metal', C:'Colorless' },
    energyEffectType(value) {
      const raw = String(value || '').trim();
      return this.energyMap[raw.toUpperCase()] || ({grass:'Grass',fire:'Fire',water:'Water',lightning:'Lightning',psychic:'Psychic',fighting:'Fighting',darkness:'Darkness',metal:'Metal',colorless:'Colorless'})[raw.toLowerCase()] || null;
    }
  };
  const effectText = 'Once during your turn, you may switch your Active Ultra Beast with 1 of your Benched Ultra Beasts.';
  const parsed = parseAbility.call(parserContext, effectText);
  assert.deepEqual(parsed, {
    action: 'switchOwnActiveWithBench',
    requiresActiveUltraBeast: true,
    requiresBenchUltraBeast: true
  }, 'Ultra Thrusters must retain both Ultra Beast target restrictions');

  const CARD_MAP = {
    ultraActive: { name:'Ultra Active', type:'Fighting', specialTags:['ultra_beasts'] },
    celesteela: {
      name:'Celesteela',
      type:'Colorless',
      enDetail:{specialTags:['ultra_beasts']},
      ability:{name:'Ultra Thrusters', genericEffect:parsed, passive:false}
    },
    ultraReserve: { name:'Ultra Reserve', type:'Darkness', specialTags:['ultra_beasts'] },
    ordinary: { name:'Ordinary Pokémon', type:'Water', specialTags:[] },
    opponent: { name:'Opponent', type:'Psychic' }
  };
  const ui = {
    modal:null,
    toastMessage:null,
    openSelectModal(title, body) { this.modal = {title,body}; },
    toast(message) { this.toastMessage = message; },
    renderMiniCard(id) { return '<card>' + String(id) + '</card>'; }
  };
  const resolveAbility = new Function(
    'CARD_MAP','getCardDisplayName','ui','sound','battleVfx','TYPE_META',
    'return ({' + extractMethod(html, 'resolveGenericAbility',
      'resolveGenericAbility(side,z,i,targetZone=null,targetIndex=0,handCardIndex=null) {') + '}).resolveGenericAbility;'
  )(
    CARD_MAP,
    card => card?.name || 'Pokémon',
    ui,
    { energy(){} },
    { triggerBurst(){} },
    {}
  );

  function pokemon(cardId, statusEffects=[]) {
    return {cardId,hp:100,maxHp:100,energies:[],statusEffects:[...statusEffects],abilityUsed:false};
  }

  const useAbility = new Function(
    'CARD_MAP','ui','sound','battleVfx','getCardDisplayName','TYPE_META',
    'return ({' + extractMethod(html, 'useAbility', 'useAbility(side, z, i) {') + '}).useAbility;'
  )(
    CARD_MAP,ui,{energy(){}},{triggerBurst(){}},card=>card?.name||'Pokémon',{}
  );
  function makeContext(side, activeId, benchIds) {
    const playerBoard={active:pokemon('opponent'),bench:[],discard:[],hand:[],deck:[],energyTypes:[],points:0};
    const cpuBoard={active:pokemon('opponent'),bench:[],discard:[],hand:[],deck:[],energyTypes:[],points:0};
    const board=side==='player'?playerBoard:cpuBoard;
    const opposing=side==='player'?cpuBoard:playerBoard;
    board.active=pokemon(activeId,['Poisoned']);
    board.bench=benchIds.map(id=>pokemon(id));
    return {
      over:false,actionLocked:false,phase:'play',currentSide:side,turn:7,isOnlineP2P:false,
      p:playerBoard,o:cpuBoard,
      clearSpecialConditions(inst){inst.statusEffects=[];},
      log(message){(this.logs ||= []).push(message);},
      render(){this.renderCount=(this.renderCount||0)+1;},
      syncToPeer(){},
      opposing
    };
  }

  // Celesteela may activate the Ability from the Bench; if it is the only Benched Ultra Beast, it may switch itself in.
  let battle=makeContext('player','ultraActive',['celesteela','ordinary']);
  const originalActive=battle.p.active;
  battle.resolveGenericAbility=(...args)=>resolveAbility.call(battle,...args);
  assert.equal(useAbility.call(battle,'player','bench',0),true,
    'the Bench Celesteela can use Ultra Thrusters');
  assert.equal(battle.p.active.cardId,'celesteela');
  assert.equal(battle.p.bench[0],originalActive);
  assert.equal(battle.p.active.abilityUsed,true,
    'the once-per-turn Ability must be spent on the Celesteela that activated it');
  assert.equal(battle.p.bench[1].cardId,'ordinary',
    'ordinary Bench Pokémon are not moved by the switch');

  // With multiple Bench Pokémon, a non-Ultra-Beast index must be rejected while a tagged target is accepted.
  battle=makeContext('player','ultraActive',['celesteela','ordinary','ultraReserve']);
  const selectedOriginalActive=battle.p.active;
  battle.resolveGenericAbility=(...args)=>resolveAbility.call(battle,...args);
  assert.equal(resolveAbility.call(battle,'player','bench',0,'bench',1),false,
    'the generic target resolver must reject an ordinary Bench Pokémon');
  assert.equal(battle.p.active.cardId,'ultraActive');
  assert.equal(battle.p.bench[0].abilityUsed,false,
    'a rejected target must not consume the once-per-turn Ability');
  assert.equal(resolveAbility.call(battle,'player','bench',0,'bench',2),true,
    'the selected Benched Ultra Beast should be switched with the Active');
  assert.equal(battle.p.active.cardId,'ultraReserve');
  assert.equal(battle.p.bench[2],selectedOriginalActive,
    'the previous Active must occupy the selected Bench slot');
  assert.deepEqual(selectedOriginalActive.statusEffects,[],
    'switching the Active must clear its Special Conditions');
  assert.equal(battle.p.bench[1].cardId,'ordinary',
    'unselected non-Ultra-Beast Pokémon must remain in place');
  assert.equal(battle.p.bench[0].abilityUsed,true,
    'the Bench Celesteela that used the Ability must record its once-per-turn use');

  // An ordinary Active cannot use the Ability, even with an Ultra Beast on the Bench.
  ui.modal=null;ui.toastMessage=null;
  battle=makeContext('player','ordinary',['celesteela','ultraReserve']);
  battle.resolveGenericAbility=(...args)=>resolveAbility.call(battle,...args);
  assert.equal(useAbility.call(battle,'player','bench',0),false);
  assert.equal(battle.p.active.cardId,'ordinary');
  assert.equal(battle.p.bench[0].abilityUsed,false);
  assert.match(ui.toastMessage,/バトル場にウルトラビースト/);

  // An Active Celesteela cannot switch into an ordinary Bench Pokémon.
  ui.modal=null;ui.toastMessage=null;
  battle=makeContext('player','celesteela',['ordinary']);
  const activeCelesteela=battle.p.active;
  battle.resolveGenericAbility=(...args)=>resolveAbility.call(battle,...args);
  assert.equal(useAbility.call(battle,'player','active',0),false);
  assert.equal(battle.p.active,activeCelesteela);
  assert.equal(battle.p.active.abilityUsed,false);
  assert.match(ui.toastMessage,/ウルトラビーストのベンチポケモン/);

  // The CPU follows the same tag filter and can use Celesteela from its Bench.
  ui.modal=null;ui.toastMessage=null;
  battle=makeContext('opp','ultraActive',['celesteela','ordinary']);
  const cpuActive=battle.o.active;
  battle.resolveGenericAbility=(...args)=>resolveAbility.call(battle,...args);
  assert.equal(useAbility.call(battle,'opp','bench',0),true);
  assert.equal(battle.o.active.cardId,'celesteela');
  assert.equal(battle.o.bench[0],cpuActive);
  assert.equal(battle.o.bench[0].abilityUsed,false);
  assert.equal(battle.o.active.abilityUsed,true);
  assert.equal(ui.modal,null,'the CPU should resolve its only legal Ultra Beast target without opening a player modal');

  const middleware=fs.readFileSync('functions/_middleware.js','utf8');
  assert.match(middleware,/patchCelesteelaUltraThrusters/,'Cloudflare must apply the shared effect patch');
  console.log('All Celesteela Ultra Thrusters parser, tag-filter, player, and CPU regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
