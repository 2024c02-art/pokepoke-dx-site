'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const {
    applyJapaneseCardDetailFieldPatches,
    japaneseCardDetailFieldPatches
  } = await import('../functions/japanese-card-detail-field-patches.mjs');
  const { applyJapaneseAbilityPatches, japaneseAbilityPatches } =
    await import('../functions/japanese-ability-details.mjs');
  const { patchBenchDamageFormula } = await import('../functions/bench-damage-formula.mjs');
  const { patchWeaknessPreview } = await import('../functions/weakness-preview.mjs');
  const { patchTeamRocketBonus } = await import('../functions/team-rocket-bonus.mjs');
  const { patchRandomActiveEvolution } = await import('../functions/random-active-evolution.mjs');
  const { patchTargetedAttackHeal } = await import('../functions/targeted-attack-heal.mjs');
  const { patchIgnoreActiveDefendingEffects } = await import('../functions/ignore-active-defending-effects.mjs');
  const { patchEnergyBlender } = await import('../functions/energy-blender.mjs');
  const { patchBattleAttackAvailability } = await import('../functions/battle-attack-availability.mjs');
  const { patchBattleAttackState } = await import('../functions/battle-attack-state.mjs');

  const source = fs.readFileSync('index.html', 'utf8');
  const beforeDefending = patchTargetedAttackHeal(
    patchRandomActiveEvolution(patchTeamRocketBonus(patchWeaknessPreview(source)))
  );
  const html = patchBenchDamageFormula(
    patchBattleAttackState(
      patchBattleAttackAvailability(
        patchEnergyBlender(patchIgnoreActiveDefendingEffects(beforeDefending))
      )
    )
  );
  assert.ok(html.includes('/* per-Bench damage formula patch v1 */'));
  assert.equal(patchBenchDamageFormula(html), html, 'Bench formula patch must be idempotent');

  function method(name, ending = '\n      },') {
    const start = html.indexOf('\n      ' + name + '(');
    assert.ok(start >= 0, 'missing production method: ' + name);
    const end = html.indexOf(ending, start);
    assert.ok(end > start, 'could not isolate production method: ' + name);
    return html.slice(start + 7, end + ending.length);
  }

  const detailStart = html.indexOf('const JAPANESE_CARD_DETAILS = ');
  const objectStart = html.indexOf('{', detailStart);
  let depth = 0, quote = '', escaped = false, objectEnd = -1;
  for (let i = objectStart; i < html.length; i++) {
    const ch = html[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === quote) quote = '';
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '{') depth++;
    else if (ch === '}' && --depth === 0) { objectEnd = i; break; }
  }
  assert.ok(objectEnd > objectStart, 'embedded Japanese card details must exist');
  const rawDetails = JSON.parse(html.slice(objectStart, objectEnd + 1));
  const details = JSON.parse(JSON.stringify(rawDetails));

  const expected = {
    'A1-096': {
      nameJa: 'ピカチュウex', dex: 25, hp: 120, stage: 'たね', retreat: 1, icons: ['無'],
      oldAttack: { name: 'エレキサークル', damage: '30', effect: '自分のベンチの雷ポケモンの数×30ダメージ。', cost: { '雷': 2 } },
      attack: { name: 'エレキサークル', damage: '30×', effect: '自分のベンチの雷ポケモンの数×30ダメージ。', cost: { '雷': 2 } },
      gameplay: { name: 'Circle Circuit', cost: 'LL', damage: 30, effect: 'This attack does 30 damage for each of your Benched [L] Pokémon.' },
      energy: ['Lightning', 'Lightning'], isEx: true, points: 2
    },
    'A1-097': {
      nameJa: 'コイル', dex: 81, hp: 60, stage: 'たね', retreat: 1, icons: ['無'],
      oldAttack: { name: 'ビッカリだま', damage: '20', effect: '', cost: { '雷': 1 } },
      attack: { name: 'ピッカリだま', damage: '20', effect: '', cost: { '雷': 1 } },
      gameplay: { name: 'Lightning Ball', cost: 'L', damage: 20, effect: null },
      energy: ['Lightning'], isEx: false, points: 1
    },
    'A1-098': {
      nameJa: 'レアコイル', dex: 82, hp: 80, stage: '1進化', retreat: 2, icons: ['無', '無'],
      attack: { name: 'かいてんアタック', damage: '60', effect: '', cost: { '雷': 1, '無': 3 } },
      gameplay: { name: 'Spinning Attack', cost: 'LCCC', damage: 60, effect: null },
      energy: ['Lightning', 'Colorless', 'Colorless', 'Colorless'], isEx: false, points: 1
    },
    'A1-099': {
      nameJa: 'ビリリダマ', dex: 100, hp: 60, stage: 'たね', retreat: 1, icons: ['無'],
      attack: { name: 'たいあたり', damage: '20', effect: '', cost: { '雷': 1 } },
      gameplay: { name: 'Tackle', cost: 'L', damage: 20, effect: null },
      energy: ['Lightning'], isEx: false, points: 1
    },
    'A1-100': {
      nameJa: 'マルマイン', dex: 101, hp: 80, stage: '1進化', retreat: 0, icons: [],
      attack: { name: 'エレキボール', damage: '70', effect: '', cost: { '雷': 2 } },
      gameplay: { name: 'Electro Ball', cost: 'LL', damage: 70, effect: null },
      energy: ['Lightning', 'Lightning'], isEx: false, points: 1
    }
  };

  for (const [id, card] of Object.entries(expected)) {
    const raw = rawDetails[id];
    assert.ok(raw && raw.identityVerified, id + ' exact Japanese print identity');
    assert.equal(raw.nameJa, card.nameJa);
    assert.equal(raw.hp, card.hp);
    assert.equal(raw.typeJa, '雷');
    assert.equal(raw.stageJa, card.stage);
    assert.equal(raw.weaknessText, '闘');
    assert.equal(raw.retreatCost, card.retreat);
    assert.equal(raw.nationalDexNumber, null);
    assert.deepEqual(raw.abilities, id === 'A1-098' ? ['ボルトチャージ'] : []);
    assert.equal(japaneseCardDetailFieldPatches[id].nationalDexNumber, card.dex);
    assert.equal(japaneseCardDetailFieldPatches[id].weaknessValue, '+20');
    assert.deepEqual(raw.retreatEnergyIcons, id === 'A1-098' ? ['無'] : card.icons);
    if (id === 'A1-096' || id === 'A1-097') {
      assert.deepEqual(raw.attacks, [card.oldAttack],
        id + ' old embedded attack record must be guarded before correction');
      assert.deepEqual(japaneseCardDetailFieldPatches[id].replaceAttackListFrom, [card.oldAttack],
        id + ' correction must guard the exact previous embedded record');
    } else {
      assert.deepEqual(raw.attacks, [card.attack]);
    }
  }

  applyJapaneseCardDetailFieldPatches(details);
  applyJapaneseAbilityPatches(details);
  for (const [id, card] of Object.entries(expected)) {
    assert.equal(details[id].nationalDexNumber, card.dex);
    assert.equal(details[id].weaknessValue, '+20');
    assert.deepEqual(details[id].retreatEnergyIcons, card.icons);
    assert.deepEqual(details[id].attacks, [card.attack]);
  }
  assert.deepEqual(details['A1-098'].abilities, [{
    name: 'ボルトチャージ',
    effect: '自分の番に1回使える。自分のエネルギーゾーンから雷エネルギーを1個出し、このポケモンにつける。'
  }]);
  assert.ok(japaneseAbilityPatches['A1-098']);

  const parseCost = new Function('return ({' + method('parseCost') + '}).parseCost;')();
  const parseGenericEffect = new Function('return ({' + method('parseGenericEffect') + '}).parseGenericEffect;')();
  const parseGenericAbility = new Function('return ({' + method('parseGenericAbility') + '}).parseGenericAbility;')();
  const attacksFrom = new Function('return ({' + method('attacksFrom') + '}).attacksFrom;')();
  const parserContext = {
    energyMap: { L: 'Lightning', C: 'Colorless', W: 'Water' },
    energyEffectType(code) {
      return ({ L: 'Lightning', C: 'Colorless', W: 'Water' })[String(code || '').toUpperCase()] || null;
    },
    parseCost(code) { return parseCost.call(this, code); },
    parseGenericEffect(text) { return parseGenericEffect.call(this, text); }
  };

  const cardMap = {
    'A1-096': { id:'A1-096',name:'Pikachu ex',jpName:'ピカチュウex',category:'Pokemon',type:'Lightning',stage:'Basic',hp:120,maxHp:120,retreat:1,weakness:'Fighting',isEx:true,pointValue:2,attacks:[] },
    'A1-097': { id:'A1-097',name:'Magnemite',jpName:'コイル',category:'Pokemon',type:'Lightning',stage:'Basic',hp:60,maxHp:60,retreat:1,weakness:'Fighting',attacks:[] },
    'A1-098': { id:'A1-098',name:'Magneton',jpName:'レアコイル',category:'Pokemon',type:'Lightning',stage:'Stage1',hp:80,maxHp:80,retreat:2,weakness:'Fighting',attacks:[] },
    'A1-099': { id:'A1-099',name:'Voltorb',jpName:'ビリリダマ',category:'Pokemon',type:'Lightning',stage:'Basic',hp:60,maxHp:60,retreat:1,weakness:'Fighting',attacks:[] },
    'A1-100': { id:'A1-100',name:'Electrode',jpName:'マルマイン',category:'Pokemon',type:'Lightning',stage:'Stage1',hp:80,maxHp:80,retreat:0,weakness:'Fighting',attacks:[] },
    lightningBench:{id:'lightningBench',name:'Lightning Bench',jpName:'雷ベンチ',category:'Pokemon',type:'Lightning',stage:'Basic',hp:50,maxHp:50,retreat:1,weakness:'Fighting',attacks:[]},
    waterBench:{id:'waterBench',name:'Water Bench',jpName:'水ベンチ',category:'Pokemon',type:'Water',stage:'Basic',hp:50,maxHp:50,retreat:1,weakness:'Lightning',attacks:[]},
    neutralTarget:{id:'neutralTarget',name:'Neutral Target',jpName:'弱点なしの対象',category:'Pokemon',type:'Colorless',stage:'Basic',hp:2000,maxHp:2000,retreat:1,weakness:'None',attacks:[]}
  };

  const baseDamage={ 'A1-096':30,'A1-097':20,'A1-098':60,'A1-099':20,'A1-100':70 };
  for(const [id,card] of Object.entries(expected)){
    const parsed=attacksFrom.call(parserContext,{attacks:{1:card.gameplay}});
    assert.equal(parsed.length,1,id+' parsed attack count');
    assert.deepEqual(parsed[0].cost,card.energy,id+' exact Energy cost');
    assert.equal(parsed[0].damage,baseDamage[id],id+' printed base damage from gameplay source');
    assert.equal(parsed[0].unsupportedEffect,false,id+' supported effect');
    if(id==='A1-096')assert.deepEqual(parsed[0].genericEffect,{damagePerBenchPokemon:30,benchPokemonType:'Lightning'});
    else assert.equal(parsed[0].genericEffect,null,id+' must not receive an invented attack effect');
    cardMap[id].attacks=parsed.map(attack=>({...attack,jpName:card.attack.name}));
  }

  const abilityText='Once during your turn, you may take a [L] Energy from your Energy Zone and attach it to this Pokémon.';
  const abilityEffect=parseGenericAbility.call(parserContext,abilityText);
  assert.deepEqual(abilityEffect,{
    action:'attachEnergySelf',energyType:'Lightning',energyCount:1,requiresActive:false,selfDamage:0
  });
  cardMap['A1-098'].ability={name:'ボルトチャージ',text:abilityText,genericEffect:abilityEffect,passive:false};

  const canPay=new Function('CARD_MAP','return ({'+method('canPay')+'}).canPay;')(cardMap);
  const getAttackAvailability=new Function('CARD_MAP','return ({'+method('getAttackAvailability')+'}).getAttackAvailability;')(cardMap);
  const calcDamagePreview=new Function('CARD_MAP','return ({'+method('calcDamagePreview')+'}).calcDamagePreview;')(cardMap);
  const attackDamageAfterDefenses=new Function('CARD_MAP','return ({'+method('attackDamageAfterDefenses')+'}).attackDamageAfterDefenses;')(cardMap);
  const attackDamageWithActiveWeakness=new Function('CARD_MAP','return ({'+method('attackDamageWithActiveWeakness')+'}).attackDamageWithActiveWeakness;')(cardMap);
  const isAttackProtected=new Function('return ({'+method('isAttackProtected')+'}).isAttackProtected;')();
  const preventFirstAttackDamage=new Function('CARD_MAP','getCardDisplayName','return ({'+method('preventFirstAttackDamage')+'}).preventFirstAttackDamage;')(cardMap,c=>c?.jpName||c?.name||'ポケモン');
  const applySpecialCondition=new Function('CARD_MAP','getCardDisplayName','return ({'+method('applySpecialCondition')+'}).applySpecialCondition;')(cardMap,c=>c?.jpName||c?.name||'ポケモン');

  const ui={toast(){},openSelectModal(){},renderMiniCard(){return '<card>'; }};
  const document={getElementById(){return null;}};
  const getCardDisplayName=card=>card?.jpName||card?.name||'ポケモン';
  const getCardDisplayAttackName=(_card,attack)=>attack?.jpName||attack?.name||'ワザ';
  const attackStart=html.indexOf('      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
  const attackEnd=html.indexOf('      runCpuTurn() {',attackStart);
  assert.ok(attackStart>=0&&attackEnd>attackStart);
  const attack=new Function(
    'CARD_MAP','ui','document','getCardDisplayName','getCardDisplayAttackName',
    'battleVfx','sound','TYPE_META','ENERGY_CODE_TO_TYPE','escapeHtml','setTimeout',
    'return ({'+html.slice(attackStart,attackEnd)+'}).attack;'
  )(
    cardMap,ui,document,getCardDisplayName,getCardDisplayAttackName,
    {triggerAttackVfx(){}},{attack(){},superEffective(){},draw(){},energy(){}},
    {Lightning:{code:'雷'},Colorless:{code:'無'},Water:{code:'水'},Fighting:{code:'闘'}},
    {},value=>String(value??''),()=>{}
  );

  const battle={
    p:null,o:null,turn:4,sessionId:1,over:false,actionLocked:false,phase:'play',currentSide:'player',
    pendingSelfKO:false,isOnlineP2P:false,isFirstTurnFor(){return false;},
    getAttackAvailability(...args){return getAttackAvailability.call(this,...args);},
    canPay(...args){return canPay.call(this,...args);},
    calcDamagePreview(...args){return calcDamagePreview.call(this,...args);},
    attackDamageAfterDefenses(...args){return attackDamageAfterDefenses.call(this,...args);},
    attackDamageWithActiveWeakness(...args){return attackDamageWithActiveWeakness.call(this,...args);},
    isAttackProtected(...args){return isAttackProtected.call(this,...args);},
    preventFirstAttackDamage(...args){return preventFirstAttackDamage.call(this,...args);},
    applySpecialCondition(...args){return applySpecialCondition.call(this,...args);},
    hasPokemonNamed(){return false;},
    energyEffectType(value){return ({Lightning:'Lightning',Colorless:'Colorless',Water:'Water',Fighting:'Fighting'})[value]||null;},
    log(){},showDmg(){},render(){},resolveKnockoutBatch(){},checkKO(){},endTurn(){},attack
  };
  const costs={
    'A1-096':['Lightning','Lightning'],
    'A1-097':['Lightning'],
    'A1-098':['Lightning','Colorless','Colorless','Colorless'],
    'A1-099':['Lightning'],
    'A1-100':['Lightning','Lightning']
  };
  function setBoards(id,side,benchIds=[]){
    const attacker={cardId:id,hp:expected[id].hp,maxHp:expected[id].hp,energies:[...costs[id]],status:null,statusEffects:[],under:[],tool:null};
    const defender={cardId:'neutralTarget',hp:2000,maxHp:2000,energies:[],status:null,statusEffects:[],under:[],tool:null};
    const own={
      active:attacker,bench:benchIds.map(cardId=>({cardId,hp:50,maxHp:50,energies:[],status:null,statusEffects:[],under:[],tool:null})),
      hand:[],deck:[],discard:[],points:0,dmgBonus:0,energyTypes:['Lightning','Colorless','Water'],lastKOByOpponentAttack:null,supporterUsed:false
    };
    const other={active:defender,bench:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,energyTypes:['Lightning','Colorless','Water'],lastKOByOpponentAttack:null,supporterUsed:false};
    battle.p=side==='player'?own:other;battle.o=side==='player'?other:own;
    battle.currentSide=side;battle.actionLocked=false;battle.over=false;battle.phase='play';battle.turn=4;
    return {attacker,defender,own,other};
  }

  for(const side of ['player','opp']){
    for(const id of ['A1-097','A1-098','A1-099','A1-100']){
      const {attacker,defender}=setBoards(id,side);
      assert.equal(battle.canPay(attacker,cardMap[id].attacks[0].cost),true,id+' exact Energy paid on '+side);
      battle.attack(side,0);
      assert.equal(defender.hp,2000-baseDamage[id],id+' production attack exact damage on '+side);
    }
    for(const scenario of [
      {bench:['waterBench'],damage:0},
      {bench:['lightningBench','waterBench'],damage:30},
      {bench:['lightningBench','waterBench','lightningBench'],damage:60}
    ]){
      const {attacker,defender}=setBoards('A1-096',side,scenario.bench);
      const preview=battle.calcDamagePreview(attacker,cardMap['A1-096'].attacks[0],defender,side);
      assert.equal(preview.final,scenario.damage,'Pikachu ex formula preview with '+scenario.bench.length+' Bench Pokémon');
      battle.attack(side,0);
      assert.equal(defender.hp,2000-scenario.damage,'Pikachu ex real attack result on '+side);
    }
  }

  const resolveGenericAbility=new Function(
    'CARD_MAP','ui','sound','battleVfx','TYPE_META','getCardDisplayName','escapeHtml',
    'return ({'+method('resolveGenericAbility')+'}).resolveGenericAbility;'
  )(cardMap,ui,{energy(){}},{triggerBurst(){}},{Lightning:{code:'雷'}},getCardDisplayName,value=>String(value??''));
  const useAbility=new Function(
    'CARD_MAP','ui','sound','battleVfx','TYPE_META','getCardDisplayName','escapeHtml',
    'return ({'+method('useAbility')+'}).useAbility;'
  )(cardMap,ui,{energy(){}},{triggerBurst(){}},{Lightning:{code:'雷'}},getCardDisplayName,value=>String(value??''));

  function abilityBattle(side,energyTypes){
    const magneton={cardId:'A1-098',hp:80,maxHp:80,energies:[],status:null,statusEffects:[],under:[],tool:null,abilityUsed:false};
    const target={cardId:'neutralTarget',hp:2000,maxHp:2000,energies:[],status:null,statusEffects:[],under:[],tool:null};
    const own={active:magneton,bench:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,energyTypes:[...energyTypes]};
    const other={active:target,bench:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,energyTypes:['Lightning','Colorless']};
    const ctx={
      p:side==='player'?own:other,o:side==='player'?other:own,currentSide:side,phase:'play',turn:4,
      actionLocked:false,over:false,isOnlineP2P:false,
      resolveGenericAbility(...args){return resolveGenericAbility.call(this,...args);},
      hasPokemonNamed(){return false;},nightmareAura(){},log(){},render(){},syncToPeer(){}
    };
    return {ctx,magneton};
  }
  {
    const {ctx,magneton}=abilityBattle('player',['Water']);
    useAbility.call(ctx,'player','active',0);
    assert.deepEqual(magneton.energies,[],'Volt Charge does not work without Lightning in Energy Zone');
    assert.equal(magneton.abilityUsed,false,'failed Volt Charge does not consume once-per-turn use');
  }
  for(const side of ['player','opp']){
    const {ctx,magneton}=abilityBattle(side,['Lightning']);
    useAbility.call(ctx,side,'active',0);
    assert.deepEqual(magneton.energies,['Lightning'],'Volt Charge attaches one Lightning Energy for '+side);
    assert.equal(magneton.abilityUsed,true,'successful Volt Charge is spent for '+side);
    useAbility.call(ctx,side,'active',0);
    assert.deepEqual(magneton.energies,['Lightning'],'Volt Charge cannot be used twice on '+side);
  }

  assert.ok(html.includes('card.isEx=!!enDetail.ex;'),'catalogue preserves Pikachu ex classification');
  assert.ok(html.includes('card.pointValue=Number(enDetail.points)||(card.isEx?2:1);'),'catalogue preserves two-point ex KO value');
  console.log('A1-096–A1-100 exact print, Pikachu ex Lightning Bench multiplier, Magneton Volt Charge, and player/CPU battle regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
