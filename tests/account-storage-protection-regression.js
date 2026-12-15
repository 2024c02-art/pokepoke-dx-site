'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const { patchAccountStorageProtection, PATCH_MARKER } = require('../functions/account-storage-protection.mjs');

const source = fs.readFileSync('index.html', 'utf8');
const html = patchAccountStorageProtection(source);
assert.notEqual(html, source, 'account storage protection patch must apply');
assert.equal(patchAccountStorageProtection(html), html, 'account storage patch must be idempotent');
assert.ok(html.includes(PATCH_MARKER), 'the production runtime must carry the account storage protection marker');

function extractMethod(startMarker, endMarker, name, environment = {}) {
  const start = html.indexOf(startMarker);
  const end = html.indexOf(endMarker, start);
  assert.ok(start >= 0 && end > start, name + ' method must exist');
  const methodSource = html.slice(start, end).trim().replace(/,$/, '');
  // Extracted methods still reference these production globals; provide explicit
  // test bindings so malformed-save checks do not fail on unrelated missing globals.
  const names = ['localStorage', 'ui', 'console', 'Blob', 'URL', 'document', 'CARDS', 'PACKS', 'normalizeEnergyTypes'];
  const defaults = [
    environment.localStorage || { setItem() {}, getItem() { return null; } },
    environment.ui || { toast() {} },
    environment.console || { error() {} },
    environment.Blob || Blob,
    environment.URL || URL,
    environment.document || { createElement() { return { click() {} }; } },
    environment.CARDS || [],
    environment.PACKS || [],
    environment.normalizeEnergyTypes || (values => Array.isArray(values) ? values.filter(value => typeof value === 'string') : [])
  ];
  return new Function(...names, 'return ({' + methodSource + '}).' + name + ';')(...defaults);
}

const corruptKey = 'pokepokedx_pocket20_acc_v2_acc_default';
const corruptRaw = '{"collection":';
const corruptStore = new Map([[corruptKey, corruptRaw]]);
const readNotices = [];
const loadAccount = extractMethod(
  '      loadAccount(accId) {',
  '\n      saveCurrent()',
  'loadAccount',
  {
    localStorage: {
      getItem(key) { return corruptStore.has(key) ? corruptStore.get(key) : null; },
      setItem(key, value) { corruptStore.set(key, value); }
    },
    ui: { toast(message) { readNotices.push(message); } }
  }
);
const damagedManager = {
  currentId: 'acc_default',
  DATA_PREFIX: 'pokepokedx_pocket20_acc_v2_',
  index: [{ id: 'acc_default', name: 'Trainer', avatar: 'TR' }],
  storageRecoveryRequired: false,
  storageRecoveryAccountId: '',
  storageReadWarningShown: false,
  storageWriteWarningShown: false,
  saveIndex() { return true; },
  createDefault(id, name, avatar) { return { id, name, avatar, collection: {}, decks: [] }; },
  refreshUI() {}
};
assert.equal(loadAccount.call(damagedManager, 'acc_default'), false,
  'a malformed saved account must stop normal loading');
assert.equal(corruptStore.get(corruptKey), corruptRaw,
  'corrupt bytes must remain untouched rather than being overwritten by a new default account');
assert.equal(damagedManager.storageRecoveryRequired, true,
  'the affected account must be marked as requiring explicit recovery');
assert.equal(damagedManager.storageRecoveryAccountId, 'acc_default');
assert.ok(damagedManager.data && damagedManager.data.id === 'acc_default',
  'the UI may use an in-memory fallback without persisting it');
assert.equal(readNotices.length, 1, 'the user must be warned about the protected corrupt save');

const switchNotices = [];
let recoveryLoadCount = 0;
const trySwitch = extractMethod(
  '      trySwitch(accId) {',
  '\n      createAccount()',
  'trySwitch',
  {
    localStorage: { getItem() { return corruptRaw; } },
    ui: { toast(message) { switchNotices.push(message); } },
    console: { error() {} },
    document: { getElementById() { return { value: '', classList: { contains() { return true; } } }; } }
  }
);
const switchManager = {
  DATA_PREFIX: 'pokepokedx_pocket20_acc_v2_',
  loadAccount() { recoveryLoadCount++; this.data = { name: 'Trainer' }; },
  openModal() {}
};
assert.doesNotThrow(() => trySwitch.call(switchManager, 'acc_default'),
  'switching to an account with corrupt JSON must not throw before the recovery guard runs');
assert.equal(recoveryLoadCount, 1, 'corrupt account switching must delegate to the protected loader');

const scalarKey = 'pokepokedx_pocket20_acc_v2_acc_scalar';
const scalarStore = new Map([[scalarKey, 'null']]);
const scalarManager = {
  ...damagedManager,
  currentId: 'acc_scalar',
  index: [{ id: 'acc_scalar', name: 'Scalar', avatar: 'TR' }],
  storageRecoveryRequired: false,
  storageRecoveryAccountId: '',
  storageReadWarningShown: false
};
const scalarLoad = extractMethod(
  '      loadAccount(accId) {',
  '\n      saveCurrent()',
  'loadAccount',
  {
    localStorage: {
      getItem(key) { return scalarStore.has(key) ? scalarStore.get(key) : null; },
      setItem(key, value) { scalarStore.set(key, value); }
    },
    ui: { toast() {} }
  }
);
assert.equal(scalarLoad.call(scalarManager, 'acc_scalar'), false,
  'valid JSON that is not an account object must also enter recovery mode');
assert.equal(scalarStore.get(scalarKey), 'null',
  'a scalar JSON value must not be silently replaced');

const incompleteKey = 'pokepokedx_pocket20_acc_v2_acc_incomplete';
const incompleteRaw = '{"name":"Trainer"}';
const incompleteStore = new Map([[incompleteKey, incompleteRaw]]);
const incompleteManager = {
  ...damagedManager,
  currentId: 'acc_incomplete',
  index: [{ id: 'acc_incomplete', name: 'Trainer', avatar: 'TR' }],
  storageRecoveryRequired: false,
  storageRecoveryAccountId: '',
  storageReadWarningShown: false
};
const incompleteLoad = extractMethod(
  '      loadAccount(accId) {',
  '\n      saveCurrent()',
  'loadAccount',
  {
    localStorage: {
      getItem(key) { return incompleteStore.has(key) ? incompleteStore.get(key) : null; },
      setItem(key, value) { incompleteStore.set(key, value); }
    },
    ui: { toast() {} }
  }
);
assert.equal(incompleteLoad.call(incompleteManager, 'acc_incomplete'), false,
  'a parseable object without collection/decks must be treated as an incomplete save');
assert.equal(incompleteStore.get(incompleteKey), incompleteRaw,
  'an incomplete but parseable record must not be overwritten by defaults');

let savedValue = null;
let refreshCount = 0;
const saveCurrent = extractMethod(
  '      saveCurrent() {',
  '\n      getActiveDeck()',
  'saveCurrent',
  { localStorage: { setItem(key, value) { savedValue = { key, value }; } } }
);
const healthyManager = {
  data: { id: 'acc_default', name: 'Trainer', avatar: 'TR', password: '', hourglass: 240 },
  currentId: 'acc_default',
  DATA_PREFIX: 'pokepokedx_pocket20_acc_v2_',
  index: [{ id: 'acc_default', name: 'Old name', avatar: 'TR', hasPass: false }],
  storageRecoveryRequired: false,
  storageRecoveryAccountId: '',
  storageReadWarningShown: false,
  storageWriteWarningShown: false,
  saveIndex() { return true; },
  reportStorageFailure() { throw new Error('unexpected storage failure'); },
  refreshUI() { refreshCount++; }
};
assert.equal(saveCurrent.call(healthyManager), true, 'a healthy storage write should succeed');
assert.equal(savedValue.key, corruptKey);
assert.deepEqual(JSON.parse(savedValue.value), healthyManager.data);
assert.equal(healthyManager.index[0].name, 'Trainer');
assert.equal(refreshCount, 1);

let blockedWrites = 0;
const recoveryManager = {
  ...healthyManager,
  storageRecoveryRequired: true,
  storageRecoveryAccountId: 'acc_default'
};
const protectedSave = extractMethod(
  '      saveCurrent() {',
  '\n      getActiveDeck()',
  'saveCurrent',
  {
    localStorage: { setItem() { blockedWrites++; } },
    ui: { toast() {} }
  }
);
assert.equal(protectedSave.call(recoveryManager), false,
  'saveCurrent must refuse to overwrite a corrupt account before it is restored');
assert.equal(blockedWrites, 0, 'no localStorage write may occur during recovery lock');

const quotaNotices = [];
const quotaSave = extractMethod(
  '      saveCurrent() {',
  '\n      getActiveDeck()',
  'saveCurrent',
  {
    localStorage: {
      setItem() {
        const error = new Error('quota exceeded');
        error.name = 'QuotaExceededError';
        throw error;
      }
    },
    ui: { toast(message) { quotaNotices.push(message); } }
  }
);
const quotaManager = {
  ...healthyManager,
  storageWriteWarningShown: false,
  reportStorageFailure: extractMethod(
    '      reportStorageFailure(context, error) {',
    '\n\n      saveIndex()',
    'reportStorageFailure',
    {
      localStorage: { setItem() {} },
      ui: { toast(message) { quotaNotices.push(message); } },
      console: { error() {} }
    }
  )
};
assert.equal(quotaSave.call(quotaManager), false, 'a quota error must be reported as a failed save');
assert.equal(quotaNotices.length, 1, 'the user must receive a visible storage warning');
assert.equal(refreshCount, 2, 'the UI remains refreshed even when storage is full');

let exportedBlob = null;
let downloadClicked = false;
const anchor = { click() { downloadClicked = true; } };
const exportJson = extractMethod(
  '      exportJson() {',
  '\n      importJson(e)',
  'exportJson',
  {
    Blob: class TestBlob {
      constructor(parts, options) { exportedBlob = { parts, options }; }
    },
    URL: { createObjectURL() { return 'blob:backup'; }, revokeObjectURL() {} },
    document: { createElement() { return anchor; } },
    ui: { toast() {} }
  }
);
const exportManager = {
  data: { id: 'acc_default', name: 'Trainer', password: '1234', collection: { card: 2 }, decks: [] },
  currentId: 'acc_default',
  storageRecoveryRequired: false,
  storageRecoveryAccountId: ''
};
assert.equal(exportJson.call(exportManager), true, 'a healthy account should be exportable');
assert.equal(downloadClicked, true);
const backup = JSON.parse(exportedBlob.parts[0]);
assert.equal(backup.format, 'pokepokedx-single-account-backup');
assert.equal(backup.schemaVersion, 1);
assert.equal(backup.data.password, '', 'new backups must not disclose the local account PIN');
assert.deepEqual(backup.data.collection, { card: 2 });

downloadClicked = false;
assert.equal(exportJson.call({
  ...exportManager,
  storageRecoveryRequired: true,
  storageRecoveryAccountId: 'acc_default'
}), false, 'a corrupt-save fallback must not be exported as if it were real data');
assert.equal(downloadClicked, false);

assert.match(html, /parsed\.format === 'pokepokedx-single-account-backup'/,
  'restore must accept the versioned backup envelope');
assert.match(html, /imp\.password = ''/,
  'restoring a legacy or versioned backup must clear the local PIN');
assert.match(html, /invalid_backup_data/,
  'restore must reject a backup without a collection object and decks array before writing it');
assert.match(html, /backup_write_verification_failed/,
  'restore must verify that the written backup can be read back');

console.log('Account storage recovery, write failure, and safe JSON backup regression checks passed.');
