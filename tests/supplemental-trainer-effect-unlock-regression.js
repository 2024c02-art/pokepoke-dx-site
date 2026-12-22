'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');
const {patchCardVerificationPlayability}=require('../functions/card-verification-playability.mjs');
const source=fs.readFileSync('index.html','utf8');
const html=patchCardVerificationPlayability(source);
assert.notEqual(html,source,'the supplemental playability patch must apply');
assert.match(html,/A2a-072':'t_kai'/,'Kai A2a-072 must map to its exact effect handler');
assert.match(html,/A2b-069':'t_iono'/,'Iono A2b-069 must map to its exact effect handler');
assert.match(html,/A3-149':'t_ilima'/,'Ilima A3-149 must map to its exact effect handler');
assert.match(html,/A4b-330':'t_kai'/,'Kai A4b-330 must map to its existing Supporter handler');
assert.match(html,/A4b-331':'t_kai'/,'Kai A4b-331 must map to its existing Supporter handler');
assert.match(html,/A4b-342':'t_a4_hikari'/,'Hikari A4b-342 must map to its exact Supporter handler');
assert.match(html,/A4b-343':'t_a4_hikari'/,'Hikari A4b-343 must map to its exact Supporter handler');
assert.match(html,/A2-147':'t_giant_cape'/,'Giant Cape A2-147 must map to its Tool handler');
assert.match(html,/A4b-320':'t_giant_cape'/,'Giant Cape A4b-320 must map to its existing Tool handler');
assert.match(html,/A4b-321':'t_giant_cape'/,'Giant Cape A4b-321 must map to its existing Tool handler');
assert.match(html,/card\.playableEffectCardId=trainerEffectIds\[record\.key\]/,
  'supported Trainer print IDs must unlock only when their explicit handler is registered');
assert.match(html,/card\.collectionOnly=false;card\.detailStatus='available'/,
  'the mapped Trainer print must become available to the deck builder');
console.log('Supported Trainer print unlock regression checks passed.');
