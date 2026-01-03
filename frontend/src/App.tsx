import { useEffect, useState } from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import Header from './components/Header';
import AAGUIDLookup from './components/AAGUIDLookup';
import AAGUIDList from './components/AAGUIDList';
import PasskeyInfo from './components/PasskeyInfo';
import { config } from './config';
import { buildHostedUiAuthorizeUrl } from './cognito';

const AuthGate = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    (async () => {
      if (isLoading) return;
      if (isAuthenticated) return;
      if (!config.cognito.hostedUiDomain || !config.cognito.clientId) return;

      // codeコールバック中はAuthContextが処理するのでここでは飛ばさない
      const params = new URLSearchParams(window.location.search);
      if (params.get('code') || params.get('error')) return;

      const url = await buildHostedUiAuthorizeUrl(window.location.origin);
      window.location.assign(url);
    })();
  }, [isAuthenticated, isLoading]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-gray-600">認証状態を確認しています...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-gray-600">ログインページへ移動します...</div>
      </div>
    );
  }

  return <>{children}</>;
};

function App() {
  const [activeTab, setActiveTab] = useState<'lookup' | 'list' | 'info'>('lookup');

  return (
    <AuthProvider>
      <Router>
        <AuthGate>
          <div className="min-h-screen bg-gray-100">
            <Header />
            
            <main className="container mx-auto px-4 py-8">
            {/* タブナビゲーション */}
            <div className="flex gap-2 mb-6">
              <button
                onClick={() => setActiveTab('lookup')}
                className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === 'lookup'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                🔍 検索
              </button>
              <button
                onClick={() => setActiveTab('list')}
                className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === 'list'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                📋 一覧
              </button>
              <button
                onClick={() => setActiveTab('info')}
                className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === 'info'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                📚 Passkeyとは
              </button>
            </div>

            {/* コンテンツ */}
            <div className="space-y-6">
              {activeTab === 'lookup' && <AAGUIDLookup />}
              {activeTab === 'list' && <AAGUIDList />}
              {activeTab === 'info' && <PasskeyInfo />}
            </div>

            {/* フッター */}
            <footer className="mt-12 text-center text-gray-500 text-sm">
              <p>🔐 AAGUID Checker - Cognito Passkey 学習用アプリ</p>
              <p className="mt-1">
                Powered by React + AWS Cognito
              </p>
            </footer>
            </main>
          </div>
        </AuthGate>
      </Router>
    </AuthProvider>
  );
}

export default App;
