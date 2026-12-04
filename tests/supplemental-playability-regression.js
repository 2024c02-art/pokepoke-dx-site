'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {patchCardVerificationPlayability}=await import('../functions/card-verification-playability.mjs');
  const {patchSupplementalCardDataParserBinding}=await import('../functions/supplemental-card-data-binding.mjs');
  const source=fs.readFileSync('index.html','utf8');
  const html=patchCardVerificationPlayability(patchSupplementalCardDataParserBinding(source));
  const start=html.indexOf('function canUnlockSupplementalPokemon(');
  const end=html.indexOf('\n    // Reuse an already-implemented Trainer effect',start);
  assert.ok(start>=0&&end>start,'patched supplemental playability gate exists');
  const canUnlock=new Function(html.slice(start,end)+';return canUnlockSupplementalPokemon;')();

  const card={dataVerified:false,dataVerificationStatus:'not-verified',dataVerificationConflicts:[]};
  const detail={gameplayFieldsComplete:true};
  const attacks=[{
    name:'Tackle',cost:['Colorless'],costComplete:true,
    damage:30,damageLabel:'30',unsupportedEffect:false
  }];
  const supportedAbility={
    name:'Healing Wind',
    text:'Once during your turn, heal 10 damage from each of your Pokémon.',
    genericEffect:{action:'healEachOwn',amount:10}
  };

  assert.equal(canUnlock(card,'Pokemon',detail,attacks,supportedAbility,'',null),true,
    'missing Japanese verification alone must not block a complete supported Pokémon');
  assert.equal(canUnlock(card,'Pokemon',detail,attacks,null,'',null),true,
    'a complete Pokémon without an Ability remains unlockable');
  assert.equal(canUnlock({...card,dataVerificationConflicts:['HP']},'Pokemon',detail,attacks,null,'',null),false,
    'a verified data conflict must keep the card collection-only');
  assert.equal(canUnlock(card,'Pokemon',detail,attacks,{...supportedAbility,genericEffect:null},'',null),false,
    'an unsupported Ability must keep the card collection-only');
  assert.equal(canUnlock(card,'Pokemon',detail,[{...attacks[0],unsupportedEffect:true}],null,'',null),false,
    'an unsupported attack must keep the card collection-only');
  assert.equal(canUnlock(card,'Pokemon',detail,[{...attacks[0],costComplete:false}],null,'',null),false,
    'an unparsed attack Energy cost must keep the card collection-only');
  assert.equal(canUnlock(card,'Pokemon',{gameplayFieldsComplete:false},attacks,null,'',null),false,
    'incomplete gameplay fields must keep the card collection-only');
  assert.equal(canUnlock(card,'Trainer',detail,attacks,null,'',null),false,
    'Trainer cards require their own supported execution path');
  assert.equal(canUnlock(card,'Pokemon',detail,attacks,null,'unparsed card text',null),false,
    'unparsed additional card text must keep the card collection-only');
  assert.equal(canUnlock(card,'Pokemon',detail,attacks,null,'','special-subtype'),false,
    'unverified secondary subtypes must remain locked');
  assert.equal(canUnlock(card,'Pokemon',detail,[],null,'',null),false,
    'a Pokémon without a playable attack must remain locked');
  const applyStart=html.indexOf('function applySupplementalCardData(');
  const applyEnd=html.indexOf('\n    // Supplemental card data:',applyStart);
  assert.ok(applyStart>=0&&applyEnd>applyStart,'the patched Japanese detail verifier exists');
  const applySupplementalCardData=new Function('CARD_DATA_SUPPLEMENT','hasJapaneseText',
    html.slice(applyStart,applyEnd)+';return applySupplementalCardData;')({
      parseGenericAbility(){return {passive:true,preventDamageFromOpponentEx:true};}
    },
    value=>/[ぁ-んァ-ン一-龯]/.test(String(value||''))
  );
  const oricorioCard={};
  const oricorioAbility={
    name:'Safeguard',
    text:"Prevent all damage done to this Pokémon by attacks from your opponent's Pokémon ex.",
    genericEffect:{passive:true,preventDamageFromOpponentEx:true}
  };
  const oricorioAttacks=[{
    name:'Zzzap',cost:['Lightning','Colorless'],costComplete:true,
    damage:50,damageLabel:'50',text:'',unsupportedEffect:false
  }];
  applySupplementalCardData(oricorioCard,
    {category:'Pokemon',type:'Lightning',stage:'Basic',hp:70,weakness:'Fighting',retreat:1,ex:false,points:1},
    {hp:70,typeJa:'雷',stageJa:'たね',weaknessText:'+20',retreatCost:null,
      abilities:[{name:'しんぴのまもり',effect:'このポケモンは、相手の「ポケモンex」からワザのダメージを受けない。'}],
      attacks:[{name:'パチパチ',damage:'50'}],cardEffectAvailable:false},
    oricorioAttacks,oricorioAbility,'');
  assert.deepEqual(oricorioCard.dataVerificationConflicts,[],
    'quoted Japanese Pokémon-ex wording must not be misclassified as a target-player contradiction');
  assert.equal(canUnlock(oricorioCard,'Pokemon',{gameplayFieldsComplete:true},
    oricorioAttacks,oricorioAbility,'',null),true,
    'Oricorio A3-066 must become deck-eligible once its exact ability and attack are supported');

  assert.match(html,/canUnlockSupplementalPokemon\(card,category,enDetail,attacks,ability,text,g\.subtype_2\)/,
    'loadSet must use the patched playability gate');
  assert.match(html,/else if\(playablePokemon && !unlockedDeckNr\.has\(gameNumber\)\)/,
    'only supported supplemental Pokémon may be released');
  console.log('All supplemental Pokémon playability regression checks passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
