# アプリケーション仕様書

## 概要

**AAGUID Checker** は、WebAuthn/FIDO2認証器のAAGUID（Authenticator Attestation GUID）を検索・確認するための学習用Webアプリケーションです。

## 目的

- AWS Cognito の Passkey（WebAuthn）機能を学習する
- WebAuthn認証器の識別子であるAAGUIDについて理解を深める
- 実際のPasskey認証フローを体験する

## システム構成

```mermaid
flowchart LR
    subgraph AWS["AWS Cloud"]
        Frontend["Amplify Hosting<br/>(Frontend)"]
        Cognito["Cognito<br/>User Pool"]
    end
    
    subgraph GitHub["GitHub"]
        AAGUIDData["passkey-authenticator-aaguids<br/>(Public Repository)"]
    end
    
    Frontend -->|認証| Cognito
    Frontend -.->|AAGUIDデータ取得| AAGUIDData
```

### アーキテクチャの特徴

| 特徴 | 説明 |
| ---- | ---- |
| **フロントエンドのみ** | バックエンドサーバー不要 |
| **静的ホスティング** | Amplify Hostingで低コスト運用 |
| **公開データ活用** | AAGUIDデータは公開リポジトリから取得 |
| **サーバーレス認証** | Cognito Hosted UIで認証 |

## 機能一覧

### 1. AAGUID検索機能

- UUID形式のAAGUIDを入力して認証器情報を検索
- 認証器名、ベンダー、タイプ、アイコンを表示
- 未登録のAAGUIDも対応（Unknown表示）

### 2. AAGUID一覧表示機能

- 登録済みの全AAGUIDをリスト表示
- ベンダーによるフィルタリング
- 認証器タイプの表示

### 3. Passkey情報表示機能

- Passkeyの概要説明
- AAGUIDの解説
- 参考リンク集

### 4. 認証機能（オプション）

- AWS Cognito連携
- Passkey認証対応
- ゲストモードでも利用可能

## 技術スタック

### フロントエンド

| 技術 | バージョン | 用途 |
| ------ | ----------- | ------ |
| React | 18.2+ | UIフレームワーク |
| Vite | 5.0+ | ビルドツール |
| TypeScript | 5.3+ | 型安全性 |
| Tailwind CSS | 3.4+ | スタイリング |
| React Router | 6.21+ | ルーティング |
| amazon-cognito-identity-js | 6.3+ | Cognito SDK |

### インフラ

| サービス | 用途 |
| ---------- | ------ |
| AWS Amplify Hosting | 静的サイトホスティング |
| AWS Cognito | 認証・ユーザー管理 |

### データソース

| リソース | 用途 |
| ---------- | ------ |
| passkey-authenticator-aaguids | AAGUIDデータ（GitHub公開リポジトリ） |

## AAGUID検索の仕組み

### データ取得フロー

```mermaid
sequenceDiagram
    participant User as User
    participant Frontend as Frontend
    participant GitHub as GitHub<br/>(Public Repo)

    User->>Frontend: AAGUID入力
    Frontend->>Frontend: キャッシュ確認
    alt キャッシュなし
        Frontend->>GitHub: aaguid.json取得
        GitHub-->>Frontend: JSONデータ
        Frontend->>Frontend: キャッシュ保存
    end
    Frontend->>Frontend: AAGUID検索
    Frontend-->>User: 結果表示
```

### AAGUIDデータソース

- **URL**: `https://raw.githubusercontent.com/passkeydeveloper/passkey-authenticator-aaguids/main/aaguid.json`
- **更新**: コミュニティによって定期的に更新
- **フォールバック**: ネットワークエラー時はローカルキャッシュを使用

## データモデル

### AAGUIDInfo

| フィールド | 型 | 説明 |
| ----------- | ----- | ------ |
| aaguid | string | UUID形式のAAGUID |
| found | boolean | データベースに登録されているか |
| name | string | 認証器名 |
| vendor | string | ベンダー名（自動推定） |
| type | string | 認証器タイプ（自動推定） |
| icon | string | 表示用アイコン（SVG/Base64） |

### AAGUIDEntry（公開リポジトリ形式）

| フィールド | 型 | 説明 |
| ----------- | ----- | ------ |
| name | string | 認証器名 |
| icon_dark | string | ダークモード用アイコン |
| icon_light | string | ライトモード用アイコン |

### UserInfo

| フィールド | 型 | 説明 |
| ----------- | ----- | ------ |
| sub | string | Cognito ユーザーID |
| email | string | メールアドレス |
| username | string | ユーザー名 |

## セキュリティ考慮事項

1. **Cognito Public Client**
   - クライアントシークレット不要
   - フロントエンドのみで安全に認証可能

2. **公開データのみ使用**
   - AAGUIDデータは公開情報
   - 機密情報を扱わない設計

3. **HTTPS通信**
   - Amplify Hostingは自動でHTTPS化
   - GitHub rawコンテンツもHTTPS

4. **入力バリデーション**
   - AAGUID形式の正規表現チェック
   - TypeScriptによる型安全性

## ディレクトリ構成

```text
passkey-aaguid-checker/
├── frontend/                  # フロントエンド（React + Vite）
│   ├── src/
│   │   ├── components/       # Reactコンポーネント
│   │   ├── data/            # AAGUIDデータモジュール
│   │   │   └── aaguids.ts   # AAGUID取得・検索
│   │   ├── App.tsx          # メインアプリ
│   │   ├── api.ts           # APIクライアント（ローカル検索）
│   │   ├── cognito.ts       # Cognito認証
│   │   ├── AuthContext.tsx  # 認証コンテキスト
│   │   ├── config.ts        # 設定
│   │   └── types.ts         # 型定義
│   ├── package.json
│   └── .env.example
├── docs/                      # ドキュメント
│   ├── application-spec.md  # このファイル
│   ├── architecture.md      # アーキテクチャ設計書
│   └── aws-setup-guide.md   # AWSセットアップガイド
├── .vscode/                   # VS Code設定
│   ├── launch.json          # デバッグ設定
│   └── tasks.json           # タスク設定
├── .gitignore
└── README.md
```

## コスト

| リソース | 月額コスト目安 |
| --------- | -------------- |
| Amplify Hosting | 無料枠内〜$1 |
| Cognito | 50,000 MAUまで無料 |
| **合計** | **$0〜1/月** |
