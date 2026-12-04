'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {patchCardVerificationPlayability}=await import('../functions/card-verification-playability.mjs');
  const {patchCopyOpponentActiveAttack,MARKER}=await import('../functions/copy-opponent-active-attack.mjs');
  const source=fs.readFileSync('index.html','utf8');
  const html=patchCopyOpponentActiveAttack(patchCardVerificationPlayability(source));

  assert.notEqual(html,source,'attack-copy runtime patch must apply');
  assert.ok(html.includes(MARKER),'attack-copy patch marker must be present');
  assert.equal(patchCopyOpponentActiveAttack(html),html,'attack-copy patch must be idempotent');

  const parserStart=html.indexOf('\n      parseGenericEffect(');
  const parserEnd=html.indexOf('\n      },',parserStart);
  assert.ok(parserStart>=0&&parserEnd>parserStart,'generic attack-effect parser exists');
  const parserSource=html.slice(parserStart+7,parserEnd+8);
  const parseGenericEffect=new Function('return ({'+parserSource+'}).parseGenericEffect;')();
  const parsed=parseGenericEffect.call({energyMap:{},energyEffectType:()=>null},
    "Choose 1 of your opponent's Active Pokémon's attacks and use it as this attack.");
  assert.deepEqual(parsed,{copyOpponentActiveAttack:true},
    'the exact Genome Hacking/Foul Play text must be recognized');

  const mimikyuText="Flip a coin. If heads, choose 1 of your opponent's Active Pokémon's attacks and use it as this attack.";
  const parserContext={energyMap:{},energyEffectType:()=>null,parseGenericEffect};
  const mimikyuParsed=parseGenericEffect.call(parserContext,mimikyuText);
  assert.deepEqual(mimikyuParsed,{copyOpponentActiveAttack:true,copyOpponentActiveAttackIfHeads:true},
    'Mimikyu must copy an opponent Active attack only after heads');

  const attacksStart=html.indexOf('\n      attacksFrom(game) {');
  const attacksEnd=html.indexOf('\n      async fetchShard(',attacksStart);
  assert.ok(attacksStart>=0&&attacksEnd>attacksStart,'supplemental attack parser exists');
  const attacksSource=html.slice(attacksStart+7,attacksEnd);
  const attacksFrom=new Function('return ({'+attacksSource+'}).attacksFrom;')();
  const energyMap={C:'Colorless',P:'Psychic',D:'Darkness'};
  const parseCost=code=>String(code||'').split('').map(symbol=>energyMap[symbol]).filter(Boolean);
  const attackData=attacksFrom.call({
    parseGenericEffect,
    parseCost,
    energyMap
  },{
    attacks:{
      1:{name:'Foul Play',cost:'CC',damage:null,effect:"Choose 1 of your opponent's Active Pokémon's attacks and use it as this attack."},
      2:{name:'Copy on Heads',cost:'CC',damage:null,effect:mimikyuText}
    }
  });
  assert.equal(attackData.length,2);
  assert.deepEqual(attackData[0].genericEffect,{copyOpponentActiveAttack:true});
  assert.equal(attackData[0].unsupportedEffect,false,
    'effect-only copied attacks must not be classified as unsupported');
  assert.deepEqual(attackData[1].genericEffect,{copyOpponentActiveAttack:true,copyOpponentActiveAttackIfHeads:true});
  assert.equal(attackData[1].unsupportedEffect,false,
    'Mimikyu effect-only copied attacks must not be classified as unsupported');

  const helperStart=html.indexOf('      getCopyableOpponentActiveAttacks(inst) {');
  const helperEnd=html.indexOf('\n      resolveGenomeHack(',helperStart);
  assert.ok(helperStart>=0&&helperEnd>helperStart,'shared opponent attack list helper exists');
  const helperSource=html.slice(helperStart,helperEnd);
  const CARD_MAP={
    opponent:{
      attacks:[
        {name:'通常ワザ',damage:20},
        {name:'再帰コピー',genericEffect:{copyOpponentActiveAttack:true}},
        {name:'ゲノムハック',fx:'genome'},
        {name:'追加効果ワザ',genericEffect:{drawCards:1}}
      ]
    }
  };
  const getCopyable=new Function('CARD_MAP','return ({'+helperSource+'}).getCopyableOpponentActiveAttacks;')(CARD_MAP);
  const copyable=getCopyable.call({}, {cardId:'opponent'});
  const flipCopyAttackCoin=new Function('getCardDisplayName','return ({'+helperSource+'}).flipCopyAttackCoin;')(card=>card.name);
  const oldRandom=Math.random;
  try {
    const coinLogs=[];
    Math.random=()=>0.1;
    assert.equal(flipCopyAttackCoin.call({log:message=>coinLogs.push(message)},{name:'ミミッキュ'}),true,
      'heads must enable opponent attack copying');
    Math.random=()=>0.9;
    assert.equal(flipCopyAttackCoin.call({log:message=>coinLogs.push(message)},{name:'ミミッキュ'}),false,
      'tails must disable opponent attack copying');
    assert.match(coinLogs[0],/オモテ/);
    assert.match(coinLogs[1],/ウラ/);
  } finally { Math.random=oldRandom; }
  assert.deepEqual(copyable.map(entry=>[entry.i,entry.copy.name]),[
    [0,'通常ワザ'],[3,'追加効果ワザ']
  ],'copy attacks must exclude both Genome Hacking and nested Foul Play/Genome copies');

  const attackStart=html.indexOf("      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {");
  const attackEnd=html.indexOf('      runCpuTurn() {',attackStart);
  assert.ok(attackStart>=0&&attackEnd>attackStart,'production attack resolver exists');
  const attackSource=html.slice(attackStart,attackEnd);
  assert.match(attackSource,/const copiesOpponentActiveAttack = isGenomeHack \|\| declaredAtk\.genericEffect\?\.copyOpponentActiveAttack === true;/);
  assert.match(attackSource,/if \(copiesOpponentActiveAttack && copiedAttackIdx === null\)/);
  assert.match(attackSource,/copyOpponentActiveAttackIfHeads === true && copiedAttackIdx === null/);
  assert.match(attackSource,/!this\.flipCopyAttackCoin\(attC\)/);
  assert.match(attackSource,/if \(copiesOpponentActiveAttack && copiedAttackIdx !== -2\)/,
    'tails must skip the copy resolver');
  assert.match(attackSource,/this\.getCopyableOpponentActiveAttacks\(opp\.active\)/);
  assert.match(attackSource,/if \(copiesOpponentActiveAttack && copiedAttackIdx !== -2\) \{/);
  assert.match(attackSource,/atk\.genericEffect\?\.copyOpponentActiveAttack\) return;/,
    'runtime must reject a nested copy attack even if the selected index becomes stale');
  assert.match(attackSource,/ui\.openSelectModal\(isGenomeHack\?'ゲノムハック：相手のワザを選択':prompt, html, true\)/,
    'Mew retains its Genome Hacking label and Zoroark uses its own Japanese attack name');
  assert.match(attackSource,/getCardDisplayAttackName\(attC,atk,atkIdx\)/,
    'copied attack resolution must retain the source card attack label');

  // The CPU branch must choose the strongest legal copied attack using the production selector.
  const cpuChoiceStart=attackSource.indexOf('const best = copies.reduce');
  const cpuChoiceEnd=attackSource.indexOf('\n        }',cpuChoiceStart);
  assert.ok(cpuChoiceStart>=0&&cpuChoiceEnd>cpuChoiceStart,'CPU copied-attack selector must exist');
  const cpuChoiceSource=attackSource.slice(cpuChoiceStart,cpuChoiceEnd).trim();
  const chooseCpuCopy=new Function('copies','s','opp','side',
    'let copiedAttackIdx=null;'+cpuChoiceSource+';return copiedAttackIdx;');
  const cpuChoices=[
    {i:0,copy:{name:'弱いワザ',damage:20}},
    {i:1,copy:{name:'強いワザ',damage:80}},
    {i:2,copy:{name:'中間のワザ',damage:50}}
  ];
  const cpuPickedIndex=chooseCpuCopy.call({
    calcDamagePreview(attacker,attack,defender,side){return {final:Number(attack.damage)||0};}
  },cpuChoices,{active:{cardId:'zoroark'}},{active:{cardId:'opponent'}},'opp');
  assert.equal(cpuPickedIndex,1,'CPU must select the highest-damage legal copied attack');

  // The existing Mew special case remains intact while a generic Foul Play uses the same resolver.
  assert.match(attackSource,/const isGenomeHack = declaredAtk\.fx === 'genome';/);
  assert.ok(attackSource.includes("if(!isGenomeHack && String(atk.name||'').toLowerCase()==='sweets relay')"),
    'Mew-only Sweets Relay bookkeeping must remain distinct from generic attack copying');

  const resolveStart=html.indexOf('      resolveGenomeHack(side, atkIdx, copiedAttackIdx) {');
  const resolveEnd=html.indexOf('\n      discardSpecificEnergyTypes(',resolveStart);
  assert.ok(resolveStart>=0&&resolveEnd>resolveStart,'shared copied-attack selection callback exists');
  const resolveSource=html.slice(resolveStart,resolveEnd);
  const resolve=new Function('return ({'+resolveSource+'}).resolveGenomeHack;')();
  const calls=[];
  const ctx={
    pendingGenomeAttack:{session:9,choice:{attackStatusResolved:true}},
    sessionId:9,actionLocked:true,render(){calls.push('render');},
    attack(...args){calls.push(args);}
  };
  resolve.call(ctx,'player',0,2);
  assert.equal(ctx.pendingGenomeAttack,null);
  assert.equal(ctx.actionLocked,false);
  assert.deepEqual(calls,[
    'render',
    ['player',0,2,{attackStatusResolved:true}]
  ],'the chosen opponent attack must pass through the same battle resolver');

  const zoroarkDetailStart=html.indexOf('"C1-088"');
  assert.ok(zoroarkDetailStart>=0,'Zoroark print C1-088 must remain registered');
  assert.match(html.slice(zoroarkDetailStart,zoroarkDetailStart+900),/"nameJa": "ゾロアーク"/);
  assert.match(html,/"name": "イカサマ"/,
    'the Japanese print detail must retain Zoroark Foul Play card identity and name');
  assert.match(html,/copyOpponentActiveAttack/);
  console.log('Genome Hacking/Foul Play parser, copy target filtering, chosen attack execution, and Zoroark data regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
