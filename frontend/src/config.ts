/**
 * 環境設定
 * 
 * フロントエンドのみのアーキテクチャ
 * - AAGUIDデータは公開リポジトリから取得
 * - 認証はCognito Hosted UIを使用
 */
export const config = {
  // AAGUID公開リポジトリURL
  aaguidDataUrl: 'https://raw.githubusercontent.com/passkeydeveloper/passkey-authenticator-aaguids/main/aaguid.json',
  
  // Cognito設定
  cognito: {
    region: import.meta.env.VITE_COGNITO_REGION || 'ap-northeast-1',
    userPoolId: import.meta.env.VITE_COGNITO_USER_POOL_ID || '',
    clientId: import.meta.env.VITE_COGNITO_CLIENT_ID || '',
    // 例: aaguid-checker-abc123.auth.ap-northeast-1.amazoncognito.com
    hostedUiDomain: import.meta.env.VITE_COGNITO_HOSTED_UI_DOMAIN || '',
  },
};
