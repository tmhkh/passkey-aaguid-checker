import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  getCurrentSession,
  signOut as cognitoSignOut,
  getAccessToken,
  getStoredOAuthTokens,
  isJwtExpired,
  decodeJwtPayload,
  exchangeAuthorizationCodeForTokens,
  clearStoredOAuthTokens,
} from './cognito';
import { apiClient } from './api';
import type { UserInfo } from './types';

interface AuthContextType {
  user: UserInfo | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signOut: () => void;
  refreshAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshAuth = async () => {
    try {
      setIsLoading(true);

      // Hosted UI (OAuth) callback handling
      const url = new URL(window.location.href);
      const code = url.searchParams.get('code');
      const state = url.searchParams.get('state');
      const error = url.searchParams.get('error');
      const errorDescription = url.searchParams.get('error_description');

      if (error) {
        clearStoredOAuthTokens();
        console.error('OAuth error:', error, errorDescription);
        // URLを掃除
        url.searchParams.delete('error');
        url.searchParams.delete('error_description');
        url.searchParams.delete('state');
        window.history.replaceState({}, document.title, url.pathname + (url.searchParams.toString() ? `?${url.searchParams.toString()}` : ''));
      }

      if (code) {
        const tokens = await exchangeAuthorizationCodeForTokens(code, window.location.origin, state);
        const payload = decodeJwtPayload(tokens.idToken);
        const amr = Array.isArray((payload as any)?.amr) ? ((payload as any).amr as string[]) : undefined;
        setUser({
          sub: String((payload as any)?.sub || ''),
          email: typeof (payload as any)?.email === 'string' ? ((payload as any).email as string) : undefined,
          username: typeof (payload as any)?.['cognito:username'] === 'string' ? ((payload as any)['cognito:username'] as string) : undefined,
          amr,
        });

        apiClient.setToken(tokens.accessToken);

        // code/state をURLから除去（リダイレクトループ防止）
        url.searchParams.delete('code');
        url.searchParams.delete('state');
        window.history.replaceState({}, document.title, url.pathname + (url.searchParams.toString() ? `?${url.searchParams.toString()}` : ''));
        return;
      }

      // Stored OAuth tokens
      const stored = getStoredOAuthTokens();
      if (stored?.idToken && stored?.accessToken && !isJwtExpired(stored.idToken) && !isJwtExpired(stored.accessToken)) {
        const payload = decodeJwtPayload(stored.idToken);
        const amr = Array.isArray((payload as any)?.amr) ? ((payload as any).amr as string[]) : undefined;
        setUser({
          sub: String((payload as any)?.sub || ''),
          email: typeof (payload as any)?.email === 'string' ? ((payload as any).email as string) : undefined,
          username: typeof (payload as any)?.['cognito:username'] === 'string' ? ((payload as any)['cognito:username'] as string) : undefined,
          amr,
        });

        apiClient.setToken(stored.accessToken);
        return;
      }

      const session = await getCurrentSession();
      if (session) {
        const token = await getAccessToken();
        if (token) {
          apiClient.setToken(token);
        }

        const idToken = session.getIdToken();
        const amr = Array.isArray(idToken.payload.amr) ? (idToken.payload.amr as string[]) : undefined;
        setUser({
          sub: idToken.payload.sub,
          email: idToken.payload.email,
          username: idToken.payload['cognito:username'],
          amr,
        });
      } else {
        setUser(null);
        apiClient.setToken(null);
      }
    } catch (error) {
      console.error('Auth refresh error:', error);
      setUser(null);
      apiClient.setToken(null);
      clearStoredOAuthTokens();
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshAuth();
  }, []);

  const signOut = () => {
    cognitoSignOut();
    setUser(null);
    apiClient.setToken(null);
    clearStoredOAuthTokens();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        signOut,
        refreshAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
