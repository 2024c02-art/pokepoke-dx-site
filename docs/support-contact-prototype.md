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
- サポート専用アカウントでログインし、サーバーAPIを利用する（ゲーム本体のローカルプロフィールとは別アカウント）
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
- スキーマ：`migrations/0001_support.sql`（問い合わせ）と `migrations/0002_support_auth.sql`（認証ユーザー／セッション）
- APIルーティング：`_routes.json` の `/api/support/*`
- 認証API：`POST /api/support/auth/register`、`POST /api/support/auth/login`、`GET /api/support/auth/session`、`POST /api/support/auth/logout`、`POST /api/support/auth/bootstrap-admin`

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

- ゲーム本体の `localStorage` プロフィールID・PIN・平文パスワードは本人確認に一切使用しない。問い合わせ専用のサーバーアカウントを別に作成する
- パスワードはユーザーごとに生成した16バイトsaltとPBKDF2-HMAC-SHA256（100,000反復）でハッシュ化し、平文は保存しない。Cloudflare WorkersのWeb Crypto実行環境ではPBKDF2の反復回数が100,000回を超えると `NotSupportedError` になるため、無料枠で動くプラットフォーム上限に合わせている。これはOWASPがPBKDF2-HMAC-SHA256に示す600,000回の推奨値を下回る運用上の妥協であり、運営用パスワードにはパスワード管理アプリで生成した長くランダムな値（推奨20文字以上）を使う。
- ログイン後の不透明なセッション値はHttpOnly・Secure・SameSite=Lax Cookieで保持し、D1にはそのハッシュのみを保存。セッション有効期間は7日、ログアウト時はサーバー側で失効させる
- API用JWTはHS256、環境変数 `SUPPORT_SESSION_SECRET`（32バイト以上）で署名検証し、有効期間は15分。ブラウザ側はアクセストークンをメモリ内にだけ保持し、localStorageには保存しない
- ユーザー登録は環境変数 `SUPPORT_AUTH_REGISTRATION_ENABLED=true` の場合のみ許可し、登録・ログイン・初回管理者登録をIP／アカウント単位でレート制限する
- issuer：`pokepoke-dx-site`、audience：`pokepoke-dx-support`
- `sub` はサーバー側で検証したユーザーIDでなければならない
- 管理者APIはD1のユーザー行に保存された `role: "admin"` を含むトークンのみ許可する。一般ユーザー登録から管理者roleは指定できない
- 初回管理者は一時Secret `SUPPORT_ADMIN_BOOTSTRAP_SECRET`（32バイト以上）を使い、初回管理者作成APIで一度だけ作成する。D1は有効な管理者を1アカウントに制限する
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
- Production：本番問い合わせ専用のD1データベース
- Preview：Previewでも動作確認する場合だけ、Productionとは別のテスト用D1データベースを指定する。本番D1をPreviewと共有しない。Previewを使わない場合はBindingを追加せず、APIが503で停止する状態を維持する。

ProductionとPreviewはそれぞれの環境設定でBindingを登録する。Bindingの追加・変更後はPagesプロジェクトを再デプロイする。D1 BindingはPagesのProduction／Previewの両方に設定できる。<https://developers.cloudflare.com/pages/functions/bindings/>

マイグレーションは、実際に使う各D1データベースへ個別に適用する。最初に対象環境とデータベース名を確認し、Preview用のテストDBへProductionのマイグレーションを誤適用しないこと。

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

- Productionを使う場合はProduction環境にSecret `SUPPORT_SESSION_SECRET` を設定する。
- Previewも使う場合はPreview環境にも設定するが、Productionとは異なる32バイト以上のランダム値にする。Previewを使わないなら設定しない。
- Secretは環境ごとに独立させ、ソースコード・GitHub・チャット・ブラウザへ公開しない。CloudflareのVariables and SecretsでEncryptを選ぶ。

### 4. サポートアカウントの設定

既存ゲームアカウントのPINやプロフィールIDを使わず、問い合わせ画面で新しいサポート用ユーザー名・パスワードを登録する。ユーザー名は半角英数字とアンダースコアの3〜24文字、パスワードは12〜128文字。ゲームのカード所持・砂時計・デッキ等のデータは移行・変更しない。

- ProductionにSecret `SUPPORT_SESSION_SECRET` を設定する。Previewも使う場合は、別のランダム値をPreview環境に設定する。
- Variable `SUPPORT_AUTH_REGISTRATION_ENABLED` は、一般登録を受け付ける環境だけ `true` にする。初期状態は未設定（登録停止）。Previewでは原則として登録停止のままにし、既存の運営アカウントや本番問い合わせデータをPreviewから扱わない。

### 5. 初回管理者アカウントの作成

1. D1の2つのマイグレーションを適用する。
2. PagesのProductionに一時Secret `SUPPORT_ADMIN_BOOTSTRAP_SECRET` を設定する。32バイト以上のランダムな値にし、チャット・ソースコード・ブラウザへ貼り付けない。
3. `/support/admin/` を開き、「初回管理者アカウント作成」にセットアップキー、管理者ユーザー名、12文字以上のパスワードを入力する。
4. 作成成功後、Cloudflare Pagesから `SUPPORT_ADMIN_BOOTSTRAP_SECRET` を直ちに削除し、再デプロイする。D1側でも有効な管理者は1人までに制限され、2人目の初回管理者は作成できない。

初回管理者セットアップを終えた後は、管理者ログインフォームからログインする。一般ユーザーとして登録したアカウントでは管理者受信箱を閲覧できない。

パスワード再設定メールは未実装。利用者がパスワードを忘れた場合のセルフサービス復旧も未実装のため、リリース前に運営側の安全な復旧手順を別途用意する。

## 本番化前に残る作業

- Cloudflare本番D1 binding `SUPPORT_DB` と2つのmigrationの適用
- `SUPPORT_SESSION_SECRET` の本番設定
- 新規登録を受け付ける場合のみ `SUPPORT_AUTH_REGISTRATION_ENABLED=true` を設定
- 初回管理者作成後に `SUPPORT_ADMIN_BOOTSTRAP_SECRET` をCloudflareから削除
- パスワード再設定／アカウント復旧の運用を用意（現時点では未実装）
- CloudflareアカウントがWorkers Freeプランであることの確認（未確認ならAIを無効のまま維持）
- ヘッダーの未読返信数バッジは認証済みユーザー向けに表示。通知一覧・トースト通知は未実装
- 過去の問い合わせに対する運営返信通知のフロント連携
- カード公式テキスト・効果、既知の不具合、修正履歴、メンテナンス情報の検証済み検索データ
- AIの誤回答率を測る評価データと定期テスト
- 画像をD1からR2等へ分離する運用、保存期限、削除請求、監査ログ、添付画像の安全対策
- ユーザー・管理者の実ブラウザE2Eテスト

## 回帰テスト

`tests/support-api-regression.js` で問い合わせAPIのJWT署名・期限・audience・role、Origin、サイズ上限、画像形式、AI引き継ぎ判定を確認する。`tests/support-auth-regression.js` でPBKDF2パスワードハッシュ、Cookie、短期JWT、セッション照会・失効、管理者セットアップキー、認証APIの構文・画面接続を確認する。
