'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {patchCardVerificationPlayability}=await import('../functions/card-verification-playability.mjs');
  const source=fs.readFileSync('index.html','utf8');
  const html=patchCardVerificationPlayability(source);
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
  assert.match(html,/canUnlockSupplementalPokemon\(card,category,enDetail,attacks,ability,text,g\.subtype_2\)/,
    'loadSet must use the patched playability gate');
  assert.match(html,/else if\(playablePokemon && !unlockedDeckNr\.has\(gameNumber\)\)/,
    'only supported supplemental Pokémon may be released');
  console.log('All supplemental Pokémon playability regression checks passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
