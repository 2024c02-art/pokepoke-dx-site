const PATCH_MARKER = '/* card point exchange price parity and shared points v2 */';

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const second = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : second < 0 ? 1 : 2;
  if (count !== 1) {
    throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  }
  return source.slice(0, first) + replacement + source.slice(first + needle.length);
}

const LEGACY_POINT_LOAD = [
  '        loaded.packPoints = this.sanitizeCount(loaded.packPoints, 0);',
  "        loaded.packPointsByExpansion = loaded.packPointsByExpansion && typeof loaded.packPointsByExpansion === 'object' && !Array.isArray(loaded.packPointsByExpansion) ? Object.fromEntries(Object.entries(loaded.packPointsByExpansion).filter(([key,value])=>/^[a-z0-9]+$/i.test(key)).map(([key,value])=>[key.toLowerCase(),this.sanitizeCount(value,0)])) : {};"
].join('\n');

const SHARED_POINT_LOAD = [
  '        loaded.packPoints = this.sanitizeCount(loaded.packPoints, 0, Number.MAX_SAFE_INTEGER);',
  "        const legacyExpansionPoints = loaded.packPointsByExpansion && typeof loaded.packPointsByExpansion === 'object' && !Array.isArray(loaded.packPointsByExpansion)",
  '          ? Object.entries(loaded.packPointsByExpansion).reduce((sum, [key, value]) => /^[a-z0-9]+$/i.test(key) ? Math.min(Number.MAX_SAFE_INTEGER, sum + this.sanitizeCount(value, 0)) : sum, 0)',
  '          : 0;',
  '        loaded.packPoints = Math.min(Number.MAX_SAFE_INTEGER, loaded.packPoints + legacyExpansionPoints);',
  '        delete loaded.packPointsByExpansion;'
].join('\n');

const PACK_OPEN_BACKUP = [
  '        const pointsBackup={...(accountMgr.data.packPointsByExpansion||{})};',
  '        const backup = { hourglass: accountMgr.data.hourglass, packPoints: accountMgr.data.packPoints || 0, packPointsByExpansion:pointsBackup, collection: { ...accountMgr.data.collection } };'
].join('\n');

const SHARED_PACK_OPEN_BACKUP =
  '        const backup = { hourglass: accountMgr.data.hourglass, packPoints: accountMgr.data.packPoints || 0, collection: { ...accountMgr.data.collection } };';

const PACK_OPEN_REWARD = [
  '        accountMgr.data.packPointsByExpansion=accountMgr.data.packPointsByExpansion||{};',
  '        const pointsEarned=count*5;',
  '        accountMgr.data.packPointsByExpansion[sourceSet]=(Number(accountMgr.data.packPointsByExpansion[sourceSet])||0)+pointsEarned;'
].join('\n');

const SHARED_PACK_OPEN_REWARD = [
  '        const pointsEarned=count*5;',
  '        accountMgr.data.packPoints = Math.min(Number.MAX_SAFE_INTEGER, (Number(accountMgr.data.packPoints) || 0) + pointsEarned);'
].join('\n');

const NEW_CRAFT_METHOD = [
  '      craftCard(id) {',
  '        const c = CARD_MAP[id];',
  '        if (!c) { ui.toast(\'カードデータを読み込めませんでした。図鑑を再読み込みしてください\'); return; }',
  '        if ([\'custom_matsumoto_hitotoshii\', \'custom_miyagawa_daikou\'].includes(c.id)) {',
  '          ui.toast(c.name + \'は専用コード入力限定のため、パックポイントでは交換できません\');',
  '          return;',
  '        }',
  '        const cost = getCardPointExchangeCost(c);',
  '        const balance = Number.isSafeInteger(accountMgr.data.packPoints) && accountMgr.data.packPoints >= 0',
  '          ? accountMgr.data.packPoints : 0;',
  '        if (balance < cost) {',
  '          ui.toast(`共通交換ポイントが足りません (必要:${cost} / 所持:${balance})`);',
  '          return;',
  '        }',
  '        accountMgr.data.packPoints = balance - cost;',
  '        accountMgr.data.collection[id] = (accountMgr.data.collection[id] || 0) + 1;',
  '        accountMgr.saveCurrent(); sound.energy();',
  '        ui.toast(`「${getCardDisplayName(c)}」を交換しました！`); this.render();',
  '      },'
].join('\n');

export function patchCardPointExchangePricing(html) {
  if (typeof html !== 'string') throw new TypeError('Expected HTML source text.');
  if (html.includes(PATCH_MARKER)) return html;

  const helperAnchor = '    /* ==================== 4. カードデータベース ==================== */\n    const CARDS = [';
  const helperSource = `    // One canonical price function is used by both the exchange label and the actual deduction.
    const CARD_POINT_EXCHANGE_COSTS = Object.freeze({
      C: 35, U: 70, R: 150, RR: 500, AR: 400,
      SR: 1250, SAR: 1250, IM: 1500, S: 1000, SSR: 1350, UR: 2500
    });
    function getCardPointExchangeCost(card) {
      if (!card || typeof card !== 'object') return 100;
      if (card.rarityEstimated) return 100;
      const rarity = String(card.catalogRarity || card.rarity || 'C').trim().toUpperCase();
      const cost = CARD_POINT_EXCHANGE_COSTS[rarity];
      return Number.isSafeInteger(cost) && cost > 0 ? cost : 100;
    }
    ${PATCH_MARKER}

${helperAnchor}`;
  let patched = replaceExactlyOnce(html, helperAnchor, helperSource, 'shared card point exchange pricing helper');

  patched = replaceExactlyOnce(
    patched,
    '        const costMap = { C: 35, U: 70, R: 150, RR: 250, SR: 400, SAR: 600, UR: 800, AR: 100, S: 100, SSR: 100, IM: 100 };\n\n',
    '',
    'legacy display price table'
  );

  patched = replaceExactlyOnce(
    patched,
    '交換 ${c.rarityEstimated ? 100 : (costMap[c.rarity] || 100)}P',
    '交換 ${getCardPointExchangeCost(c)}P',
    'displayed exchange price'
  );

  patched = replaceExactlyOnce(
    patched,
    'hourglass: 240, packPoints: 0, packPointsByExpansion: {},',
    'hourglass: 240, packPoints: 0,',
    'new-account shared point balance'
  );

  patched = replaceExactlyOnce(
    patched,
    LEGACY_POINT_LOAD,
    SHARED_POINT_LOAD,
    'legacy expansion-point migration'
  );

  patched = replaceExactlyOnce(
    patched,
    "document.getElementById('ui-points').textContent = (this.data.packPoints || 0) + Object.values(this.data.packPointsByExpansion || {}).reduce((sum,value)=>sum+this.sanitizeCount(value,0),0);",
    "document.getElementById('ui-points').textContent = this.data.packPoints || 0;",
    'shared point header balance'
  );

  patched = replaceExactlyOnce(
    patched,
    PACK_OPEN_BACKUP,
    SHARED_PACK_OPEN_BACKUP,
    'pack-opening rollback snapshot'
  );

  patched = replaceExactlyOnce(
    patched,
    PACK_OPEN_REWARD,
    SHARED_PACK_OPEN_REWARD,
    'shared pack-opening point reward'
  );

  patched = replaceExactlyOnce(
    patched,
    '          accountMgr.data.packPointsByExpansion=backup.packPointsByExpansion;\n',
    '',
    'pack-opening rollback expansion balance removal'
  );

  const craftStart = patched.indexOf('      craftCard(id) {');
  const craftEnd = craftStart < 0 ? -1 : patched.indexOf('\n\n      saveDeck()', craftStart);
  if (craftStart < 0 || craftEnd < 0) {
    throw new Error('Could not locate the card exchange method boundaries.');
  }
  patched = patched.slice(0, craftStart) + NEW_CRAFT_METHOD + patched.slice(craftEnd);

  return patched;
}

export { PATCH_MARKER };
