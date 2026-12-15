const PATCH_MARKER = "/* account storage protection v1 */";

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const duplicate = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : duplicate < 0 ? 1 : 2;
  if (count !== 1) throw new Error("Expected one " + label + " anchor; found " + count + ".");
  return source.slice(0, first) + replacement + source.slice(first + needle.length);
}

export function patchAccountStorageProtection(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes(PATCH_MARKER)) return html;
  let patched = html;

  patched = replaceExactlyOnce(
    patched,
    "      DATA_PREFIX: 'pokepokedx_pocket20_acc_v2_',\n      currentId: 'acc_default', index: [], data: null,",
    "      DATA_PREFIX: 'pokepokedx_pocket20_acc_v2_',\n" +
      "      storageRecoveryRequired: false, storageRecoveryAccountId: '',\n" +
      "      storageReadWarningShown: false, storageWriteWarningShown: false,\n" +
      "      currentId: 'acc_default', index: [], data: null,",
    "account storage recovery state"
  );

  patched = replaceExactlyOnce(
    patched,
    "        const raw = localStorage.getItem(this.DATA_PREFIX + accId);\n" +
      "        if (raw) {\n" +
      "          const t = JSON.parse(raw);\n" +
      "          if (t.password && (document.getElementById(`pin_${accId}`)?.value || '') !== t.password) { ui.toast('PINが一致しません'); return; }\n" +
      "        }",
    "        let t = null;\n" +
      "        try {\n" +
      "          const raw = localStorage.getItem(this.DATA_PREFIX + accId);\n" +
      "          if (raw) t = JSON.parse(raw);\n" +
      "        } catch (error) {\n" +
      "          console.error('[account storage] account switch preflight could not read saved data', error);\n" +
      "        }\n" +
      "        if (t && typeof t === 'object' && !Array.isArray(t) && t.password &&\n" +
      "            (document.getElementById(`pin_${accId}`)?.value || '') !== t.password) {\n" +
      "          ui.toast('PINが一致しません');\n" +
      "          return;\n" +
      "        }",
    "safe account-switch preflight"
  );

  patched = replaceExactlyOnce(
    patched,
    "      saveIndex() { try { localStorage.setItem(this.IDX_KEY, JSON.stringify({ currentId: this.currentId, accounts: this.index })); } catch (e) {} },",
    "      reportStorageFailure(context, error) {\n" +
      "        console.error('[account storage] ' + context, error);\n" +
      "        if (!this.storageWriteWarningShown) {\n" +
      "          this.storageWriteWarningShown = true;\n" +
      "          ui.toast(context + 'を保存できませんでした。ページを閉じず、アカウント画面からJSONを書き出してください。');\n" +
      "        }\n" +
      "        return false;\n" +
      "      },\n\n" +
      "      saveIndex() {\n" +
      "        try {\n" +
      "          localStorage.setItem(this.IDX_KEY, JSON.stringify({ currentId: this.currentId, accounts: this.index }));\n" +
      "          return true;\n" +
      "        } catch (error) { return this.reportStorageFailure('アカウント一覧', error); }\n" +
      "      },",
    "account index save handler"
  );

  patched = replaceExactlyOnce(
    patched,
    "        let loaded = null;\n" +
      "        try { const r = localStorage.getItem(this.DATA_PREFIX + accId); if (r) loaded = JSON.parse(r); } catch (e) {}\n" +
      "        const meta = this.index.find(a => a.id === accId) || { name: 'トレーナー', avatar: 'TR' };",
    "        let loaded = null;\n" +
      "        let raw = null;\n" +
      "        let readFailed = false;\n" +
      "        try {\n" +
      "          raw = localStorage.getItem(this.DATA_PREFIX + accId);\n" +
      "          if (raw) loaded = JSON.parse(raw);\n" +
      "        } catch (error) {\n" +
      "          readFailed = true;\n" +
      "          console.error('[account storage] account data could not be read', error);\n" +
      "        }\n" +
      "        if (!readFailed && raw !== null && (!loaded || typeof loaded !== 'object' || Array.isArray(loaded) || !loaded.collection || typeof loaded.collection !== 'object' || Array.isArray(loaded.collection) || !Array.isArray(loaded.decks))) readFailed = true;\n" +
      "        const meta = this.index.find(a => a.id === accId) || { name: 'トレーナー', avatar: 'TR' };\n" +
      "        if (readFailed) {\n" +
      "          this.storageRecoveryRequired = true;\n" +
      "          this.storageRecoveryAccountId = accId;\n" +
      "          this.data = this.createDefault(accId, meta.name, meta.avatar, '');\n" +
      "          if (!this.storageReadWarningShown) {\n" +
      "            this.storageReadWarningShown = true;\n" +
      "            ui.toast('保存データを読み込めません。元データは上書きしていません。JSONバックアップを復元してください。');\n" +
      "          }\n" +
      "          this.refreshUI();\n" +
      "          return false;\n" +
      "        }\n" +
      "        this.storageRecoveryRequired = false;\n" +
      "        this.storageRecoveryAccountId = '';\n" +
      "        this.storageReadWarningShown = false;",
    "corrupt account data recovery guard"
  );

  // Account switching performs a PIN preflight before loadAccount. Corrupt JSON
  // must be allowed through to the protected loader instead of throwing here.
  const switchStart = patched.indexOf("      trySwitch(accId) {");
  const switchEnd = patched.indexOf("\n      createAccount()", switchStart);
  if (switchStart < 0 || switchEnd < 0) throw new Error("Could not locate account switch method.");
  let switchMethod = patched.slice(switchStart, switchEnd);
  switchMethod = replaceExactlyOnce(
    switchMethod,
    "        const raw = localStorage.getItem(this.DATA_PREFIX + accId);",
    "        let raw = null;\n" +
      "        try { raw = localStorage.getItem(this.DATA_PREFIX + accId); }\n" +
      "        catch (error) { console.error('[account storage] account switch preflight read failed', error); }",
    "account switch storage read"
  );
  switchMethod = replaceExactlyOnce(
    switchMethod,
    "          const t = JSON.parse(raw);",
    "          let t = null;\n" +
      "          try { t = JSON.parse(raw); }\n" +
      "          catch (error) { console.error('[account storage] account switch JSON is damaged; entering recovery', error); }",
    "account switch JSON parsing"
  );
  switchMethod = replaceExactlyOnce(
    switchMethod,
    "          if (t.password && ",
    "          if (t && typeof t === 'object' && !Array.isArray(t) && t.password && ",
    "account switch PIN guard"
  );
  patched = patched.slice(0, switchStart) + switchMethod + patched.slice(switchEnd);

  const saveCurrentBeforeCache = String.raw`      saveCurrent() {
        if (!this.data) return;
        try { localStorage.setItem(this.DATA_PREFIX + this.currentId, JSON.stringify(this.data)); } catch (e) {}
        const item = this.index.find(a => a.id === this.currentId);
        if (item) { item.name = this.data.name; item.avatar = this.data.avatar; item.hasPass = !!this.data.password; this.saveIndex(); }
        this.refreshUI();
      },`;
  const saveCurrentAfterCache = String.raw`      saveCurrent() {
        if (!this.data) return;
        this.collectionRevision = (this.collectionRevision || 0) + 1;
        try { localStorage.setItem(this.DATA_PREFIX + this.currentId, JSON.stringify(this.data)); } catch (e) {}
        const item = this.index.find(a => a.id === this.currentId);
        if (item) { item.name = this.data.name; item.avatar = this.data.avatar; item.hasPass = !!this.data.password; this.saveIndex(); }
        this.refreshUI();
      },`;
  const hasSaveCurrentBeforeCache = patched.includes(saveCurrentBeforeCache);
  const hasSaveCurrentAfterCache = patched.includes(saveCurrentAfterCache);
  if (hasSaveCurrentBeforeCache === hasSaveCurrentAfterCache) {
    throw new Error("Expected exactly one supported account save handler variant.");
  }
  const saveCurrentAnchor = hasSaveCurrentAfterCache ? saveCurrentAfterCache : saveCurrentBeforeCache;
  const saveCurrentReplacement = String.raw`      saveCurrent() {
        if (!this.data) return false;
        if (this.storageRecoveryRequired && this.storageRecoveryAccountId === this.currentId) {
          if (!this.storageReadWarningShown) {
            this.storageReadWarningShown = true;
            ui.toast('破損した保存データを保護中です。バックアップを復元するまで上書き保存を停止しています。');
          }
          return false;
        }
        this.collectionRevision = (this.collectionRevision || 0) + 1;
        try {
          localStorage.setItem(this.DATA_PREFIX + this.currentId, JSON.stringify(this.data));
        } catch (error) {
          this.reportStorageFailure('ゲームデータ', error);
          this.refreshUI();
          return false;
        }
        this.storageWriteWarningShown = false;
        const item = this.index.find(a => a.id === this.currentId);
        let indexSaved = true;
        if (item) {
          item.name = this.data.name;
          item.avatar = this.data.avatar;
          item.hasPass = !!this.data.password;
          indexSaved = this.saveIndex();
        }
        this.refreshUI();
        return indexSaved;
      },`;
  patched = replaceExactlyOnce(patched, saveCurrentAnchor, saveCurrentReplacement, "account data save handler");

  patched = replaceExactlyOnce(
    patched,
    "      exportJson() {\n" +
      "        const blob = new Blob([JSON.stringify(this.data, null, 2)], { type: 'application/json' });\n" +
      "        const url = URL.createObjectURL(blob);\n" +
      "        const a = document.createElement('a'); a.href = url; a.download = `pokepokedx_pocket_${this.data.name}.json`; a.click();\n" +
      "        URL.revokeObjectURL(url);\n" +
      "      },",
    "      exportJson() {\n" +
      "        if (this.storageRecoveryRequired && this.storageRecoveryAccountId === this.currentId) {\n" +
      "          ui.toast('保存データを読み込めないため、初期データの書き出しを停止しました。');\n" +
      "          return false;\n" +
      "        }\n" +
      "        const backup = {\n" +
      "          format: 'pokepokedx-single-account-backup',\n" +
      "          schemaVersion: 1,\n" +
      "          exportedAt: new Date().toISOString(),\n" +
      "          data: { ...this.data, password: '' }\n" +
      "        };\n" +
      "        const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });\n" +
      "        const url = URL.createObjectURL(blob);\n" +
      "        const a = document.createElement('a'); a.href = url; a.download = `pokepokedx_pocket_${this.data.name}.json`; a.click();\n" +
      "        URL.revokeObjectURL(url);\n" +
      "        ui.toast('JSONバックアップを書き出しました。安全のためアカウントPINは含めていません。');\n" +
      "        return true;\n" +
      "      },",
    "versioned single-account backup export"
  );

  patched = replaceExactlyOnce(
    patched,
    "            const imp = JSON.parse(ev.target.result);",
    "            const parsed = JSON.parse(ev.target.result);\n" +
      "            let imp;\n" +
      "            if (parsed && parsed.format === 'pokepokedx-single-account-backup') {\n" +
      "              if (parsed.schemaVersion !== 1 || !parsed.data || typeof parsed.data !== 'object' || Array.isArray(parsed.data)) throw new Error('unsupported_backup');\n" +
      "              imp = parsed.data;\n" +
      "            } else {\n" +
      "              if (parsed && parsed.format) throw new Error('unsupported_backup');\n" +
      "              imp = parsed;\n" +
      "            }",
    "versioned and legacy backup import"
  );

  patched = replaceExactlyOnce(
    patched,
    "            imp.id = this.currentId;\n" +
      "            localStorage.setItem(this.DATA_PREFIX + this.currentId, JSON.stringify(imp));\n" +
      "            this.loadAccount(this.currentId); this.openModal();\n" +
      "            ui.toast('セーブデータを復元しました！');",
    "            imp.id = this.currentId;\n" +
      "            imp.password = '';\n" +
      "            const serializedImport = JSON.stringify(imp);\n" +
      "            localStorage.setItem(this.DATA_PREFIX + this.currentId, serializedImport);\n" +
      "            if (localStorage.getItem(this.DATA_PREFIX + this.currentId) !== serializedImport) throw new Error('backup_write_verification_failed');\n" +
      "            this.loadAccount(this.currentId); this.openModal();\n" +
      "            ui.toast('セーブデータを復元しました。安全のためPINは未設定に戻しました。');",
    "validated backup restore and write verification"
  );

  patched = replaceExactlyOnce(
    patched,
    "          } catch (err) { ui.toast('無効なJSONファイルです'); }",
    "          } catch (err) {\n" +
      "            console.error('[account storage] backup restore failed', err);\n" +
      "            if (err && (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED')) {\n" +
      "              ui.toast('保存容量が足りないため復元できません。既存の保存データは変更していません。');\n" +
      "            } else {\n" +
      "              ui.toast('バックアップを復元できませんでした。JSONの形式を確認してください。');\n" +
      "            }\n" +
      "          }",
    "backup restore error reporting"
  );

  patched += "\n" + PATCH_MARKER + "\n";
  return patched;
}

export { PATCH_MARKER };
