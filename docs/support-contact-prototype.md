# ポケポケDX お問い合わせ機能

## 現在の実装状態

### ユーザー画面

- `/support/` に問い合わせ画面の試作を配置
- `/support/admin/` に管理者コンソールを配置（API連携には管理者JWTが必要）
- 専属サポートAI名：`三年間補欠でした`
- ユーザー提供アイコンを `assets/support-ai-avatar.jpg.b64` に保存し、表示時にJPEGとして読み込む
- 問い合わせ種類：不具合報告・改善要望・質問・その他
- キーワードによる詳細カテゴリの仮分類
- 問い合わせ履歴、会話表示、追加メッセージ
- 最初に送信した本文は編集不可
- 画像添付はJPEG・PNG・WebPのみ、1枚450KB以下
- 現在の試作画面は `localStorage` 保存で、問い合わせデータは端末外へ送信しない

### サーバーAPI基盤

Cloudflare Pages Functions の以下のAPIを追加した。

| Method | Path | 用途 |
|---|---|---|
| GET / POST | `/api/support/tickets` | 自分の問い合わせ一覧・新規作成 |
| GET | `/api/support/tickets/:ticketId` | 自分の問い合わせ詳細・会話 |
| POST | `/api/support/tickets/:ticketId/messages` | 追加メッセージ |
| GET | `/api/support/admin/tickets` | 管理者用一覧 |
| GET / PATCH | `/api/support/admin/tickets/:ticketId` | 管理者用詳細・対応状況変更 |
| POST | `/api/support/admin/tickets/:ticketId/messages` | 管理者返信 |

`_routes.json` の Functions 対象に `/api/support/*` を追加した。

### 安全設計

- APIはブラウザプロフィールIDを本人確認に使わない。
- `Authorization: Bearer <JWT>` の署名・issuer・audience・期限・roleをサーバー側で検証する。
- JWTはHS256で署名し、環境変数 `SUPPORT_SESSION_SECRET`（32バイト以上）で検証する。
- issuerは `pokepoke-dx-site`、audienceは `pokepoke-dx-support`。
- subject（`sub`）をサーバー側のユーザーIDとして使う。
- 管理者APIは `role: "admin"` のトークンのみ許可する。
- POST/PATCHは同一Originを要求する。
- 問い合わせ作成・メッセージ送信はユーザーごとにレート制限する。
- 添付画像はJPEG・PNG・WebPを許可し、MIMEだけでなくファイルシグネチャも確認する。
- API認証・D1バインディングが未設定なら503を返し、受付成功を装わない。
- 送信済み問い合わせの編集・削除APIは受け付けない。

## 本番接続に必要なCloudflare設定

### 1. D1データベース

Cloudflare Dashboard の Pages プロジェクト `pokepoke-dx-site` で、Settings → Bindings → Add → D1 database bindings からD1 Database bindingを追加する。Variable nameは `SUPPORT_DB` とする。設定後にPagesプロジェクトを再デプロイする。

- Variable name / Binding name：`SUPPORT_DB`
- Database：問い合わせ用のD1データベース

マイグレーションを適用する。

```sh
npx wrangler d1 migrations apply <DATABASE_NAME> --remote
```

スキーマ：`migrations/0001_support.sql`

### 2. JWT署名シークレット

Pages の Production と Preview の必要な環境それぞれに、Secret `SUPPORT_SESSION_SECRET` を登録する。値は32バイト以上の十分にランダムな秘密値とし、ソースコードやブラウザに含めない。

### 3. ログインとの統合（未完了・必須）

現行ポケポケDXの「アカウント」は `localStorage` に保存されたローカルプロフィールであり、サーバー認証ではない。現在のアカウントIDやPINをそのままJWTの `sub` に流用してはならない。

信頼できるサーバー側ログイン機能が、少なくとも次のclaimを持つJWTを発行する必要がある。

```json
{
  "iss": "pokepoke-dx-site",
  "aud": "pokepoke-dx-support",
  "sub": "<server-verified-user-id>",
  "role": "user",
  "iat": 0,
  "exp": 0
}
```

管理者には `role: "admin"` を発行する。ユーザーが送信した任意の値やlocalStorageの値からroleを決めてはならない。JWT発行元とPages Functionsは同じHS256シークレットを安全に共有するか、別途公開鍵方式の検証へ変更する必要がある。

ログイン機能との統合が完了するまで、サーバーAPIは未接続のままとし、サーバーAPIをユーザー向け本番窓口として案内しないこと。画面には `window.PDX_SUPPORT_AUTH.getAccessToken()` を提供する認証連携が必要。トークンをlocalStorageへ保存する実装にはしない。

## まだ未実装の本番機能

- `/support/` 画面とJWT/APIの接続
- `/support/admin/` の管理者コンソールとJWTプロバイダーの接続
- 実ログイン・サーバーセッション発行
- AI回答生成サービスと知識データ検索
- AIが対応困難と判断した場合の管理者引き継ぎワーカー
- 管理者専用のWeb管理画面
- サイト内通知・未読通知のフロントエンド連携
- 画像をD1からR2等へ分離する運用（現在はD1にdata URLを保存）
- 保存期間・削除請求・監査ログ・添付画像のマルウェア対策
- 実ブラウザを使ったユーザー・管理者フローのE2Eテスト

新規問い合わせはAPI上では `awaiting_ai` として保存される。AI処理ワーカーはまだ接続されていないため、自動回答済みとは扱わない。AI未接続の状態で本番に公開しないこと。

## 回帰テスト

`tests/support-api-regression.js` はJWT署名検証、期限、role、audience、Origin、サイズ上限、画像形式・シグネチャ、カテゴリ分類を確認する。
