'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {patchRandomActiveEvolution}=await import('../functions/random-active-evolution.mjs');
  const {patchA4_136BuggyEvolution}=await import('../functions/a4-136-buggy-evolution.mjs');
  const html=patchA4_136BuggyEvolution(patchRandomActiveEvolution(fs.readFileSync('index.html','utf8')));

  function method(source,name,signature){
    const start=source.indexOf(signature||('\n      '+name+'('));
    assert.ok(start>=0,'missing method: '+name);
    const end=source.indexOf('\n      },',start);
    assert.ok(end>start,'could not find method end: '+name);
    return source.slice(start,end+8);
  }

  const abilityParser=new Function('return ({'+method(html,'parseGenericAbility')+'}).parseGenericAbility;')();
  const abilityText='Whenever you attach an Energy from your Energy Zone to this Pokémon, put a random card from your deck that evolves from this Pokémon onto this Pokémon to evolve it.';
  const ability=abilityParser.call({
    energyMap:{G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'},
    energyEffectType(value){return this.energyMap[String(value||'').toUpperCase()]||null;}
  },abilityText);
  assert.deepEqual(ability,{passive:true,evolveRandomFromDeckOnEnergyAttach:true},
    'A4-136 Buggy Evolution must parse as a passive Energy-attachment trigger');

  const CARD_MAP={
    porygon2:{id:'a4-136',name:'ポリゴン2',sourceNameEN:'Porygon2',category:'Pokemon',stage:'Stage1',hp:80,type:'Colorless',ability:{name:'バグしんか',genericEffect:ability}},
    porygonZ:{id:'a4-137',name:'ポリゴンZ',sourceNameEN:'Porygon-Z',category:'Pokemon',stage:'Stage2',evolvesFrom:'Porygon2',hp:130,type:'Colorless'},
    porygonZAlt:{id:'b1a-056',name:'ポリゴンZ 別イラスト',sourceNameEN:'Porygon-Z',category:'Pokemon',stage:'Stage2',evolvesFrom:'Porygon2',hp:140,type:'Colorless'},
    filler:{id:'filler',name:'Filler',sourceNameEN:'Filler',category:'Pokemon',stage:'Basic',hp:50,type:'Fire'},
    trainer:{id:'trainer',name:'Item',category:'Trainer',subType:'Item'}
  };
  const isEvolutionFrom=(evolution,previous)=>{
    const normalize=value=>String(value||'').trim().toLowerCase();
    const previousNames=[previous?.name,previous?.sourceNameEN,previous?.enDetail?.name,previous?.jpDetail?.nameJa]
      .map(normalize).filter(Boolean);
    const parents=[evolution?.evolvesFrom,evolution?.enDetail?.evolvesFrom,evolution?.jpDetail?.evolvesFrom]
      .map(normalize).filter(Boolean);
    return parents.some(name=>previousNames.includes(name));
  };
  const getCardDisplayName=card=>card?.name||'ポケモン';
  const sound={rarePull(){}};
  const battleVfx={triggerBurst(){}};
  const evolveCard=new Function('CARD_MAP','CARDS','isEvolutionFrom','getCardDisplayName','sound','battleVfx',
    'return ({'+method(html,'evolveCard')+'}).evolveCard;')(
      CARD_MAP,[],isEvolutionFrom,getCardDisplayName,sound,battleVfx
    );
  const evolveFromDeck=new Function('CARD_MAP','isEvolutionFrom',
    'return ({'+method(html,'evolveInstanceFromRandomDeck')+'}).evolveInstanceFromRandomDeck;'
  )(CARD_MAP,isEvolutionFrom);
  const nightmareAura=new Function('CARD_MAP','getCardDisplayName',
    'return ({'+method(html,'nightmareAura')+'}).nightmareAura;'
  )(CARD_MAP,getCardDisplayName);

  function pokemon(cardId,hp,maxHp,energies=[]){
    return {cardId,hp,maxHp,energies:[...energies],turnPlayed:5,under:[],status:'Poisoned',statusEffects:['Poisoned'],abilityUsed:true};
  }
  function context(side,active,bench,deck,opponentActive=null){
    const board={active,bench:[...bench],deck:[...deck],hand:[],discard:[],energyTypes:['Fire','Water'],points:0};
    const other={active:opponentActive,bench:[],deck:[],hand:[],discard:[],energyTypes:['Fire'],points:0};
    const ctx={
      p:side==='player'?board:other,
      o:side==='player'?other:board,
      turn:5,isOnlineP2P:false,
      shuffleCalls:0,logs:[],
      canEvolveInstanceNow(){throw new Error('Buggy Evolution must use the card-effect evolution exception, not normal turn timing');},
      evolveCard,
      evolveInstanceFromRandomDeck:evolveFromDeck,
      shuffle(cards){this.shuffleCalls++;return [...cards].reverse();},
      showCutin(){},
      log(message){this.logs.push(message);}
    };
    ctx.nightmareAura=nightmareAura;
    return {ctx,board,other};
  }

  const oldRandom=Math.random;
  try{
    // Active Porygon2: choose randomly among actual direct evolutions, including alternate print IDs.
    {
      const active=pokemon('porygon2',50,80,['Colorless','Fire']);
      const {ctx,board}=context('player',active,[],['filler','porygonZ','trainer','porygonZAlt']);
      Math.random=()=>0.99;
      // Energy Zone has already attached the Energy before the shared attachment hook runs.
      active.energies.push('Water');
      ctx.nightmareAura('player',active,'Water');
      assert.equal(active.cardId,'porygonZAlt','the random eligible Porygon-Z print must evolve onto Porygon2');
      assert.deepEqual(active.under,['porygon2'],'the previous evolution card must remain underneath');
      assert.equal(active.maxHp,140);
      assert.equal(active.hp,110,'evolution must preserve the existing 30 damage');
      assert.deepEqual(active.energies,['Colorless','Fire','Water'],'all attached Energy must remain');
      assert.equal(active.status,null,'Special Conditions clear on evolution');
      assert.deepEqual(board.hand,[],'the selected evolution must not remain in the hand');
      assert.equal(board.deck.length,3);
      assert.equal(board.deck.includes('porygonZAlt'),false,'the chosen card must leave the deck');
      assert.equal(ctx.shuffleCalls,1,'the remaining deck must be shuffled after evolution');
      assert.equal(active.turnPlayed,5,'the evolved Pokémon is marked as newly evolved this turn');
    }

    // Benched Porygon2 also triggers: the Active Pokémon must not be changed.
    {
      const active=pokemon('filler',50,50,[]);
      const benchTarget=pokemon('porygon2',80,80,['Fire']);
      const {ctx,board}=context('player',active,[benchTarget],['porygonZ']);
      Math.random=()=>0;
      ctx.nightmareAura('player',benchTarget,'Fire');
      assert.equal(board.active.cardId,'filler');
      assert.equal(board.bench[0].cardId,'porygonZ','Buggy Evolution must work on the Bench as written');
      assert.deepEqual(board.bench[0].under,['porygon2']);
      assert.deepEqual(board.bench[0].energies,['Fire']);
    }

    // The CPU uses the same trigger and shared evolution path.
    {
      const cpuActive=pokemon('porygon2',80,80,['Colorless']);
      const {ctx,board}=context('opp',cpuActive,[],['porygonZ']);
      Math.random=()=>0;
      ctx.nightmareAura('opp',cpuActive,'Colorless');
      assert.equal(board.active.cardId,'porygonZ');
      assert.deepEqual(board.hand,[]);
    }

    // No eligible evolution in the Deck means no card/hand/Deck mutation.
    {
      const active=pokemon('porygon2',80,80,['Colorless']);
      const {ctx,board}=context('player',active,[],['filler','trainer']);
      ctx.nightmareAura('player',active,'Colorless');
      assert.equal(active.cardId,'porygon2');
      assert.deepEqual(board.deck,['filler','trainer']);
      assert.deepEqual(board.hand,[]);
      assert.equal(ctx.shuffleCalls,0);
    }

    // The opponent's Active evolution lock still blocks the Active target without consuming a card.
    {
      CARD_MAP.evolutionLock={id:'lock',name:'Evolution Lock',category:'Pokemon',stage:'Basic',ability:{genericEffect:{preventOpponentActiveEvolution:true}}};
      const active=pokemon('porygon2',80,80,['Colorless']);
      const lock=pokemon('evolutionLock',50,50,[]);
      const {ctx,board}=context('player',active,[],['porygonZ'],lock);
      ctx.nightmareAura('player',active,'Colorless');
      assert.equal(active.cardId,'porygon2');
      assert.deepEqual(board.deck,['porygonZ']);
      assert.deepEqual(board.hand,[]);
      assert.equal(ctx.shuffleCalls,0);
    }
  }finally{
    Math.random=oldRandom;
  }

  // The Energy-attachment trigger is wired through the same method called by manual, CPU, and attack-driven Zone attachments.
  assert.match(method(html,'assignZoneEnergy'),/this\\.nightmareAura\\('player',\\s*t,\\s*eType\\)/);
  assert.match(method(html,'nightmareAura'),/evolveRandomFromDeckOnEnergyAttach/);

  console.log('A4-136 Porygon2 Buggy Evolution player, Bench, CPU, random Deck, preservation, and evolution-lock regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
