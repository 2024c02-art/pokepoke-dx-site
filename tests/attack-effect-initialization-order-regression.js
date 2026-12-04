'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {patchAttackEffectInitializationOrder,MARKER}=await import('../functions/attack-effect-initialization-order.mjs');
  const source=fs.readFileSync('index.html','utf8');
  const patched=patchAttackEffectInitializationOrder(source);
  assert.notEqual(patched,source,'the production attack effect-order patch must apply');
  assert.ok(patched.includes(MARKER),'the patch marker must be present');
  assert.equal(patchAttackEffectInitializationOrder(patched),patched,
    'the attack effect-order patch must be idempotent');

  const attackStart=patched.indexOf('      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
  const attackEnd=patched.indexOf('      runCpuTurn() {',attackStart);
  assert.ok(attackStart>=0&&attackEnd>attackStart,'production attack resolver must exist');
  const attack=patched.slice(attackStart,attackEnd);
  const declaration=attack.indexOf('const ge=atk.genericEffect||{};');
  const firstReference=attack.indexOf('if(ge.');
  assert.ok(declaration>=0&&firstReference>declaration,
    'generic effect data must be initialized before its first runtime reference');
  assert.equal((attack.match(/const ge=atk\.genericEffect\|\|\{\};/g)||[]).length,1,
    'the attack method must initialize its generic-effect object exactly once');
  const protectionDeclaration=attack.indexOf('const opponentActiveProtected=this.isAttackProtected(opp.active);');
  const firstProtectionUse=attack.indexOf('opponentActiveProtected',protectionDeclaration+1);
  assert.ok(protectionDeclaration>=0&&firstProtectionUse>protectionDeclaration,
    'the defending Active protection snapshot must be initialized before every read');
  assert.ok(protectionDeclaration<attack.indexOf('const prev = this.calcDamagePreview'),
    'the protection snapshot must be taken before the damage resolver begins');

  const registry=fs.readFileSync('scripts/pages-runtime-patches.mjs','utf8');
  assert.ok(registry.includes("import { patchAttackEffectInitializationOrder } from '../functions/attack-effect-initialization-order.mjs';"),
    'the static Pages runtime registry must import the production fix');
  assert.ok(registry.includes("['generic attack effect initialization order', patchAttackEffectInitializationOrder]"),
    'the static Pages runtime registry must apply the production fix');

  console.log('Generic attack effect initialization-order regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
