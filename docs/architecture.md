# アーキテクチャ設計書

## システム概要図

```mermaid
flowchart TB
    Internet((Internet))
    
    subgraph AWS["AWS Cloud"]
        Amplify["Amplify Hosting<br/>───────────<br/>React+Vite<br/>静的サイト"]
        Cognito["Cognito<br/>User Pool<br/>───────────<br/>- Passkey<br/>- Email/PW<br/>- JWT Token"]
    end
    
    subgraph GitHub["GitHub"]
        AAGUIDRepo["passkey-authenticator-aaguids<br/>───────────<br/>aaguid.json<br/>(Public)"]
    end
    
    Internet --> Amplify
    Amplify -->|認証| Cognito
    Amplify -.->|AAGUIDデータ| AAGUIDRepo
```

## コンポーネント詳細

### フロントエンド

```mermaid
flowchart TB
    subgraph Frontend["Frontend (React)"]
        subgraph AppLayer["Application Layer"]
            App["App<br/>Component"]
            Router["Router<br/>(React Router)"]
            AuthCtx["Auth<br/>Context"]
        end
        
        subgraph Components["Components"]
            Header["Header"]
            AAGUIDLookup["AAGUID<br/>Lookup"]
            AAGUIDList["AAGUID<br/>List"]
            PasskeyInfo["PasskeyInfo"]
        end
        
        subgraph ServicesLayer["Services"]
            APIClient["API Client<br/>(ローカル検索)"]
            AAGUIDData["AAGUID Data<br/>(GitHub取得)"]
            CognitoAuth["Cognito<br/>Auth"]
            Config["Config"]
        end
    end
    
    App --> Router
    App --> AuthCtx
    Router --> Components
    AuthCtx --> Components
    Components --> ServicesLayer
```

### AAGUIDデータモジュール

```mermaid
flowchart TB
    subgraph DataModule["data/aaguids.ts"]
        FetchFunc["fetchAAGUIDData()<br/>───────────<br/>GitHubから取得<br/>キャッシュ管理"]
        LookupFunc["lookupAAGUID()<br/>───────────<br/>AAGUID検索"]
        GetAllFunc["getAllAAGUIDs()<br/>───────────<br/>全件取得"]
        Fallback["FALLBACK_AAGUID_DATABASE<br/>───────────<br/>オフライン用データ"]
    end
    
    subgraph External["External"]
        GitHub["GitHub<br/>raw.githubusercontent.com"]
    end
    
    FetchFunc -->|fetch| GitHub
    FetchFunc -->|エラー時| Fallback
    LookupFunc --> FetchFunc
    GetAllFunc --> FetchFunc
```

## 認証フロー

### Passkey 認証シーケンス

```mermaid
sequenceDiagram
    participant User as 👤 User
    participant Auth as 🔐 Authenticator<br/>(ユーザーデバイス内)
    participant Browser as 🌐 Browser
    participant Frontend as Frontend<br/>(Amplify)
    participant Cognito as ☁️ Cognito

    Note over Auth: 認証器の例：<br/>・YubiKey (ハードウェアキー)<br/>・Windows Hello (顔/指紋/PIN)<br/>・Touch ID / Face ID<br/>・Android指紋認証

    User->>Browser: アクセス
    Browser->>Frontend: ページロード
    Frontend-->>Browser: HTMLレンダリング
    Browser-->>User: 表示
    
    User->>Browser: ログインクリック
    Browser->>Frontend: Hosted UIへ
    Frontend->>Cognito: リダイレクト
    Cognito-->>Browser: ログインページ
    Browser-->>User: 表示
    
    User->>Browser: Passkey選択
    Browser->>Cognito: WebAuthn開始
    Cognito-->>Browser: Challenge (ランダム値)
    
    Note over Browser,Auth: ブラウザがOS経由で<br/>認証器を呼び出す
    Browser->>Auth: 認証要求 + Challenge
    User->>Auth: 生体認証/PIN入力
    Note over Auth: 秘密鍵でChallengeに署名<br/>(秘密鍵は認証器内に保持)
    Auth-->>Browser: 署名レスポンス
    
    Browser->>Cognito: Assertion (署名データ)
    Note over Cognito: 公開鍵で署名を検証
    Cognito-->>Browser: Auth Code
    Browser->>Frontend: Callback
    Frontend->>Cognito: Token Exchange
    Cognito-->>Frontend: ID/Access Token
    Frontend-->>Browser: ログイン完了
    Browser-->>User: 表示
```

## データフロー

### AAGUID検索フロー

```mermaid
sequenceDiagram
    participant User as User
    participant Frontend as Frontend
    participant Cache as Memory Cache
    participant GitHub as GitHub

    User->>Frontend: AAGUID入力
    Frontend->>Cache: キャッシュ確認
    
    alt キャッシュあり
        Cache-->>Frontend: キャッシュデータ
    else キャッシュなし
        Frontend->>GitHub: GET aaguid.json
        GitHub-->>Frontend: JSONデータ
        Frontend->>Cache: キャッシュ保存
    end
    
    Frontend->>Frontend: AAGUID検索<br/>ベンダー推定<br/>タイプ推定
    Frontend-->>User: 結果表示
```

## セキュリティ設計

### レイヤー別セキュリティ

```mermaid
flowchart TB
    subgraph Security["Security Layers"]
        subgraph L1["Layer 1: Network"]
            N1["HTTPS (TLS 1.2+)"]
            N2["Amplify マネージドCDN"]
            N3["CloudFront配信"]
        end
        
        subgraph L2["Layer 2: Authentication"]
            A1["Cognito User Pool"]
            A2["Passkey (WebAuthn)"]
            A3["JWT Token (RS256)"]
            A4["Public Client (シークレット不要)"]
        end
        
        subgraph L3["Layer 3: Application"]
            P1["TypeScript型安全性"]
            P2["AAGUID形式チェック"]
            P3["環境変数による設定分離"]
        end
        
        subgraph L4["Layer 4: Data"]
            D1["公開データのみ使用"]
            D2["機密情報なし"]
            D3["フォールバックデータ内蔵"]
        end
    end
    
    L1 --> L2
    L2 --> L3
    L3 --> L4
```

### Public Client の安全性

```mermaid
flowchart LR
    subgraph Traditional["従来のサーバー構成"]
        Client1["Client"]
        Server["Backend Server"]
        Secret["Client Secret<br/>(サーバーで保持)"]
        Cognito1["Cognito"]
        
        Client1 --> Server
        Server -->|Secret使用| Cognito1
    end
    
    subgraph PublicClient["Public Client構成"]
        Client2["Client<br/>(Frontend)"]
        Cognito2["Cognito"]
        PKCE["PKCE<br/>(Proof Key for<br/>Code Exchange)"]
        
        Client2 -->|Secret不要| Cognito2
        Client2 -.->|代わりに| PKCE
    end
```

**Public Clientが安全な理由：**

1. PKCE（Proof Key for Code Exchange）による認証コード保護
2. Callback URLの厳密な検証
3. 短命なアクセストークン
4. クライアントシークレットの漏洩リスクがない

## 環境構成

### 開発環境

```mermaid
flowchart TB
    subgraph Dev["Development"]
        Vite["Vite Dev Server<br/>:5173"]
        EnvFile[".env<br/>(ローカル)"]
        GitHub["GitHub<br/>(AAGUID Data)"]
    end
    
    Vite --> EnvFile
    Vite -.-> GitHub
```

### 本番環境

```mermaid
flowchart TB
    subgraph Prod["Production"]
        subgraph Amplify["Amplify Hosting"]
            Frontend["静的サイト<br/>- React<br/>- Vite Build"]
            CDN["CloudFront<br/>CDN"]
        end
        
        EnvVars["環境変数<br/>(Amplify設定)"]
        Cognito["Cognito<br/>User Pool"]
        GitHub["GitHub<br/>(AAGUID Data)"]
    end
    
    CDN --> Frontend
    Frontend --> EnvVars
    EnvVars --> Cognito
    Frontend -.-> GitHub
```

## デプロイフロー

```mermaid
flowchart LR
    subgraph Local["ローカル"]
        Code["ソースコード"]
        Build["npm run build"]
        Zip["deploy.zip"]
    end
    
    subgraph AWS["AWS"]
        Amplify["Amplify<br/>Console"]
        CDN["CloudFront"]
    end
    
    Code --> Build
    Build --> Zip
    Zip -->|アップロード| Amplify
    Amplify --> CDN
```

## コスト構造

```mermaid
pie title 月額コスト内訳（目安）
    "Amplify Hosting" : 0
    "Cognito" : 0
    "データ転送" : 1
```

| リソース | 無料枠 | 超過時 |
| -------- | ------ | ------ |
| Amplify ビルド | 1,000分/月 | $0.01/分 |
| Amplify ストレージ | 5GB | $0.023/GB |
| Amplify 転送 | 15GB/月 | $0.15/GB |
| Cognito | 50,000 MAU | $0.0055/MAU |

### 💰 コスト目安

通常利用では月額$0〜1程度
