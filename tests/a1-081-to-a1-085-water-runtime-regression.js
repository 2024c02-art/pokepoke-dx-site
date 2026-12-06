'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const {
    applyJapaneseCardDetailFieldPatches,
    japaneseCardDetailFieldPatches
  } = await import('../functions/japanese-card-detail-field-patches.mjs');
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
  const html = patchBattleAttackState(
    patchBattleAttackAvailability(
      patchEnergyBlender(patchIgnoreActiveDefendingEffects(beforeDefending))
    )
  );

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
    'A1-081': {
      nameJa: 'オムナイト', dex: 138, hp: 90, stage: '1進化', retreat: 1,
      icons: ['無'],
      originalAttack: {
        name: 'バブルドレイン', damage: '40',
        effect: '',
        cost: { '水': 1 }
      },
      attack: { name: 'みずでっぽう', damage: '40', effect: '', cost: { '水': 1 } },
      gameplay: { name: 'Water Gun', cost: 'W', damage: 40, effect: null },
      energy: ['Water'], ex: false, points: 1
    },
    'A1-082': {
      nameJa: 'オムスター', dex: 139, hp: 140, stage: '2進化', retreat: 2,
      icons: ['無', '無'],
      attack: {
        name: 'こだいのうずしお',
        damage: '70',
        effect: '次の相手の番、このワザを受けたポケモンはワザが使えない。',
        cost: { '水': 1, '無': 2 }
      },
      gameplay: {
        name: 'Ancient Whirlpool', cost: 'WCC', damage: 70,
        effect: "During your opponent's next turn, the Defending Pokémon can't attack."
      },
      energy: ['Water', 'Colorless', 'Colorless'], ex: false, points: 1
    },
    'A1-083': {
      nameJa: 'フリーザー', dex: 144, hp: 100, stage: 'たね', retreat: 1,
      icons: ['無'],
      originalAttack: {
        name: 'れいとうビーム', damage: '60',
        effect: 'コインを1回投げ表なら、相手のバトルポケモンをマヒにする。',
        cost: { '水': 2, '無': 1 }
      },
      attack: {
        name: 'れいとうビーム', damage: '60',
        effect: 'コインを1回投げオモテなら、相手のバトルポケモンをマヒにする。',
        cost: { '水': 2, '無': 1 }
      },
      gameplay: {
        name: 'Ice Beam', cost: 'WWC', damage: 60,
        effect: "Flip a coin. If heads, your opponent's Active Pokémon is now Paralyzed."
      },
      energy: ['Water', 'Water', 'Colorless'], ex: false, points: 1
    },
    'A1-084': {
      nameJa: 'フリーザーex', dex: 144, hp: 140, stage: 'たね', retreat: 2,
      icons: ['無', '無'],
      originalAttack: {
        name: 'ふぶき', damage: '80',
        effect: '相手のベンチポケモンにも全員に10ダメージ。',
        cost: { '水': 3 }
      },
      attack1: { name: 'アイスウイング', damage: '40', effect: '', cost: { '水': 1, '無': 1 } },
      attack2: {
        name: 'ふぶき', damage: '80',
        effect: '相手のベンチポケモン全員にも10ダメージ。',
        cost: { '水': 3 }
      },
      gameplay1: { name: 'Ice Wing', cost: 'WC', damage: 40, effect: null },
      gameplay2: {
        name: 'Blizzard', cost: 'WWW', damage: 80,
        effect: "This attack also does 10 damage to each of your opponent's Benched Pokémon."
      },
      energy1: ['Water', 'Colorless'], energy2: ['Water', 'Water', 'Water'],
      ex: true, points: 2
    },
    'A1-085': {
      nameJa: 'コアルヒー', dex: 580, hp: 50, stage: 'たね', retreat: 1,
      icons: ['無'],
      attack: { name: 'はばたく', damage: '30', effect: '', cost: { '無': 2 } },
      gameplay: { name: 'Flap', cost: 'CC', damage: 30, effect: null },
      energy: ['Colorless', 'Colorless'], ex: false, points: 1
    }
  };

  for (const [id, card] of Object.entries(expected)) {
    const raw = rawDetails[id];
    assert.ok(raw && raw.identityVerified, id + ' exact Japanese print identity');
    assert.equal(raw.nameJa, card.nameJa, id + ' exact Japanese card name');
    assert.equal(raw.hp, card.hp, id + ' printed HP');
    assert.equal(raw.typeJa, '水', id + ' printed Water type');
    assert.equal(raw.stageJa, card.stage, id + ' printed evolution stage');
    assert.equal(raw.weaknessText, '雷', id + ' printed Lightning Weakness');
    assert.equal(raw.retreatCost, card.retreat, id + ' printed Retreat Cost');
    assert.equal(raw.nationalDexNumber, null, id + ' previous embedded National Pokédex number');
    assert.deepEqual(raw.abilities, [], id + ' must not receive an unprinted Ability');
    const printedIcons = id === 'A1-082' || id === 'A1-084' ? ['無'] : card.icons;
    assert.deepEqual(raw.retreatEnergyIcons, printedIcons,
      id + ' existing Retreat icon record must match its guarded source value');
    if (id === 'A1-084') {
      const previousAttacks = [card.attack1, card.originalAttack];
      assert.deepEqual(raw.attacks, previousAttacks,
        'A1-084 exact two-attack source record must be guarded before correction');
      assert.deepEqual(japaneseCardDetailFieldPatches[id].replaceAttackListFrom,
        previousAttacks, 'A1-084 correction must guard both exact prior attacks');
    } else if (card.originalAttack) {
      assert.deepEqual(raw.attacks, [card.originalAttack],
        id + ' source attack text must be guarded before exact correction');
      if (id === 'A1-081' || id === 'A1-083') {
        assert.deepEqual(japaneseCardDetailFieldPatches[id].replaceAttackListFrom,
          [card.originalAttack], id + ' correction must guard the exact prior attack record');
      }
    } else {
      assert.deepEqual(raw.attacks, [card.attack], id + ' exact Japanese attack data');
    }
    assert.equal(japaneseCardDetailFieldPatches[id].nationalDexNumber, card.dex,
      id + ' official National Pokédex number');
    assert.equal(japaneseCardDetailFieldPatches[id].weaknessValue, '+20',
      id + ' printed Weakness modifier');
  }

  applyJapaneseCardDetailFieldPatches(details);
  for (const [id, card] of Object.entries(expected)) {
    assert.equal(details[id].nationalDexNumber, card.dex, id + ' corrected National Pokédex number');
    assert.equal(details[id].weaknessValue, '+20', id + ' corrected Weakness modifier');
    assert.deepEqual(details[id].retreatEnergyIcons, card.icons, id + ' printed Retreat icons');
    if (id === 'A1-084') {
      assert.deepEqual(details[id].attacks, [card.attack1, card.attack2],
        'A1-084 Blizzard Japanese wording must be corrected');
    } else {
      assert.deepEqual(details[id].attacks, [card.attack],
        id + ' exact Japanese attack record after correction');
    }
  }

  // The upstream catalogue must retain exact point values and ex classification.
  assert.ok(html.includes('card.isEx=!!enDetail.ex;'),
    'production catalogue must preserve upstream ex classification');
  assert.ok(html.includes('card.pointValue=Number(enDetail.points)||(card.isEx?2:1);'),
    'production catalogue must preserve two-point ex Knock Outs');

  const parseCost = new Function('return ({' + method('parseCost') + '}).parseCost;')();
  const parseGenericEffect = new Function('return ({' + method('parseGenericEffect') + '}).parseGenericEffect;')();
  const attacksFrom = new Function('return ({' + method('attacksFrom') + '}).attacksFrom;')();
  const parserContext = {
    energyMap: { W: 'Water', C: 'Colorless', L: 'Lightning' },
    energyEffectType(code) {
      return ({ W: 'Water', C: 'Colorless', L: 'Lightning' })[String(code || '').toUpperCase()] || null;
    },
    parseCost(code) { return parseCost.call(this, code); },
    parseGenericEffect(text) { return parseGenericEffect.call(this, text); }
  };

  const CARD_MAP = {
    'A1-081': { id: 'A1-081', name: 'Omanyte', jpName: 'オムナイト', category: 'Pokemon', type: 'Water', stage: 'Stage1', hp: 90, maxHp: 90, retreat: 1, weakness: 'Lightning', isEx: false, pointValue: 1, attacks: [] },
    'A1-082': { id: 'A1-082', name: 'Omastar', jpName: 'オムスター', category: 'Pokemon', type: 'Water', stage: 'Stage2', hp: 140, maxHp: 140, retreat: 2, weakness: 'Lightning', isEx: false, pointValue: 1, attacks: [] },
    'A1-083': { id: 'A1-083', name: 'Articuno', jpName: 'フリーザー', category: 'Pokemon', type: 'Water', stage: 'Basic', hp: 100, maxHp: 100, retreat: 1, weakness: 'Lightning', isEx: false, pointValue: 1, attacks: [] },
    'A1-084': { id: 'A1-084', name: 'Articuno ex', jpName: 'フリーザーex', category: 'Pokemon', type: 'Water', stage: 'Basic', hp: 140, maxHp: 140, retreat: 2, weakness: 'Lightning', isEx: true, pointValue: 2, attacks: [] },
    'A1-085': { id: 'A1-085', name: 'Ducklett', jpName: 'コアルヒー', category: 'Pokemon', type: 'Water', stage: 'Basic', hp: 50, maxHp: 50, retreat: 1, weakness: 'Lightning', isEx: false, pointValue: 1, attacks: [] },
    neutralTarget: { id: 'neutralTarget', name: 'Neutral Target', jpName: '無属性の対象', category: 'Pokemon', type: 'Colorless', stage: 'Basic', hp: 5000, maxHp: 5000, retreat: 1, weakness: 'None', attacks: [{ name: 'Dummy Attack', cost: ['Colorless'], damage: 10, text: '', genericEffect: null }] },
    lightningAttacker: { id: 'lightningAttacker', name: 'Lightning Test', jpName: '雷テスト', category: 'Pokemon', type: 'Lightning', stage: 'Basic', hp: 100, maxHp: 100, retreat: 1, weakness: 'None', attacks: [{ name: 'Lightning Test', cost: ['Lightning'], damage: 40, text: '', genericEffect: null }] }
  };

  for (const [id, card] of Object.entries(expected)) {
    const print = CARD_MAP[id];
    const parsedAttacks = id === 'A1-084'
      ? [card.gameplay1, card.gameplay2].map(gameplay => attacksFrom.call(parserContext, { attacks: { 1: gameplay } })[0])
      : [attacksFrom.call(parserContext, { attacks: { 1: card.gameplay } })[0]];
    const expectedCount = id === 'A1-084' ? 2 : 1;
    assert.equal(parsedAttacks.length, expectedCount,
      id + ' parser calls must yield the printed number of attacks');
    const expectedAttacks = id === 'A1-084' ? [card.gameplay1, card.gameplay2] : [card.gameplay];
    for (let i = 0; i < expectedAttacks.length; i++) {
      const source = expectedAttacks[i];
      const parsed = parsedAttacks[i];
      assert.deepEqual(parsed.cost, card[id === 'A1-084' ? (i===0?'energy1':'energy2') : 'energy'],
        id + ' attack ' + i + ' exact Energy cost');
      assert.equal(parsed.unsupportedEffect, false, id + ' attack ' + i + ' must not be blocked as unsupported');
      assert.equal(parsed.damage, source.damage, id + ' attack ' + i + ' exact base damage');
      if (id === 'A1-082') {
        assert.deepEqual(parsed.genericEffect, { defendingCannotAttackNextTurn: true },
          'Omastar must parse Defending attack lock');
      } else if (id === 'A1-083') {
        assert.deepEqual(parsed.genericEffect, { opponentStatusesIfHeads: ['Paralyzed'] },
          'Articuno Ice Beam must parse heads-only Paralyzed');
      } else if (id === 'A1-084' && i === 1) {
        assert.deepEqual(parsed.genericEffect, { benchAllDamage: 10 },
          'Articuno ex Blizzard must parse damage to every opposing Benched Pokémon');
      } else {
        assert.equal(parsed.genericEffect, null, id + ' attack ' + i + ' must not receive an unprinted effect');
      }
      source.jpName = (id === 'A1-084' ? (i===0?card.attack1.name:card.attack2.name) : card.attack.name);
      print.attacks.push({ ...parsed, jpName: source.jpName });
    }
  }
  for (const [id, card] of Object.entries(expected)) {
    assert.equal(CARD_MAP[id].attacks.length, id==='A1-084'?2:1,
      id + ' parsed attack count');
  }

  const canPay = new Function('CARD_MAP', 'return ({' + method('canPay') + '}).canPay;')(CARD_MAP);
  const getAttackAvailability = new Function('CARD_MAP',
    'return ({' + method('getAttackAvailability') + '}).getAttackAvailability;'
  )(CARD_MAP);
  const calcDamagePreview = new Function('CARD_MAP',
    'return ({' + method('calcDamagePreview') + '}).calcDamagePreview;'
  )(CARD_MAP);
  const attackDamageAfterDefenses = new Function('CARD_MAP',
    'return ({' + method('attackDamageAfterDefenses') + '}).attackDamageAfterDefenses;'
  )(CARD_MAP);
  const attackDamageWithActiveWeakness = new Function('CARD_MAP',
    'return ({' + method('attackDamageWithActiveWeakness') + '}).attackDamageWithActiveWeakness;'
  )(CARD_MAP);
  const isAttackProtected = new Function('return ({' + method('isAttackProtected') + '}).isAttackProtected;')();
  const preventFirstAttackDamage = new Function('CARD_MAP', 'getCardDisplayName',
    'return ({' + method('preventFirstAttackDamage') + '}).preventFirstAttackDamage;'
  )(CARD_MAP, card => card?.jpName || card?.name || 'ポケモン');
  const applySpecialCondition = new Function('CARD_MAP', 'getCardDisplayName',
    'return ({' + method('applySpecialCondition') + '}).applySpecialCondition;'
  )(CARD_MAP, card => card?.jpName || card?.name || 'ポケモン');
  const resolveKnockoutBatch = new Function(
    'CARD_MAP', 'getCardDisplayName',
    'return ({' + method('resolveKnockoutBatch') + '}).resolveKnockoutBatch;'
  )(CARD_MAP, card => card?.jpName || card?.name || 'ポケモン');

  const logs = [];
  const ui = { toast() {}, openSelectModal() {}, renderMiniCard(id) { return '<card>'+id+'</card>'; } };
  const document = { getElementById() { return null; } };
  const getCardDisplayName = card => card?.jpName || card?.name || 'ポケモン';
  const getCardDisplayAttackName = (_card, attack) => attack?.jpName || attack?.name || 'ワザ';
  const attackStart = html.indexOf('      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
  const attackEnd = html.indexOf('      runCpuTurn() {', attackStart);
  assert.ok(attackStart >= 0 && attackEnd > attackStart, 'production battle.attack method must exist');
  const attack = new Function(
    'CARD_MAP','ui','document','getCardDisplayName','getCardDisplayAttackName',
    'battleVfx','sound','TYPE_META','ENERGY_CODE_TO_TYPE','escapeHtml','setTimeout',
    'return ({'+html.slice(attackStart,attackEnd)+'}).attack;'
  )(
    CARD_MAP,ui,document,getCardDisplayName,getCardDisplayAttackName,
    {triggerAttackVfx(){}},{attack(){},superEffective(){},draw(){}},
    {Water:{code:'水'},Lightning:{code:'雷'},Colorless:{code:'無'}},
    {},value=>String(value??''),()=>{}
  );

  const battle = {
    p:null,o:null,turn:4,sessionId:1,over:false,actionLocked:false,
    phase:'play',currentSide:'player',pendingSelfKO:false,isOnlineP2P:false,
    isFirstTurnFor(){return false;},
    getAttackAvailability(...args){return getAttackAvailability.call(this,...args);},
    hasPokemonNamed(){return false;},
    canPay(...args){return canPay.call(this,...args);},
    calcDamagePreview(...args){return calcDamagePreview.call(this,...args);},
    attackDamageAfterDefenses(...args){return attackDamageAfterDefenses.call(this,...args);},
    attackDamageWithActiveWeakness(...args){return attackDamageWithActiveWeakness.call(this,...args);},
    isAttackProtected(...args){return isAttackProtected.call(this,...args);},
    preventFirstAttackDamage(...args){return preventFirstAttackDamage.call(this,...args);},
    applySpecialCondition(...args){return applySpecialCondition.call(this,...args);},
    log(message){logs.push(String(message));},
    showDmg(){},render(){},resolveKnockoutBatch(){},endTurn(){},
    attack
  };

  const costs = {
    'A1-081':['Water'],
    'A1-082':['Water','Colorless','Colorless'],
    'A1-083':['Water','Water','Colorless'],
    'A1-084':[['Water','Colorless'],['Water','Water','Water']],
    'A1-085':['Colorless','Colorless']
  };
  const baseDamage = {'A1-081':40,'A1-082':70,'A1-083':60,'A1-085':30};

  function setBoards(id,side,energies,opposingBench=[]) {
    const attacker={cardId:id,hp:expected[id].hp,maxHp:expected[id].hp,energies:[...energies],status:null,statusEffects:[],under:[],tool:null};
    const defender={cardId:'neutralTarget',hp:5000,maxHp:5000,energies:[],status:null,statusEffects:[],under:[],tool:null};
    const own={active:attacker,bench:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,energyTypes:['Water','Lightning','Colorless'],lastKOByOpponentAttack:null,supporterUsed:false,name:'Player'};
    const other={active:defender,bench:opposingBench,hand:[],deck:[],discard:[],points:0,dmgBonus:0,energyTypes:['Water','Lightning','Colorless'],lastKOByOpponentAttack:null,supporterUsed:false,name:'CPU'};
    battle.p=side==='player'?own:other;
    battle.o=side==='player'?other:own;
    battle.currentSide=side;
    battle.actionLocked=false;battle.pendingAttackChoice=null;battle.over=false;battle.phase='play';battle.turn=4;
    return {attacker,defender,own,other};
  }

  // Ordinary attacks use the exact production cost/damage for both player and CPU.
  for(const id of ['A1-081','A1-083','A1-085']){
    const card=expected[id];
    for(const side of ['player','opp']){
      const {attacker,defender}=setBoards(id,side,card.energy);
      const parsed=CARD_MAP[id].attacks[0];
      assert.equal(battle.canPay({...attacker,energies:card.energy.slice(0,-1)},parsed.cost),false,id+' rejects one missing Energy');
      assert.equal(battle.canPay(attacker,parsed.cost),true,id+' accepts exact printed Energy');
      if(id==='A1-083') continue;
      battle.attack(side,0);
      assert.equal(defender.hp,5000-baseDamage[id],id+' player/CPU exact printed damage');
      assert.ok(logs.some(x=>x.includes(card.attack.name)),id+' Japanese attack name retained in battle log');
    }
  }

  // Omastar Ancient Whirlpool: the Active Defending Pokémon is locked for the opponent's next turn.
  for(const side of ['player','opp']){
    const {defender}=setBoards('A1-082',side,costs['A1-082']);
    battle.attack(side,0);
    assert.equal(defender.hp,4930,'Omastar must deal 70 before applying its attack lock');
    assert.equal(defender.attackBlockedUntilTurn,5,'Omastar must lock the Defending Active through next turn');
    const nextSide=side==='player'?'opp':'player';
    battle.currentSide=nextSide;battle.turn=5;
    const lock=CARD_MAP['A1-085'].attacks[0];
    const availability=battle.getAttackAvailability(nextSide,defender,lock);
    assert.equal(availability.ok,false,'the affected Defending Pokémon cannot attack during its next turn');
  }

  // Articuno Ice Beam: heads Paralyzes the opponent Active; tails applies no condition.
  for(const side of ['player','opp']){
    for(const scenario of [
      {roll:0.1,expectedStatus:'Paralyzed',label:'heads'},
      {roll:0.9,expectedStatus:null,label:'tails'}
    ]){
      const {defender}=setBoards('A1-083',side,costs['A1-083']);
      const savedRandom=Math.random;
      Math.random=()=>scenario.roll;
      try{battle.attack(side,0);}finally{Math.random=savedRandom;}
      assert.equal(defender.hp,4940,'Ice Beam must deal 60 on '+scenario.label);
      assert.equal(defender.status,scenario.expectedStatus,
        'Ice Beam must set Paralyzed only on heads for '+side);
      assert.deepEqual(defender.statusEffects,[],
        'Ice Beam must not record Paralyzed as a Poison/Burn status effect');
    }
  }

  // Articuno ex Blizzard hits Active for 80 and every opposing Bench Pokémon for 10.
  for(const side of ['player','opp']){
    const bench=[
      {cardId:'A1-085',hp:50,maxHp:50,energies:[],status:null,statusEffects:[],under:[],tool:null},
      {cardId:'A1-081',hp:90,maxHp:90,energies:[],status:null,statusEffects:[],under:[],tool:null},
      {cardId:'A1-082',hp:140,maxHp:140,energies:[],status:null,statusEffects:[],under:[],tool:null}
    ];
    const {defender,other}=setBoards('A1-084',side,costs['A1-084'][1],bench);
    const attackingBoard=side==='player'?battle.p:battle.o;
    const attacker=attackingBoard.active;
    assert.equal(battle.canPay({...attacker,energies:['Water','Water']},CARD_MAP['A1-084'].attacks[1].cost),false,
      'Blizzard rejects two Water instead of three for '+side);
    assert.equal(battle.canPay(attacker,CARD_MAP['A1-084'].attacks[1].cost),true,
      'Blizzard accepts three Water for '+side);
    battle.attack(side,1);
    assert.equal(defender.hp,4920,'Blizzard deals 80 to the opposing Active');
    assert.deepEqual(bench.map(x=>x.hp),[40,80,130],
      'Blizzard must deal exactly 10 damage to every opposing Bench Pokémon');
    assert.ok(logs.some(x=>x.includes('ベンチ')&&x.includes('10ダメージ')),
      'Blizzard must report bench damage');
  }

  // Articuno ex is an ex Pokémon and awards two points when Knocked Out.
  {
    const attackingInst={cardId:'neutralTarget',hp:100,maxHp:100,energies:[],status:null,statusEffects:[],under:[],tool:null};
    const articunoEx={cardId:'A1-084',hp:0,maxHp:140,energies:[],status:null,statusEffects:[],under:[],tool:null};
    const replacement={cardId:'neutralTarget',hp:5000,maxHp:5000,energies:[],status:null,statusEffects:[],under:[],tool:null};
    const playerBoard={active:attackingInst,bench:[],points:0,name:'Player',discard:[],lastKOByOpponentAttack:null};
    const cpuBoard={active:articunoEx,bench:[replacement],points:0,name:'CPU',discard:[],lastKOByOpponentAttack:null};
    const koHarness={
      p:playerBoard,o:cpuBoard,turn:4,over:false,isOnlineP2P:false,
      pendingCpuPromotionAfterPlayer:false,pendingSelfKO:false,
      log(message){logs.push(String(message));},render(){},showDmg(){},
      endMatch(){throw new Error('Unexpected end during Articuno ex two-point KO');},
      openPromotionSelector(){}
    };
    const result=resolveKnockoutBatch.call(koHarness,{attackingSide:'player',attackingInst,defendingInst:articunoEx,afterAttack:true});
    assert.equal(result,true,'production KO batch must resolve Articuno ex');
    assert.equal(playerBoard.points,2,'Articuno ex must award exactly two points');
    assert.ok(cpuBoard.discard.includes('A1-084'),'Articuno ex must enter the discard pile');
  }

  // All five A1 Water Pokémon carry Lightning Weakness +20.
  for(const [id,card] of Object.entries(expected)){
    const defender={cardId:id,hp:card.hp,maxHp:card.hp,energies:[],status:null,statusEffects:[],under:[],tool:null};
    const attacker={cardId:'lightningAttacker',hp:100,maxHp:100,energies:['Lightning'],status:null,statusEffects:[],under:[],tool:null};
    battle.p={active:attacker,bench:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,energyTypes:['Lightning']};
    battle.o={active:defender,bench:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,energyTypes:['Lightning']};
    const preview=calcDamagePreview.call(battle,attacker,CARD_MAP.lightningAttacker.attacks[0],defender,'player');
    assert.deepEqual(preview,{final:60,isWeak:true,isProtected:false},id+' Lightning Weakness must be +20');
  }

  console.log('A1-081–A1-085 exact Japanese data, Omanyte attack correction, Omastar next-turn attack lock, Articuno heads-only Paralyzed, Articuno ex all-Bench Blizzard and two-point Knock Out, Ducklett Flap, exact Energy and Weakness regressions passed.');
})().catch(error=>{
  console.error(error);
  process.exitCode=1;
});
