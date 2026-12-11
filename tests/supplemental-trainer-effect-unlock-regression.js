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
assert.match(html,/A2-147':'t_giant_cape'/,'Giant Cape A2-147 must map to its Tool handler');
assert.match(html,/A4-151':'t_elemental_switch'/,'A4-151 Elemental Switch must map to its explicit runtime handler');
assert.match(html,/A4-152':'t_squirt_bottle'/,'A4-152 Squirt Bottle must map to its explicit runtime handler');
assert.match(html,/A4-153':'t_steel_apron'/,'A4-153 Steel Apron must map to its explicit runtime handler');
assert.match(html,/A4-157':'t_kotone'/,'A4-157 Kotone must map to its explicit runtime handler');
assert.match(html,/A4-197':'t_kotone'/,'A4-197 Kotone reprint must map to its explicit runtime handler');
assert.match(html,/A4-159':'t_fisherman'/,'A4-159 Fisherman must map to its explicit runtime handler');
assert.match(html,/A4-199':'t_fisherman'/,'A4-199 Fisherman reprint must map to its explicit runtime handler');
assert.match(html,/A4-160':'t_mikan'/,'A4-160 Mikan must map to its explicit runtime handler');
assert.match(html,/A4-200':'t_mikan'/,'A4-200 Mikan reprint must map to its explicit runtime handler');
assert.match(html,/A4-161':'t_hiker'/,'A4-161 Hiker must map to its explicit runtime handler');
assert.match(html,/A4-201':'t_hiker'/,'A4-201 Hiker reprint must map to its explicit runtime handler');
assert.match(html,/card\.playableEffectCardId=trainerEffectIds\[record\.key\]/,
  'supported Trainer print IDs must unlock only when their explicit handler is registered');
assert.match(html,/card\.collectionOnly=false;card\.detailStatus='available'/,
  'the mapped Trainer print must become available to the deck builder');
console.log('Supported Trainer print unlock regression checks passed.');
