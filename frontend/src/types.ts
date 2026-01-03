/**
 * AAGUID情報の型定義
 */
export interface AAGUIDInfo {
  aaguid: string;
  found: boolean;
  name: string;
  vendor: string;
  type: string;
  icon: string;
}

/**
 * ユーザー情報の型定義
 */
export interface UserInfo {
  sub: string;
  email?: string;
  username?: string;
  /**
   * 認証方式を示すクレーム（存在する場合）。例: ["pwd"], ["fido"], ["webauthn"] など
   * 実際の値はCognito設定/仕様変更で変わる可能性があります。
   */
  amr?: string[];
}

/**
 * 認証状態の型定義
 */
export interface AuthStatus {
  authenticated: boolean;
  user?: UserInfo;
}
