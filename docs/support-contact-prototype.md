# ポケポケDX お問い合わせ機能

## 現在の実装状態

### ユーザー画面

- `/support/` にお問い合わせ画面を配置
- `/support/admin/` に管理者コンソールを配置（管理者JWTが必要）
- 専属サポートAI名：`三年間補欠でした`
- ユーザー提供アイコンを `assets/support-ai-avatar.jpg.b64` に保存
- お問い合わせ種類：不具合報告・改善要望・質問・その他
- 詳細カテゴリのキーワード仮分類
- 問い合わせ履歴、会話表示、追加メッセージ
- 最初に送信した問い合わせ本文は編集不可
- 添付はJPEG・PNG・WebPのみ、1枚450KB以下
- `window.PDX_SUPPORT_AUTH.getAccessToken()` が提供されればサーバーAPIを利用し、未提供なら試作のローカル保存モードとなる
- 静的Pages HTMLのランタイムパッチで、ヘッダーとホーム画面に `/support/` へのリンクを追加
- ローカル保存モードの問い合わせはこのブラウザにしか保存されず、運営には届かないことをUIに表示する

### サーバーAPI・データベース

Cloudflare Pages Functions に次のAPIを用意した。

| Method | Path | 用途 |
|---|---|---|
| GET / POST | `/api/support/tickets` | 自分の問い合わせ一覧・新規作成 |
| GET | `/api/support/tickets/:ticketId` | 自分の問い合わせ詳細・会話 |
| POST | `/api/support/tickets/:ticketId/messages` | 追加メッセージ |
| GET | `/api/support/admin/tickets` | 管理者用一覧 |
| GET / PATCH | `/api/support/admin/tickets/:ticketId` | 管理者用詳細・対応状況変更 |
| POST | `/api/support/admin/tickets/:ticketId/messages` | 管理者返信 |

- D1 binding名：`SUPPORT_DB`
- スキーマ：`migrations/0001_support.sql`
- APIルーティング：`_routes.json` の `/api/support/*`

### AI返信・管理者への引き継ぎ

- AI helper：`functions/_shared/support-ai.mjs`
- 知識データ：`functions/_shared/support-knowledge.mjs`
- モデル：`@cf/meta/llama-3.3-70b-instruct-fp8-fast`
- AI処理を許可する環境変数：`SUPPORT_AI_ENABLED=true` と `SUPPORT_AI_FREE_TIER_ONLY=true` の両方が必須
- アプリ側の日次上限：UTC日付ごとに最大5回。上限到達またはD1制限管理エラー時はAIを呼び出さず管理者確認へ引き継ぐ
- 入力会話は最大1,200文字、出力は最大120トークンに制限する
- モデルの24,000トークンのコンテキスト全体を入力に使うと仮定した保守的な概算でも、5回/日は約3,323 Neurons以内（実際の入力は1,200文字以内なので通常はさらに少ない）。ただし、同じCloudflareアカウント内の別Workers AI利用も10,000 Neurons/日の無料枠を共有するため、残量が足りない場合はFreeプラン側で失敗する
- この上限は無料枠内に収めるための追加ガードであり、CloudflareアカウントをFreeプランに変更するものではない。FreeプランであることをDashboardで確認し、有料プランではAIを有効化しないこと
- AI binding名：`AI`
- AI回答はJSON Schema形式を要求し、サーバー側でも構造を再検証する
- AI利用設定がない場合、モデルエラー、形式不正、知識にない質問の場合は管理者確認待ちにする
- 不具合報告・改善要望・画像添付・アカウント問題・カード個別効果・レイド固有の内容・その他未確認の内容は自動回答せず管理者に引き継ぐ
- 現在の自動回答許可対象は、確認済みの基本FAQ（デッキ枚数、同名カード上限、たねポケモン要件、エネルギータイプ数、デッキスロット、対戦ポイント、対戦モード、エネルギー発生）に限定
- 既知の不具合・修正履歴・メンテナンス情報、3,882枚のカード公式効果を網羅した検索データは未接続。これらを回答できるとAIに案内させない

### 安全設計

- APIはブラウザのプロフィールIDを本人確認として使わない
- `Authorization: Bearer <JWT>` をサーバー側で検証する
- JWTはHS256、環境変数 `SUPPORT_SESSION_SECRET`（32バイト以上）で署名検証する
- issuer：`pokepoke-dx-site`、audience：`pokepoke-dx-support`
- `sub` はサーバー側で検証したユーザーIDでなければならない
- 管理者APIは `role: "admin"` のトークンのみ許可する
- POST/PATCHは同一Originを要求する
- 問い合わせ作成はユーザーごとに10件/時、追加メッセージは30件/時に制限する
- 添付画像はMIMEとJPEG/PNG/WebPのファイルシグネチャを照合する
- 送信済み本文の編集・削除APIは受け付けない
- D1または認証が未設定なら503を返し、受付成功を装わない

## Cloudflare Pagesでの設定

本番接続には以下の設定が必要。設定前に本番窓口として案内しないこと。

### 1. D1

Cloudflare Dashboard → Workers & Pages → `pokepoke-dx-site` → Settings → Bindings → Add → D1 database binding。

- Variable name：`SUPPORT_DB`
- Database：お問い合わせ用のD1データベース

マイグレーションを適用する。

```sh
npx wrangler d1 migrations apply <DATABASE_NAME> --remote
```

### 2. Workers AI（AI自動返信を使う場合のみ）

Cloudflare Dashboard → Workers & Pages → `pokepoke-dx-site` → Settings → 対象環境 → Bindings → Add → Workers AI。

- Variable name：`AI`

その後、FreeプランであることをDashboardで確認できた場合に限り、Variables and Secrets に次の2つを両方追加する。

- Variable：`SUPPORT_AI_ENABLED` / Value：`true`
- Variable：`SUPPORT_AI_FREE_TIER_ONLY` / Value：`true`

**Workers Freeプランであることを確認できない場合は、どちらも設定しないでください。Workers Paidへアップグレードしないでください。** Workers Paidは最低月額5米ドルの基本料金があり、Workers AIの1日10,000 Neurons無料割当が付いていても、アカウント全体が無料になるわけではありません。Paidプランでは無料割当を超えたAI利用分も課金対象です。このサイトのコード設定だけでアカウントの契約プランや、同じアカウント内の他のWorkers AI利用量を判定・停止することはできません。初期状態はAI無効です。

### 3. JWT署名シークレット

Pages の Production と Preview の対象環境それぞれに Secret `SUPPORT_SESSION_SECRET` を設定する。32バイト以上のランダムな秘密値を使い、ソースコードやブラウザへ公開しない。

### 4. サーバー認証の統合（未完了・必須）

現行ポケポケDXのアカウントは `localStorage` 保存の端末内プロフィールであり、サーバー認証ではない。プロフィールID、表示名、PINをそのままJWTの `sub` や `role` に流用してはいけない。

信頼できるサーバーログイン機能が、少なくとも次のclaimを含むJWTを発行する必要がある。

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

管理者にはサーバー側で検証した管理者資格に基づいて `role: "admin"` を付与する。利用者の入力やlocalStorage値でroleを決めてはならない。認証プロバイダーは `window.PDX_SUPPORT_AUTH.getAccessToken()` を提供し、JWTをlocalStorageに保存しない。

## 本番化前に残る作業

- サーバー側ログイン／セッション発行の実装と既存ローカルプロフィールとの移行方針
- ユーザー画面と管理者画面で認証プロバイダーを接続
- Cloudflare D1 binding・migration・JWT secretの本番設定
- CloudflareアカウントがWorkers Freeプランであることの確認（未確認ならAIを無効のまま維持）
- ヘッダーの未読返信数バッジは認証プロバイダー接続後に表示される。通知一覧・トースト通知は未実装
- 過去の問い合わせに対する運営返信通知のフロント連携
- カード公式テキスト・効果、既知の不具合、修正履歴、メンテナンス情報の検証済み検索データ
- AIの誤回答率を測る評価データと定期テスト
- 画像をD1からR2等へ分離する運用、保存期限、削除請求、監査ログ、添付画像の安全対策
- ユーザー・管理者の実ブラウザE2Eテスト

## 回帰テスト

`tests/support-api-regression.js` でJWT署名・期限・audience・role、Origin、サイズ上限、画像形式とシグネチャ、カテゴリ分類、AI引き継ぎ判定、AI応答JSONの検証を確認する。
