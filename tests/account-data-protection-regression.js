'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

(async () => {
  const {
    buildAccountBackupPayload,
    validateAccountBackupPayload,
    validateLegacyProfileImport,
    patchAccountDataProtection
  } = await import('../functions/account-data-protection.mjs');

  const makeProfile = (id, name, password) => ({
    id,
    name,
    avatar: 'TR',
    password,
    hourglass: 320,
    packPoints: 15,
    packPointsByExpansion: { a4: 7 },
    rating: 1000,
    wins: 2,
    losses: 1,
    streak: 1,
    collection: { 'A4-001': 2, custom_matsumoto_hitotoshii: 1 },
    decks: [{ name: 'テストデッキ', energies: ['Fire'], cards: ['A4-001'] }],
    secretCodesRedeemed: ['TESTCODE']
  });

  const main = makeProfile('acc_default', 'メイン', '1234');
  const secondary = makeProfile('acc_secondary', 'サブ', '5678');
  const index = [
    { id: 'acc_default', name: 'メイン', avatar: 'TR', hasPass: true },
    { id: 'acc_secondary', name: 'サブ', avatar: 'ACE', hasPass: true }
  ];
  const payload = buildAccountBackupPayload(
    index,
    'acc_default',
    main,
    id => id === 'acc_secondary' ? JSON.stringify(secondary) : null,
    '2026-12-15T00:00:00.000Z'
  );

  assert.equal(payload.format, 'pokepokedx-account-backup');
  assert.equal(payload.version, 1);
  assert.equal(payload.currentId, 'acc_default');
  assert.equal(payload.accounts.length, 2, 'every local profile must be included');
  assert.equal(payload.accounts[0].data.password, '', 'the local PIN must not be included in a new backup');
  assert.equal(payload.accounts[1].data.password, '', 'secondary profile PINs must also be omitted');
  assert.equal(payload.accounts[0].data.collection['A4-001'], 2);
  assert.equal(payload.accounts[1].data.decks[0].name, 'テストデッキ');
  assert.deepEqual(validateAccountBackupPayload(payload), { ok: true });
  assert.deepEqual(validateLegacyProfileImport(main), { ok: true });

  assert.equal(validateAccountBackupPayload({ ...payload, version: 2 }).ok, false,
    'unsupported backup versions must be rejected');
  assert.equal(validateAccountBackupPayload({ ...payload, currentId: 'missing' }).code,
    'invalid_backup_current_account', 'the active profile reference must exist in the backup');
  assert.equal(validateAccountBackupPayload({
    ...payload,
    accounts: [payload.accounts[0], { ...payload.accounts[1], id: payload.accounts[0].id }]
  }).code, 'invalid_backup_account', 'duplicate profile IDs must be rejected');

  const invalidCount = JSON.parse(JSON.stringify(payload));
  invalidCount.accounts[0].data.collection['A4-001'] = 1000;
  assert.equal(validateAccountBackupPayload(invalidCount).code, 'invalid_collection',
    'collection counts outside the game limit must be rejected');

  const invalidPrototypeKey = JSON.parse(JSON.stringify(payload));
  invalidPrototypeKey.accounts[0].data.collection.__proto__ = 1;
  Object.defineProperty(invalidPrototypeKey.accounts[0].data.collection, '__proto__', {
    value: 1, enumerable: true, configurable: true
  });
  assert.equal(validateAccountBackupPayload(invalidPrototypeKey).code, 'invalid_collection',
    'prototype-related collection keys must be rejected');

  const invalidDeck = JSON.parse(JSON.stringify(payload));
  invalidDeck.accounts[0].data.decks[0].cards = [null];
  assert.equal(validateAccountBackupPayload(invalidDeck).code, 'invalid_decks',
    'malformed deck entries must be rejected');

  assert.throws(
    () => buildAccountBackupPayload(index, 'acc_default', main, () => null),
    /backup_profile_missing/,
    'a backup must stop rather than silently omit an unreadable non-active profile'
  );

  const html = fs.readFileSync('index.html', 'utf8');
  const patched = patchAccountDataProtection(html);
  assert.notEqual(patched, html, 'the account data protection patch must modify the application');
  assert.equal(patchAccountDataProtection(patched), patched, 'the patch must be idempotent');
  assert.match(patched, /account-data-protection/,
    'the generated application must contain the account-protection marker');
  assert.match(patched, /全アカウント一括バックアップ/,
    'the account screen must expose the all-profile backup action');
  assert.match(patched, /バックアップから復元（追加）/,
    'the account screen must describe non-destructive backup restoration');
  assert.match(patched, /exportAllJson\(\)/,
    'the production account manager must implement all-profile backup export');
  assert.match(patched, /buildAccountBackupPayload\(this\.index, this\.currentId, this\.data/,
    'export must collect the active and non-active local profiles');
  assert.match(patched, /PINは含まれていません/,
    'the user must be told that local PINs are excluded from the new backup');
  assert.match(patched, /現在のプロフィールは上書きされません/,
    'the restore confirmation must explain that existing profiles are preserved');
  assert.match(patched, /localStorage\.removeItem\(key\)/,
    'a failed multi-profile restore must roll back profiles written before the failure');
  assert.match(patched, /保存に失敗しました。ブラウザの保存容量を確認し/,
    'failed localStorage writes must be visible to the user');
  assert.match(patched, /validateLegacyProfileImport\(imported\)/,
    'existing single-profile JSON backups must remain restorable');
  assert.match(patched, /MAX_BACKUP_BYTES = 20971520/,
    'imports must enforce a finite file-size limit');

  const scripts = [...patched.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  const inlineScripts = scripts.filter(([, attributes, body]) => !/\bsrc\s*=/.test(attributes) && body.trim());
  assert.equal(inlineScripts.length, 1, 'the application should retain one inline runtime script');
  for (let index = 0; index < inlineScripts.length; index++) {
    const [, attributes, body] = inlineScripts[index];
    const type = attributes.match(/\btype\s*=\s*["']([^"']+)["']/i)?.[1] || 'text/javascript';
    assert.match(type, /javascript|ecmascript|module/i);
    assert.doesNotThrow(
      () => new vm.Script(body, { filename: 'account-data-protection-inline-script.js' }),
      'the patched production inline JavaScript must remain syntactically valid'
    );
  }

  console.log('All-account backup and restore protection regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
