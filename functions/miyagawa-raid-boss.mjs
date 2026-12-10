const PATCH_MARKER = 'Miyagawa Daikou raid boss and special-condition coin patch v1';
const MIYAGAWA_CARD_ID = 'custom_miyagawa_daikou';

export function calculateMiyagawaWasshoiDamage(baseDamage, uses = 0) {
  const damage = Number(baseDamage);
  const count = Number(uses);
  if (!Number.isFinite(damage) || damage < 0) throw new TypeError('Base damage must be a non-negative number.');
  if (!Number.isInteger(count) || count < 0 || count > 20) throw new RangeError('Wasshoi use count must be an integer from 0 to 20.');
  return damage * Math.pow(2, count);
}

export function shouldMiyagawaAkannBlock(results) {
  if (!Array.isArray(results) || results.length !== 2 || results.some(value => typeof value !== 'boolean')) throw new TypeError('Akann requires exactly two coin results.');
  return results.every(isHeads => !isHeads);
}

export function specialConditionCoinSucceeded(isHeads) {
  if (typeof isHeads !== 'boolean') throw new TypeError('A coin result must be boolean.');
  return isHeads;
}

const MIYAGAWA_SPECIAL_CONDITIONS = Object.freeze(['Poisoned', 'Burned', 'Asleep', 'Paralyzed', 'Confused']);

export function miyagawaIgnoresSpecialCondition(condition) {
  return MIYAGAWA_SPECIAL_CONDITIONS.includes(condition);
}

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const second = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : second < 0 ? 1 : 2;
  if (count !== 1) throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  return source.slice(0, first) + replacement + source.slice(first + needle.length);
}

const CARD_DEFINITION = {"id":"custom_miyagawa_daikou","name":"宮川大好","jpName":"宮川大好","category":"Pokemon","stage":"Basic","type":"Colorless","hp":300,"rarity":"UR","pack":null,"customOnly":true,"customImageUrl":"/images/miyagawa-daikou.webp","pointValue":1,"retreat":0,"weakness":"None","ability":{"name":"あかーん／ということでVTRいきましょか","jpName":"あかーん／ということでVTRいきましょか","text":"あかーん：相手を「あかーん」状態にする。コインを2回投げ、2回ともウラなら相手は次の番ワザを使えない。\nということでVTRいきましょか：このポケモンは、相手から受けるワザ・特性などの特殊効果をすべて受けない。ワザのダメージは通常どおり受ける。","passive":true,"genericEffect":{"miyagawaAkann":true,"ignoreAllSpecialEffects":true,"preventSpecialConditions":true},"jpText":"あかーん：相手を「あかーん」状態にする。コインを2回投げ、2回ともウラなら相手は次の番ワザを使えない。\nということでVTRいきましょか：このポケモンは、相手から受けるワザ・特性などの特殊効果をすべて受けない。ワザのダメージは通常どおり受ける。","additionalAbilities":[{"name":"ということで次のVTRいきましょか…","text":"このポケモンは、どく・やけど・ねむり・マヒ・こんらんのすべての特殊状態を無視し、受けない。"}]},"attacks":[{"name":"わっしょーい","cost":["Colorless","Colorless"],"damage":50,"text":"このワザを次に使うとき、ダメージは2倍になる。この効果は重複する。","genericEffect":{"miyagawaWasshoi":true}},{"name":"兄さん…","cost":["Colorless","Colorless","Colorless"],"damage":0,"text":"自分のHPを100回復する。次に受けるダメージを100減らす。自分についているエネルギーからランダムに2個トラッシュする。","genericEffect":{"miyagawaBrotherEffect":true}}]};
const RUNTIME_SCRIPT = "(() => {\n  'use strict';\n  const MIYAGAWA_CARD_ID = 'custom_miyagawa_daikou';\n  const MATSU_CARD_ID = 'custom_matsumoto_hitotoshii';\n  const VALID_RAID_BOSS_IDS = [MATSU_CARD_ID, MIYAGAWA_CARD_ID];\n  const statusLabels = { Poisoned: 'どく', Burned: 'やけど', Asleep: 'ねむり', Paralyzed: 'マヒ', Confused: 'こんらん' };\n\n  const miyagawaCard = {\n    id: MIYAGAWA_CARD_ID, name: '宮川大好', jpName: '宮川大好',\n    category: 'Pokemon', stage: 'Basic', type: 'Colorless', hp: 300,\n    rarity: 'UR', pack: null, customOnly: true, customImageUrl: '/images/miyagawa-daikou.webp', pointValue: 1,\n    retreat: 0, weakness: 'None',\n    ability: {\n      name: 'あかーん／ということでVTRいきましょか', jpName: 'あかーん／ということでVTRいきましょか',\n      text: 'あかーん：相手を「あかーん」状態にする。コインを2回投げ、2回ともウラなら相手は次の番ワザを使えない。\\\\nということでVTRいきましょか：このポケモンは、相手から受けるワザ・特性などの特殊効果をすべて受けない。ワザのダメージは通常どおり受ける。',\n      jpText: 'あかーん：相手を「あかーん」状態にする。コインを2回投げ、2回ともウラなら相手は次の番ワザを使えない。\\\\nということでVTRいきましょか：このポケモンは、相手から受けるワザ・特性などの特殊効果をすべて受けない。ワザのダメージは通常どおり受ける。',\n      passive: true, genericEffect: { miyagawaAkann: true, ignoreAllSpecialEffects: true, preventSpecialConditions: true }, additionalAbilities: [{ name: 'ということで次のVTRいきましょか…', text: 'このポケモンは、どく・やけど・ねむり・マヒ・こんらんのすべての特殊状態を無視し、受けない。' }]\n    },\n    attacks: [\n      { name: 'わっしょーい', cost: ['Colorless', 'Colorless'], damage: 50,\n        text: 'このワザを次に使うとき、ダメージは2倍になる。この効果は重複する。',\n        genericEffect: { miyagawaWasshoi: true } },\n      { name: '兄さん…', cost: ['Colorless', 'Colorless', 'Colorless'], damage: 0,\n        text: '自分のHPを100回復する。次に受けるダメージを100減らす。自分についているエネルギーからランダムに2個トラッシュする。',\n        genericEffect: { miyagawaBrotherEffect: true } }\n    ]\n  };\n\n  if (!CARD_MAP[MIYAGAWA_CARD_ID]) {\n    CARDS.push(miyagawaCard);\n    CARD_MAP[MIYAGAWA_CARD_ID] = miyagawaCard;\n  }\n\n  battle.ignoresMiyagawaSpecialEffects = function(inst) {\n    return !!inst && CARD_MAP[inst.cardId]?.ability?.genericEffect?.ignoreAllSpecialEffects === true;\n  };\n\n  battle.queueMiyagawaCoinToss = function(title, subtitle, results, messages) {\n    const previous = Promise.resolve(this.miyagawaCoinTossQueue || this.matsumotoCoinTossQueue).catch(() => {});\n    const session = this.sessionId;\n    this.miyagawaCoinTossQueue = previous.then(() => {\n      if (session !== this.sessionId) return;\n      return this.playCoinTossSequence(title, subtitle, results, messages);\n    }).catch(error => {\n      console.warn('[Pokepoke DX] Coin animation failed:', error);\n    });\n    this.matsumotoCoinTossQueue = this.miyagawaCoinTossQueue;\n    return this.miyagawaCoinTossQueue;\n  };\n\n  const originalApplySpecialCondition = battle.applySpecialCondition;\n  battle.applySpecialCondition = function(inst, condition, chanceAlreadyResolved = false) {\n    const allowed = ['Poisoned', 'Burned', 'Asleep', 'Paralyzed', 'Confused'];\n    if (!inst || !allowed.includes(condition)) return originalApplySpecialCondition.call(this, inst, condition);\n    const ownEffect = CARD_MAP[inst.cardId] && CARD_MAP[inst.cardId].ability\n      ? CARD_MAP[inst.cardId].ability.genericEffect || {} : {};\n    if (ownEffect.ignoreAllSpecialEffects || ownEffect.preventSpecialConditions) {\n      this.log(getCardDisplayName(CARD_MAP[inst.cardId]) + 'の特性「ということで次のVTRいきましょか…」！特殊状態を無視した！');\n      return false;\n    }\n    if (chanceAlreadyResolved) return originalApplySpecialCondition.call(this, inst, condition);\n    const alreadyApplied = (condition === 'Poisoned' || condition === 'Burned')\n      ? Array.isArray(inst.statusEffects) && inst.statusEffects.includes(condition)\n      : inst.status === condition;\n    if (alreadyApplied) return originalApplySpecialCondition.call(this, inst, condition);\n\n    const board = this.p && (this.p.active === inst || (this.p.bench || []).includes(inst)) ? this.p : this.o;\n    const teamGuard = [board && board.active].concat(board && board.bench || []).filter(Boolean).some(source => {\n      const effect = CARD_MAP[source.cardId] && CARD_MAP[source.cardId].ability\n        ? CARD_MAP[source.cardId].ability.genericEffect || {} : {};\n      return effect.conditionImmunityEnergyType && Array.isArray(inst.energies) &&\n        inst.energies.includes(effect.conditionImmunityEnergyType);\n    });\n    if (ownEffect.preventSpecialConditions || teamGuard ||\n        (condition === 'Asleep' && ownEffect.cannotBeAsleep)) {\n      return originalApplySpecialCondition.call(this, inst, condition);\n    }\n\n    const heads = Math.random() < 0.5;\n    const label = statusLabels[condition] || condition;\n    this.queueMiyagawaCoinToss('特殊状態の付与判定', label + '状態になるかコイントス！',\n      [heads], [heads ? 'オモテ！' + label + '状態になった！' : 'ウラ！' + label + '状態にならない！']);\n    if (!heads) {\n      this.log(getCardDisplayName(CARD_MAP[inst.cardId]) + 'は' + label + '状態にならなかった！');\n      return false;\n    }\n    return originalApplySpecialCondition.call(this, inst, condition);\n  };\n\n  battle.applyMiyagawaAkann = function() {\n    const target = this.p && this.p.active;\n    if (!target) return Promise.resolve();\n    const results = [Math.random() < 0.5, Math.random() < 0.5];\n    const blocked = results.every(isHeads => !isHeads);\n    target.miyagawaAkannUntilTurn = Math.max(Number(target.miyagawaAkannUntilTurn || 0), this.turn + 1);\n    if (blocked) {\n      target.attackBlockedUntilTurn = Math.max(Number(target.attackBlockedUntilTurn || 0), this.turn + 1);\n    }\n    const messages = results.map((isHeads, index) =>\n      (index + 1) + '回目：' + (isHeads ? 'オモテ！' : 'ウラ！'));\n    this.log('宮川大好の特性「あかーん」！コイントスを2回行う！');\n    this.log(blocked\n      ? '2回ともウラ！「あかーん」で次の番はワザを使えない！'\n      : 'オモテが出たため、次の番のワザは使用できる！');\n    return this.queueMiyagawaCoinToss('特性「あかーん」',\n      '2回ともウラなら、次の番ワザを使えない！', results, messages).then(() => {\n      if (this.p && this.p.active === target) this.render();\n    });\n  };\n\n  const originalStartTurn = battle.startTurn;\n  battle.startTurn = function(side) {\n    const args = Array.prototype.slice.call(arguments, 1);\n    const isMiyagawaRaidTurn = side === 'opp' && this.mode === 'raid' &&\n      this.raidConfig && this.raidConfig.bossCardId === MIYAGAWA_CARD_ID &&\n      !(typeof matsumotoRaidCoop !== 'undefined' && matsumotoRaidCoop.active);\n    if (!isMiyagawaRaidTurn || this.miyagawaTraitPending) {\n      return originalStartTurn.apply(this, [side].concat(args));\n    }\n    this.miyagawaTraitPending = true;\n    const session = this.sessionId;\n    this.actionLocked = true;\n    this.render();\n    Promise.resolve(this.applyMiyagawaAkann()).catch(error => {\n      console.warn('[Pokepoke DX] Akann ability failed:', error);\n    }).finally(() => {\n      if (session !== this.sessionId) {\n        this.miyagawaTraitPending = false;\n        return;\n      }\n      this.miyagawaTraitPending = false;\n      if (this.over) return;\n      this.actionLocked = false;\n      originalStartTurn.apply(this, [side].concat(args));\n    });\n  };\n\n  const originalAttack = battle.attack;\n  battle.attack = function(side, attackIndex, copiedAttackIndex, choice) {\n    if (side === 'opp' && copiedAttackIndex == null &&\n        this.raidConfig && this.raidConfig.bossCardId === MIYAGAWA_CARD_ID &&\n        this.o && this.o.active) {\n      const boss = this.o.active;\n      const attacks = CARD_MAP[MIYAGAWA_CARD_ID].attacks || [];\n      const brotherIndex = attacks.findIndex(attack =>\n        attack.name === '兄さん…' && this.canPay(boss, attack.cost));\n      if (brotherIndex >= 0 && boss.hp <= boss.maxHp - 100) attackIndex = brotherIndex;\n    }\n    return originalAttack.call(this, side, attackIndex, copiedAttackIndex, choice);\n  };\n\n  const originalBeginBossAction = typeof matsumotoRaidCoop !== 'undefined'\n    ? matsumotoRaidCoop.beginBossAction.bind(matsumotoRaidCoop) : null;\n  if (originalBeginBossAction) {\n    matsumotoRaidCoop.beginBossAction = function() {\n      const isMiyagawaTarget = this.active && this.state &&\n        this.state.bossCardId === MIYAGAWA_CARD_ID && !this.bossActionInProgress &&\n        this.isAlive(this.localPlayerId) && this.state.bossTargetId === this.localPlayerId;\n      if (!isMiyagawaTarget || this.miyagawaTraitPending) return originalBeginBossAction();\n      this.miyagawaTraitPending = true;\n      const session = battle.sessionId;\n      battle.actionLocked = true;\n      battle.render();\n      Promise.resolve(battle.applyMiyagawaAkann()).catch(error => {\n        console.warn('[Pokepoke DX] Co-op Akann ability failed:', error);\n      }).finally(() => {\n        this.miyagawaTraitPending = false;\n        if (session !== battle.sessionId || !this.active) return;\n        battle.actionLocked = false;\n        originalBeginBossAction();\n      });\n    };\n  }\n\n  const raidPanel = document.getElementById('lobby-panel-raid');\n  const raidEntryView = document.getElementById('raid-entry-view');\n  if (raidPanel && raidEntryView && !document.getElementById('raid-boss-select')) {\n    const wrapper = document.createElement('div');\n    wrapper.className = 'rounded-2xl bg-white border border-violet-200 p-4 space-y-2';\n    wrapper.innerHTML =\n      '<label for=\"raid-boss-select\" class=\"block text-xs font-black text-slate-800\">挑戦するレイドボス</label>' +\n      '<select id=\"raid-boss-select\" class=\"w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm font-black\">' +\n      '<option value=\"' + MATSU_CARD_ID + '\">松本等しい（HP 500）</option>' +\n      '<option value=\"' + MIYAGAWA_CARD_ID + '\">宮川大好（HP 300）</option>' +\n      '</select>' +\n      '<p class=\"text-[10px] text-slate-500\">協力レイドでは選んだボスのHPが参加人数に応じて増加します。</p>';\n    raidEntryView.parentNode.insertBefore(wrapper, raidEntryView);\n    const selector = wrapper.querySelector('#raid-boss-select');\n    selector.value = RAID_CARD_ID;\n    selector.addEventListener('change', () => {\n      if (matsumotoRaid.mode === 'guest') {\n        selector.value = RAID_CARD_ID;\n        return;\n      }\n      if (!VALID_RAID_BOSS_IDS.includes(selector.value)) {\n        selector.value = RAID_CARD_ID;\n        return;\n      }\n      RAID_CARD_ID = selector.value;\n    });\n  }\n\n  const originalRaidRender = matsumotoRaid.render.bind(matsumotoRaid);\n  matsumotoRaid.render = function() {\n    const result = originalRaidRender();\n    const selector = document.getElementById('raid-boss-select');\n    if (selector && this.mode === 'guest' && this.currentRaidBossId) {\n      selector.value = this.currentRaidBossId;\n      selector.disabled = true;\n    }\n    return result;\n  };\n\n  const originalStartSoloBattle = matsumotoRaid.startSoloBattle.bind(matsumotoRaid);\n  matsumotoRaid.startSoloBattle = function() {\n    const selector = document.getElementById('raid-boss-select');\n    const selectedId = selector && selector.value ? selector.value : RAID_CARD_ID;\n    if (!VALID_RAID_BOSS_IDS.includes(selectedId)) {\n      ui.toast('レイドボスを選択できませんでした。');\n      return;\n    }\n    RAID_CARD_ID = selectedId;\n    return originalStartSoloBattle();\n  };\n\n  const originalStartHostBattle = matsumotoRaidCoop.startHostBattle.bind(matsumotoRaidCoop);\n  matsumotoRaidCoop.startHostBattle = function() {\n    const selector = document.getElementById('raid-boss-select');\n    const selectedId = selector && selector.value ? selector.value : RAID_CARD_ID;\n    if (!VALID_RAID_BOSS_IDS.includes(selectedId)) {\n      ui.toast('レイドボスを選択できませんでした。');\n      return;\n    }\n    RAID_CARD_ID = selectedId;\n    this.currentRaidBossId = selectedId;\n    return originalStartHostBattle();\n  };\n\n  const originalStartCoopLocal = matsumotoRaidCoop.startLocalBattle.bind(matsumotoRaidCoop);\n  matsumotoRaidCoop.startLocalBattle = function(payload) {\n    const selectedId = payload && payload.state ? payload.state.bossCardId : null;\n    if (selectedId && !VALID_RAID_BOSS_IDS.includes(selectedId)) {\n      ui.toast('レイドボスの指定が正しくありません。');\n      return;\n    }\n    if (selectedId) {\n      RAID_CARD_ID = selectedId;\n      this.currentRaidBossId = selectedId;\n    }\n    const result = originalStartCoopLocal(payload);\n    const selector = document.getElementById('raid-boss-select');\n    if (selector) {\n      selector.value = RAID_CARD_ID;\n      selector.disabled = matsumotoRaid.mode === 'guest';\n    }\n    return result;\n  };\n\n  const originalCraftCard = deckBuilder.craftCard.bind(deckBuilder);\n  deckBuilder.craftCard = function(cardId) {\n    if (cardId === MIYAGAWA_CARD_ID) {\n      ui.toast('宮川大好はレイドボス専用のため交換できません。');\n      return;\n    }\n    return originalCraftCard(cardId);\n  };\n\n  if (typeof matsumotoRaidCoop !== 'undefined' && matsumotoRaidCoop.state) {\n    matsumotoRaidCoop.state.bossCardId = matsumotoRaidCoop.state.bossCardId || MATSU_CARD_ID;\n  }\n})();";

export function patchMiyagawaRaidBoss(html) {
  if (typeof html !== 'string') throw new TypeError('Expected HTML source text.');
  if (html.includes(PATCH_MARKER)) return html;
  let patched = replaceExactlyOnce(html,
    '    const CARD_MAP = Object.fromEntries(CARDS.map(c => [c.id, c]));',
    '    CARDS.push(' + JSON.stringify(CARD_DEFINITION) + ');\n    const CARD_MAP = Object.fromEntries(CARDS.map(c => [c.id, c]));',
    'Miyagawa card catalogue insertion');

  patched = replaceExactlyOnce(patched,
    'const RAID_CARD_ID = "custom_matsumoto_hitotoshii";',
    'let RAID_CARD_ID = "custom_matsumoto_hitotoshii";',
    'selectable raid boss identifier');

  patched = replaceExactlyOnce(patched,
    'const state = createRaidCoopState(players, bossHp, matsumotoRaid.settings.actionTime);\n    state.hostId = matsumotoRaid.playerId;',
    'const state = createRaidCoopState(players, bossHp, matsumotoRaid.settings.actionTime);\n    state.bossCardId = RAID_CARD_ID;\n    state.hostId = matsumotoRaid.playerId;',
    'co-op raid boss ID synchronization');

  patched = replaceExactlyOnce(patched,
    'this.state = this.clone(payload.state); this.localPlayerId = matsumotoRaid.playerId;',
    'this.state = this.clone(payload.state);\n    const selectedBossId = this.state && this.state.bossCardId ? this.state.bossCardId : "custom_matsumoto_hitotoshii";\n    if (!["custom_matsumoto_hitotoshii", "custom_miyagawa_daikou"].includes(selectedBossId)) { this.active = false; ui.toast("レイドボスの指定が正しくありません。"); return; }\n    RAID_CARD_ID = selectedBossId;\n    this.localPlayerId = matsumotoRaid.playerId;',
    'co-op guest boss ID validation');

  patched = replaceExactlyOnce(patched,
    'raidBossHP: this.state.bossMaxHp, raidPlayerCount: this.state.players.length, oppCustomDeck: [], oppEnergies: ["Colorless"], oppName: "松本等しい", cpuDifficulty: "expert", isOnlineP2P: false',
    'raidBossHP: this.state.bossMaxHp, raidPlayerCount: this.state.players.length, raidBossCardId: this.state.bossCardId || RAID_CARD_ID, oppCustomDeck: [], oppEnergies: ["Colorless"], oppName: getCardDisplayName(CARD_MAP[this.state.bossCardId || RAID_CARD_ID]), cpuDifficulty: "expert", isOnlineP2P: false',
    'co-op dynamic boss card configuration');

  patched = replaceExactlyOnce(patched,
    'battle.o.active = clean; battle.o.name = "松本等しい";',
    'battle.o.active = clean; battle.o.name = getCardDisplayName(CARD_MAP[RAID_CARD_ID]);',
    'co-op dynamic boss display name');

  patched = replaceExactlyOnce(patched,
    'const bossCard = CARD_MAP["custom_matsumoto_hitotoshii"];',
    'const bossCard = CARD_MAP[RAID_CARD_ID];',
    'solo selected boss card lookup');

  patched = replaceExactlyOnce(patched,
    'raidPlayerCount: 1, oppCustomDeck: [], oppEnergies: ["Colorless"], oppName: "松本等しい", cpuDifficulty: "expert", isOnlineP2P: false',
    'raidPlayerCount: 1, raidBossCardId: RAID_CARD_ID, oppCustomDeck: [], oppEnergies: ["Colorless"], oppName: getCardDisplayName(bossCard), cpuDifficulty: "expert", isOnlineP2P: false',
    'solo dynamic boss card configuration');

  patched = replaceExactlyOnce(patched,
    '? { bossHp: Math.max(1, Math.floor(Number(cfg.raidBossHP))), playerCount: 1 }',
    '? { bossHp: Math.max(1, Math.floor(Number(cfg.raidBossHP))), playerCount: 1, bossCardId: String(cfg.raidBossCardId || "custom_matsumoto_hitotoshii") }',
    'solo raid boss ID configuration');

  patched = replaceExactlyOnce(patched,
    "          this.o.name = '松本等しい';",
    '          this.o.name = getCardDisplayName(CARD_MAP[this.raidConfig.bossCardId]);',
    'solo dynamic boss name');

  patched = replaceExactlyOnce(patched,
    "          this.o.active = this.createInst('custom_matsumoto_hitotoshii', 0);",
    '          this.o.active = this.createInst(this.raidConfig.bossCardId, 0);',
    'solo dynamic boss instance');

  patched = replaceExactlyOnce(patched,
    'const dmg = prev.final;',
    [
      'const isMiyagawaWasshoi = attC.id === "custom_miyagawa_daikou" && atk.name === "わっしょーい";',
      'const wasshoiUses = Math.max(0, Math.min(20, Math.floor(Number(attackingInst.miyagawaWasshoiUses) || 0)));',
      'const dmg = prev.final * (isMiyagawaWasshoi ? Math.pow(2, wasshoiUses) : 1);',
      'if (isMiyagawaWasshoi) { attackingInst.miyagawaWasshoiUses = Math.min(20, wasshoiUses + 1); this.log("わっしょーい！次に使うダメージが2倍になった！"); }',
      'const reduction = Math.max(0, Number(opp.active.miyagawaNextDamageReduction) || 0);',
      'const adjustedDamage = Math.max(0, dmg - reduction);',
      'if (reduction > 0 && dmg > 0) { opp.active.miyagawaNextDamageReduction = 0; this.log("「兄さん…」の効果で受けるダメージを" + Math.min(reduction, dmg) + "軽減した！"); }'
    ].join('\n'),
    'Miyagawa stacking damage and one-hit shield');

  patched = replaceExactlyOnce(patched,
    'const damageToApply=this.preventFirstAttackDamage(opp.active,dmg,opponentActiveProtected||!!ge.ignoreOpponentActiveEffects);',
    'const damageToApply=this.preventFirstAttackDamage(opp.active,adjustedDamage,opponentActiveProtected||!!ge.ignoreOpponentActiveEffects);',
    'Miyagawa one-hit damage reduction');
  patched = replaceExactlyOnce(patched,
    'const ge=atk.genericEffect||{};',
    [
      'const ge=atk.genericEffect||{};',
      'if (attC.id === "custom_miyagawa_daikou" && atk.name === "兄さん…") {',
      '  const hpBefore = Number(s.active.hp || 0);',
      '  s.active.hp = Math.min(Number(s.active.maxHp || hpBefore), hpBefore + 100);',
      '  const healed = Math.max(0, s.active.hp - hpBefore);',
      '  s.active.miyagawaNextDamageReduction = 100;',
      '  const discarded = [];',
      '  for (let n = 0; n < 2 && s.active.energies.length > 0; n++) {',
      '    const index = Math.floor(Math.random() * s.active.energies.length);',
      '    discarded.push(s.active.energies.splice(index, 1)[0]);',
      '  }',
      '  this.log("兄さん…！HPを" + healed + "回復し、次に受けるダメージを100軽減する！");',
      '  this.log("自分のエネルギーをランダムに" + discarded.length + "個トラッシュした！");',
      '}'
    ].join('\n'),
    'Miyagawa Brother attack effect');

  const coinPatches = [
    ['let coinHeads=0, coinRolls=0;', 'let coinHeads=0, coinRolls=0, coinResults=[];', 'attack coin outcome tracking'],
    ['while(!tails){coinRolls++;if(Math.random()<0.5)coinHeads++;else tails=true;}', 'while(!tails){coinRolls++;const heads=Math.random()<0.5;coinResults.push(heads);if(heads)coinHeads++;else tails=true;}', 'coin-until-tails result tracking'],
    ['for(let coin=0;coin<coinRolls;coin++) if(Math.random()<0.5) coinHeads++;', 'for(let coin=0;coin<coinRolls;coin++){const heads=Math.random()<0.5;coinResults.push(heads);if(heads)coinHeads++;}', 'fixed coin-count result tracking'],
    ["if(heads)this.applySpecialCondition(opp.active,'Paralyzed');", "this.queueMiyagawaCoinToss('マヒ付与判定','オモテならマヒ状態になる！',[heads],[heads?'オモテ！マヒ状態になった！':'ウラ！マヒ状態にならない！']);if(heads)this.applySpecialCondition(opp.active,'Paralyzed',true);", 'evolution Paralyzed coin animation without duplicate chance'],
    ["const heads=ge.action!=='applyOpponentStatusIfHeads'||Math.random()<0.5;if(heads){this.applySpecialCondition(opp.active,ge.status);", "const heads=ge.action!=='applyOpponentStatusIfHeads'||Math.random()<0.5;if(ge.action==='applyOpponentStatusIfHeads')this.queueMiyagawaCoinToss('特性の状態付与判定','オモテなら特殊状態になる！',[heads],[heads?'オモテ！効果が発動！':'ウラ！効果は発動しない！']);if(heads){this.applySpecialCondition(opp.active,ge.status,ge.action==='applyOpponentStatusIfHeads');", 'coin-gated Ability status application'],
    ['if(opp.active&&!opponentActiveProtected&&ge.opponentStatusesIfHeads&&coinHeads>0)', "if(opp.active&&!opponentActiveProtected&&coinResults.length&&(ge.opponentStatusesIfHeads?.length||ge.opponentStatusesIfTails?.length||ge.opponentStatusesIfAtLeastHeads?.statuses?.length))if(typeof this.queueMiyagawaCoinToss==='function')this.queueMiyagawaCoinToss('ワザの特殊状態判定','コイントスの結果で特殊状態を付与！',coinResults,coinResults.map((heads,index)=>(index+1)+'回目：'+(heads?'オモテ！':'ウラ！')));if(opp.active&&!opponentActiveProtected&&ge.opponentStatusesIfHeads&&coinHeads>0)", 'attack status coin animation'],
    ['ge.opponentStatusesIfHeads.forEach(status=>this.applySpecialCondition(opp.active,status))', 'ge.opponentStatusesIfHeads.forEach(status=>this.applySpecialCondition(opp.active,status,true))', 'heads-gated status must reuse coin result'],
    ['ge.opponentStatusesIfTails.forEach(status=>this.applySpecialCondition(opp.active,status))', 'ge.opponentStatusesIfTails.forEach(status=>this.applySpecialCondition(opp.active,status,true))', 'tails-gated status must reuse coin result'],
    ['ge.opponentStatusesIfAtLeastHeads.statuses.forEach(status=>this.applySpecialCondition(opp.active,status))', 'ge.opponentStatusesIfAtLeastHeads.statuses.forEach(status=>this.applySpecialCondition(opp.active,status,true))', 'at-least-heads status must reuse coin result']
  ];
  for (const [needle, replacement, label] of coinPatches) {
    patched = replaceExactlyOnce(patched, needle, replacement, label);
  }
  patched = replaceExactlyOnce(patched,
    'const opponentActiveProtected=this.isAttackProtected(opp.active);',
    'const opponentActiveProtected=this.isAttackProtected(opp.active);\n        const opponentActiveSpecialEffectsIgnored=opponentActiveProtected||CARD_MAP[opp.active?.cardId]?.ability?.genericEffect?.ignoreAllSpecialEffects===true;',
    'Miyagawa universal special-effect immunity gate');

  const specialGateCount = patched.split('!opponentActiveProtected&&').length - 1;
  if (specialGateCount < 8) throw new Error('Expected at least eight opponent Active special-effect guards; found ' + specialGateCount + '.');
  patched = patched.replaceAll('!opponentActiveProtected&&','!opponentActiveSpecialEffectsIgnored&&');
  patched = patched.replace('const opponentEnergyDiscards=opponentActiveProtected?0:', 'const opponentEnergyDiscards=opponentActiveSpecialEffectsIgnored?0:');

  patched = replaceExactlyOnce(patched,
    'if(ge.discardOpponentActiveToolsBeforeDamage&&opp.active?.tool){',
    'if(ge.discardOpponentActiveToolsBeforeDamage&&opp.active?.tool&&CARD_MAP[opp.active?.cardId]?.ability?.genericEffect?.ignoreAllSpecialEffects!==true){',
    'Miyagawa Tool-discard effect immunity');

  patched = replaceExactlyOnce(patched,
    "if(ge.action==='damageOpponentActive'&&!opp.active){if(side==='player')ui.toast('相手のバトルポケモンがいません');return false;}",
    "if(ge.action==='damageOpponentActive'&&(!opp.active||CARD_MAP[opp.active?.cardId]?.ability?.genericEffect?.ignoreAllSpecialEffects===true)){if(side==='player')ui.toast('相手のバトルポケモンがいないか、特殊効果を受けない状態です');return false;}",
    'Miyagawa generic Ability direct-damage immunity');

  patched = replaceExactlyOnce(patched,
    "        if(ge.action==='damageOpponentOne')candidates=enemy.filter(x=>x.inst.hp>0);",
    "        if(ge.action==='damageOpponentOne')candidates=enemy.filter(x=>x.inst.hp>0&&CARD_MAP[x.inst.cardId]?.ability?.genericEffect?.ignoreAllSpecialEffects!==true);",
    'Miyagawa selected Ability damage immunity');

  patched = replaceExactlyOnce(patched,
    "        else if(ge.action==='applyOpponentStatus'||ge.action==='applyOpponentStatusIfHeads'){if(!opp.active){if(side==='player')ui.toast('相手のバトルポケモンがいません');return false;}const heads=ge.action!=='applyOpponentStatusIfHeads'||Math.random()<0.5;",
    "        else if(ge.action==='applyOpponentStatus'||ge.action==='applyOpponentStatusIfHeads'){if(!opp.active||CARD_MAP[opp.active?.cardId]?.ability?.genericEffect?.ignoreAllSpecialEffects===true){if(side==='player')ui.toast('相手のバトルポケモンがいないか、特殊効果を受けない状態です');return false;}const heads=ge.action!=='applyOpponentStatusIfHeads'||Math.random()<0.5;",
    'Miyagawa generic Ability status immunity');

  patched = replaceExactlyOnce(patched,
    "          if(!opp.active||opp.bench.length===0||(ge.requireBasic&&CARD_MAP[opp.active.cardId]?.stage!=='Basic')){",
    "          if(!opp.active||CARD_MAP[opp.active?.cardId]?.ability?.genericEffect?.ignoreAllSpecialEffects===true||opp.bench.length===0||(ge.requireBasic&&CARD_MAP[opp.active.cardId]?.stage!=='Basic')){",
    'Miyagawa generic Ability switch immunity');

  patched = replaceExactlyOnce(patched,
    "        if (this.over || !source || source.cardId !== 'c_greninja_ex' || source.abilityUsed || !target) return;",
    "        if (this.over || !source || source.cardId !== 'c_greninja_ex' || source.abilityUsed || !target || target.cardId==='custom_miyagawa_daikou') return;",
    'Miyagawa targeted Ability damage immunity');

  const abilityCoinNeedle = "if(ge.action==='applyOpponentStatusIfHeads')this.queueMiyagawaCoinToss('特性の状態付与判定','オモテなら特殊状態になる！',[heads],[heads?'オモテ！効果が発動！':'ウラ！効果は発動しない！']);";
  patched = replaceExactlyOnce(patched, abilityCoinNeedle,
    "if(ge.action==='applyOpponentStatusIfHeads'&&typeof this.queueMiyagawaCoinToss==='function')this.queueMiyagawaCoinToss('特性の状態付与判定','オモテなら特殊状態になる！',[heads],[heads?'オモテ！効果が発動！':'ウラ！効果は発動しない！']);",
    'coin animation availability in isolated ability tests');
  patched = replaceExactlyOnce(patched,
    "        if(!victim.active||victim.bench.length===0||victim.active.hp<=0)return false;",
    "        if(!victim.active||victim.active.cardId==='custom_miyagawa_daikou'||victim.bench.length===0||victim.active.hp<=0){if(victim.active&&victim.active.cardId==='custom_miyagawa_daikou')this.log('ということでVTRいきましょか！交代の特殊効果を無効にした！');return false;}",
    'Miyagawa Sabrina-style switch immunity');

  patched = replaceExactlyOnce(patched,
    "        if (!source || source.cardId !== 'c_umbreon_vmax' || source.abilityUsed || !opp.active || !target) return;",
    "        if (!source || source.cardId !== 'c_umbreon_vmax' || source.abilityUsed || !opp.active || opp.active.cardId==='custom_miyagawa_daikou' || !target || target.cardId==='custom_miyagawa_daikou') return;",
    'Miyagawa Dark Signal switch immunity');

  patched = replaceExactlyOnce(patched,
    "        else if(ge.action==='gustOpponent'&&chosen&&opp.active){",
    "        else if(ge.action==='gustOpponent'&&chosen&&opp.active&&CARD_MAP[opp.active.cardId]?.ability?.genericEffect?.ignoreAllSpecialEffects!==true){",
    'Miyagawa generic Ability gust immunity');
  const burnNeedle = "if(Math.random()<0.5){\n              inst.statusEffects=inst.statusEffects.filter(x=>x!=='Burned');";
  patched = replaceExactlyOnce(patched, burnNeedle,
    "const burnHeads=Math.random()<0.5;\n            this.queueMiyagawaCoinToss('やけど回復判定','オモテならやけどが治る！',[burnHeads],[burnHeads?'オモテ！やけどが治った！':'ウラ！やけどは続く！']);\n            if(burnHeads){\n              inst.statusEffects=inst.statusEffects.filter(x=>x!=='Burned');",
    'Burned recovery coin toss animation');

  const sleepNeedle = "if(Math.random()<0.5){\n              inst.status=null;inst.statusUntilTurn=0;";
  patched = replaceExactlyOnce(patched, sleepNeedle,
    "const sleepHeads=Math.random()<0.5;\n            this.queueMiyagawaCoinToss('ねむり回復判定','オモテならねむりから回復！',[sleepHeads],[sleepHeads?'オモテ！ねむりから回復した！':'ウラ！まだねむっている…']);\n            if(sleepHeads){\n              inst.status=null;inst.statusUntilTurn=0;",
    'Asleep recovery coin toss animation');

  const confusionNeedle = "const heads=Math.random()<0.5;\n          this.log(`${getCardDisplayName(attC)}はこんらん状態！コイントス：${heads?'オモテ。ワザを使える！':'ウラ。ワザは失敗！'}`);";
  patched = replaceExactlyOnce(patched, confusionNeedle,
    "const heads=Math.random()<0.5;\n          this.queueMiyagawaCoinToss('こんらん判定','オモテならワザを使える！',[heads],[heads?'オモテ！ワザを使える！':'ウラ！ワザは失敗！']);\n          this.log(`${getCardDisplayName(attC)}はこんらん状態！コイントス：${heads?'オモテ。ワザを使える！':'ウラ。ワザは失敗！'}`);",
    'Confused attack coin toss animation');

  const conditionHtmlNeedle = "const conditionHtml=[...(inst.statusEffects||[]),...(inst.status?[inst.status]:[])].map(status=>conditionLabels[status]?'<span class=\"px-1 py-0.5 rounded bg-slate-900/90 text-white text-[7px] font-black\">'+conditionLabels[status]+'</span>':'').join('');";
  patched = replaceExactlyOnce(patched, conditionHtmlNeedle,
    "let conditionHtml=[...(inst.statusEffects||[]),...(inst.status?[inst.status]:[])].map(status=>conditionLabels[status]?'<span class=\"px-1 py-0.5 rounded bg-slate-900/90 text-white text-[7px] font-black\">'+conditionLabels[status]+'</span>':'').join('');\n        if(Number(inst.miyagawaAkannUntilTurn||0)>=this.turn)conditionHtml+='<span class=\"px-1 py-0.5 rounded bg-amber-500 text-white text-[7px] font-black\">あかーん</span>';",
    'Akann field badge');
  const scriptClose = patched.lastIndexOf('</script>');
  if (scriptClose < 0) throw new Error('Could not find the final inline app script closing tag.');
  patched = patched.slice(0, scriptClose) + RUNTIME_SCRIPT + '\n/* ' + PATCH_MARKER + ' */\n' + patched.slice(scriptClose);
  return patched;
}

export { PATCH_MARKER, MIYAGAWA_CARD_ID };