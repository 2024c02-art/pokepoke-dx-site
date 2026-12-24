'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
(async()=>{
const {HTML_RUNTIME_PATCHES}=await import('../scripts/pages-runtime-patches.mjs');
const {patchCardVerificationPlayability}=require('../functions/card-verification-playability.mjs');
const {japaneseCardDetailFieldPatches}=await import('../functions/japanese-card-detail-field-patches.mjs');
const source=fs.readFileSync('index.html','utf8');
const unlockHtml=patchCardVerificationPlayability(source);
const trainerPrints=[
 ['A4-151','t_a4_elemental_switch'],['A4-152','t_a4_squirtle_sprinkler'],['A4-153','t_a4_steel_apron'],
 ['A4-154','t_a4_dark_pendant'],['A4-155','t_a4_rescue_scarf'],['A4-156','t_a4_itsuki'],
 ['A4-157','t_a4_kotone'],['A4-158','t_a4_silver'],['A4-159','t_a4_fisherman'],['A4-160','t_a4_mikan'],
 ['A4-161','t_a4_mountain_man'],['A4-196','t_a4_itsuki'],['A4-197','t_a4_kotone'],
 ['A4-198','t_a4_silver'],['A4-199','t_a4_fisherman'],['A4-200','t_a4_mikan'],['A4-201','t_a4_mountain_man'],
 ['A4a-067','t_a4a_water_boat'],['A4a-068','t_a4a_memory_light'],['A4a-069','t_a4a_akane'],
 ['A4a-070','t_a4a_traveling_merchant'],['A4a-071','t_a4a_morty'],['A4a-083','t_a4a_akane'],
 ['A4a-084','t_a4a_traveling_merchant'],['A4a-085','t_a4a_morty'],
 ['A4b-310','t_a4_elemental_switch'],['A4b-311','t_a4_elemental_switch'],
 ['A4b-332','t_a4_kotone'],['A4b-333','t_a4_kotone'],
 ['A4b-336','t_a4_silver'],['A4b-337','t_a4_silver'],
 ['A4b-338','t_sabrina'],['A4b-339','t_sabrina'],
 ['A4b-340','t_iono'],['A4b-341','t_iono'],
 ['A4b-330','t_kai'],['A4b-331','t_kai'],['A4b-342','t_a4_hikari'],['A4b-343','t_a4_hikari'],['A4b-344','t_a4_mars'],['A4b-345','t_a4_mars'],['A4b-346','t_a4_leaf'],['A4b-347','t_a4_leaf'],
 ['A4b-320','t_giant_cape'],['A4b-321','t_giant_cape'],
 ['A4b-314','t_rare_candy'],['A4b-315','t_rare_candy'],['A4b-379','t_rare_candy']
];
for(const [id,handler] of trainerPrints){
 assert.ok(unlockHtml.includes("'" + id + "':'" + handler + "'"),id+' must unlock only through its exact A4 handler');
}
const japaneseTrainerPrintIds=['A4-151','A4-152','A4-153','A4-154','A4-155','A4-156','A4-157','A4-158','A4-159','A4-160','A4-161','A4-196','A4-197','A4-198','A4-199','A4-200','A4-201','A4a-067','A4a-068','A4a-069','A4a-070','A4a-071','A4a-083','A4a-084','A4a-085','A4b-310','A4b-311','A4b-332','A4b-333','A4b-336','A4b-337','A4b-338','A4b-339','A4b-340','A4b-341','A4b-330','A4b-331','A4b-342','A4b-343','A4b-344','A4b-345','A4b-346','A4b-347','A4b-320','A4b-321','A4b-314','A4b-315','A4b-379'];
for(const id of japaneseTrainerPrintIds){
 const detail=japaneseCardDetailFieldPatches[id];
 assert.ok(detail?.nameJa&&detail?.trainerTypeJa&&detail?.cardEffectAvailable===true&&detail?.cardEffectText,
  id+' must include exact Japanese Trainer type and effect text');
}
for(const printId of ['A4b-330','A4b-331']){
 assert.equal(japaneseCardDetailFieldPatches[printId].cardEffectText,
  '水エネルギーがついている自分のポケモン全員のHPを40回復。',
  printId+' must retain the exact Japanese Kai effect wording');
}
for(const printId of ['A4b-342','A4b-343']){
 assert.equal(japaneseCardDetailFieldPatches[printId].cardEffectText,
  '自分のベンチポケモンからエネルギーを1個選び、バトルポケモンにつけ替える。',
  printId+' must retain the exact Japanese Hikari effect wording');
}
assert.equal(japaneseCardDetailFieldPatches['A4-154'].cardEffectText,
 'このカードをつけている{D}ポケモンが、バトル場で相手のポケモンからワザのダメージを受けたとき、相手の手札をランダムに1枚、オモテを見て、相手の山札にもどす。',
 'A4-154 Dark Pendant must preserve the printed reveal-and-shuffle wording');

const alternatePrintPairs=[['A4-196','A4-156'],['A4-197','A4-157'],['A4-198','A4-158'],['A4-199','A4-159'],['A4-200','A4-160'],['A4-201','A4-161'],['A4a-083','A4a-069'],['A4a-084','A4a-070'],['A4a-085','A4a-071'],
 ['A4b-311','A4b-310'],['A4b-321','A4b-320'],['A4b-332','A4-157'],['A4b-333','A4b-332'],['A4b-336','A4-158'],['A4b-337','A4b-336'],['A4b-339','A4b-338'],['A4b-341','A4b-340'],['A4b-331','A4b-330'],['A4b-343','A4b-342'],['A4b-345','A4b-344'],['A4b-346','A1A-068'],['A4b-347','A4b-346'],['A4b-314','A3-144'],['A4b-315','A3-144'],['A4b-379','A3-144']];
for(const [alternate,base] of alternatePrintPairs){
 assert.equal(japaneseCardDetailFieldPatches[alternate].cardEffectText,japaneseCardDetailFieldPatches[base].cardEffectText,
  alternate+' must retain the same printed effect as its matching base Trainer');
}

const expectedA4aTrainerEffects={
 'A4a-067':'このカードをつけている{W}ポケモンのにげるためのエネルギーを、1個少なくする。',
 'A4a-068':'このカードをつけているポケモンは、進化前に持っていたワザをすべて使える。（ワザを使うためのエネルギーは必要。）',
 'A4a-069':'自分の「ミルタンク」1匹のHPを60回復し、ねむり・マヒ・こんらんもすべて回復。',
 'A4a-070':'自分の山札を上から4枚見て、その中から「ポケモンのどうぐ」をすべて手札に加える。残りのカードは山札にもどしてシャッフルする。',
 'A4a-071':'自分の場の超ポケモンの数ぶん、相手の山札を上から見て、好きな順番に入れ替えて、山札の上にもどす。',
 'A4a-083':'自分の「ミルタンク」1匹のHPを60回復し、ねむり・マヒ・こんらんもすべて回復。',
 'A4a-084':'自分の山札を上から4枚見て、その中から「ポケモンのどうぐ」をすべて手札に加える。残りのカードは山札にもどしてシャッフルする。',
 'A4a-085':'自分の場の超ポケモンの数ぶん、相手の山札を上から見て、好きな順番に入れ替えて、山札の上にもどす。'
};
for(const [id,effectText] of Object.entries(expectedA4aTrainerEffects)){
 assert.equal(japaneseCardDetailFieldPatches[id]?.nameJa!==undefined,true,id+' exact Japanese card name must be registered');
 assert.equal(japaneseCardDetailFieldPatches[id]?.cardEffectText,effectText,id+' exact Japanese printed effect text');
}
assert.equal(HTML_RUNTIME_PATCHES.length,69,'the full deployed runtime must include the A4 and A4A Trainer patches plus card exchange price parity and Skull Fossil gameplay');
let html=source;
for(const [name,apply] of HTML_RUNTIME_PATCHES)html=apply(html);
assert.ok(html.includes('A4 Trainer effects runtime v1'),'A4 Trainer handlers must be in the fully patched production source');
assert.match(html,/effectId==='t_a4_mars'/,'Mars must be present in the fully patched production execTrainer branch');
assert.ok(html.includes('A4A Trainer effects runtime v1'),'A4A Trainer handlers must be in the fully patched production source');
assert.match(html,/t_a4a_water_boat.*type!=='Water'/s,'Water Boat must reject non-Water holders');
assert.match(html,/t_a4a_water_boat.*cost-=1/,'Water Boat must reduce the attached Water Pokémon retreat cost by one');
assert.match(html,/inst\.hp=Math\.min\(Number\(inst\.maxHp\),Number\(inst\.hp\)\+60\)/,'Akane must heal the selected Miltank by up to 60 HP');
assert.match(html,/\['Asleep','Paralyzed','Confused'\]\.includes\(inst\.status\)/,'Akane must cure Sleep, Paralysis, and Confusion specifically');
assert.match(html,/statusEffects\s*=|statusEffects\.filter/,'runtime must retain independent Poison/Burn state while curing Akane conditions');
assert.match(html,/board\.deck\.splice\(0,Math\.min\(4,board\.deck\.length\)\)/,'Traveling Merchant must inspect at most the top four cards');
assert.match(html,/subType==='Tool'/,'Traveling Merchant must add only Pokémon Tool cards');
assert.match(html,/a4a_morty_request|a4a_morty_reveal|a4a_morty_order/,'Morty must use a private-deck request/reveal/order protocol online');
assert.match(html,/sameA4aCardMultiset/,'Morty online reorder must validate the returned card multiset before changing the deck');
assert.match(html,/CARD_MAP\[inst\?\.tool\]\?\.playableEffectCardId==='t_a4a_memory_light'/,'Memory Light must enable previous attacks for its own holder');
assert.match(html,/if\(opp\.active===defendingInst&&damageToApply>0&&typeof this\.resolveA4DarkPendant==='function'&&!a4DarkPendantTriggered\)a4DarkPendantTriggered=this\.resolveA4DarkPendant\(side,defendingInst\)===true;/,
 'Dark Pendant must trigger only once after positive attack damage is applied to its Active holder');
assert.match(html,/let a4DarkPendantTriggered=false;/,
 'Dark Pendant must be limited to one activation per attack');
assert.match(html,/if\(opp\.active===defendingInst&&damageToApply>0&&typeof this\.resolveA4DarkPendant==='function'&&!a4DarkPendantTriggered\)a4DarkPendantTriggered=this\.resolveA4DarkPendant\(side,defendingInst\)===true;/,
 'Dark Pendant must trigger on ordinary Active attack damage');
assert.match(html,/if\(choice\.targetZone==='active'&&extraDamage>0&&typeof this\.resolveA4DarkPendant==='function'&&!a4DarkPendantTriggered\)a4DarkPendantTriggered=this\.resolveA4DarkPendant\(side,target\)===true;/,
 'Dark Pendant must also trigger when a selected attack-effect damage instance hits the Active Pokémon');
assert.match(html,/if\(target\.zone==='active'&&amount>0&&typeof this\.resolveA4DarkPendant==='function'&&!a4DarkPendantTriggered\)a4DarkPendantTriggered=this\.resolveA4DarkPendant\(side,target\.inst\)===true;/,
 'Dark Pendant must also trigger when a random multi-hit attack damages the Active Pokémon');
assert.match(html,/defendingInst\._a4NonDamageKnockout=true;defendingInst\.hp=0;/,
 'the production attack resolver must identify a direct effect Knock Out separately from damage');
const scriptStart=html.indexOf('<script>')+'<script>'.length;
const scriptEnd=html.lastIndexOf('</script>');
assert.ok(scriptStart>0&&scriptEnd>scriptStart);
assert.doesNotThrow(()=>new vm.Script(html.slice(scriptStart,scriptEnd),{filename:'a4-trainer-production.js'}),
 'all production patches must still generate valid application JavaScript');

const CARD_MAP={
 'A4-151':{id:'A4-151',name:'エレメンタルつけかえ',category:'Trainer',subType:'Item',playableEffectCardId:'t_a4_elemental_switch'},
 'A4-152':{id:'A4-152',name:'ゼニガメじょうろ',category:'Trainer',subType:'Item',playableEffectCardId:'t_a4_squirtle_sprinkler'},
 'A4-153':{id:'A4-153',name:'鋼鉄のまえかけ',category:'Trainer',subType:'Tool',playableEffectCardId:'t_a4_steel_apron'},
 'A4-154':{id:'A4-154',name:'ダークペンダント',category:'Trainer',subType:'Tool',playableEffectCardId:'t_a4_dark_pendant'},
 'A4-155':{id:'A4-155',name:'レスキュースカーフ',category:'Trainer',subType:'Tool',playableEffectCardId:'t_a4_rescue_scarf'},
 'A4-156':{id:'A4-156',name:'イツキ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_a4_itsuki'},
 'A4-157':{id:'A4-157',name:'コトネ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_a4_kotone'},
 'A4-158':{id:'A4-158',name:'シルバー',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_a4_silver'},
 'A4-159':{id:'A4-159',name:'釣り人',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_a4_fisherman'},
 'A4-160':{id:'A4-160',name:'ミカン',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_a4_mikan'},
 'A4-161':{id:'A4-161',name:'やまおとこ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_a4_mountain_man'},
 'A4-196':{id:'A4-196',name:'イツキ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_a4_itsuki'},
 'A4-197':{id:'A4-197',name:'コトネ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_a4_kotone'},
 'A4-198':{id:'A4-198',name:'シルバー',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_a4_silver'},
 'A4-199':{id:'A4-199',name:'釣り人',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_a4_fisherman'},
 'A4-200':{id:'A4-200',name:'ミカン',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_a4_mikan'},
 'A4-201':{id:'A4-201',name:'やまおとこ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_a4_mountain_man'},
 'A4a-067':{id:'A4a-067',name:'ウォーターボート',category:'Trainer',subType:'Tool',playableEffectCardId:'t_a4a_water_boat'},
 'A4a-068':{id:'A4a-068',name:'メモリーライト',category:'Trainer',subType:'Tool',playableEffectCardId:'t_a4a_memory_light'},
 'A4a-069':{id:'A4a-069',name:'アカネ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_a4a_akane'},
 'A4a-070':{id:'A4a-070',name:'旅の行商人',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_a4a_traveling_merchant'},
 'A4a-071':{id:'A4a-071',name:'マツバ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_a4a_morty'},
 'A4a-083':{id:'A4a-083',name:'アカネ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_a4a_akane'},
 'A4a-084':{id:'A4a-084',name:'旅の行商人',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_a4a_traveling_merchant'},
 'A4a-085':{id:'A4a-085',name:'マツバ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_a4a_morty'},
 'A4b-310':{id:'A4b-310',name:'エレメンタルつけかえ',category:'Trainer',subType:'Item',playableEffectCardId:'t_a4_elemental_switch'},
 'A4b-311':{id:'A4b-311',name:'エレメンタルつけかえ',category:'Trainer',subType:'Item',playableEffectCardId:'t_a4_elemental_switch'},
 'A4b-332':{id:'A4b-332',name:'コトネ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_a4_kotone'},
 'A4b-333':{id:'A4b-333',name:'コトネ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_a4_kotone'},
 'A4b-336':{id:'A4b-336',name:'シルバー',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_a4_silver'},
 'A4b-337':{id:'A4b-337',name:'シルバー',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_a4_silver'},
 'A4b-338':{id:'A4b-338',name:'ナツメ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_sabrina'},
 'A4b-339':{id:'A4b-339',name:'ナツメ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_sabrina'},
 'A4b-340':{id:'A4b-340',name:'ナンジャモ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_iono'},
 'A4b-341':{id:'A4b-341',name:'ナンジャモ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_iono'},
 'A4b-330':{id:'A4b-330',name:'カイ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_kai'},
 'A4b-331':{id:'A4b-331',name:'カイ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_kai'},
 'A4b-342':{id:'A4b-342',name:'ヒカリ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_a4_hikari'},
 'A4b-343':{id:'A4b-343',name:'ヒカリ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_a4_hikari'},
 'A4b-344':{id:'A4b-344',name:'マーズ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_a4_mars'},
 'A4b-345':{id:'A4b-345',name:'マーズ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_a4_mars'},
 'A4b-346':{id:'A4b-346',name:'リーフ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_a4_leaf'},
 'A4b-347':{id:'A4b-347',name:'リーフ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_a4_leaf'},
 'A4b-314':{id:'A4b-314',name:'ふしぎなアメ',category:'Trainer',subType:'Item',playableEffectCardId:'t_rare_candy'},
 'A4b-315':{id:'A4b-315',name:'ふしぎなアメ',category:'Trainer',subType:'Item',playableEffectCardId:'t_rare_candy'},
 'A4b-320':{id:'A4b-320',name:'大きなマント',category:'Trainer',subType:'Tool',playableEffectCardId:'t_giant_cape'},
 'A4b-321':{id:'A4b-321',name:'大きなマント',category:'Trainer',subType:'Tool',playableEffectCardId:'t_giant_cape'},
 'A4b-379':{id:'A4b-379',name:'ふしぎなアメ',category:'Trainer',subType:'Item',playableEffectCardId:'t_rare_candy'},
 'firemon':{id:'firemon',name:'ファイヤー',category:'Pokemon',type:'Fire',stage:'Basic',hp:100},
 'watermon':{id:'watermon',name:'ゼニガメ',category:'Pokemon',type:'Water',stage:'Basic',hp:60,retreat:1,attacks:[{name:'たいあたり',cost:['Colorless'],costComplete:true}]},
 'miltank':{id:'miltank',name:'ミルタンク',category:'Pokemon',type:'Colorless',stage:'Basic',hp:110,retreat:2,attacks:[]},
 'psychicmon':{id:'psychicmon',name:'ミュウ',category:'Pokemon',type:'Psychic',stage:'Basic',hp:60,retreat:1,attacks:[]},
 'merchantTool1':{id:'merchantTool1',name:'Tool A',category:'Trainer',subType:'Tool'},
 'merchantTool2':{id:'merchantTool2',name:'Tool B',category:'Trainer',subType:'Tool'},
 'merchantItem':{id:'merchantItem',name:'Item',category:'Trainer',subType:'Item'},
 'watermon2':{id:'watermon2',name:'シャワーズ',category:'Pokemon',type:'Water',stage:'Stage1',hp:100},
 'metalmon':{id:'metalmon',name:'ハガネール',category:'Pokemon',type:'Metal',stage:'Stage2',hp:160},
 'darkmon':{id:'darkmon',name:'ブラッキー',category:'Pokemon',type:'Darkness',stage:'Stage1',hp:100},
 'steelix':{id:'steelix',name:'Steelix',jpName:'ハガネール',category:'Pokemon',type:'Metal',stage:'Stage2',hp:160},
 'skarmoryex':{id:'skarmoryex',name:'Skarmory ex',jpName:'エアームドex',category:'Pokemon',type:'Metal',stage:'Basic',hp:150,isEx:true},
 'fighting1':{id:'fighting1',name:'ゴローニャ',category:'Pokemon',type:'Fighting',stage:'Stage2',hp:160},
 'fighting2':{id:'fighting2',name:'イシツブテ',category:'Pokemon',type:'Fighting',stage:'Basic',hp:70},
 'othermon':{id:'othermon',name:'ピカチュウ',category:'Pokemon',type:'Lightning',stage:'Basic',hp:60},
 'rescueTarget':{id:'rescueTarget',name:'カメックス',category:'Pokemon',type:'Water',stage:'Stage2',hp:160},
 'rescueEvolution':{id:'rescueEvolution',name:'カメール',category:'Pokemon',type:'Water',stage:'Stage1',hp:100},
 'backup':{id:'backup',name:'ゼニガメ',category:'Pokemon',type:'Water',stage:'Basic',hp:60},
 'attacker':{id:'attacker',name:'フシギダネ',category:'Pokemon',type:'Grass',stage:'Basic',hp:60,pointValue:1},
 'supportInHand':{id:'supportInHand',name:'博士の研究',category:'Trainer',subType:'Supporter'},
 'otherSupport':{id:'otherSupport',name:'カスミ',category:'Trainer',subType:'Supporter'}
};
const getName=card=>card?.name||card?.id||'カード';
const sound={draw(){},energy(){},attack(){},superEffective(){}};
const ui={lastModal:null,toast(){},openSelectModal(title,body,required){this.lastModal={title,body,required};},renderMiniCard(id){return '<span>'+String(id)+'</span>';},closeSelectModal(){}};
const escapeHtml=value=>String(value??'');
const onlineLobby={conn:{send(){}}};
function extract(name,start,end,globals=['CARD_MAP','getCardDisplayName','sound','ui','escapeHtml','onlineLobby','battleVfx']){
 const a=html.indexOf(start);assert.ok(a>=0,'missing method '+name);
 const b=html.indexOf(end,a+start.length);assert.ok(b>a,'missing end for '+name);
 const method=html.slice(a,b).trim();
 const values={CARD_MAP,getCardDisplayName:getName,sound,ui,escapeHtml,onlineLobby,isRareCandyCard:card=>card?.playableEffectCardId==='t_rare_candy'||['A4b-314','A4b-315','A4b-379'].includes(card?.id),getRareCandyPreloadSetCodes:()=>[],CARD_DATA_SUPPLEMENT:{sourceCodes:[],gameplayLoaded:new Set()},TYPE_META:{},renderTypeBadgeSvg:()=>'',battleVfx:{triggerBurst(){}}};
 return new Function(...globals,'return ({'+method+'}).'+name+';')(...globals.map(key=>values[key]));
}
function commonBattle(p,o){
 return {p,o,turn:4,phase:'play',currentSide:'player',over:false,actionLocked:false,isOnlineP2P:false,
  log(){},render(){},syncToPeer(){},showCutin(){},clearSpecialConditions(inst){inst.status=null;inst.statusEffects=[];inst.statusUntilTurn=0;},
  isAttackProtected(){return false;},hasPokemonNamed(){return false;},getPokemonAbilityEffect(inst){return CARD_MAP[inst?.cardId]?.ability?.genericEffect||{};},getVictoryTarget(){return 3;},showDmg(){},endMatch(){},openPromotionSelector(){},
  shuffle(cards){return [...cards];},drawCards(){},sendBoardAck(){},chooseOwnActiveIndex(){return 0;},playCoinTossSequence:async()=>{}};
}
const elemental=extract('resolveA4ElementalSwitch','      resolveA4ElementalSwitch(','\n      resolveA4SquirtleSprinkler(');
const switchBoard={hand:['A4-151'],discard:[],active:{cardId:'firemon',energies:['Colorless']},bench:[{cardId:'watermon',energies:['Fire','Water']}]};
const switchBattle=commonBattle(switchBoard,{});
assert.equal(elemental.call(switchBattle,'player',0,0,0),true);
assert.deepEqual(switchBoard.active.energies,['Colorless','Fire']);
assert.deepEqual(switchBoard.bench[0].energies,['Water']);
assert.deepEqual(switchBoard.discard,['A4-151']);
for (const printId of ['A4b-310', 'A4b-311']) {
 const board={hand:[printId],discard:[],active:{cardId:'firemon',energies:['Colorless']},
  bench:[{cardId:'watermon',energies:['Fire','Water']}]};
 const battle=commonBattle(board,{});
 assert.equal(elemental.call(battle,'player',0,0,0),true,printId+' must use the actual Elemental Switch resolver');
 assert.deepEqual(board.active.energies,['Colorless','Fire'],printId+' must move one eligible Energy to the Active Pokémon');
 assert.deepEqual(board.bench[0].energies,['Water'],printId+' must preserve the unselected Energy');
 assert.deepEqual(board.discard,[printId],printId+' exact print ID must be discarded after use');
}
const beginHikari=extract('beginA4Hikari','      beginA4Hikari(','\n      resolveA4Hikari(');
const resolveHikari=extract('resolveA4Hikari','      resolveA4Hikari(','\n      beginA4ElementalSwitch(');
for(const printId of ['A4b-342','A4b-343']){
 const board={hand:[printId],discard:[],supporterUsed:false,active:{cardId:'firemon',energies:['Colorless']},
  bench:[{cardId:'watermon',energies:['Grass','Water']}]};
 const battle=commonBattle(board,{});
 assert.equal(beginHikari.call(battle,'player',0),true,printId+' must open Hikari Energy selection');
 assert.match(ui.lastModal?.title||'',/ヒカリ/,printId+' must label Hikari selection');
 assert.ok(ui.lastModal?.body.includes('Grass')&&ui.lastModal?.body.includes('Water'),
  printId+' must offer each attached Energy type');
 assert.equal(ui.lastModal?.required,true,printId+' must require a choice');
 assert.deepEqual(board.hand,[printId],printId+' must remain in hand before Energy is selected');
 assert.equal(board.supporterUsed,false,printId+' must not consume Supporter allowance before selection');
}
const hikariEnergyTypes=['Grass','Fire','Water','Lightning','Psychic','Fighting','Darkness','Metal','Dragon','Colorless'];
for(const printId of ['A4b-342','A4b-343']){
 for(const energyType of hikariEnergyTypes){
  const remainingType=energyType==='Fire'?'Water':'Fire';
  const board={hand:[printId],discard:[],supporterUsed:false,
   active:{cardId:'firemon',energies:['Colorless']},
   bench:[{cardId:'watermon',energies:[energyType,remainingType]}]};
  const battle=commonBattle(board,{});
  assert.equal(resolveHikari.call(battle,'player',0,0,0),true,
   printId+' must transfer '+energyType+' Energy');
  assert.deepEqual(board.active.energies,['Colorless',energyType],
   printId+' must preserve the selected '+energyType+' Energy type');
  assert.deepEqual(board.bench[0].energies,[remainingType],
   printId+' must remove exactly one Energy and leave the other attached');
  assert.deepEqual(board.discard,[printId],
   printId+' must discard the exact physical card after transfer');
  assert.equal(board.supporterUsed,true,
   printId+' must consume the Supporter allowance after transfer');
 }
}
for(const printId of ['A4b-342','A4b-343']){
 const board={hand:[printId],discard:[],supporterUsed:false,
  active:{cardId:'firemon',energies:[]},bench:[{cardId:'watermon',energies:[]}]};
 const battle=commonBattle(board,{});
 assert.equal(beginHikari.call(battle,'player',0),false,
  printId+' must reject use if no Benched Energy is available');
 assert.deepEqual(board.hand,[printId],printId+' must remain in hand if no Energy can be moved');
 assert.deepEqual(board.discard,[],printId+' must not be discarded when Hikari has no valid target');
 assert.equal(board.supporterUsed,false,printId+' must not consume Supporter allowance without a transfer');
 assert.equal(resolveHikari.call(battle,'player',0,0,9),false,
  printId+' must reject an out-of-range Energy selection');
}
const cpuHikariBoard={hand:['A4b-343'],discard:[],supporterUsed:false,
 active:{cardId:'firemon',energies:[]},bench:[{cardId:'watermon',energies:['Psychic','Metal']}]};
const cpuHikariBattle=commonBattle({},cpuHikariBoard);cpuHikariBattle.currentSide='opp';cpuHikariBattle.resolveA4Hikari=resolveHikari;
assert.equal(beginHikari.call(cpuHikariBattle,'opp',0),true,'CPU Hikari must resolve without a player selection modal');
assert.deepEqual(cpuHikariBoard.active.energies,['Psychic'],'CPU Hikari must move one available Energy');
assert.deepEqual(cpuHikariBoard.bench[0].energies,['Metal'],'CPU Hikari must leave other Energy attached');
assert.deepEqual(cpuHikariBoard.discard,['A4b-343'],'CPU Hikari must discard the exact physical print');
assert.equal(cpuHikariBoard.supporterUsed,true,'CPU Hikari must consume its Supporter allowance');

const sprinkler=extract('resolveA4SquirtleSprinkler','      resolveA4SquirtleSprinkler(','\n      resolveA4TrainerSupporter(');
const sprinklerBoard={hand:['A4-152'],discard:[],active:{cardId:'firemon',energies:[]},bench:[]};
const sprinklerBattle=commonBattle(sprinklerBoard,{active:{cardId:'firemon',energies:['Fire','Water']},bench:[],hand:[],deck:[],discard:[]});
assert.equal(sprinkler.call(sprinklerBattle,'player',0),true);
assert.deepEqual(sprinklerBattle.o.active.energies,['Water']);
assert.deepEqual(sprinklerBoard.discard,['A4-152']);

const playTool=extract('playPokemonTool','      playPokemonTool(side,hIdx,z,i) {','\n      async execTrainer(side, hIdx) {');
const metal={cardId:'metalmon',hp:100,maxHp:160,energies:[],tool:null,status:'Asleep',statusEffects:['Burned']};
const toolBoard={hand:['A4-153'],discard:[],active:metal,bench:[]};
const toolBattle=commonBattle(toolBoard,{});
assert.equal(playTool.call(toolBattle,'player',0,'active',0),true);
assert.equal(metal.tool,'A4-153');
assert.equal(metal.status,null);
assert.deepEqual(metal.statusEffects,[]);
const damageDefenses=extract('attackDamageAfterDefenses','      attackDamageAfterDefenses(inst, amount, attackerType=null, attackerIsEx=false) {','\n      preventFirstAttackDamage(');
assert.equal(damageDefenses.call(commonBattle({active:metal,bench:[]},{active:null,bench:[]}),metal,60,'Fire',false),50,
 'Steel Apron must reduce incoming attack damage by 10');
const applyCondition=extract('applySpecialCondition','      applySpecialCondition(inst, condition) {','\n      clearSpecialConditions(');
assert.equal(applyCondition.call(commonBattle({active:metal,bench:[]},{}),metal,'Poisoned'),false,
 'Steel Apron must block new Special Conditions on Metal Pokémon');

const darkPendant=extract('resolveA4DarkPendant','      resolveA4DarkPendant(attackingSide,defendingInst){','\n      resolveOpponentActiveSwitch(');
const darkTarget={cardId:'darkmon',tool:'A4-154'};
const darkBattle=commonBattle({hand:['otherSupport','supportInHand'],deck:[]},{});
const savedRandom=Math.random;
try{Math.random=()=>0;assert.equal(darkPendant.call(darkBattle,'player',darkTarget),true);}
finally{Math.random=savedRandom;}
assert.equal(darkBattle.p.hand.length,1);
assert.equal(darkBattle.p.deck.length,1);
assert.ok(['otherSupport','supportInHand'].includes(darkBattle.p.deck[0]));

const knockout=extract('resolveKnockoutBatch','      resolveKnockoutBatch({','\n      checkKO(');
const defeated={cardId:'rescueTarget',hp:0,maxHp:160,tool:'A4-155',under:['rescueEvolution'],energies:[]};
const rescueOwn={active:{cardId:'attacker',hp:60,maxHp:60,energies:[]},bench:[],hand:[],deck:[],discard:[],points:0,name:'Player'};
const rescueEnemy={active:defeated,bench:[{cardId:'backup',hp:60,maxHp:60,energies:[],under:[]}],hand:[],deck:[],discard:[],points:0,name:'CPU'};
const rescueBattle=commonBattle(rescueOwn,rescueEnemy);
assert.equal(knockout.call(rescueBattle,{attackingSide:'player',attackingInst:rescueOwn.active,defendingInst:defeated,afterAttack:true}),true);
assert.deepEqual(rescueEnemy.hand,['rescueEvolution','rescueTarget']);
assert.deepEqual(rescueEnemy.discard,['A4-155']);
assert.equal(rescueOwn.points,1);
assert.equal(rescueEnemy.active.cardId,'backup');

const rollCoin=extract('rollCoin','      rollCoin(side){','\n      pickRandomEnergy(');
const itsukiBoard={itsukiNextCoinHeads:true,itsukiNextCoinHeadsTurn:4};
const itsukiBattle=commonBattle(itsukiBoard,{});
itsukiBattle.rollCoin=rollCoin;
try{
 Math.random=()=>0.99;
 assert.equal(rollCoin.call(itsukiBattle,'player'),true,'Itsuki should force the next coin to heads');
 assert.equal(itsukiBoard.itsukiNextCoinHeads,false,'Itsuki should be consumed after one coin');
 assert.equal(rollCoin.call(itsukiBattle,'player'),false,'the following coin should be random');
 itsukiBoard.itsukiNextCoinHeads=true;itsukiBoard.itsukiNextCoinHeadsTurn=3;
 assert.equal(rollCoin.call(itsukiBattle,'player'),false,'Itsuki must expire after the current turn');
 assert.equal(itsukiBoard.itsukiNextCoinHeads,false);
}finally{Math.random=savedRandom;}

const supporterResolver=extract('resolveA4TrainerSupporter','      resolveA4TrainerSupporter(side,effectId){','\n      resolveA4Kotone(');
const kotone=extract('resolveA4Kotone','      resolveA4Kotone(side,benchIndex){','\n      resolveA4SilverChoice(');
const silver=extract('resolveA4SilverChoice','      resolveA4SilverChoice(side,handIndex){','\n      openA4SilverRemoteChoice(');
const fisherman=extract('resolveA4Fisherman','      resolveA4Fisherman(side){','\n      resolveA4Mikan(');
const mikan=extract('resolveA4Mikan','      resolveA4Mikan(side){','\n      beginA4MountainMan(');
const mountain=extract('beginA4MountainMan','      beginA4MountainMan(side){','\n      openA4MountainMan(');
const openMountain=extract('openA4MountainMan','      openA4MountainMan(){','\n      moveA4MountainManCard(');
const moveMountain=extract('moveA4MountainManCard','      moveA4MountainManCard(index,delta){','\n      finishA4MountainMan(');
const finishMountain=extract('finishA4MountainMan','      finishA4MountainMan(){','\n      resolveA4DarkPendant(');
const helperContext={
 CARD_MAP,getCardDisplayName:getName,sound,ui,escapeHtml,onlineLobby,
 resolveA4Kotone:kotone,resolveA4SilverChoice:silver,resolveA4Fisherman:fisherman,resolveA4Mikan:mikan,
 beginA4MountainMan:mountain,openA4MountainMan:openMountain,moveA4MountainManCard:moveMountain,finishA4MountainMan:finishMountain,
 showCutin(){},log(){},render(){},syncToPeer(){},clearSpecialConditions(inst){inst.status=null;inst.statusEffects=[];},chooseOwnActiveIndex(){return 0;},
 rollCoin(){return [true,false,true].shift();},playCoinTossSequence:async()=>{},shuffle(cards){return [...cards];},turn:4,sessionId:2,actionLocked:false,over:false,isOnlineP2P:false
};
helperContext.rollResults=[true,false,true];
helperContext.rollCoin=function(){return this.rollResults.shift();};
helperContext.resolveA4Kotone=kotone;helperContext.resolveA4SilverChoice=silver;helperContext.resolveA4Fisherman=fisherman;helperContext.resolveA4Mikan=mikan;
helperContext.beginA4MountainMan=mountain;helperContext.openA4MountainMan=openMountain;helperContext.moveA4MountainManCard=moveMountain;helperContext.finishA4MountainMan=finishMountain;
const leafPlayerBoard={active:{cardId:'miltank',hp:110,maxHp:110,energies:[]},bench:[],hand:[],discard:[],retreatDiscount:1};
const leafCpuBoard={active:{cardId:'miltank',hp:110,maxHp:110,energies:[]},bench:[],hand:[],discard:[],retreatDiscount:0};
const leafBattle={...helperContext,p:leafPlayerBoard,o:leafCpuBoard};
assert.equal(supporterResolver.call(leafBattle,'player','t_a4_leaf'),true,'Leaf must resolve for the player's own Active Pokémon');
assert.equal(leafPlayerBoard.retreatDiscount,3,'Leaf adds two to an existing one-point retreat discount');
assert.equal(supporterResolver.call(leafBattle,'opp','t_a4_leaf'),true,'CPU Leaf must resolve against the CPU-owned board');
assert.equal(leafCpuBoard.retreatDiscount,2,'CPU Leaf reduces the CPU Active retreat cost by two');
assert.equal(leafPlayerBoard.retreatDiscount,3,'CPU Leaf must not alter the human player retreat discount');
const itsukiP={itsukiNextCoinHeads:false,itsukiNextCoinHeadsTurn:-1,active:{cardId:'firemon'},bench:[],hand:[],deck:[],discard:[]};
supporterResolver.call({...helperContext,p:itsukiP,o:{}},'player','t_a4_itsuki');
assert.equal(itsukiP.itsukiNextCoinHeads,true,'A4-196 Itsuki reprint must set the next-heads effect');

const kotoneP={active:{cardId:'watermon',hp:30,maxHp:60,energies:[],status:'Burned'},bench:[{cardId:'watermon2',hp:100,maxHp:100,energies:[]}],hand:[],discard:[],deck:[]};
const kotoneBattle={...helperContext,p:kotoneP,o:{}};
supporterResolver.call(kotoneBattle,'player','t_a4_kotone');
assert.equal(kotoneP.active.cardId,'watermon2','A4-197 Kotone base resolver is shared with A4B-332/333 exact print dispatches');
assert.equal(kotoneP.bench[0].cardId,'watermon');

const silverP={active:{cardId:'firemon'},bench:[],hand:['supportInHand','otherSupport'],deck:[],discard:[]};
const silverO={active:{cardId:'firemon'},bench:[],hand:[],deck:[],discard:[]};
const silverBattle={...helperContext,p:silverP,o:silverO};
supporterResolver.call(silverBattle,'opp','t_a4_silver');
assert.equal(silverP.hand.length,1,'A4-198 Silver base resolver is shared with A4B-336/337 exact print dispatches');
assert.equal(silverP.deck.length,1,'the chosen Supporter must be shuffled into its owner deck');
 
// Online Silver: the defender reveals their hand, but the Silver player chooses the Supporter.
const openSilverRemote=extract('openA4SilverRemoteChoice','      openA4SilverRemoteChoice(cardIds){','\n      resolveA4SilverRemoteChoice(');
const chooseSilverRemote=extract('resolveA4SilverRemoteChoice','      resolveA4SilverRemoteChoice(cardIndex){','\n      resolveA4Fisherman(');
const receiveRemoteEffect=extract('receiveRemoteEffect','      receiveRemoteEffect(msg) {','\n      receiveRemoteState(');
const silverWireMessages=[];
const originalSend=onlineLobby.conn.send;
onlineLobby.conn.send=message=>silverWireMessages.push(message);
try{
 const silverSender={pendingA4SilverRemoteCards:null,endRemoteChoiceWait(){this.waitEnded=true;}};
 assert.equal(openSilverRemote.call(silverSender,['supportInHand','watermon','otherSupport']),true);
 assert.ok(ui.lastModal.title.includes('公開された相手の手札'),'the Silver user must receive the opponent hand reveal');
 assert.ok(ui.lastModal.body.includes('対象外'),'non-Supporters must be visible but not selectable');
 assert.equal(chooseSilverRemote.call(silverSender,0),true);
 assert.deepEqual(silverWireMessages.pop(),{type:'REMOTE_EFFECT',effect:'a4_silver_discard',cardId:'supportInHand'},
   'the Silver user must send their Supporter choice back to the card owner');

 const defenderBoard={hand:['supportInHand','watermon','otherSupport'],deck:['deckCard'],discard:[],active:null,bench:[]};
 const defender=commonBattle(defenderBoard,{});
 defender.isOnlineP2P=true;
 defender.localBoardRevision=0;
 const acknowledgements=[];
 defender.sendBoardAck=message=>acknowledgements.push(message);
 receiveRemoteEffect.call(defender,{effect:'a4_silver'});
 assert.deepEqual(silverWireMessages.pop(),{
   type:'REMOTE_EFFECT',effect:'a4_silver_reveal',cardIds:['supportInHand','watermon','otherSupport']
 },'the defender must reveal their hand to the Silver user without choosing a card');

 receiveRemoteEffect.call(defender,{effect:'a4_silver_discard',cardId:'supportInHand'});
 assert.deepEqual(defenderBoard.hand,['watermon','otherSupport'],'the chosen Supporter must leave the defender hand');
 assert.deepEqual(defenderBoard.deck,['deckCard','supportInHand'],'the chosen Supporter must be shuffled into the defender deck');
 assert.equal(defender.localBoardRevision,1);
 assert.deepEqual(acknowledgements,[{effectDone:'a4_silver'}],'the card owner must acknowledge the resolved Silver choice');

}finally{onlineLobby.conn.send=originalSend;}

// Rescue Scarf online: the attacking client holds only placeholders for the defender's hidden hand.
const onlineRescueMessages=[];
const rescueSender=commonBattle(
 {active:{cardId:'attacker',hp:60,maxHp:60,energies:[]},bench:[],hand:[],deck:[],discard:[],points:0,name:'Player'},
 {active:{cardId:'rescueTarget',hp:0,maxHp:160,tool:'A4-155',under:['rescueEvolution'],energies:[]},
  bench:[{cardId:'backup',hp:60,maxHp:60,energies:[],under:[]}],hand:[],deck:[],discard:[],points:0,name:'CPU'}
);
rescueSender.isOnlineP2P=true;
const rescueSendOriginal=onlineLobby.conn.send;
onlineLobby.conn.send=message=>onlineRescueMessages.push(message);
try{
 assert.equal(knockout.call(rescueSender,{
  attackingSide:'player',attackingInst:rescueSender.p.active,
  defendingInst:rescueSender.o.active,afterAttack:true
 }),true);
 assert.deepEqual(onlineRescueMessages.pop(),{
  type:'REMOTE_EFFECT',effect:'a4_rescue_scarf',cardIds:['rescueEvolution','rescueTarget']
 },'the attacker must send the returned Pokémon stack to the defender');
 assert.deepEqual(rescueSender.o.hand,[null,null],
  'the attacker-side shadow may contain only hidden-hand placeholders');
 const rescueReceiverBoard={hand:[],deck:['deckCard'],discard:[],active:null,bench:[]};
 const rescueReceiver=commonBattle(rescueReceiverBoard,{});
 rescueReceiver.isOnlineP2P=true;
 rescueReceiver.localBoardRevision=0;
 const rescueAcks=[];
 rescueReceiver.sendBoardAck=message=>rescueAcks.push(message);
 receiveRemoteEffect.call(rescueReceiver,{
  effect:'a4_rescue_scarf',cardIds:['rescueEvolution','rescueTarget']
 });
 assert.deepEqual(rescueReceiverBoard.hand,['rescueEvolution','rescueTarget'],
  'the defender must receive the rescued Pokémon stack in their own hand');
 assert.equal(rescueReceiver.localBoardRevision,1);
 assert.deepEqual(rescueAcks,[undefined]);
}finally{onlineLobby.conn.send=rescueSendOriginal;}

// The Tool only rescues a Knock Out caused by attack damage, not a Checkup or effect Knock Out.
const effectKoTarget={cardId:'rescueTarget',hp:0,maxHp:160,tool:'A4-155',under:['rescueEvolution'],energies:[],_a4NonDamageKnockout:true};
const effectKoBoard={active:effectKoTarget,bench:[{cardId:'backup',hp:60,maxHp:60,energies:[],under:[]}],
 hand:[],deck:[],discard:[],points:0,name:'CPU'};
const effectKoBattle=commonBattle(
 {active:{cardId:'attacker',hp:60,maxHp:60},bench:[],hand:[],deck:[],discard:[],points:0},
 effectKoBoard
);
knockout.call(effectKoBattle,{attackingSide:'player',attackingInst:effectKoBattle.p.active,
 defendingInst:effectKoTarget,afterAttack:true});
assert.deepEqual(effectKoBoard.hand,[],'Rescue Scarf must not trigger for a direct effect Knock Out, even when it happens during an attack');
assert.ok(effectKoBoard.discard.includes('rescueTarget'));
assert.ok(effectKoBoard.discard.includes('A4-155'));

const fisherP={active:{cardId:'watermon'},bench:[],hand:[],deck:[],discard:['watermon','watermon2','othermon']};
const fishermanBattle={...helperContext,p:fisherP,o:{}};
await supporterResolver.call(fishermanBattle,'player','t_a4_fisherman');
assert.equal(fisherP.hand.length,2,'A4-199 Fisherman must recover one Water Pokémon per heads');
assert.equal(fisherP.discard.length,1,'only recovered Water Pokémon leave the discard pile');

const mikanP={active:{cardId:'steelix',hp:100,maxHp:160},bench:[{cardId:'skarmoryex',hp:100,maxHp:150},{cardId:'othermon',hp:60,maxHp:60}]};
const mikanBattle={...helperContext,p:mikanP,o:{}};
supporterResolver.call(mikanBattle,'player','t_a4_mikan');
assert.equal(mikanP.active.attackDamageReduction,50,'A4-200 Mikan must reduce Steelix attack damage by 50');
assert.equal(mikanP.active.attackDamageReductionUntilTurn,5);
assert.equal(mikanP.bench[0].attackDamageReduction,50,'Mikan must also cover Skarmory ex');
assert.equal(mikanP.bench[1].attackDamageReduction,undefined,'Mikan must not affect unrelated Pokémon');
const mikanTurnBattle=commonBattle({active:mikanP.active,bench:mikanP.bench},{active:{cardId:'attacker'},bench:[]});
mikanTurnBattle.turn=5;
assert.equal(damageDefenses.call(mikanTurnBattle,mikanP.active,80,'Fire',false),30,
 'Mikan must reduce damage during the opponent turn immediately after it is played');
mikanTurnBattle.turn=6;
assert.equal(damageDefenses.call(mikanTurnBattle,mikanP.active,80,'Fire',false),80,
 'Mikan must stop reducing damage after the opponent turn ends');

const mountainP={active:{cardId:'fighting1'},bench:[{cardId:'fighting2'},{cardId:'othermon'}],deck:['one','two','three'],hand:[],discard:[]};
const mountainBattle={...helperContext,p:mountainP,o:{}};
supporterResolver.call(mountainBattle,'player','t_a4_mountain_man');
assert.equal(mountainP.deck.length,1,'A4-201 Mountain Man inspects one card per Fighting Pokémon in play');
assert.equal(mountainBattle.pendingA4MountainMan.cards.length,2);
mountainBattle.moveA4MountainManCard(0,1);
mountainBattle.finishA4MountainMan();
assert.deepEqual(mountainP.deck,['two','one','three'],'Mountain Man must allow the player to reorder the inspected top cards');



const isA4aMiltank=extract('isA4aMiltank','      isA4aMiltank(inst){','\n      resolveA4aAkane(');
const resolveA4aAkane=extract('resolveA4aAkane','      resolveA4aAkane(side,z,index){','\n      resolveA4aTravelingMerchant(');
const resolveA4aTravelingMerchant=extract('resolveA4aTravelingMerchant','      resolveA4aTravelingMerchant(side){','\n      resolveA4aTrainerSupporter(');
const beginA4aMorty=extract('beginA4aMorty','      beginA4aMorty(side){','\n      openA4aMortyOrder(');
const openA4aMortyOrder=extract('openA4aMortyOrder','      openA4aMortyOrder(cardIds,remote){','\n      renderA4aMortyOrder(');
const renderA4aMortyOrder=extract('renderA4aMortyOrder','      renderA4aMortyOrder(){','\n      moveA4aMortyOrder(');
const moveA4aMortyOrder=extract('moveA4aMortyOrder','      moveA4aMortyOrder(index,direction){','\n      finishA4aMortyOrder(');
const finishA4aMortyOrder=extract('finishA4aMortyOrder','      finishA4aMortyOrder(){','\n      sameA4aCardMultiset(');
const sameA4aCardMultiset=extract('sameA4aCardMultiset','      sameA4aCardMultiset(left,right){','\n      pickRandomEnergy(');
const getEffectiveRetreatCost=extract('getEffectiveRetreatCost','      getEffectiveRetreatCost(side,inst) {','\n      initiateRetreat()');
const receiveRemoteEffectA4a=extract('receiveRemoteEffect','      receiveRemoteEffect(msg) {','\n      receiveRemoteState(');
const previousMiltankRetreat=CARD_MAP.miltank.retreat;
try{
 CARD_MAP.miltank.retreat=3;
 const leafCostBoard={active:{cardId:'miltank',energies:[]},bench:[],retreatDiscount:2};
 const leafCostBattle=commonBattle(leafCostBoard,{});
 leafCostBattle.turn=4;leafCostBattle.isOwnFirstTurn=()=>false;leafCostBattle.hasPokemonNamed=()=>false;
 assert.equal(getEffectiveRetreatCost.call(leafCostBattle,'player',leafCostBoard.active),1,
  'Leaf must reduce a three-Energy Active retreat cost to one');
 leafCostBoard.retreatDiscount=3;
 assert.equal(getEffectiveRetreatCost.call(leafCostBattle,'player',leafCostBoard.active),0,
  'stacked retreat discounts must never produce a negative retreat cost');
 leafCostBoard.retreatDiscount=0;
 assert.equal(getEffectiveRetreatCost.call(leafCostBattle,'player',leafCostBoard.active),3,
  'the retreat cost returns to its printed value after the temporary discount is cleared');
}finally{CARD_MAP.miltank.retreat=previousMiltankRetreat;}
assert.match(source,/s\.supporterUsed = false; s\.retreated = false; s\.retreatDiscount = 0;/,
 'startTurn must clear Leaf retreat discounts before the next turn');

// Water Boat: attachment is limited to Water Pokémon and reduces only its holder's Retreat Cost.
const waterBoatBoard={hand:['A4a-067'],discard:[],active:{cardId:'watermon',energies:['Water'],tool:null},bench:[]};
const waterBoatBattle=commonBattle(waterBoatBoard,{});
assert.equal(playTool.call(waterBoatBattle,'player',0,'active',0),true,'Water Boat must attach to a Water Pokémon');
assert.equal(waterBoatBoard.active.tool,'A4a-067');
const retreatBattle=commonBattle(waterBoatBoard,{});
retreatBattle.turn=4;retreatBattle.retreatDiscount=0;retreatBattle.isOwnFirstTurn=()=>false;retreatBattle.hasPokemonNamed=()=>false;
assert.equal(getEffectiveRetreatCost.call(retreatBattle,'player',waterBoatBoard.active),0,
 'Water Boat must reduce its Water holder Retreat Cost by one');
const rejectedWaterBoat={hand:['A4a-067'],discard:[],active:{cardId:'metalmon',energies:[],tool:null},bench:[]};
assert.equal(playTool.call(commonBattle(rejectedWaterBoat,{}),'player',0,'active',0),false,
 'Water Boat must reject a non-Water holder before consuming the card');
assert.deepEqual(rejectedWaterBoat.hand,['A4a-067']);

// Akane: heal exactly up to 60 and cure only Sleep, Paralysis, and Confusion.
const damagedMiltank={cardId:'miltank',hp:30,maxHp:110,status:'Asleep',statusUntilTurn:7,statusEffects:['Poisoned','Burned'],tool:null};
assert.equal(isA4aMiltank.call(helperContext,damagedMiltank),true);
const akaneBattle={...helperContext,p:{active:damagedMiltank,bench:[]},o:{},isA4aMiltank};
assert.equal(resolveA4aAkane.call(akaneBattle,'player','active',0),true);
assert.equal(damagedMiltank.hp,90,'Akane must restore 60 HP without exceeding max HP');
assert.equal(damagedMiltank.status,null,'Akane must clear a curable Special Condition');
assert.equal(damagedMiltank.statusUntilTurn,0);
assert.deepEqual(damagedMiltank.statusEffects,['Poisoned','Burned'],
 'Akane must not erase Poison or Burn while curing Sleep/Paralysis/Confusion');
const healthyMiltank={cardId:'miltank',hp:110,maxHp:110,status:'Poisoned',statusUntilTurn:0,statusEffects:['Poisoned']};
assert.equal(resolveA4aAkane.call({...helperContext,p:{active:healthyMiltank,bench:[]},o:{},isA4aMiltank},'player','active',0),true);
assert.equal(healthyMiltank.hp,110,'Akane must not overheal');
assert.equal(healthyMiltank.status,'Poisoned','Akane must not cure Poison');

// Traveling Merchant: inspect at most four cards, take all Tools, and shuffle back the rest.
const merchantBoard={deck:['merchantTool1','watermon','merchantItem','merchantTool2','merchantTool1'],hand:[],discard:[]};
const merchantBattle={...helperContext,p:merchantBoard,o:{},shuffle(cards){return [...cards];}};
assert.equal(resolveA4aTravelingMerchant.call(merchantBattle,'player'),true);
assert.deepEqual(merchantBoard.hand,['merchantTool1','merchantTool2'],
 'Traveling Merchant must add every Tool among the four inspected cards');
assert.deepEqual(merchantBoard.deck,['merchantTool1','watermon','merchantItem'],
 'Traveling Merchant must shuffle unselected cards back while preserving cards below the inspected top four');
const fullHandMerchant={deck:['merchantTool1','watermon','merchantItem','merchantTool2'],hand:Array(10).fill('othermon'),discard:[]};
resolveA4aTravelingMerchant.call({...helperContext,p:fullHandMerchant,o:{},shuffle(cards){return [...cards];}},'player');
assert.equal(fullHandMerchant.hand.length,10,'Traveling Merchant must respect the 10-card hand limit');

// Morty: number of inspected cards equals the user's Psychic Pokémon count; the user can reorder locally.
const mortyOwn={active:{cardId:'psychicmon'},bench:[{cardId:'psychicmon'}],hand:[],deck:[],discard:[]};
const mortyOpponent={active:{cardId:'firemon'},bench:[],hand:[],deck:['watermon','firemon','miltank'],discard:[]};
const mortyBattle={...commonBattle(mortyOwn,mortyOpponent),openA4aMortyOrder,renderA4aMortyOrder,moveA4aMortyOrder,finishA4aMortyOrder};
assert.equal(beginA4aMorty.call(mortyBattle,'player'),true);
assert.deepEqual(mortyBattle.pendingA4aMortyOrder.cardIds,['watermon','firemon'],
 'Morty must inspect exactly one opposing top card per own Psychic Pokémon');
assert.ok(ui.lastModal?.title.includes('マツバ'),'Morty must show an explicit order-selection UI');
assert.equal(moveA4aMortyOrder.call(mortyBattle,0,1),true);
assert.equal(finishA4aMortyOrder.call(mortyBattle),true);
assert.deepEqual(mortyOpponent.deck,['firemon','watermon','miltank'],
 'Morty must write the user-selected order back to the top of the opponent deck');

// Morty online: reveal only the required top cards, then validate the exact multiset before applying the order.
const wireMessages=[];
const originalA4aSend=onlineLobby.conn.send;
onlineLobby.conn.send=message=>wireMessages.push(message);
try{
 const deckOwner={hand:[],deck:['watermon','firemon','miltank'],discard:[],active:null,bench:[]};
 const ownerBattle={...commonBattle(deckOwner,{}),isOnlineP2P:true,localBoardRevision:0,sameA4aCardMultiset,sendBoardAck(message){this.lastAck=message;}};
 receiveRemoteEffectA4a.call(ownerBattle,{effect:'a4a_morty_request',count:2});
 assert.deepEqual(wireMessages.pop(),{type:'REMOTE_EFFECT',effect:'a4a_morty_reveal',cardIds:['watermon','firemon']},
  'Morty must reveal only the requested top cards from the private deck');
 ownerBattle.pendingA4aMortyRequest={cardIds:['watermon','firemon']};
 receiveRemoteEffectA4a.call(ownerBattle,{effect:'a4a_morty_order',cardIds:['firemon','watermon']});
 assert.deepEqual(deckOwner.deck,['firemon','watermon','miltank'],
  'Morty must apply a valid reordering to the original top-card multiset');
 assert.deepEqual(ownerBattle.lastAck,{effectDone:'a4a_morty'});
 assert.equal(ownerBattle.localBoardRevision,1);
 ownerBattle.pendingA4aMortyRequest={cardIds:['firemon','watermon']};
 receiveRemoteEffectA4a.call(ownerBattle,{effect:'a4a_morty_order',cardIds:['miltank','watermon']});
 assert.deepEqual(deckOwner.deck,['firemon','watermon','miltank'],
  'Morty must reject an online order containing a card that was not revealed');
}finally{onlineLobby.conn.send=originalA4aSend;}

const execTrainerForExactPrint=extract(
 'execTrainer',
 '      async execTrainer(side, hIdx) {',
 '\n      resolveIlima(',
 ['CARD_MAP','getCardDisplayName','sound','ui','escapeHtml','onlineLobby','isRareCandyCard','getRareCandyPreloadSetCodes','CARD_DATA_SUPPLEMENT','TYPE_META','renderTypeBadgeSvg','battleVfx']
);
assert.match(execTrainerForExactPrint.toString(),/effectId==='t_a4_mars'/,'the extracted production execTrainer method must contain the Mars effect branch');
const exactPrintDispatchCases=[
 ['A4-151','t_a4_elemental_switch','item'],
 ['A4-152','t_a4_squirtle_sprinkler','item'],
 ['A4-153','t_a4_steel_apron','tool'],
 ['A4-154','t_a4_dark_pendant','tool'],
 ['A4-155','t_a4_rescue_scarf','tool'],
 ['A4-156','t_a4_itsuki','supporter'],
 ['A4-157','t_a4_kotone','supporter'],
 ['A4-158','t_a4_silver','supporter'],
 ['A4-159','t_a4_fisherman','supporter'],
 ['A4-160','t_a4_mikan','supporter'],
 ['A4-161','t_a4_mountain_man','supporter'],
 ['A4-196','t_a4_itsuki','supporter'],
 ['A4-197','t_a4_kotone','supporter'],
 ['A4-198','t_a4_silver','supporter'],
 ['A4-199','t_a4_fisherman','supporter'],
 ['A4-200','t_a4_mikan','supporter'],
 ['A4-201','t_a4_mountain_man','supporter'],
 ['A4a-067','t_a4a_water_boat','tool'],
 ['A4a-068','t_a4a_memory_light','tool'],
 ['A4a-069','t_a4a_akane','supporterA4a'],
 ['A4a-070','t_a4a_traveling_merchant','supporterA4a'],
 ['A4a-071','t_a4a_morty','supporterA4a'],
 ['A4a-083','t_a4a_akane','supporterA4a'],
 ['A4a-084','t_a4a_traveling_merchant','supporterA4a'],
 ['A4a-085','t_a4a_morty','supporterA4a'],
 ['A4b-310','t_a4_elemental_switch','item'],
 ['A4b-311','t_a4_elemental_switch','item'],
 ['A4b-332','t_a4_kotone','supporter'],
 ['A4b-333','t_a4_kotone','supporter'],
 ['A4b-336','t_a4_silver','supporter'],
 ['A4b-337','t_a4_silver','supporter'],
 ['A4b-338','t_sabrina','sabrina'],
 ['A4b-339','t_sabrina','sabrina'],
 ['A4b-340','t_iono','iono'],
 ['A4b-341','t_iono','iono'],
 ['A4b-330','t_kai','kai'],['A4b-331','t_kai','kai'],['A4b-342','t_a4_hikari','hikari'],['A4b-343','t_a4_hikari','hikari'],['A4b-344','t_a4_mars','mars'],['A4b-345','t_a4_mars','mars'],['A4b-346','t_a4_leaf','leaf'],['A4b-347','t_a4_leaf','leaf'],
 ['A4b-320','t_giant_cape','tool'],['A4b-321','t_giant_cape','tool'],
 ['A4b-314','t_rare_candy','rareCandy'],
 ['A4b-315','t_rare_candy','rareCandy'],
 ['A4b-379','t_rare_candy','rareCandy']
];
for(const [printId,expectedEffectId,kind] of exactPrintDispatchCases){
 const card=CARD_MAP[printId];
 assert.equal(card?.playableEffectCardId,expectedEffectId,printId+' must keep its exact print-to-effect mapping');
 const ownPokemon=kind==='kai'
  ? {cardId:'firemon',hp:20,maxHp:100,energies:['Water'],tool:null}
  : kind==='tool'
  ? (expectedEffectId==='t_a4_steel_apron'?{cardId:'metalmon',hp:100,maxHp:160,energies:[],tool:null}
    :expectedEffectId==='t_a4_dark_pendant'?{cardId:'darkmon',hp:100,maxHp:100,energies:[],tool:null}
    :expectedEffectId==='t_a4a_water_boat'?{cardId:'watermon',hp:60,maxHp:60,energies:[],tool:null}
    :expectedEffectId==='t_a4a_memory_light'?{cardId:'watermon2',hp:100,maxHp:100,under:['watermon'],energies:[],tool:null}
    :{cardId:'firemon',hp:100,maxHp:100,energies:[],tool:null})
  : {cardId:'firemon',hp:40,maxHp:100,energies:[],tool:null};
 const dispatchP={active:ownPokemon,bench:kind==='kai'?
  [{cardId:'watermon',hp:10,maxHp:60,energies:['Water'],tool:null},{cardId:'firemon',hp:45,maxHp:100,energies:['Fire'],tool:null}]:
  [{cardId:'watermon',hp:60,maxHp:60,energies:['Fire'],tool:null}],hand:kind==='iono'?[printId,'own-held']:[printId],discard:[],deck:['one','two','three'],points:0,supporterUsed:false};
 const dispatchO={active:{cardId:'firemon',hp:100,maxHp:100,energies:['Fire','Water'],tool:null},bench:kind==='sabrina'?[{cardId:'watermon',hp:60,maxHp:60,energies:[],tool:null}]:[],hand:kind==='iono'?['opp-held-a','opp-held-b']:['supportInHand'],discard:[],deck:['oppDeck'],points:0};
 const dispatched=[];
 const drawCalls=[];
 const actionLogs=[];
 const dispatchBattle=commonBattle(dispatchP,dispatchO);
 Object.assign(dispatchBattle,{
  currentSide:'player',canUseSupporter(){return true;},log(message){actionLogs.push(message);},
  drawCards(side,count){if(kind!=='iono'&&kind!=='mars')return;drawCalls.push({side,count});const board=side==='player'?this.p:this.o;for(let index=0;index<count&&board.deck.length;index++)board.hand.push(board.deck.shift());},
  beginA4Hikari(){dispatched.push('beginA4Hikari');return true;},
  beginA4ElementalSwitch(){dispatched.push('beginA4ElementalSwitch');return true;},
  resolveA4SquirtleSprinkler(){dispatched.push('resolveA4SquirtleSprinkler');return true;},
  resolveA4TrainerSupporter(side,effectId){dispatched.push(effectId);return true;},
  resolveA4aTrainerSupporter(side,effectId){dispatched.push(effectId);return true;},
  chooseOwnActiveIndex(side){dispatched.push('chooseOwnActiveIndex:'+side);return 0;},
  resolveSabrina(side,index){dispatched.push('resolveSabrina:'+side+':'+index);return true;},
  getRareCandyOptions(){return [{evoCardId:'firemon',z:'bench',i:0,baseId:'watermon'}];},
  playPokemonTool:playTool,render(){},isOnlineP2P:false
 });
 await execTrainerForExactPrint.call(dispatchBattle,'player',0);
 if(kind==='item'){
  assert.equal(dispatched[0],expectedEffectId==='t_a4_elemental_switch'?'beginA4ElementalSwitch':'resolveA4SquirtleSprinkler',
   printId+' must enter its production Item resolver through execTrainer');
 }else if(kind==='rareCandy'){
  assert.equal(dispatchBattle.pendingRareCandy,true,printId+' must open the Rare Candy target selection');
  assert.equal(dispatchBattle.actionLocked,true,printId+' must lock the board while target selection is open');
  assert.deepEqual(dispatchP.hand,[printId],printId+' must remain in hand until the selected evolution is confirmed');
  assert.match(ui.lastModal?.title||'',/ふしぎなアメ/,printId+' must display the Rare Candy selection modal');
  assert.equal(ui.lastModal?.required,true,printId+' must require a valid evolution target');
 }else if(kind==='sabrina'){
  assert.deepEqual(dispatched,['chooseOwnActiveIndex:opp','resolveSabrina:opp:0'],printId+' must route through the Sabrina effect and let the opponent choose a new Active Pokémon');
  assert.deepEqual(dispatchP.hand,[],printId+' must consume the played Trainer');
  assert.deepEqual(dispatchP.discard,[printId],printId+' must discard its own exact print ID');
  assert.equal(dispatchP.supporterUsed,true,printId+' must count as the turn Supporter');
 }else if(kind==='iono'){
  assert.deepEqual(dispatchP.hand,['one'],printId+' must redraw the player hand size after returning the hand to the deck');
  assert.deepEqual(dispatchP.deck,['two','three','own-held'],printId+' must return the remaining own hand card to the deck');
  assert.deepEqual(dispatchO.hand,['oppDeck','opp-held-a'],printId+' must redraw the opponent hand size as well');
  assert.deepEqual(dispatchO.deck,['opp-held-b'],printId+' must return the opponent hand before drawing');
  assert.deepEqual(dispatchP.discard,[printId],printId+' exact Iono print must be consumed');
  assert.equal(dispatchP.supporterUsed,true,printId+' must consume the Supporter allowance');
 }else if(kind==='mars'){
  assert.ok(actionLogs.some(message=>String(message).includes('マーズの効果')),printId+' must reach the Mars production effect branch; logs='+JSON.stringify(actionLogs)+' effect='+CARD_MAP[printId]?.playableEffectCardId+' online='+dispatchBattle.isOnlineP2P+' supporter='+dispatchP.supporterUsed);
  assert.deepEqual(drawCalls,[{side:'opp',count:3}],printId+' must call drawCards for three remaining opponent points');
  assert.deepEqual(dispatchP.hand,[],printId+' must consume its own card without drawing locally');
  assert.deepEqual(dispatchP.discard,[printId],printId+' must discard its exact physical print');
  assert.equal(dispatchP.supporterUsed,true,printId+' must consume the Supporter allowance');
  assert.deepEqual(dispatchO.hand,['oppDeck','supportInHand'],printId+' must shuffle the opponent hand into their deck before drawing up to three points');
  assert.deepEqual(dispatchO.deck,[],printId+' must respect the available deck size when drawing');
 }else if(kind==='hikari'){
  assert.deepEqual(dispatched,['beginA4Hikari'],printId+' must enter its dedicated Hikari selector through execTrainer');
  assert.deepEqual(dispatchP.hand,[printId],printId+' must remain in hand until an Energy choice is confirmed');
  assert.deepEqual(dispatchP.discard,[],printId+' must not discard before the selected Energy is transferred');
  assert.equal(dispatchP.supporterUsed,false,printId+' must not consume Supporter use before selection');
 }else if(kind==='kai'){
  assert.equal(dispatchP.active.hp,60,printId+' must heal the Active Pokémon attached to Water Energy by 40');
  assert.equal(dispatchP.bench[0].hp,50,printId+' must heal a Water-Energy-bearing Benched Pokémon by 40');
  assert.equal(dispatchP.bench[1].hp,45,printId+' must leave a Pokémon without Water Energy unchanged');
  assert.deepEqual(dispatchP.discard,[printId],printId+' exact Kai print must be consumed');
  assert.equal(dispatchP.supporterUsed,true,printId+' must consume the Supporter allowance');
 }else if(kind==='tool'){
  assert.ok(ui.lastModal?.body?.includes('playPokemonTool'),printId+' must expose the production Tool attachment selector');
  assert.equal(dispatchBattle.playPokemonTool('player',0,'active',0),true,printId+' must attach through the production Tool resolver');
  assert.equal(dispatchP.active.tool,printId);
 }else{
  assert.deepEqual(dispatched,[expectedEffectId],printId+' must enter its production Supporter effect resolver through execTrainer');
  assert.ok(dispatchP.discard.includes(printId),printId+' must be consumed by the production Supporter dispatcher');
 }
}

 // Leaf: both exact physical prints use the production Supporter dispatcher and synchronize the temporary discount.
for(const printId of ['A4b-346','A4b-347']){
 const ownBoard={active:{cardId:'miltank',hp:110,maxHp:110,energies:[]},bench:[],hand:[printId],discard:[],deck:[],points:0,supporterUsed:false,retreatDiscount:0};
 const onlineLeafBattle=commonBattle(ownBoard,{active:{cardId:'firemon',hp:100,maxHp:100,energies:[]},bench:[],hand:[],discard:[],deck:[]});
 Object.assign(onlineLeafBattle,helperContext,{
  currentSide:'player',phase:'play',isOnlineP2P:true,canUseSupporter(){return true;},
  resolveA4TrainerSupporter:supporterResolver,render(){},syncToPeer(){this.leafSynced=true;}
 });
 await execTrainerForExactPrint.call(onlineLeafBattle,'player',0);
 assert.equal(ownBoard.retreatDiscount,2,printId+' must apply the production two-Energy Active retreat discount');
 assert.deepEqual(ownBoard.hand,[],printId+' must consume the exact physical print');
 assert.deepEqual(ownBoard.discard,[printId],printId+' must discard its own physical print ID');
 assert.equal(ownBoard.supporterUsed,true,printId+' must consume the Supporter allowance');
 assert.equal(onlineLeafBattle.leafSynced,true,printId+' must synchronize the effect in online play');
}
{
 const cpuBoard={active:{cardId:'miltank',hp:110,maxHp:110,energies:[]},bench:[],hand:['A4b-347'],discard:[],deck:[],points:0,supporterUsed:false,retreatDiscount:0};
 const cpuLeafBattle=commonBattle({active:{cardId:'firemon',hp:100,maxHp:100,energies:[]},bench:[],hand:[],discard:[],deck:[]},cpuBoard);
 Object.assign(cpuLeafBattle,helperContext,{
  currentSide:'opp',phase:'play',isOnlineP2P:false,canUseSupporter(){return true;},
  resolveA4TrainerSupporter:supporterResolver,render(){},syncToPeer(){}
 });
 await execTrainerForExactPrint.call(cpuLeafBattle,'opp',0);
 assert.equal(cpuBoard.retreatDiscount,2,'CPU execTrainer must apply Leaf to its own Active Pokémon');
 assert.deepEqual(cpuBoard.discard,['A4b-347']);
 assert.equal(cpuBoard.supporterUsed,true);
}

// Verify the actual production Sabrina Active/Bench replacement method.
const resolveSabrina=extract(
 'resolveSabrina',
 '      resolveSabrina(victimSide, benchIndex) {',
 '\n\n      // CPU picks its own new Active after being switched out'
);
const sabrinaOldActive={cardId:'firemon',hp:20,maxHp:100,status:'Asleep',statusUntilTurn:9,statusEffects:['Poisoned','Burned'],energies:['Fire'],tool:null};
const sabrinaBenchFirst={cardId:'watermon',hp:60,maxHp:60,status:null,statusEffects:[],energies:[],tool:null};
const sabrinaBenchChosen={cardId:'darkmon',hp:70,maxHp:100,status:'Confused',statusUntilTurn:8,statusEffects:[],energies:['Darkness'],tool:null};
const sabrinaVictim={active:sabrinaOldActive,bench:[sabrinaBenchFirst,sabrinaBenchChosen]};
const sabrinaBattle=commonBattle({active:{cardId:'othermon'},bench:[]},sabrinaVictim);
assert.equal(resolveSabrina.call(sabrinaBattle,'opp',1),true,'Sabrina must resolve after the opponent selects a Benched Pokémon');
assert.equal(sabrinaVictim.active,sabrinaBenchChosen,'the opponent-selected Benched Pokémon must become Active');
assert.equal(sabrinaVictim.bench[1],sabrinaOldActive,'the former Active Pokémon must return to the same Bench slot');
assert.equal(sabrinaVictim.bench[0],sabrinaBenchFirst,'the unselected Bench Pokémon must remain unchanged');
assert.equal(sabrinaVictim.active.movedToActiveTurn,sabrinaBattle.turn,'the promoted Pokémon must receive the Active-switch turn marker');
assert.equal(sabrinaOldActive.status,null,'the former Active Special Condition must clear');
assert.deepEqual(sabrinaOldActive.statusEffects,[],'the former Active status-effect list must clear');
assert.equal(resolveSabrina.call(sabrinaBattle,'opp',99),false,'an invalid Bench choice must be rejected');

for(const printId of ['A4b-338','A4b-339']){
 const onlineMessages=[];
 const originalSend=onlineLobby.conn.send;
 onlineLobby.conn.send=message=>onlineMessages.push(message);
 try{
  const own={active:{cardId:'othermon',hp:60,maxHp:60,energies:[]},bench:[],hand:[printId],discard:[],deck:[],points:0};
  const foe={active:{cardId:'firemon',hp:100,maxHp:100,energies:[]},bench:[{cardId:'watermon',hp:60,maxHp:60,energies:[]}],hand:['supportInHand'],discard:[],deck:[],points:0};
  const onlineBattle=commonBattle(own,foe);
  Object.assign(onlineBattle,{
   isOnlineP2P:true,currentSide:'player',canUseSupporter(){return true;},
   beginRemoteChoiceWait(kind){this.remoteChoiceWaitingFor=kind;},syncToPeer(){this.syncedToPeer=true;}
  });
  await execTrainerForExactPrint.call(onlineBattle,'player',0);
  assert.deepEqual(onlineMessages,[{type:'REMOTE_EFFECT',effect:'sabrina'}],printId + " must request the opponent's choice online");
  assert.equal(onlineBattle.remoteChoiceWaitingFor,'sabrina',printId+' must wait for the opponent selection');
  assert.equal(onlineBattle.syncedToPeer,true,printId+' must synchronize before waiting');
  assert.deepEqual(own.hand,[],printId+' online use must consume the exact print');
  assert.deepEqual(own.discard,[printId],printId+' online use must discard its exact print ID');
  assert.equal(foe.active.cardId,'firemon',printId+' sender must not pick the opponent replacement');
 }finally{onlineLobby.conn.send=originalSend;}
}

console.log('A4/A4A/A4B Trainer runtime, exact print dispatches, Sabrina opponent-choice flow, and battle regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
