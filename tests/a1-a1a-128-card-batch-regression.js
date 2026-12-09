'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const { applyJapaneseCardDetailFieldPatches } = require('../functions/japanese-card-detail-field-patches.mjs');
const { HTML_RUNTIME_PATCHES } = require('../scripts/pages-runtime-patches.mjs');

const fixture = JSON.parse(fs.readFileSync('tests/fixtures/a1-a1a-128-gameplay.json', 'utf8'));
const BATCH_PRINT_IDS = [
  "A1-104",
  "A1-105",
  "A1-106",
  "A1-107",
  "A1-108",
  "A1-109",
  "A1-110",
  "A1-111",
  "A1-112",
  "A1-113",
  "A1-114",
  "A1-115",
  "A1-116",
  "A1-117",
  "A1-118",
  "A1-119",
  "A1-120",
  "A1-121",
  "A1-122",
  "A1-123",
  "A1-124",
  "A1-125",
  "A1-126",
  "A1-127",
  "A1-128",
  "A1-129",
  "A1-130",
  "A1-131",
  "A1-132",
  "A1-133",
  "A1-134",
  "A1-135",
  "A1-136",
  "A1-137",
  "A1-138",
  "A1-139",
  "A1-140",
  "A1-141",
  "A1-142",
  "A1-143",
  "A1-144",
  "A1-145",
  "A1-146",
  "A1-147",
  "A1-148",
  "A1-149",
  "A1-150",
  "A1-151",
  "A1-152",
  "A1-153",
  "A1-154",
  "A1-155",
  "A1-156",
  "A1-157",
  "A1-158",
  "A1-159",
  "A1-160",
  "A1-161",
  "A1-162",
  "A1-163",
  "A1-164",
  "A1-165",
  "A1-166",
  "A1-167",
  "A1-168",
  "A1-169",
  "A1-170",
  "A1-171",
  "A1-172",
  "A1-173",
  "A1-174",
  "A1-175",
  "A1-176",
  "A1-177",
  "A1-178",
  "A1-179",
  "A1-180",
  "A1-181",
  "A1-182",
  "A1-183",
  "A1-184",
  "A1-186",
  "A1-187",
  "A1-188",
  "A1-189",
  "A1-190",
  "A1-191",
  "A1-192",
  "A1-193",
  "A1-194",
  "A1-195",
  "A1-196",
  "A1-197",
  "A1-198",
  "A1-199",
  "A1-200",
  "A1-201",
  "A1-202",
  "A1-203",
  "A1-204",
  "A1-206",
  "A1-207",
  "A1-208",
  "A1-209",
  "A1-211",
  "A1-212",
  "A1-213",
  "A1-214",
  "A1-215",
  "A1A-001",
  "A1A-002",
  "A1A-003",
  "A1A-004",
  "A1A-005",
  "A1A-006",
  "A1A-007",
  "A1A-008",
  "A1A-009",
  "A1A-010",
  "A1A-011",
  "A1A-012",
  "A1A-013",
  "A1A-014",
  "A1A-015",
  "A1A-016",
  "A1A-017",
  "A1A-018",
  "A1A-019"
];

function parseObjectAfter(source, marker) {
  const markerIndex = source.indexOf(marker);
  assert.ok(markerIndex >= 0, 'missing source marker: ' + marker);
  const start = source.indexOf('{', markerIndex);
  assert.ok(start >= 0, 'missing object after marker: ' + marker);
  let depth = 0, quote = '', escaped = false;
  for (let i = start; i < source.length; i++) {
    const ch = source[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === quote) quote = '';
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '{') depth++;
    else if (ch === '}' && --depth === 0) return JSON.parse(source.slice(start, i + 1));
  }
  throw new Error('unterminated object after ' + marker);
}

function extractMethod(source, name) {
  const start = source.indexOf('\n      ' + name + '(');
  assert.ok(start >= 0, 'missing production method: ' + name);
  const end = source.indexOf('\n      },', start);
  assert.ok(end > start, 'could not isolate production method: ' + name);
  return source.slice(start + 7, end + 8);
}

const rawHtml = fs.readFileSync('index.html', 'utf8');
let productionHtml = rawHtml;
for (const [patchName, applyPatch] of HTML_RUNTIME_PATCHES) {
  productionHtml = applyPatch(productionHtml);
  assert.equal(typeof productionHtml, 'string', patchName + ' must return HTML');
}

const japaneseDetails = parseObjectAfter(productionHtml, 'const JAPANESE_CARD_DETAILS = ');
applyJapaneseCardDetailFieldPatches(japaneseDetails);

// Directly reviewed against the exact Japanese A1 card faces and their Japanese card records.
// This independent snapshot prevents a same-ID data fixture from silently certifying itself.
const EXACT_A1_104_TO_119 = {
  "A1-104": { nameJa:"サンダーex", hp:130, typeJa:"雷", stageJa:"たね", nationalDexNumber:145, weaknessText:"雷", retreatCost:1, retreatEnergyIcons:["無"], abilities:0, attacks:[
    {name:"つつく",damage:"20",effect:"",cost:{"雷":1}},
    {name:"ハリケーンサンダー",damage:"50",effect:"コインを4回投げ、オモテの数×50ダメージ。",cost:{"雷":3}}
  ]},
  "A1-105": { nameJa:"シママ", hp:60, typeJa:"雷", stageJa:"たね", nationalDexNumber:522, weaknessText:"闘", retreatCost:1, retreatEnergyIcons:["無"], abilities:0, attacks:[
    {name:"エレキック",damage:"20",effect:"",cost:{"雷":1}}
  ]},
  "A1-106": { nameJa:"ゼブライカ", hp:90, typeJa:"雷", stageJa:"1進化", nationalDexNumber:523, weaknessText:"闘", retreatCost:1, retreatEnergyIcons:["無"], abilities:0, attacks:[
    {name:"サンダーアロー",damage:"",effect:"相手のポケモン1匹に30ダメージ。",cost:{"雷":1}}
  ]},
  "A1-107": { nameJa:"シビシラス", hp:30, typeJa:"雷", stageJa:"たね", nationalDexNumber:602, weaknessText:"闘", retreatCost:1, retreatEnergyIcons:["無"], abilities:0, attacks:[
    {name:"プチでんき",damage:"30",effect:"",cost:{"雷":1}}
  ]},
  "A1-108": { nameJa:"シビビール", hp:80, typeJa:"雷", stageJa:"1進化", nationalDexNumber:603, weaknessText:"闘", retreatCost:2, retreatEnergyIcons:["無","無"], abilities:0, attacks:[
    {name:"ヘッドボルト",damage:"40",effect:"",cost:{"雷":1}}
  ]},
  "A1-109": { nameJa:"シビルドン", hp:140, typeJa:"雷", stageJa:"2進化", nationalDexNumber:604, weaknessText:"闘", retreatCost:3, retreatEnergyIcons:["無","無","無"], abilities:0, attacks:[
    {name:"かみなりのキバ",damage:"80",effect:"コインを1回投げオモテなら、相手のバトルポケモンをマヒにする。",cost:{"雷":2,"無":1}}
  ]},
  "A1-110": { nameJa:"エリキテル", hp:60, typeJa:"雷", stageJa:"たね", nationalDexNumber:694, weaknessText:"闘", retreatCost:1, retreatEnergyIcons:["無"], abilities:0, attacks:[
    {name:"しっぽではたく",damage:"20",effect:"",cost:{"雷":1}}
  ]},
  "A1-111": { nameJa:"エレザード", hp:90, typeJa:"雷", stageJa:"1進化", nationalDexNumber:695, weaknessText:"闘", retreatCost:1, retreatEnergyIcons:["無"], abilities:0, attacks:[
    {name:"でんこうせっか",damage:"40",effect:"コインを1回投げオモテなら、40ダメージ追加。",cost:{"無":2}}
  ]},
  "A1-112": { nameJa:"バチンウニ", hp:70, typeJa:"雷", stageJa:"たね", nationalDexNumber:871, weaknessText:"闘", retreatCost:1, retreatEnergyIcons:["無"], abilities:0, attacks:[
    {name:"でんきショック",damage:"30",effect:"コインを1回投げオモテなら、相手のバトルポケモンをマヒにする。",cost:{"雷":2}}
  ]},
  "A1-113": { nameJa:"ピッピ", hp:60, typeJa:"超", stageJa:"たね", nationalDexNumber:35, weaknessText:"鋼", retreatCost:1, retreatEnergyIcons:["無"], abilities:0, attacks:[
    {name:"ビンタ",damage:"20",effect:"",cost:{"超":1}}
  ]},
  "A1-114": { nameJa:"ピクシー", hp:100, typeJa:"超", stageJa:"1進化", nationalDexNumber:36, weaknessText:"鋼", retreatCost:1, retreatEnergyIcons:["無"], abilities:0, attacks:[
    {name:"マジカルショット",damage:"40",effect:"",cost:{"超":1}}
  ]},
  "A1-115": { nameJa:"ケーシィ", hp:60, typeJa:"超", stageJa:"たね", nationalDexNumber:63, weaknessText:"悪", retreatCost:1, retreatEnergyIcons:["無"], abilities:0, attacks:[
    {name:"テレポート",damage:"",effect:"このポケモンをベンチポケモンと入れ替える。",cost:{"無":1}}
  ]},
  "A1-116": { nameJa:"ユンゲラー", hp:80, typeJa:"超", stageJa:"1進化", nationalDexNumber:64, weaknessText:"悪", retreatCost:2, retreatEnergyIcons:["無","無"], abilities:0, attacks:[
    {name:"ちょうねんりき",damage:"60",effect:"",cost:{"超":1,"無":2}}
  ]},
  "A1-117": { nameJa:"フーディン", hp:130, typeJa:"超", stageJa:"2進化", nationalDexNumber:65, weaknessText:"悪", retreatCost:2, retreatEnergyIcons:["無","無"], abilities:0, attacks:[
    {name:"サイコキネシス",damage:"60",effect:"相手のバトルポケモンのエネルギーの数×30ダメージ追加。",cost:{"超":1,"無":2}}
  ]},
  "A1-118": { nameJa:"ヤドン", hp:70, typeJa:"超", stageJa:"たね", nationalDexNumber:79, weaknessText:"悪", retreatCost:2, retreatEnergyIcons:["無","無"], abilities:0, attacks:[
    {name:"しっぽではたく",damage:"30",effect:"",cost:{"超":1,"無":1}}
  ]},
  "A1-119": { nameJa:"ヤドラン", hp:130, typeJa:"超", stageJa:"1進化", nationalDexNumber:80, weaknessText:"悪", retreatCost:3, retreatEnergyIcons:["無","無","無"], abilities:0, attacks:[
    {name:"ちょうねんりき",damage:"80",effect:"",cost:{"超":2,"無":1}}
  ]}
};
for (const [id, expected] of Object.entries(EXACT_A1_104_TO_119)) {
  const actual = japaneseDetails[id];
  assert.ok(actual, id + ' exact Japanese print record must exist');
  const projection = {
    nameJa: actual.nameJa,
    hp: Number(actual.hp),
    typeJa: actual.typeJa,
    stageJa: actual.stageJa,
    nationalDexNumber: Number(actual.nationalDexNumber),
    weaknessText: actual.weaknessText,
    retreatCost: Number(actual.retreatCost),
    retreatEnergyIcons: actual.retreatEnergyIcons || [],
    abilities: (actual.abilities || []).length,
    attacks: (actual.attacks || []).map(attack => ({
      name: attack.name,
      damage: String(attack.damage ?? ''),
      effect: attack.effect || '',
      cost: attack.cost || {}
    }))
  };
  assert.deepEqual(projection, expected, id + ' must match the independently reviewed Japanese card face');
}


const supplementStart = productionHtml.indexOf('const CARD_DATA_SUPPLEMENT = {');
const supplementEnd = productionHtml.indexOf('\n    };', supplementStart);
assert.ok(supplementStart >= 0 && supplementEnd > supplementStart, 'production CARD_DATA_SUPPLEMENT must exist');
const supplement = productionHtml.slice(supplementStart, supplementEnd);

const parseCost = new Function('return ({' + extractMethod(supplement, 'parseCost') + '}).parseCost;')();
const parseGenericEffect = new Function('return ({' + extractMethod(supplement, 'parseGenericEffect') + '}).parseGenericEffect;')();
const parseGenericAbility = new Function('return ({' + extractMethod(supplement, 'parseGenericAbility') + '}).parseGenericAbility;')();
const attacksFrom = new Function('return ({' + extractMethod(supplement, 'attacksFrom') + '}).attacksFrom;')();

const ENERGY_MAP = {
  G: 'Grass', R: 'Fire', W: 'Water', L: 'Lightning', P: 'Psychic',
  F: 'Fighting', D: 'Darkness', M: 'Metal', C: 'Colorless'
};
const JAPANESE_ENERGY_MAP = {
  草: 'Grass', 炎: 'Fire', 水: 'Water', 雷: 'Lightning', 超: 'Psychic',
  闘: 'Fighting', 悪: 'Darkness', 鋼: 'Metal', 無: 'Colorless', 竜: 'Dragon'
};
const TYPE_MAP = {
  草: 'Grass', 炎: 'Fire', 水: 'Water', 雷: 'Lightning', 超: 'Psychic',
  闘: 'Fighting', 悪: 'Darkness', 鋼: 'Metal', 無: 'Colorless', 竜: 'Dragon'
};
const STAGE_MAP = { たね: 'Basic', '1進化': 'Stage 1', '2進化': 'Stage 2' };
const parserContext = {
  energyMap: ENERGY_MAP,
  energyEffectType(value) {
    const raw = String(value || '').trim();
    return ENERGY_MAP[raw.toUpperCase()] ||
      ({grass:'Grass',fire:'Fire',water:'Water',lightning:'Lightning',psychic:'Psychic',
        fighting:'Fighting',darkness:'Darkness',metal:'Metal',colorless:'Colorless',dragon:'Dragon'})[raw.toLowerCase()] || null;
  },
  parseCost(value) { return parseCost.call(this, value); },
  parseGenericEffect(value) { return parseGenericEffect.call(this, value); },
  parseGenericAbility(value) { return parseGenericAbility.call(this, value); }
};

function sorted(values) { return [...values].sort(); }
function japaneseCostToEnglish(cost) {
  return sorted(Object.entries(cost || {}).flatMap(([key, count]) =>
    Array.from({length:Number(count)||0}, () => JAPANESE_ENERGY_MAP[key])
  ));
}
function normalizeWeakness(value) {
  const raw = String(value || '').trim();
  return !raw || raw === '—' || raw === '－' || raw.toLowerCase() === 'none' ? 'None' : (TYPE_MAP[raw] || raw);
}

assert.equal(fixture.length, 128, 'the single work unit must contain exactly 128 prints');
assert.deepEqual(fixture.map(card => card.id), BATCH_PRINT_IDS,
  'the fixture and reviewed 128-print list must stay in the same exact order');
assert.equal(new Set(BATCH_PRINT_IDS).size, 128, 'no duplicate print IDs are allowed');

const CARD_MAP = {};
const auditIssues = [];
function auditEqual(actual, expected, label) {
  try { assert.equal(actual, expected, label); }
  catch (error) { auditIssues.push(label + ': ' + JSON.stringify(actual) + ' !== ' + JSON.stringify(expected)); }
}
function auditDeepEqual(actual, expected, label) {
  try { assert.deepEqual(actual, expected, label); }
  catch (error) { auditIssues.push(label + ': ' + JSON.stringify(actual) + ' !== ' + JSON.stringify(expected)); }
}
function auditOk(value, label) {
  if (!value) auditIssues.push(label + ': missing / unsupported');
}

for (const gameCard of fixture) {
  const id = gameCard.id;
  const jp = japaneseDetails[id];
  auditOk(jp, id + ' Japanese print record must exist');
  if (!jp) continue;
  auditEqual(jp.detailAvailable, true, id + ' Japanese details must be available');
  auditEqual(jp.identityVerified, true, id + ' exact print identity flag must be retained');
  auditEqual(jp.nameJa, gameCard.nameJa, id + ' exact Japanese card name');
  auditEqual(Number(jp.hp), gameCard.health, id + ' printed HP must agree with the independently checked card record');
  auditEqual(TYPE_MAP[jp.typeJa], gameCard.type, id + ' Pokémon type');
  auditEqual(STAGE_MAP[jp.stageJa], gameCard.stage, id + ' evolution stage');
  auditEqual(normalizeWeakness(jp.weaknessText), normalizeWeakness(gameCard.weakness), id + ' printed Weakness');
  auditEqual(Number(jp.retreatCost), gameCard.retreat, id + ' printed Retreat Cost');
  auditEqual(Number(jp.nationalDexNumber), gameCard.nationalDexNumber, id + ' National Pokédex number');
  auditEqual((jp.retreatEnergyIcons || []).length, gameCard.retreat, id + ' displayed Colorless Retreat icons must match the printed cost');
  auditEqual((jp.attacks || []).length, gameCard.attacks.length, id + ' attack count');
  auditEqual((jp.abilities || []).length, gameCard.ability?.exists ? 1 : 0, id + ' Ability count');

  const parsedAttacks = attacksFrom.call(parserContext, {
    attacks: Object.fromEntries(gameCard.attacks.map((attack, index) => [String(index + 1), attack]))
  });
  auditEqual(parsedAttacks.length, gameCard.attacks.length, id + ' production parser attack count');
  for (let i = 0; i < gameCard.attacks.length; i++) {
    const gameAttack = gameCard.attacks[i];
    const jpAttack = jp.attacks[i];
    const parsed = parsedAttacks[i];
    auditOk(jpAttack, id + ' Japanese attack ' + (i + 1) + ' must exist');
    if (!jpAttack) continue;
    auditDeepEqual(japaneseCostToEnglish(jpAttack.cost), sorted(parsed.cost), id + ' ' + gameAttack.name + ' exact Energy cost');
    auditEqual(parsed.unsupportedEffect, false, id + ' ' + gameAttack.name + ' must be supported by the production parser');
    if (String(gameAttack.effect || '').trim()) {
      auditOk(parsed.genericEffect, id + ' ' + gameAttack.name + ' effect must map to a production handler');
    }
    if (gameAttack.damage != null) {
      const japaneseDamage = Number(String(jpAttack.damage || '').match(/\d+/)?.[0] || 0);
      auditEqual(japaneseDamage, Number(gameAttack.damage), id + ' ' + gameAttack.name + ' base printed damage');
    }
  }

  let ability = null;
  if (gameCard.ability?.exists) {
    ability = parseGenericAbility.call(parserContext, gameCard.ability.effect);
    auditOk(ability, id + ' Ability must map to a production handler');
  }
  const type = gameCard.type;
  CARD_MAP[id] = {
    id, name:gameCard.name, sourceNameEN:gameCard.name, jpName:gameCard.nameJa,
    type, stage:gameCard.stage, hp:gameCard.health, maxHp:gameCard.health,
    weakness:normalizeWeakness(gameCard.weakness), retreat:gameCard.retreat,
    isEx:gameCard.ex, pointValue:gameCard.ex ? 2 : 1,
    evolvesFrom:gameCard.evolvesFrom,
    attacks:parsedAttacks,
    ability:ability ? { name:gameCard.ability.name, text:gameCard.ability.effect, genericEffect:ability } : null
  };
}

if (auditIssues.length) {
  console.error('128-print aggregated audit found ' + auditIssues.length + ' mismatches:');
  console.error(auditIssues.map((issue, index) => (index + 1) + '. ' + issue).join('\n'));
}
assert.deepEqual(auditIssues, [], 'all 128 print-detail and production parser checks must pass together');

const calcDamagePreview = new Function('CARD_MAP',
  'return ({' + extractMethod(productionHtml, 'calcDamagePreview') + '}).calcDamagePreview;'
)(CARD_MAP);

function damagePreview(cardId, attackIndex, options = {}) {
  const card = CARD_MAP[cardId];
  const attack = card.attacks[attackIndex];
  const attacker = {
    cardId, hp:options.attackerHp ?? card.hp, maxHp:card.hp,
    energies:options.energies || ['Grass','Fire','Water','Lightning','Psychic','Fighting','Darkness','Metal','Colorless'],
    statusEffects:[], status:null, tool:null, under:[], turnPlayed:1
  };
  const defender = {
    cardId:'__BATCH_DEFENDER__', hp:1000, maxHp:1000,
    energies:options.defenderEnergies || ['Colorless','Colorless'],
    statusEffects:options.defenderStatuses || [], status:null, tool:null
  };
  const bench = (options.benchIds || []).map(id => ({
    cardId:id, hp:CARD_MAP[id].hp, maxHp:CARD_MAP[id].hp,
    energies:[], statusEffects:[], status:null, tool:null
  }));
  const own = {
    active:attacker, bench, hand:[], deck:[], discard:[], points:0, dmgBonus:0,
    supporterUsed:false, sweetsRelayUses:0, sweetsRelayUsedTurn:0, lastKOByOpponentAttack:null
  };
  const other = {
    active:defender, bench:[], hand:[], deck:[], discard:[], points:0, dmgBonus:0,
    supporterUsed:false, lastKOByOpponentAttack:null
  };
  const context = {
    p:own, o:other, turn:10,
    hasPokemonNamed(){return false;},
    getPokemonAbilityEffect(inst){return CARD_MAP[inst?.cardId]?.ability?.genericEffect||null;},
    energyEffectType(value){return parserContext.energyEffectType(value);},
    attackDamageAfterDefenses(_inst,amount){return Math.max(0,Number(amount)||0);},
    attackDamageWithActiveWeakness(target,amount,attackerType,_attackerIsEx,ignoreWeakness){
      const defenderCard=CARD_MAP[target?.cardId]||{};
      const isActive=target===this.p?.active||target===this.o?.active;
      const isWeak=isActive&&!ignoreWeakness&&!!defenderCard.weakness&&
        defenderCard.weakness!=='None'&&defenderCard.weakness===attackerType&&Number(amount)>0;
      const final=this.attackDamageAfterDefenses(target,Number(amount)+(isWeak?20:0),attackerType,_attackerIsEx);
      return {final,isWeak:isWeak&&final>0};
    },
    isAttackProtected(){return false;}
  };
  const result=calcDamagePreview.call(context,attacker,attack,defender,'player');
  assert.ok(Number.isFinite(result.final),cardId+' '+attack.name+' must produce finite production damage');
  assert.equal(typeof result.isWeak,'boolean');
  return result.final;
}

// Deterministic production damage-calculation cases for every conditional formula in the batch.
assert.equal(damagePreview('A1-117',0,{defenderEnergies:['Water','Water']}),120,
  'Alakazam: +30 for each Energy on the opposing Active Pokémon');
assert.equal(damagePreview('A1-127',0,{defenderEnergies:['Water','Water']}),70,
  'Jynx: +20 for each Energy on the opposing Active Pokémon');
assert.equal(damagePreview('A1-142',0,{attackerHp:70}),100,
  'Primeape: +60 if it has damage');
assert.equal(damagePreview('A1-168',0,{benchIds:['A1-171']}),130,
  'Nidoqueen: +50 for each Benched Nidoking');
assert.equal(damagePreview('A1-175',0,{defenderStatuses:['Poisoned']}),120,
  'Muk: +50 while the opposing Active Pokémon is Poisoned');
assert.equal(damagePreview('A1-213',0,{benchIds:['A1-171','A1-132']}),60,
  'Cinccino: 30 damage for each of your 2 Benched Pokémon');
assert.equal(damagePreview('A1A-009',0,{
  energies:['Grass','Grass','Grass','Grass']
}),90,'Dhelmise: +70 with at least 3 extra Grass Energy');

assert.equal(japaneseDetails['A1-141'].weaknessText,'超','A1-141 Mankey Psychic Weakness correction');
assert.equal(japaneseDetails['A1-143'].retreatCost,2,'A1-143 Machop two-Colorless Retreat correction');
assert.equal(japaneseDetails['A1-163'].hp,130,'A1-163 Grapploct HP correction');
assert.equal(japaneseDetails['A1-201'].hp,90,'A1-201 Lickitung HP correction');

// A1-104 is a Pokémon ex; verify this exact print awards two points when Knocked Out.
{
  const getCardDisplayName = inst => CARD_MAP[inst?.cardId]?.jpName || CARD_MAP[inst?.cardId]?.name || 'ポケモン';
  const resolveKnockoutBatch = new Function('CARD_MAP', 'getCardDisplayName',
    'return ({' + extractMethod(productionHtml, 'resolveKnockoutBatch') + '}).resolveKnockoutBatch;'
  )(CARD_MAP, getCardDisplayName);
  const getPokemonAbility = new Function('CARD_MAP',
    'return ({' + extractMethod(productionHtml, 'getPokemonAbility') + '}).getPokemonAbility;'
  )(CARD_MAP);
  const getPokemonAbilityEffect = new Function('CARD_MAP',
    'return ({' + extractMethod(productionHtml, 'getPokemonAbilityEffect') + '}).getPokemonAbilityEffect;'
  )(CARD_MAP);
  const getVictoryTarget = new Function(
    'return ({' + extractMethod(productionHtml, 'getVictoryTarget') + '}).getVictoryTarget;'
  )();
  const exPokemon = { cardId:'A1-104', hp:0, maxHp:130, under:[], energies:[], tool:null };
  const backup = { cardId:'A1-105', hp:60, maxHp:60, under:[], energies:[], tool:null };
  const cpuAttacker = { cardId:'A1-105', hp:60, maxHp:60, under:[], energies:[], tool:null };
  const koContext = {
    over:false, turn:4, mode:'cpu', isOnlineP2P:false,
    resolvingAttackSide:'opp', resolvingKnockoutBatch:true,
    pendingSelfKO:false, pendingPromotionNext:null, pendingCpuPromotionAfterPlayer:false,
    promotionModalOpen:false, actionLocked:false, pendingRemotePassTurn:false,
    p:{ active:exPokemon, bench:[backup], discard:[], points:0, name:'Player' },
    o:{ active:cpuAttacker, bench:[], discard:[], points:0, name:'CPU' },
    getPokemonAbility(...args) { return getPokemonAbility.apply(this, args); },
    getPokemonAbilityEffect(...args) { return getPokemonAbilityEffect.apply(this, args); },
    getVictoryTarget(...args) { return getVictoryTarget.apply(this, args); },
    log(){}, render(){}, showDmg(){},
    openPromotionSelector(){ this.promotionOpened=true; },
    endMatch(winner,reason){ this.over=true; this.winner=winner; this.reason=reason; },
    startTurn(){}, syncToPeer(){}
  };
  assert.equal(CARD_MAP['A1-104'].isEx, true);
  assert.equal(CARD_MAP['A1-104'].pointValue, 2);
  resolveKnockoutBatch.call(koContext, {
    attackingSide:'opp', attackingInst:cpuAttacker, defendingInst:exPokemon, afterAttack:true
  });
  assert.equal(koContext.o.points, 2,
    'Knocking Out the exact A1-104 Zapdos ex print must award the opponent two points');
  assert.equal(koContext.p.discard.includes('A1-104'), true,
    'the exact A1-104 print must move to discard on Knock Out');
  assert.equal(koContext.p.active, null);
  assert.equal(koContext.pendingPromotionNext.side, 'player');
}

console.log('A1/A1a 128-print batch regression passed: exact Japanese print fields, 128 Pokédex numbers, retreat icons, attack/Ability parsing, energy costs, and production damage formulas.');
