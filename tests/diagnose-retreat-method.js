'use strict';
const fs=require('node:fs');
const {patchActiveDarknessRetreatReduction}=require('../functions/bombirdier-retreat-reduction.mjs');
const html=patchActiveDarknessRetreatReduction(fs.readFileSync('index.html','utf8'));
const start=html.indexOf('getEffectiveRetreatCost(side,inst) {');
if(start<0) throw new Error('getEffectiveRetreatCost not found');
const end=html.indexOf('\n      },',start);
if(end<0) throw new Error('getEffectiveRetreatCost end not found');
console.log('[retreat-method-diagnostic]\\n'+html.slice(start,end+8)+'\\n[/retreat-method-diagnostic]');
