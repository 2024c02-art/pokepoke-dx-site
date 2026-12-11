'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
(async()=>{
  const {HTML_RUNTIME_PATCHES}=await import('../scripts/pages-runtime-patches.mjs');
  const {resolveMantykeSplashyTossAttack}=await import('../functions/mantyke-splashy-toss-runtime.mjs');
  const source=fs.readFileSync('index.html','utf8');
  let html=source;
  for(const [name,apply] of HTML_RUNTIME_PATCHES){
    const next=apply(html);
    assert.equal(typeof next,'string',name+' returns HTML');
    assert.notEqual(next,html,name+' applies in production order');
    html=next;
  }
  function method(src,name,signature){
    const start=src.indexOf(signature||('\n      '+name+'('));
    const end=src.indexOf('\n      },',start);
    assert.ok(start>=0&&end>start,'production method exists: '+name);
    return src.slice(start+7,end+8);
  }
  const supStart=html.indexOf('const CARD_DATA_SUPPLEMENT = {');
  const supEnd=html.indexOf('\n    };',supStart);
  assert.ok(supStart>=0&&supEnd>supStart,'production parser object exists');
  const sup=html.slice(supStart,supEnd);
  const parser=new Function('return ({'+[
    method(sup,'parseCost'),method(sup,'parseGenericEffect'),method(sup,'attacksFrom')
  ].join(',\n')+'});')();
  const parserContext={
    energyMap:{G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'},
    energyEffectType(v){return this.energyMap[String(v||'').trim().toUpperCase()]||null;}
  };
  parserContext.parseCost=parser.parseCost;
  parserContext.parseGenericEffect=parser.parseGenericEffect;
  const sourceCard={
    id:'a4a-023',name:'Mantyke',type:'Pokémon',subtype:'Water',stage:'Basic',
    health:30,retreat:0,weakness:'none',ability:{exists:false,name:null,effect:null},
    attacks:{1:{cost:'0',name:'Splashy Toss',damage:null,
      effect:'Take a [W] Energy from your Energy Zone and attach it to 1 of your Benched Basic Pokémon.'}},
    points:1,ex:false,mega:false,deckBuilderNr:1042
  };
  const parsed=parser.attacksFrom.call(parserContext,sourceCard);
  assert.equal(parsed.length,1);
  const atk=resolveMantykeSplashyTossAttack({catalogKey:'A4A-023'},parsed[0],0);
  assert.equal(atk.name,'Splashy Toss');
  assert.deepEqual(atk.cost,[]);
  assert.equal(atk.costComplete,true);
  assert.equal(atk.damage,0);
  assert.equal(atk.damageLabel,'');
  assert.equal(atk.unsupportedEffect,false);
  assert.deepEqual(atk.genericEffect,{attachEnergyFromZone:1,attachEnergyType:'Water',
    attachEnergyTarget:'bench',attachEnergyPokemonStage:'Basic',attachEnergyPokemonType:null});

  const CARD_MAP={
    stage_one:{name:'進化ポケモン',category:'Pokemon',stage:'Stage1',type:'Water',ability:null},
    basic_fire:{name:'炎タイプのたね',category:'Pokemon',stage:'Basic',type:'Fire',ability:null},
    basic_water:{name:'水タイプのたね',category:'Pokemon',stage:'Basic',type:'Water',ability:null},
    opponent:{name:'相手',category:'Pokemon',stage:'Basic',type:'Colorless',ability:null}
  };
  const printIds=['A4A-023','A4A-105','B2-210'];
  const runtimeIds=['a4a-023','a4a-105','b2-210'];
  for(const id of runtimeIds)CARD_MAP[id]={name:'タマンタ',category:'Pokemon',stage:'Basic',
    type:'Water',isEx:false,ability:null,attacks:[atk]};
  const canPay=new Function('CARD_MAP','return ({'+method(html,'canPay')+'}).canPay;')(CARD_MAP);
  const availSrc=method(html,'getAttackAvailability',
    '\n      getAttackAvailability(side, inst, attack, options = {}) {');
  const availability=new Function('CARD_MAP','return ({'+availSrc+'}).getAttackAvailability;')(CARD_MAP);
  function newGame(id){
    const active={cardId:id,energies:[]};
    const game={over:false,actionLocked:false,phase:'play',currentSide:'player',pendingSelfKO:false,
      turn:2,p:{active,bench:[]},o:{active:{cardId:'opponent',energies:[]},bench:[]},
      hasPokemonNamed:()=>false,isFirstTurnFor:()=>false,getPokemonAbilityEffect:()=>null};
    game.canPay=(inst,cost)=>canPay.call(game,inst,cost);
    return {game,active};
  }
  for(const id of runtimeIds){
    const {game,active}=newGame(id);
    assert.equal(game.canPay(active,atk.cost),true,id+' zero-cost attack can be paid');
    assert.equal(availability.call(game,'player',active,atk).ok,true,id+' production availability gate allows attack');
  }

  const attackStart=html.indexOf('\n      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
  assert.ok(attackStart>=0,'production attack method exists');
  // Read from the exact class method start. A nested object-method terminator can
  // occur before the attack resolver branches, so do not truncate on indentation.
  const attackMethod=html.slice(attackStart);
  const pickKindStart=attackMethod.indexOf('const pickKind =');
  const discardToken=attackMethod.indexOf('discardHandCardOrFail',pickKindStart);
  const discardGate=attackMethod.lastIndexOf('if(',discardToken);
  assert.ok(pickKindStart>=0&&discardToken>pickKindStart&&discardGate>pickKindStart,
    'production attack target-selection code exists');
  // Keep the production target-selection branches verbatim, while defining the
  // damage variables that precede pickKind in attack() explicitly.
  const selectionSource=[
    'const genericHealOwnPokemonTarget=Number(atk.genericEffect?.healOwnPokemonTarget||0);',
    'const genericBenchDamage=Number(atk.genericEffect?.benchDamage||0);',
    'const genericOpponentPokemonDamage=Number(atk.genericEffect?.opponentPokemonDamage||atk.genericEffect?.opponentPokemonDamagePerEnergy||0);',
    'const genericSelfPokemonDamageTarget=Number(atk.genericEffect?.selfPokemonDamageTarget||0);',
    'const genericBenchAllDamage=Number(atk.genericEffect?.benchAllDamage||0);',
    attackMethod.slice(pickKindStart,discardGate)
  ].join('\n');
  const uiState={title:'',body:'',toasts:[]};
  const ui={
    renderMiniCard(id){return '['+id+']';},
    openSelectModal(title,body){uiState.title=title;uiState.body=body;},
    toast(message){uiState.toasts.push(message);}
  };
  const selectTarget=new Function('CARD_MAP','ui','getCardDisplayAttackName',
    'return function(side,atk,attC,s,opp,atkIdx,choice){'+
    'const copiedAttackIdx=null;const isGenomeHack=false;const attackingInst=s.active;\n'+
    'const hasExplicitAttackChoice=!!choice&&Object.keys(choice).some(key=>key!==\'attackStatusResolved\');\n'+
    selectionSource+'\nreturn choice;\n};'
  )(CARD_MAP,ui,()=> 'ざぶざぶトス');
  const resolveSingleTarget=new Function('return ({'+method(html,'resolveAttackChoice')+'}).resolveAttackChoice;')();
  const effectStart=html.indexOf(
    'if(ge.attachEnergyFromZone>0&&this.shouldApplyCoinEnergyAttachment(ge,coinHeads)){'
  );
  const effectEnd=html.indexOf('if(ge.moveEnergyToBench',effectStart);
  assert.ok(effectStart>=0&&effectEnd>effectStart,
    'production Energy Zone resolver exists after all Pages runtime patches');
  const effectSource=html.slice(effectStart,effectEnd);
  function resolveEffect(board,choice,side){
    const logs=[];
    const run=new Function('ge','s','choice','side','CARD_MAP','TYPE_META','getCardDisplayName','ui','coinHeads',
      'return function(){'+effectSource+'\n};')(
      atk.genericEffect,board,choice,side,CARD_MAP,{Water:{code:'水'}},
      card=>card?.name||'ポケモン',ui,null
    );
    run.call({
      nightmareAura(){},
      shouldApplyCoinEnergyAttachment(effect,heads){
        return effect?.coinAttachEnergyFromZoneOnHeads!==true||Number(heads)>0;
      },
      log(message){logs.push(message);}
    });
    return logs;
  }
  function createBattle(side,id,board){
    return {sessionId:1,pendingAttackChoice:null,actionLocked:false,render(){},
      resolveTarget(target,targetIndex=null){return resolveSingleTarget.call(this,target,targetIndex);},
      attack(requestSide,index,copied=null,choice=null){
        assert.equal(requestSide,side);
        assert.equal(index,0);
        const selected=selectTarget.call(this,requestSide,atk,CARD_MAP[id],board,
          {active:{cardId:'opponent'},bench:[]},index,choice);
        if(this.pendingAttackChoice)return selected;
        const resolved=selected||choice||{bench:-1};
        this.logs=resolveEffect(board,resolved,requestSide);
        return resolved;
      }
    };
  }

  // All three exact print IDs go through the production attack target selector and resolver.
  for(let i=0;i<printIds.length;i++){
    const id=printIds[i],runtimeId=runtimeIds[i];
    const active={cardId:runtimeId,energies:[]};
    const evolved={cardId:'stage_one',energies:[]};
    const basic={cardId:'basic_fire',energies:[]};
    const board={active,bench:[evolved,basic],energyTypes:['Water']};
    const battle=createBattle('player',runtimeId,board);
    const choice=battle.attack('player',0);
    assert.equal(choice,undefined,id+' opens a single-Bench target prompt');
    assert.ok(battle.pendingAttackChoice,id+' waits for player target choice');
    assert.ok(uiState.body.includes('[basic_fire]'),id+' offers the eligible Benched Basic');
    assert.equal(uiState.body.includes('[stage_one]'),false,id+' excludes evolved Bench Pokémon');
    battle.resolveTarget(1);
    assert.deepEqual(basic.energies,['Water'],id+' attaches one Water Energy to a non-Water Basic');
    assert.deepEqual(evolved.energies,[],id+' does not target an evolved Pokémon');
    assert.deepEqual(active.energies,[],id+' never attaches to the Active Pokémon');
    assert.equal(battle.logs.length,1,id+' records one Energy attachment');
  }

  // Player selection is interactive when more than one Benched Basic is eligible.
  {
    const board={active:{cardId:'a4a-023',energies:[]},
      bench:[{cardId:'stage_one',energies:[]},{cardId:'basic_fire',energies:[]},{cardId:'basic_water',energies:[]}],
      energyTypes:['Water']};
    const battle=createBattle('player','a4a-023',board);
    assert.equal(battle.attack('player',0),undefined);
    assert.equal(battle.actionLocked,true);
    assert.ok(battle.pendingAttackChoice);
    assert.match(uiState.body,/\[basic_fire\]/);
    assert.match(uiState.body,/\[basic_water\]/);
    assert.doesNotMatch(uiState.body,/\[stage_one\]/);
    const resolve=new Function('return ({'+method(html,'resolveAttackChoice',
      '\n      resolveAttackChoice(target, targetIndex = null) {')+'}).resolveAttackChoice;')();
    resolve.call(battle,2);
    assert.deepEqual(board.bench[2].energies,['Water'],
      'selected second Benched Basic receives Energy through production resolveAttackChoice');
  }

  // CPU path uses the same production target filter and Energy Zone resolver.
  for(let i=0;i<printIds.length;i++){
    const id=printIds[i],runtimeId=runtimeIds[i];
    const board={active:{cardId:runtimeId,energies:[]},
      bench:[{cardId:'stage_one',energies:[]},{cardId:'basic_fire',energies:[]}],
      energyTypes:['Water']};
    const battle=createBattle('opp',runtimeId,board);
    const choice=battle.attack('opp',0);
    assert.deepEqual(choice,{bench:1},id+' CPU chooses Benched Basic');
    assert.deepEqual(board.bench[1].energies,['Water'],id+' CPU attaches Water Energy');
  }

  // A free attack does not invent Water Energy if the Energy Zone lacks it.
  {
    const {game,active}=newGame('a4a-023');
    assert.equal(availability.call(game,'player',active,atk).ok,true,
      'missing Water in Energy Zone is not an attack-cost restriction');
    const board={active,bench:[{cardId:'basic_fire',energies:[]}],energyTypes:['Fire']};
    const battle=createBattle('player','a4a-023',board);
    assert.equal(battle.attack('player',0),undefined);
    battle.resolveTarget(0);
    assert.deepEqual(board.bench[0].energies,[]);
    assert.equal(uiState.toasts.length,1,'missing Water reports a no-attachment message');
  }

  // No Benched Basic means the evolved Bench Pokémon is not a valid target.
  {
    const board={active:{cardId:'a4a-105',energies:[]},
      bench:[{cardId:'stage_one',energies:[]}],energyTypes:['Water']};
    const battle=createBattle('player','a4a-105',board);
    assert.deepEqual(battle.attack('player',0),{bench:-1});
    assert.deepEqual(board.bench[0].energies,[]);
  }
  console.log('Mantyke production attack-runtime tests passed for A4A-023, A4A-105 and B2-210.');
})().catch(error=>{console.error(error);process.exitCode=1;});
