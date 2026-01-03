import {
  CognitoUserPool,
  CognitoUser,
  AuthenticationDetails,
  CognitoUserSession,
} from 'amazon-cognito-identity-js';
import { config } from './config';

type OAuthTokens = {
  accessToken: string;
  idToken: string;
  refreshToken?: string;
  tokenType?: string;
  expiresIn?: number;
  obtainedAt: number;
};

const OAUTH_TOKENS_STORAGE_KEY = 'aaguid_checker_oauth_tokens';
const PKCE_VERIFIER_STORAGE_KEY = 'aaguid_checker_pkce_verifier';
const OAUTH_STATE_STORAGE_KEY = 'aaguid_checker_oauth_state';

/**
 * Cognito設定が有効かどうかを確認
 */
const isCognitoConfigured = (): boolean => {
  return !!(
    config.cognito.userPoolId &&
    config.cognito.clientId &&
    !config.cognito.userPoolId.includes('XXXXXXXX') &&
    !config.cognito.clientId.includes('xxxxxxxx')
  );
};

const normalizeHostedUiBaseUrl = (): string => {
  const raw = (config.cognito.hostedUiDomain || '').trim();
  if (!raw) return '';
  return raw.startsWith('http://') || raw.startsWith('https://') ? raw : `https://${raw}`;
};

const base64UrlEncode = (bytes: Uint8Array) => {
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
};

const sha256 = async (value: string) => {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return new Uint8Array(digest);
};

const randomUrlSafeString = (length: number) => {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return base64UrlEncode(bytes);
};

export const getStoredOAuthTokens = (): OAuthTokens | null => {
  try {
    const raw = localStorage.getItem(OAUTH_TOKENS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as OAuthTokens;
    if (!parsed?.accessToken || !parsed?.idToken || !parsed?.obtainedAt) return null;
    return parsed;
  } catch {
    return null;
  }
};

export const setStoredOAuthTokens = (tokens: OAuthTokens) => {
  localStorage.setItem(OAUTH_TOKENS_STORAGE_KEY, JSON.stringify(tokens));
};

export const clearStoredOAuthTokens = () => {
  localStorage.removeItem(OAUTH_TOKENS_STORAGE_KEY);
  sessionStorage.removeItem(PKCE_VERIFIER_STORAGE_KEY);
  sessionStorage.removeItem(OAUTH_STATE_STORAGE_KEY);
};

export const decodeJwtPayload = (jwt: string): Record<string, unknown> | null => {
  try {
    const parts = jwt.split('.');
    if (parts.length < 2) return null;
    const payload = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = payload + '='.repeat((4 - (payload.length % 4)) % 4);
    const json = atob(padded);
    return JSON.parse(json) as Record<string, unknown>;
  } catch {
    return null;
  }
};

export const isJwtExpired = (jwt: string, leewaySeconds = 30): boolean => {
  const payload = decodeJwtPayload(jwt);
  const exp = typeof payload?.exp === 'number' ? payload.exp : undefined;
  if (!exp) return false;
  const now = Math.floor(Date.now() / 1000);
  return now >= exp - leewaySeconds;
};

export const buildHostedUiAuthorizeUrl = async (redirectUri: string) => {
  const base = normalizeHostedUiBaseUrl();
  if (!base) throw new Error('Hosted UI domain is not configured');

  const verifier = randomUrlSafeString(64);
  const challengeBytes = await sha256(verifier);
  const challenge = base64UrlEncode(challengeBytes);
  const state = randomUrlSafeString(32);

  sessionStorage.setItem(PKCE_VERIFIER_STORAGE_KEY, verifier);
  sessionStorage.setItem(OAUTH_STATE_STORAGE_KEY, state);

  const encodedRedirect = encodeURIComponent(redirectUri);
  const scope = encodeURIComponent('openid email profile');
  return `${base}/oauth2/authorize?client_id=${encodeURIComponent(config.cognito.clientId)}&response_type=code&scope=${scope}&redirect_uri=${encodedRedirect}&code_challenge=${encodeURIComponent(challenge)}&code_challenge_method=S256&state=${encodeURIComponent(state)}`;
};

export const exchangeAuthorizationCodeForTokens = async (code: string, redirectUri: string, returnedState?: string | null) => {
  const base = normalizeHostedUiBaseUrl();
  if (!base) throw new Error('Hosted UI domain is not configured');

  const expectedState = sessionStorage.getItem(OAUTH_STATE_STORAGE_KEY);
  if (expectedState && returnedState && expectedState !== returnedState) {
    throw new Error('OAuth state mismatch');
  }

  const verifier = sessionStorage.getItem(PKCE_VERIFIER_STORAGE_KEY);
  if (!verifier) {
    throw new Error('PKCE verifier is missing. Please try login again.');
  }

  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    client_id: config.cognito.clientId,
    code,
    redirect_uri: redirectUri,
    code_verifier: verifier,
  });

  const res = await fetch(`${base}/oauth2/token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body,
  });

  const data = (await res.json()) as any;
  if (!res.ok) {
    const error = data?.error_description || data?.error || 'Token exchange failed';
    throw new Error(error);
  }

  const tokens: OAuthTokens = {
    accessToken: data.access_token,
    idToken: data.id_token,
    refreshToken: data.refresh_token,
    tokenType: data.token_type,
    expiresIn: data.expires_in,
    obtainedAt: Date.now(),
  };

  setStoredOAuthTokens(tokens);
  return tokens;
};

export const buildHostedUiLogoutUrl = (logoutUri: string) => {
  const base = normalizeHostedUiBaseUrl();
  if (!base) return '';
  const encodedLogout = encodeURIComponent(logoutUri);
  return `${base}/logout?client_id=${encodeURIComponent(config.cognito.clientId)}&logout_uri=${encodedLogout}`;
};

/**
 * Cognito User Pool インスタンス（設定が有効な場合のみ作成）
 */
let userPool: CognitoUserPool | null = null;

if (isCognitoConfigured()) {
  userPool = new CognitoUserPool({
    UserPoolId: config.cognito.userPoolId,
    ClientId: config.cognito.clientId,
  });
}

/**
 * 現在のユーザーセッションを取得
 */
export const getCurrentSession = (): Promise<CognitoUserSession | null> => {
  return new Promise((resolve) => {
    if (!userPool) {
      resolve(null);
      return;
    }

    const cognitoUser = userPool.getCurrentUser();
    
    if (!cognitoUser) {
      resolve(null);
      return;
    }

    cognitoUser.getSession((err: Error | null, session: CognitoUserSession | null) => {
      if (err || !session?.isValid()) {
        resolve(null);
        return;
      }
      resolve(session);
    });
  });
};

/**
 * 現在のアクセストークンを取得
 */
export const getAccessToken = async (): Promise<string | null> => {
  const stored = getStoredOAuthTokens();
  if (stored?.accessToken && !isJwtExpired(stored.accessToken)) {
    return stored.accessToken;
  }
  const session = await getCurrentSession();
  return session?.getAccessToken().getJwtToken() || null;
};

/**
 * 現在のIDトークンを取得
 */
export const getIdToken = async (): Promise<string | null> => {
  const stored = getStoredOAuthTokens();
  if (stored?.idToken && !isJwtExpired(stored.idToken)) {
    return stored.idToken;
  }
  const session = await getCurrentSession();
  return session?.getIdToken().getJwtToken() || null;
};

/**
 * メールアドレスとパスワードでサインイン
 */
export const signIn = (email: string, password: string): Promise<CognitoUserSession> => {
  return new Promise((resolve, reject) => {
    if (!userPool) {
      reject(new Error('Cognito is not configured'));
      return;
    }

    const cognitoUser = new CognitoUser({
      Username: email,
      Pool: userPool,
    });

    const authDetails = new AuthenticationDetails({
      Username: email,
      Password: password,
    });

    cognitoUser.authenticateUser(authDetails, {
      onSuccess: (result) => {
        resolve(result);
      },
      onFailure: (err) => {
        reject(err);
      },
    });
  });
};

/**
 * サインアウト
 */
export const signOut = (): void => {
  if (!userPool) return;
  const cognitoUser = userPool.getCurrentUser();
  if (cognitoUser) {
    cognitoUser.signOut();
  }
};

/**
 * 現在のユーザー情報を取得
 */
export const getCurrentUser = (): CognitoUser | null => {
  if (!userPool) return null;
  return userPool.getCurrentUser();
};

/**
 * WebAuthn/Passkey認証の開始（Cognitoと連携）
 * 注: これは基本的な実装例です。実際のPasskey実装はCognitoの設定に依存します。
 */
export const startPasskeyAuthentication = async (): Promise<void> => {
  // WebAuthnがサポートされているか確認
  if (!window.PublicKeyCredential) {
    throw new Error('WebAuthn is not supported in this browser');
  }

  // Passkey対応確認
  const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  if (!available) {
    throw new Error('Platform authenticator is not available');
  }

  console.log('Passkey authentication is available');
  // 実際のPasskey認証フローはCognitoのHosted UIまたはカスタム実装で行う
};

export { userPool };
