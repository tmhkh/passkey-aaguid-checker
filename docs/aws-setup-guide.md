# AWS セットアップガイド

## 概要

このドキュメントでは、AAGUID Checker アプリケーションを AWS 環境にデプロイするための手順を説明します。

本アプリケーションは**フロントエンドのみ**のアーキテクチャを採用しており、バックエンドは不要です。

## 前提条件

- AWSアカウントを持っていること
- AWS CLIがインストール・設定されていること
- Node.js（18以上）がインストールされていること
- ローカル環境でアプリが動作確認済みであること

## アーキテクチャ

```mermaid
flowchart TB
    User["👤 User"]
    
    subgraph AWS["AWS Cloud"]
        Amplify["Amplify Hosting<br/>(Frontend)"]
        Cognito["Cognito<br/>User Pool<br/>+ Passkey"]
    end
    
    subgraph GitHub["GitHub"]
        AAGUIDRepo["passkey-authenticator-aaguids<br/>(Public Repository)"]
    end
    
    User --> Amplify
    Amplify --> Cognito
    Amplify -.->|AAGUID Data| AAGUIDRepo
```

### アーキテクチャの特徴

| 特徴 | 説明 |
| ---- | ---- |
| **フロントエンドのみ** | バックエンドサーバー不要 |
| **静的ホスティング** | Amplify Hostingで低コスト運用 |
| **公開データ活用** | AAGUIDデータは公開リポジトリから取得 |
| **サーバーレス認証** | Cognito Hosted UIで認証 |

## 作業フロー

```mermaid
flowchart LR
    A["Step 1<br/>Cognito設定"] --> B["Step 2<br/>Frontend<br/>(Amplify)"]
    B --> C["Step 3<br/>設定更新"]
```

---

## Step 1: Cognito User Pool の設定

### 1.1 User Pool の作成（コンソール）

1. [AWS Cognito Console](https://console.aws.amazon.com/cognito/) にログイン
2. **User pools** → **Create user pool** をクリック

#### サインインオプション設定

1. **Authentication providers** で以下を選択:
   - [x] Email
   - [x] User name（オプション）

2. **Passkey** を有効化:
   - **Sign-in options** で **Passkeys** にチェック

#### サインアップエクスペリエンス

1. **Self-service sign-up**: Disable
2. **Attribute verification**:
   - Send email message to verify email address
3. **Required attributes**:
   - email

#### メッセージ配信設定

1. **Email provider**:
   - Cognito default (開発用)
   - または Amazon SES (本番用)

#### アプリ統合設定

1. **User pool name**: `aaguid-checker-pool`

2. **Hosted authentication pages**:
   - Use the Cognito Hosted UI にチェック

3. **Domain**:
   - Cognito domain: `aaguid-checker-{ランダム文字列}`

4. **Initial app client**:
   - App type: **Public client**（重要：バックエンド不要）
   - App client name: `aaguid-checker-web`
   - Client secret: **Don't generate**

5. **Callback URLs**（後で本番URLを追加）:

   ```text
   http://localhost:5173
   ```

6. **Sign-out URLs**:

   ```text
   http://localhost:5173
   ```

7. **OAuth 2.0 grant types**:
   - [x] Authorization code grant
   - [x] Implicit grant

8. **OpenID Connect scopes**:
   - [x] openid
   - [x] email
   - [x] profile

9. **Create user pool** をクリック

### 1.2 Passkey (WebAuthn) の設定

1. 作成した User Pool を選択
2. **Sign-in experience** タブに移動
3. **Multi-factor authentication** セクションで **Passkeys** を有効化

4. **WebAuthn Relying Party** を設定:
   - **RP ID**: `localhost`（後で本番ドメインに更新）
   - **RP Name**: `AAGUID Checker`

#### CLI での設定（オプション）

```bash
aws cognito-idp set-user-pool-mfa-config \
  --user-pool-id ap-northeast-1_XXXXXXXXX \
  --mfa-configuration "OPTIONAL" \
  --software-token-mfa-configuration Enabled=true \
  --web-authn-configuration '{"RelyingPartyId":"localhost","UserVerification":"preferred"}'
```

### 1.3 設定値のメモ

以下の値を控えておいてください（後の手順で使用）:

| 項目 | 値 | 確認場所 |
| ------ | ----- | --------- |
| **User Pool ID** | `ap-northeast-1_XXXXXXXXX` | User Pool → 概要 |
| **Client ID** | `xxxxxxxxxxxxxxxxxxxxxxxxxx` | App integration → App clients |
| **Region** | `ap-northeast-1` | URLから確認 |
| **Domain** | `aaguid-checker-xxx.auth.ap-northeast-1.amazoncognito.com` | App integration → Domain |

### 1.4 ローカル環境への反映

```bash
# frontend/.env を編集
VITE_COGNITO_REGION=ap-northeast-1
VITE_COGNITO_USER_POOL_ID=ap-northeast-1_XXXXXXXXX
VITE_COGNITO_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxxxxxxx
```

#### 動作確認

ローカル環境を再起動して、Cognito認証が動作することを確認してください。

```bash
cd frontend
npm run dev
```

---

## Step 2: Frontend デプロイ（Amplify Hosting）

### 2.1 環境変数ファイルの作成

本番用環境変数を作成します。

```bash
cd frontend

# 本番用環境変数を作成
cat > .env.production << EOF
VITE_COGNITO_REGION=ap-northeast-1
VITE_COGNITO_USER_POOL_ID=ap-northeast-1_XXXXXXXXX
VITE_COGNITO_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxxxxxxx
EOF
```

### 2.2 Amplify アプリの作成（コンソール）

1. [AWS Amplify Console](https://console.aws.amazon.com/amplify/) にアクセス
2. **Create new app** をクリック
3. **Deploy without Git** を選択（手動デプロイ）
4. **App name**: `aaguid-checker`
5. **Create app** をクリック

### 2.3 フロントエンドのビルドとデプロイ

```bash
cd frontend

# 依存関係インストール
npm install

# ビルド
npm run build

# distフォルダをZIP化
Compress-Archive -Path dist/* -DestinationPath deploy.zip -Force
```

#### コンソールからデプロイ

1. Amplify アプリの **Hosting** → **Deploy updates** をクリック
2. `deploy.zip` をドラッグ＆ドロップ
3. **Save and deploy** をクリック

#### CLI からデプロイ（オプション）

```bash
# Amplify CLI をインストール（初回のみ）
npm install -g @aws-amplify/cli

# 手動デプロイ
aws amplify create-deployment \
  --app-id YOUR_AMPLIFY_APP_ID \
  --branch-name main

# 返されたjobIdとuploadUrlを使用
curl -T deploy.zip "UPLOAD_URL"

aws amplify start-deployment \
  --app-id YOUR_AMPLIFY_APP_ID \
  --branch-name main \
  --job-id JOB_ID
```

### 2.4 デプロイ完了の確認

デプロイ完了後、**Frontend URL をメモ**:

- 形式: `https://main.xxxxxxxxxxxx.amplifyapp.com`

---

## Step 3: 設定の更新

### 3.1 Cognito の Callback URL を更新

```bash
aws cognito-idp update-user-pool-client \
  --user-pool-id ap-northeast-1_XXXXXXXXX \
  --client-id xxxxxxxxxxxxxxxxxxxxxxxxxx \
  --callback-urls \
    "http://localhost:5173" \
    "https://main.xxxxxxxxxxxx.amplifyapp.com" \
  --logout-urls \
    "http://localhost:5173" \
    "https://main.xxxxxxxxxxxx.amplifyapp.com"
```

または、Cognito コンソールから更新:

1. User Pool → App integration → App client
2. Hosted UI → Edit
3. Callback URLs と Sign-out URLs にAmplifyのURLを追加

### 3.2 Cognito の RP ID を更新（Passkey用）

本番環境でPasskeyを使用する場合:

1. User Pool → Sign-in experience
2. WebAuthn Relying Party を編集
3. **RP ID** を本番ドメインに更新（例: `main.xxxxxxxxxxxx.amplifyapp.com`）

---

## Step 4: 動作確認

### 4.1 ブラウザでアクセス

1. Amplify URL `https://main.xxxxxxxxxxxx.amplifyapp.com` にアクセス
2. AAGUID検索機能が動作することを確認
3. ログイン機能を試す（Cognito Hosted UI経由）

### 4.2 AAGUID検索テスト

以下のAAGUIDで検索テスト:

| AAGUID | 期待される結果 |
| ------ | -------------- |
| `cb69481e-8ff7-4039-93ec-0a2729a154a8` | YubiKey 5 Series |
| `dd4ec289-e01d-41c9-bb89-70fa845d4bf2` | iCloud Keychain |
| `ea9b8d66-4d01-1d21-3ce4-b6b48cb575d4` | Google Password Manager |

---

## 運用

### 更新デプロイ

```bash
cd frontend

# 再ビルド
npm run build

# ZIP化
Compress-Archive -Path dist/* -DestinationPath deploy.zip -Force

# Amplifyコンソールから deploy.zip をアップロード
# または CLI でデプロイ
```

### クリーンアップ

```bash
# Amplify アプリ削除
aws amplify delete-app --app-id YOUR_AMPLIFY_APP_ID

# Cognito User Pool 削除（コンソールから）
```

---

## コスト見積もり

| リソース | 料金目安（東京リージョン） |
| --------- | --------------------------- |
| Amplify Hosting | 無料枠内〜$1/月 |
| Cognito | 50,000 MAU まで無料 |
| データ転送 | ~$0.114/GB（アウトバウンド） |

### Amplify Hosting 無料枠

- ビルド: 1,000 分/月
- ストレージ: 5 GB/月
- データ転送: 15 GB/月

**💰 フロントエンドのみの構成で月額ほぼ無料！**

> 最新の料金は [AWS 料金ページ](https://aws.amazon.com/pricing/) を確認してください。

---

## トラブルシューティング

### AAGUID検索が遅い

- 初回アクセス時はGitHubからデータを取得するため数秒かかる場合があります
- 2回目以降はキャッシュされるため高速です

### Passkey が表示されない

1. ブラウザがWebAuthnをサポートしているか確認
2. HTTPS接続であることを確認
3. Cognito で Passkey が有効化されているか確認
4. RP ID がドメインと一致しているか確認

### 認証エラー

1. Callback URLが正しく設定されているか確認
2. Client IDが正しいか確認
3. ブラウザのコンソールでエラーを確認

### CORSエラー（AAGUIDデータ取得時）

- GitHubの raw.githubusercontent.com はCORSを許可しているため、通常は発生しません
- エラーが発生する場合は、フォールバックデータ（ローカルキャッシュ）が使用されます

---

## AAGUIDデータについて

本アプリケーションは、以下の公開リポジトリからAAGUIDデータを取得しています:

- **リポジトリ**: [passkeydeveloper/passkey-authenticator-aaguids](https://github.com/passkeydeveloper/passkey-authenticator-aaguids)
- **データURL**: `https://raw.githubusercontent.com/passkeydeveloper/passkey-authenticator-aaguids/main/aaguid.json`

### データの特徴

- コミュニティによってメンテナンスされている
- 主要な認証器（YubiKey、Apple、Google、Microsoft等）を網羅
- 定期的に更新される

### フォールバック

ネットワークエラー時は、アプリケーションに組み込まれたフォールバックデータを使用します。

---

## 参考リンク

- [AWS Cognito User Pools](https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-identity-pools.html)
- [AWS Amplify Hosting](https://docs.aws.amazon.com/amplify/latest/userguide/welcome.html)
- [WebAuthn Specification](https://www.w3.org/TR/webauthn-2/)
- [AAGUID Registry](https://github.com/passkeydeveloper/passkey-authenticator-aaguids)
