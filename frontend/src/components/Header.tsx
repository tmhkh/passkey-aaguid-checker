import { useAuth } from '../AuthContext';
import { config } from '../config';
import { buildHostedUiAuthorizeUrl } from '../cognito';

/**
 * ヘッダーコンポーネント
 */
const Header = () => {
  const { user, isAuthenticated, signOut, isLoading } = useAuth();

  // Cognito Hosted UIのログインURL生成
  const startLogin = async () => {
    const url = await buildHostedUiAuthorizeUrl(window.location.origin);
    window.location.assign(url);
  };

  return (
    <header className="bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg">
      <div className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">🔐 AAGUID Checker</h1>
            <p className="text-blue-100 text-sm">Passkey認証器情報検索ツール</p>
          </div>
          
          <div className="flex items-center gap-4">
            {isLoading ? (
              <span className="text-blue-100">読み込み中...</span>
            ) : isAuthenticated ? (
              <div className="flex items-center gap-4">
                <span className="text-sm">
                  👤 {user?.email || user?.username}
                </span>
                <button
                  onClick={signOut}
                  className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors text-sm"
                >
                  ログアウト
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-blue-100 text-sm">ゲストモード</span>
                {config.cognito.userPoolId && config.cognito.hostedUiDomain && (
                  <button
                    type="button"
                    onClick={startLogin}
                    className="px-4 py-2 bg-white text-blue-600 hover:bg-blue-50 rounded-lg transition-colors text-sm font-medium"
                  >
                    ログイン
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
