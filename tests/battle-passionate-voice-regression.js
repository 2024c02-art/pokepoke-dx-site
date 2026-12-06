'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

function extractMethod(source,name,signature){
  const start=source.indexOf(signature||('\n      '+name+'('));
  assert.ok(start>=0,'missing method: '+name);
  const end=source.indexOf('\n      },',start);
  assert.ok(end>start,'could not find method end: '+name);
  return source.slice(start,end+8);
}

(async()=>{
  const {patchPassionateVoice}=await import('../functions/passionate-voice.mjs');
  const {patchWeaknessPreview}=await import('../functions/weakness-preview.mjs');
  const {patchIgnoreActiveDefendingEffects}=await import('../functions/ignore-active-defending-effects.mjs');
  const raw=fs.readFileSync('index.html','utf8');
  const html=patchPassionateVoice(patchIgnoreActiveDefendingEffects(patchWeaknessPreview(raw)));
  assert.equal(patchPassionateVoice(html),html,'Passionate Voice middleware patch must be idempotent');

  const supplementStart=html.indexOf('const CARD_DATA_SUPPLEMENT = {');
  const supplementEnd=html.indexOf('\n    };',supplementStart);
  assert.ok(supplementStart>=0&&supplementEnd>supplementStart,'card data parser object exists');
  const supplement=html.slice(supplementStart,supplementEnd);
  const parseAbility=new Function('return ({'+extractMethod(supplement,'parseGenericAbility')+'}).parseGenericAbility;')();
  const effectText="Once during your turn, you may discard 1 [R] Energy from this Pokémon in order to use this Ability. During this turn, attacks used by your [R] Pokémon do +50 damage to your opponent's Active Pokémon.";
  const parsed=parseAbility.call({energyMap:{R:'Fire'}},effectText);
  assert.deepEqual(parsed,{
    action:'passionateVoice',energyType:'Fire',targetPokemonType:'Fire',damageBonus:50
  },'the exact printed Ability should parse as a Fire-only turn damage boost');

  const CARD_MAP={
    skeledirge:{
      name:'ラウドボーン',type:'Fire',category:'Pokemon',isEx:false,
      attacks:[{name:'フレアソング',cost:['Fire','Colorless'],damage:70}],
      ability:{name:'パッションボイス',genericEffect:parsed}
    },
    fireAttacker:{
      name:'炎ポケモン',type:'Fire',category:'Pokemon',isEx:false,
      attacks:[{name:'Fire Attack',cost:['Fire'],damage:70}]
    },
    waterAttacker:{
      name:'水ポケモン',type:'Water',category:'Pokemon',isEx:false,
      attacks:[{name:'Water Attack',cost:['Water'],damage:70}]
    },
    target:{name:'相手',type:'Water',category:'Pokemon',weakness:'None',isEx:false},
    weakTarget:{name:'弱点持ちの相手',type:'Grass',category:'Pokemon',weakness:'Fire',isEx:false}
  };
  const ui={messages:[],toast(message){this.messages.push(message);}};
  const sound={energy(){this.count=(this.count||0)+1;}};
  const battleVfx={triggerBurst(){}};
  const resolveGenericAbility=new Function(
    'CARD_MAP','ui','sound','battleVfx','getCardDisplayName',
    'return ({'+extractMethod(html,'resolveGenericAbility')+'}).resolveGenericAbility;'
  )(CARD_MAP,ui,sound,battleVfx,card=>card?.name||'ポケモン');

  function makeBattle(player,opponent,side='player'){
    player.energyTypes=player.energyTypes||['Fire'];
    opponent.energyTypes=opponent.energyTypes||['Fire'];
    return {
      p:player,o:opponent,turn:3,currentSide:side,over:false,pendingSelfKO:false,
      isOnlineP2P:false,logs:[],
      log(message){this.logs.push(message);},
      render(){this.renderCount=(this.renderCount||0)+1;},
      canPay(inst,cost){
        const available=[...(inst.energies||[])];
        for(const type of cost||[]){
          const index=available.indexOf(type);
          if(index<0)return false;
          available.splice(index,1);
        }
        return true;
      },
      syncToPeer(){this.synced=true;}
    };
  }
  const skeledirge=(energies,used=false)=>({
    cardId:'skeledirge',energies:[...energies],abilityUsed:used,hp:150,maxHp:150
  });
  const target={cardId:'target',energies:[],hp:100,maxHp:100};

  // Player can activate from the Bench; the Fire Energy is discarded and the
  // board-wide bonus is available to the Active Fire attacker.
  const player=makeBattle(
    {active:{cardId:'fireAttacker',energies:['Fire']},bench:[skeledirge(['Fire','Fire'])],fireAttackDamageBonus:0},
    {active:{...target},bench:[]}
  );
  assert.equal(resolveGenericAbility.call(player,'player','bench',0),true);
  assert.deepEqual(player.p.bench[0].energies,['Fire']);
  assert.equal(player.p.bench[0].abilityUsed,true);
  assert.equal(player.p.fireAttackDamageBonus,50);
  assert.match(player.logs[0],/＋50/);

  // Separate Skeledirge copies can each use their own once-per-turn Ability.
  player.p.bench.push(skeledirge(['Fire']));
  assert.equal(resolveGenericAbility.call(player,'player','bench',1),true);
  assert.equal(player.p.fireAttackDamageBonus,100);
  assert.deepEqual(player.p.bench[1].energies,[]);

  // A missing Fire Energy cannot consume the Ability or grant the bonus.
  const noEnergy=makeBattle(
    {active:{cardId:'fireAttacker',energies:['Fire']},bench:[skeledirge([])],fireAttackDamageBonus:0},
    {active:{...target},bench:[]}
  );
  assert.equal(resolveGenericAbility.call(noEnergy,'player','bench',0),false);
  assert.equal(noEnergy.p.bench[0].abilityUsed,false);
  assert.equal(noEnergy.p.fireAttackDamageBonus,0);
  assert.match(ui.messages.at(-1),/炎エネルギーが必要/);

  // CPU must preserve an Active Skeledirge's only attack payment.
  const cpuCannotPay=makeBattle(
    {active:{...target},bench:[]},
    {active:skeledirge(['Fire','Colorless']),bench:[],fireAttackDamageBonus:0},
    'opp'
  );
  assert.equal(resolveGenericAbility.call(cpuCannotPay,'opp','active',0),false);
  assert.deepEqual(cpuCannotPay.o.active.energies,['Fire','Colorless']);
  assert.equal(cpuCannotPay.o.fireAttackDamageBonus,0);

  // With a spare Fire Energy the CPU can use the same shared resolver.
  const cpuCanPay=makeBattle(
    {active:{...target},bench:[]},
    {active:skeledirge(['Fire','Fire','Colorless']),bench:[],fireAttackDamageBonus:0},
    'opp'
  );
  assert.equal(resolveGenericAbility.call(cpuCanPay,'opp','active',0),true);
  assert.deepEqual(cpuCanPay.o.active.energies,['Fire','Colorless']);
  assert.equal(cpuCanPay.o.fireAttackDamageBonus,50);

  // The shared Active-damage calculation applies the boost before Weakness.
  const calcDamagePreview=new Function('CARD_MAP','TYPE_META',
    'return ({'+extractMethod(html,'calcDamagePreview')+'}).calcDamagePreview;'
  )(CARD_MAP,{Fire:{code:'炎'},Water:{code:'水'}});
  const fireInst={cardId:'fireAttacker',energies:['Fire'],hp:100,maxHp:100};
  const waterInst={cardId:'waterAttacker',energies:['Water'],hp:100,maxHp:100};
  const defender={cardId:'target',hp:100,maxHp:100,energies:[],status:null,statusEffects:[]};
  const damageContext={
    p:{active:fireInst,bench:[],hand:[],discard:[],points:0,dmgBonus:0,fireAttackDamageBonus:50},
    o:{active:defender,bench:[],hand:[],discard:[],points:0,dmgBonus:0},
    attackDamageAfterDefenses(_target,damage){return damage;},
    attackDamageWithActiveWeakness(target,damage,type,_isEx,ignoreWeakness){
      const weakness=CARD_MAP[target.cardId]?.weakness;
      const isWeak=!ignoreWeakness&&weakness&&weakness!=='None'&&weakness===type&&damage>0;
      return {final:damage+(isWeak?20:0),isWeak};
    },
    isAttackProtected(){return false;}
  };
  const attack={damage:70};
  assert.equal(calcDamagePreview.call(damageContext,fireInst,attack,defender,'player').final,120,
    'Fire Attacks should gain +50 against the opponent Active');
  assert.equal(calcDamagePreview.call(damageContext,waterInst,attack,defender,'player').final,70,
    'non-Fire Attacks must not receive the bonus');
  const weakDefender={...defender,cardId:'weakTarget'};
  assert.equal(calcDamagePreview.call(damageContext,fireInst,attack,weakDefender,'player').final,140,
    'the +50 bonus must be added before the normal +20 Weakness');
  assert.equal(calcDamagePreview.call(damageContext,fireInst,{damage:0},defender,'player').final,0,
    'the modifier must not turn a non-damaging attack into damage');

  // The effect is turn-scoped and the online board snapshots carry it.
  assert.match(extractMethod(html,'startTurn'),/s\.fireAttackDamageBonus=0/);
  assert.match(extractMethod(html,'initSide'),/fireAttackDamageBonus:\s*0/);
  const localSnapshot=extractMethod(html,'getLocalBoardSnapshot');
  const remoteSnapshot=extractMethod(html,'getRemoteShadowSnapshot');
  assert.match(localSnapshot,/fireAttackDamageBonus:\s*Number\(this\.p\.fireAttackDamageBonus\|\|0\)/);
  assert.match(remoteSnapshot,/fireAttackDamageBonus:\s*Number\(this\.o\.fireAttackDamageBonus\|\|0\)/);

  const ENERGY_TYPES=['Grass','Fire','Water','Lightning','Psychic','Fighting','Darkness','Metal','Colorless'];
  const normalizeRemoteBoard=new Function('CARD_MAP','ENERGY_TYPES',
    'return ({'+extractMethod(html,'normalizeRemoteBoard')+'}).normalizeRemoteBoard;'
  )(CARD_MAP,ENERGY_TYPES);
  const remotePayload={
    active:null,bench:[],discard:[],points:0,
    supporterBlockedUntilTurn:0,itemBlockedUntilTurn:0,trainerBlockedUntilTurn:0,
    lastKOByOpponentAttack:{turn:-1,types:[]},
    sweetsRelayUsedTurn:-1,sweetsRelayUses:0,fireAttackDamageBonus:50,
    handCount:0,deckCount:0
  };
  const normalizeContext={normalizeRemotePokemon(value){return value;}};
  const normalized=normalizeRemoteBoard.call(normalizeContext,remotePayload,true);
  assert.equal(normalized.fireAttackDamageBonus,50);
  assert.equal(normalizeRemoteBoard.call(normalizeContext,{...remotePayload,fireAttackDamageBonus:501},true),null,
    'invalid online boosts must be rejected');

  const applyRemoteSenderBoard=new Function('return ({'+extractMethod(html,'applyRemoteSenderBoard')+'}).applyRemoteSenderBoard;')();
  const remoteSender={o:{},normalizeRemoteBoard:(board,counts)=>normalizeRemoteBoard.call(normalizeContext,board,counts)};
  assert.equal(applyRemoteSenderBoard.call(remoteSender,remotePayload),true);
  assert.equal(remoteSender.o.fireAttackDamageBonus,50);
  const applyRemoteReceiverBoard=new Function('return ({'+extractMethod(html,'applyRemoteReceiverBoard')+'}).applyRemoteReceiverBoard;')();
  const remoteReceiver={p:{},normalizeRemoteBoard:(board,counts)=>normalizeRemoteBoard.call(normalizeContext,board,counts)};
  assert.equal(applyRemoteReceiverBoard.call(remoteReceiver,remotePayload),true);
  assert.equal(remoteReceiver.p.fireAttackDamageBonus,50);

  const runtimeRegistry=fs.readFileSync('scripts/pages-runtime-patches.mjs','utf8');
  assert.match(runtimeRegistry,/passionate-voice\\.mjs/,
    'the deployed runtime registry must include the shared Passionate Voice patch');
  const effectAudit=fs.readFileSync('scripts/audit-card-effect-support.js','utf8');
  assert.match(effectAudit,/import\\(['"]\\.\\/pages-runtime-patches\\.mjs['"]\\)/,
    'the gameplay effect audit must consume the exact same ordered Pages runtime patch registry');
  assert.match(effectAudit,/HTML_RUNTIME_PATCHES/,
    'the gameplay effect audit must apply the shared production patches before parsing cards');

  console.log('All Skeledirge Passionate Voice parsing, player/CPU, damage, turn cleanup, and online sync regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
