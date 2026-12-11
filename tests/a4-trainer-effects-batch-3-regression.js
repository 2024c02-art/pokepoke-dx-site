'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');
const {patchIlimaKaiIonoTrainers}=require('../functions/ilima-kai-iono-trainers.mjs');
const {patchA4TrainerEffectsBatch1}=require('../functions/a4-trainer-effects-batch-1.mjs');
const {patchMatsumotoHitotoshiiCard}=require('../functions/matsumoto-hitotoshii-card.mjs');
const {patchA4TrainerEffectsBatch2}=require('../functions/a4-trainer-effects-batch-2.mjs');
const {patchA4TrainerEffectsBatch3}=require('../functions/a4-trainer-effects-batch-3.mjs');
const {japaneseCardDetailFieldPatches}=require('../functions/japanese-card-detail-field-patches.mjs');

const source=fs.readFileSync('index.html','utf8');
const base=patchIlimaKaiIonoTrainers(source);
const batch1=patchA4TrainerEffectsBatch1(base);
const matsumoto=patchMatsumotoHitotoshiiCard(batch1);
const batch2=patchA4TrainerEffectsBatch2(matsumoto);
const html=patchA4TrainerEffectsBatch3(batch2);
assert.notEqual(html,batch2,'A4 Trainer batch 3 must apply after batches 1 and 2');
assert.equal(patchA4TrainerEffectsBatch3(html),html,'A4 Trainer batch 3 must be idempotent');

const names={
  'A4-151':'エレメンタルつけかえ','A4-152':'ゼニガメじょうろ','A4-153':'鋼鉄のまえかけ',
  'A4-154':'ダークペンダント','A4-155':'レスキュースカーフ','A4-156':'イツキ',
  'A4-157':'コトネ','A4-158':'シルバー','A4-159':'釣り人','A4-160':'ミカン',
  'A4-161':'やまおとこ','A4-196':'イツキ','A4-197':'コトネ','A4-198':'シルバー',
  'A4-199':'釣り人','A4-200':'ミカン','A4-201':'やまおとこ'
};
const runtimeIds={
  'A4-151':'t_elemental_switch','A4-152':'t_squirt_bottle','A4-153':'t_steel_apron',
  'A4-154':'t_dark_pendant','A4-155':'t_rescue_scarf','A4-156':'t_itsuki',
  'A4-157':'t_kotone','A4-158':'t_silver','A4-159':'t_fisherman',
  'A4-160':'t_mikan','A4-161':'t_hiker','A4-196':'t_itsuki',
  'A4-197':'t_kotone','A4-198':'t_silver','A4-199':'t_fisherman',
  'A4-200':'t_mikan','A4-201':'t_hiker'
};
const effectText={
  'A4-151':'自分のベンチポケモンから{R}または{W}または{L}エネルギーを1個選び、バトルポケモンにつけ替える。',
  'A4-152':'相手のバトルポケモンから{R}エネルギーを1個トラッシュ。',
  'A4-153':'このカードをつけている鋼ポケモンが受けるワザのダメージを-10する。また、このカードをつけている鋼ポケモンは特殊状態にならず、特殊状態なら、すべて回復する。',
  'A4-154':'このカードをつけている{D}ポケモンがバトル場にいて、相手のポケモンからワザのダメージを受けたとき、相手の手札をランダムに1枚、オモテを見て、相手の山札にもどす。',
  'A4-155':'このカードをつけているポケモンが、相手のポケモンからワザのダメージを受けてきぜつしたとき、トラッシュせず、手札にもどす。',
  'A4-156':'この番、このカードを使ったあとに、ワザ・特性・トレーナーズの効果で自分が次に投げるコインは、最初の1回だけ、必ずオモテになる。',
  'A4-157':'ダメージを受けている自分のバトルポケモンを、ベンチポケモンと入れ替える。',
  'A4-158':'相手の手札のオモテをすべて見て、その中からサポートを1枚選び、山札にもどす。',
  'A4-159':'コインを3回投げ、オモテの数ぶん、自分のトラッシュから水ポケモンがランダムに選ばれ、そのカードを手札に加える。',
  'A4-160':'次の相手の番、自分の「ハガネール」「エアームドex」全員が、相手のポケモンから受けるワザのダメージを-50する。',
  'A4-161':'自分の場の{F}ポケモンの数ぶん、自分の山札を上から見て、好きな順番に入れ替えて、山札の上にもどす。',
  'A4-196':'この番、このカードを使ったあとに、ワザ・特性・トレーナーズの効果で自分が次に投げるコインは、最初の1回だけ、必ずオモテになる。',
  'A4-197':'ダメージを受けている自分のバトルポケモンを、ベンチポケモンと入れ替える。',
  'A4-198':'相手の手札のオモテをすべて見て、その中からサポートを1枚選び、山札にもどす。',
  'A4-199':'コインを3回投げ、オモテの数ぶん、自分のトラッシュから水ポケモンがランダムに選ばれ、そのカードを手札に加える。',
  'A4-200':'次の相手の番、自分の「ハガネール」「エアームドex」全員が、相手のポケモンから受けるワザのダメージを-50する。',
  'A4-201':'自分の場の{F}ポケモンの数ぶん、自分の山札を上から見て、好きな順番に入れ替えて、山札の上にもどす。'
};
const detailModule=require('../functions/japanese-card-detail-field-patches.mjs');
const verificationModule=require('../functions/card-verification-playability.mjs');
for(const [id,name] of Object.entries(names)){
  assert.ok(source.includes('"'+id+'": {'),id+' must have a distinct Japanese print record');
  assert.ok(source.includes('https://www.pokemontcgpocket.app/ja/card/'+id),
    id+' must retain a distinct print reference');
  assert.equal(japaneseCardDetailFieldPatches[id]?.nameJa,name,id+' must preserve its exact print name');
  assert.equal(japaneseCardDetailFieldPatches[id]?.cardEffectText,effectText[id],
    id+' must store its Japanese effect text separately');
  assert.ok(verificationModule.patchCardVerificationPlayability.toString().includes(runtimeIds[id]),
    id+' must have an explicit playable effect ID');
}
assert.equal(Object.keys(names).length,17,'all eleven base Trainers and six alternate prints must be checked');
for(const token of ['t_dark_pendant','t_rescue_scarf','t_itsuki','t_silver','rollA4EffectCoin','resolveA4DarkPendant','resolveA4Silver','rescuedByScarf']){
  assert.ok(html.includes(token),'production runtime must include '+token);
}

const cards={
  darkPendant:{id:'darkPendant',name:'ダークペンダント',category:'Trainer',subType:'Tool',playableEffectCardId:'t_dark_pendant'},
  rescueScarf:{id:'rescueScarf',name:'レスキュースカーフ',category:'Trainer',subType:'Tool',playableEffectCardId:'t_rescue_scarf'},
  itsuki:{id:'itsuki',name:'イツキ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_itsuki'},
  silver:{id:'silver',name:'シルバー',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_silver'},
  fisherman:{id:'fisherman',name:'釣り人',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_fisherman'},
  waterA:{id:'waterA',name:'ゼニガメ',category:'Pokemon',type:'Water',hp:60,stage:'Basic'},
  waterB:{id:'waterB',name:'ラプラス',category:'Pokemon',type:'Water',hp:100,stage:'Basic'},
  firePokemon:{id:'firePokemon',name:'ヒトカゲ',category:'Pokemon',type:'Fire',hp:60,stage:'Basic'},
  darkPokemon:{id:'darkPokemon',name:'ブラッキー',category:'Pokemon',type:'Darkness',hp:100,stage:'Stage1',pointValue:1},
  steelPokemon:{id:'steelPokemon',name:'ハガネール',category:'Pokemon',type:'Metal',hp:160,stage:'Stage1',pointValue:1},
  attacker:{id:'attacker',name:'ピカチュウ',category:'Pokemon',type:'Lightning',hp:60,stage:'Basic',pointValue:1},
  evolution:{id:'evolution',name:'ブラッキー',category:'Pokemon',type:'Darkness',hp:100,stage:'Stage1'},
  trainerA:{id:'trainerA',name:'テストグッズ',category:'Trainer',subType:'Item'},
  trainerB:{id:'trainerB',name:'テストサポート',category:'Trainer',subType:'Supporter'}
};
const getName=card=>card?.name||'カード';
const quietSound={draw(){},energy(){}};
const modalCalls=[];
const ui={
  toast(){},closeSelectModal(){},
  openSelectModal(title,body,locked){modalCalls.push({title,body,locked});},
  renderMiniCard(id){return '<div data-card="'+id+'"></div>';}
};
function extractMethod(sourceText,startMarker,endMarker,name){
  const start=sourceText.indexOf(startMarker),end=sourceText.indexOf(endMarker,start);
  assert.ok(start>=0&&end>start,name+' method must exist in production HTML');
  const method=sourceText.slice(start,end).trim();
  const args=['CARD_MAP','getCardDisplayName','sound','ui','onlineLobby','isRareCandyCard','escapeHtml','TYPE_META'];
  const values=[cards,getName,quietSound,ui,{conn:{send(){}}},()=>false,value=>String(value||''),{}];
  return new Function(...args,'return ({'+method+'}).'+name+';')(...values);
}
const rollCoin=extractMethod(html,'      rollA4EffectCoin(side) {','\n      resolveA4DarkPendant(','rollA4EffectCoin');
const darkPendant=extractMethod(html,'      resolveA4DarkPendant(attackingSide,defendingInst) {','\n      resolveA4Silver(','resolveA4DarkPendant');
const silver=extractMethod(html,'      resolveA4Silver(side,handIndex) {','\n      resolveElementalSwitch(','resolveA4Silver');
const toolAttachment=extractMethod(html,'      playPokemonTool(side,hIdx,z,i) {','\n      async execTrainer(side, hIdx) {','playPokemonTool');
const execTrainer=extractMethod(html,'      async execTrainer(side, hIdx) {','\n      resolveIlima(','execTrainer');
const knockoutBatch=extractMethod(html,'      resolveKnockoutBatch({attackingSide=null,attackingInst=null,defendingInst=null,nextSide=null,afterAttack=false,afterCheckup=false}={}) {','\n      checkKO(','resolveKnockoutBatch');

(async()=>{
  const originalRandom=Math.random;
  try{
    const itsukiBoard={hand:['itsuki'],discard:[],active:{cardId:'waterA',hp:60,maxHp:60,energies:[]},bench:[],deck:[],supporterUsed:false};
    const itsukiBattle={p:itsukiBoard,o:{hand:[],discard:[],active:null,bench:[],deck:[]},over:false,
      actionLocked:false,phase:'play',currentSide:'player',turn:12,sessionId:'itsuki',
      canUseSupporter(){return true;},log(){},render(){},isOnlineP2P:false};
    await execTrainer.call(itsukiBattle,'player',0);
    assert.equal(itsukiBoard.itsukiGuaranteedHeadsTurn,12,'Itsuki should arm the next coin only for the current turn');
    Math.random=()=>0.99;
    assert.equal(rollCoin.call(itsukiBattle,'player'),true,'Itsuki must force the next coin to Heads');
    assert.equal(itsukiBoard.itsukiGuaranteedHeadsTurn,0,'Itsuki must be consumed by that single coin');
    assert.equal(rollCoin.call(itsukiBattle,'player'),false,'the following coin must use normal randomness');

    const fishermanBoard={hand:['fisherman'],discard:['waterA','firePokemon','waterB'],
      active:{cardId:'waterA',hp:60,maxHp:60,energies:[]},bench:[],deck:[],supporterUsed:false,
      itsukiGuaranteedHeadsTurn:13};
    const coinCalls=[];
    const fishermanBattle={p:fishermanBoard,o:{hand:[],discard:[],active:null,bench:[],deck:[]},
      over:false,actionLocked:false,phase:'play',currentSide:'player',turn:13,sessionId:'fisherman',
      canUseSupporter(){return true;},playCoinTossSequence(...args){coinCalls.push(args);return Promise.resolve();},
      shuffle(cardsInDeck){return cardsInDeck;},drawCards(){},log(){},render(){},isOnlineP2P:false};
    await execTrainer.call(fishermanBattle,'player',0);
    assert.deepEqual(coinCalls[0][2],[true,false,false],
      'Itsuki must force only Fisherman coin one, with the next two flips still random');
    assert.equal(fishermanBoard.hand.filter(id=>id==='waterA'||id==='waterB').length,1,
      'Fisherman must recover one Water Pokémon for the single Heads');

    const wrongTypeBoard={hand:['darkPendant'],discard:[],active:{cardId:'steelPokemon',hp:160,maxHp:160,tool:null,energies:[]},bench:[],deck:[]};
    const toolBattle={p:wrongTypeBoard,o:{},over:false,actionLocked:false,phase:'play',currentSide:'player',
      isOnlineP2P:false,clearSpecialConditions(){},log(){},render(){}};
    assert.equal(toolAttachment.call(toolBattle,'player',0,'active',0),false,
      'Dark Pendant must reject a non-Darkness attachment target');
    assert.deepEqual(wrongTypeBoard.hand,['darkPendant'],'an invalid attachment must not consume the Tool');

    const defending={cardId:'darkPokemon',hp:80,maxHp:100,tool:'darkPendant',energies:[]};
    const attackingBoard={hand:['trainerA','trainerB'],deck:[],active:{cardId:'attacker'},bench:[]};
    const defendingBoard={hand:[],deck:[],active:defending,bench:[]};
    const pendantLogs=[];
    const pendantBattle={p:attackingBoard,o:defendingBoard,turn:14,shuffle(items){return items;},log(message){pendantLogs.push(message);}};
    Math.random=()=>0;
    assert.equal(darkPendant.call(pendantBattle,'player',defending),true,
      'Dark Pendant must resolve for a damaged Active Darkness Pokémon');
    assert.deepEqual(attackingBoard.hand,['trainerB']);
    assert.deepEqual(attackingBoard.deck,['trainerA']);
    assert.ok(pendantLogs.some(message=>message.includes('公開')),'Dark Pendant must reveal the card it returns');
    const benched={cardId:'darkPokemon',tool:'darkPendant'};
    defendingBoard.active={cardId:'firePokemon'};
    defendingBoard.bench=[benched];
    assert.equal(darkPendant.call(pendantBattle,'player',benched),false,
      'Dark Pendant must not trigger for a Benched Pokémon');

    modalCalls.length=0;
    const silverOwn={hand:['silver'],discard:[],active:{cardId:'waterA'},bench:[],deck:[],supporterUsed:false};
    const silverOpponent={hand:['trainerB','waterA','fisherman','trainerA'],deck:[],discard:[],active:null,bench:[]};
    const silverBattle={p:silverOwn,o:silverOpponent,over:false,actionLocked:false,phase:'play',
      currentSide:'player',turn:15,sessionId:'silver',isOnlineP2P:false,canUseSupporter(){return true;},
      shuffle(items){return items;},log(){},render(){},syncToPeer(){}};
    await execTrainer.call(silverBattle,'player',0);
    assert.equal(silverBattle.actionLocked,true,'Silver must wait for the player's selection');
    assert.ok(modalCalls[0].body.includes('釣り人')&&modalCalls[0].body.includes('テストサポート'),
      'Silver must reveal the opponent hand, including Supporters');
    assert.ok(modalCalls[0].body.includes('対象外'),'non-Supporter cards must be shown as ineligible');
    assert.equal(silver.call(silverBattle,'player',1),false,'Silver must reject an Item selection');
    assert.equal(silver.call(silverBattle,'player',2),true,'Silver must accept a Supporter selection');
    assert.deepEqual(silverOpponent.hand,['trainerB','waterA','trainerA']);
    assert.deepEqual(silverOpponent.deck,['fisherman']);
    assert.equal(silverBattle.actionLocked,false,'Silver must release the action lock after resolving');

    const scarfTarget={cardId:'darkPokemon',hp:0,maxHp:100,tool:'rescueScarf',under:['evolution'],
      a4OpponentAttackDamageTurn:16,energies:[]};
    const attacker={cardId:'attacker',hp:60,maxHp:60,energies:[],tool:null,under:[]};
    const player={name:'自分',active:attacker,bench:[],points:0,hand:[],discard:[],lastKOByOpponentAttack:{turn:-1,types:[]}};
    const opponent={name:'相手',active:scarfTarget,
      bench:[{cardId:'waterB',hp:100,maxHp:100,energies:[],tool:null,under:[]}],
      points:0,hand:[],discard:[],lastKOByOpponentAttack:{turn:-1,types:[]}};
    const knockoutBattle={p:player,o:opponent,turn:16,isOnlineP2P:true,over:false,logs:[],
      pendingCpuPromotionAfterPlayer:false,log(message){this.logs.push(message);},showDmg(){},render(){},
      endMatch(result,message){this.over=true;this.endResult=result;this.log(message);}};
    knockoutBatch.call(knockoutBattle,{attackingSide:'player',attackingInst:attacker,defendingInst:scarfTarget,afterAttack:true});
    assert.deepEqual(opponent.hand,['evolution','darkPokemon'],
      'Rescue Scarf must return the Knocked Out Pokémon and its evolution stack');
    assert.deepEqual(opponent.discard,['rescueScarf'],'Rescue Scarf itself must be discarded');
    assert.equal(player.points,1,'Rescue Scarf must not deny normal Knock Out points');
    assert.ok(knockoutBattle.logs.some(message=>message.includes('レスキュースカーフ')));

    console.log('A4 Trainer batch 3 exact-print, Itsuki, Dark Pendant, Silver, and Rescue Scarf tests passed.');
  }finally{
    Math.random=originalRandom;
  }
})().catch(error=>{
  console.error(error);
  process.exitCode=1;
});