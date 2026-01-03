# passkey-aaguid-checker - Cognito Passkey 学習用アプリ

AWS Cognito の Passkey（WebAuthn）機能を学習するための最小限のWebアプリケーションです。

## 📁 プロジェクト構成

```text
passkey-aaguid-checker/
├── frontend/          # React + Vite フロントエンド
├── docs/              # ドキュメント
├── .vscode/           # VS Code設定
├── .gitignore         # Git除外設定
└── README.md          # このファイル
```

## ⚡ アーキテクチャ

**フロントエンドのみ**の軽量アーキテクチャです。

- **ホスティング**: AWS Amplify Hosting
- **認証**: AWS Cognito (Passkey/Email/Password)
- **AAGUIDデータ**: GitHub公開リポジトリから取得

```text
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  AWS Amplify    │────▶│  AWS Cognito    │     │    GitHub       │
│  (静的サイト)   │     │  (認証)         │     │  (AAGUIDデータ) │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

**💰 月額コスト: $0〜1** （バックエンドなしで大幅削減）

## 🚀 クイックスタート

### 環境変数の設定

```bash
cd frontend
cp .env.example .env
# 必要な値を設定
```

### ローカル開発

```bash
cd frontend
npm install
npm run dev
```

ブラウザで <http://localhost:5173> にアクセス

### 本番ビルド

```bash
cd frontend
npm run build
npm run preview  # ローカルで確認
```

## 📖 ドキュメント

- [アプリケーション仕様書](docs/application-spec.md) - 機能・技術スタック・設計
- [アーキテクチャ図](docs/architecture.md) - 詳細な構成図
- [AWSセットアップガイド](docs/aws-setup-guide.md) - Cognito・Amplifyの設定

## 🔧 VS Code タスク

VS Code でプロジェクトを開くと、以下のタスクが使用可能です：

- **Install Dependencies** - npm install 実行
- **Run Dev Server** - 開発サーバー起動
- **Build Production** - 本番ビルド
- **Preview Production Build** - ビルド結果のプレビュー

`Ctrl+Shift+P` → `Tasks: Run Task` で実行

## 🛠️ 技術スタック

| カテゴリ | 技術 |
| -------- | ---- |
| フロントエンド | React 18, Vite 5, TypeScript |
| スタイリング | Tailwind CSS |
| 認証 | amazon-cognito-identity-js |
| ホスティング | AWS Amplify Hosting |
| 認証基盤 | AWS Cognito (Passkey対応) |
| AAGUIDデータ | [passkey-authenticator-aaguids](https://github.com/passkeydeveloper/passkey-authenticator-aaguids) |

## 🔒 セキュリティ

- 環境変数ファイル（`.env`）はGit管理対象外です
- Cognito Public Client を使用（クライアントシークレット不要）
- PKCE により認証コードフローを保護

## 📄 ライセンス

MIT
