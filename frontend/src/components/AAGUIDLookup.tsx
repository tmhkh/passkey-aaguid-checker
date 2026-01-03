import { useState } from 'react';
import { apiClient } from '../api';
import type { AAGUIDInfo } from '../types';

/**
 * AAGUID検索コンポーネント
 */
const AAGUIDLookup = () => {
  const [aaguid, setAaguid] = useState('');
  const [result, setResult] = useState<AAGUIDInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!aaguid.trim()) {
      setError('AAGUIDを入力してください');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const data = await apiClient.lookupAAGUID(aaguid.trim());
      setResult(data);
    } catch (err) {
      setError('検索中にエラーが発生しました');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExampleClick = (exampleAaguid: string) => {
    setAaguid(exampleAaguid);
  };

  const examples = [
    { aaguid: 'cb69481e-8ff7-4039-93ec-0a2729a154a8', name: 'YubiKey 5' },
    { aaguid: 'adce0002-35bc-c60a-648b-0b25f1f05503', name: 'Apple' },
    { aaguid: 'ea9b8d66-4d01-1d21-3ce4-b6b48cb575d4', name: 'Google' },
    { aaguid: '6028b017-b1d4-4c02-b4b3-afcdafc96bb2', name: 'Windows Hello' },
  ];

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">🔍 AAGUID検索</h2>
      
      <form onSubmit={handleSearch} className="mb-6">
        <div className="flex gap-2">
          <input
            type="text"
            value={aaguid}
            onChange={(e) => setAaguid(e.target.value)}
            placeholder="例: cb69481e-8ff7-4039-93ec-0a2729a154a8"
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {isLoading ? '検索中...' : '検索'}
          </button>
        </div>
      </form>

      {/* サンプルAAGUID */}
      <div className="mb-6">
        <p className="text-sm text-gray-600 mb-2">サンプルAAGUID:</p>
        <div className="flex flex-wrap gap-2">
          {examples.map((ex) => (
            <button
              key={ex.aaguid}
              onClick={() => handleExampleClick(ex.aaguid)}
              className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
            >
              {ex.name}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-100 text-red-700 rounded-lg mb-4">
          {error}
        </div>
      )}

      {result && (
        <div className={`p-6 rounded-lg ${result.found ? 'bg-green-50 border border-green-200' : 'bg-yellow-50 border border-yellow-200'}`}>
          <div className="flex items-center gap-4 mb-4">
            <span className="text-4xl">{result.icon}</span>
            <div>
              <h3 className="text-xl font-bold text-gray-800">{result.name}</h3>
              <p className="text-gray-600">{result.vendor}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500">AAGUID:</span>
              <p className="font-mono bg-gray-100 p-2 rounded mt-1 break-all">{result.aaguid}</p>
            </div>
            <div>
              <span className="text-gray-500">タイプ:</span>
              <p className="mt-1">{result.type}</p>
            </div>
            <div>
              <span className="text-gray-500">ステータス:</span>
              <p className="mt-1">
                {result.found ? (
                  <span className="text-green-600">✅ 登録済み</span>
                ) : (
                  <span className="text-yellow-600">⚠️ 未登録</span>
                )}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AAGUIDLookup;
