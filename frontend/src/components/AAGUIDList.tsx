import { useState, useEffect } from 'react';
import { apiClient } from '../api';
import type { AAGUIDInfo } from '../types';

/**
 * AAGUID一覧コンポーネント
 */
const AAGUIDList = () => {
  const [aaguids, setAaguids] = useState<AAGUIDInfo[]>([]);
  const [filteredAaguids, setFilteredAaguids] = useState<AAGUIDInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [vendorFilter, setVendorFilter] = useState('');
  const [vendors, setVendors] = useState<string[]>([]);

  useEffect(() => {
    loadAAGUIDs();
  }, []);

  useEffect(() => {
    if (vendorFilter) {
      setFilteredAaguids(aaguids.filter(a => a.vendor === vendorFilter));
    } else {
      setFilteredAaguids(aaguids);
    }
  }, [vendorFilter, aaguids]);

  const loadAAGUIDs = async () => {
    try {
      const data = await apiClient.listAAGUIDs();
      setAaguids(data);
      setFilteredAaguids(data);
      
      // ベンダー一覧を抽出
      const uniqueVendors = [...new Set(data.map(a => a.vendor))].sort();
      setVendors(uniqueVendors);
    } catch (err) {
      setError('データの読み込みに失敗しました');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600">読み込み中...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="p-4 bg-red-100 text-red-700 rounded-lg">{error}</div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-800">📋 登録済みAAGUID一覧</h2>
        <span className="text-gray-500 text-sm">{filteredAaguids.length}件</span>
      </div>

      {/* フィルター */}
      <div className="mb-4">
        <select
          value={vendorFilter}
          onChange={(e) => setVendorFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">すべてのベンダー</option>
          {vendors.map((vendor) => (
            <option key={vendor} value={vendor}>
              {vendor}
            </option>
          ))}
        </select>
      </div>

      {/* 一覧テーブル */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                認証器
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                ベンダー
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                タイプ
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                AAGUID
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredAaguids.map((item) => (
              <tr key={item.aaguid} className="hover:bg-gray-50">
                <td className="px-4 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <span className="text-2xl mr-2">{item.icon}</span>
                    <span className="font-medium text-gray-900">{item.name}</span>
                  </div>
                </td>
                <td className="px-4 py-4 whitespace-nowrap text-gray-500">
                  {item.vendor}
                </td>
                <td className="px-4 py-4 whitespace-nowrap text-gray-500">
                  <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                    {item.type}
                  </span>
                </td>
                <td className="px-4 py-4 whitespace-nowrap font-mono text-xs text-gray-500">
                  {item.aaguid}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AAGUIDList;
