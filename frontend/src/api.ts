import type { AAGUIDInfo } from './types';
import { lookupAAGUID as lookupAAGUIDData, getAllAAGUIDs, type AAGUIDEntry } from './data/aaguids';

/**
 * AAGUID検索クライアント
 * 公開リポジトリのデータを使用してローカルで検索
 */
class AAGUIDClient {
  private token: string | null = null;

  /**
   * 認証トークンを設定（Cognito認証用）
   */
  setToken(token: string | null) {
    this.token = token;
  }

  /**
   * AAGUIDを検索
   */
  async lookupAAGUID(aaguid: string): Promise<AAGUIDInfo> {
    const normalizedAAGUID = this.normalizeAAGUID(aaguid);
    const entry = await lookupAAGUIDData(aaguid);

    if (entry) {
      return {
        aaguid: normalizedAAGUID,
        found: true,
        name: entry.name,
        vendor: this.extractVendor(entry.name),
        type: this.detectType(entry.name),
        icon: entry.icon_dark || entry.icon_light || '',
      };
    }

    return {
      aaguid: normalizedAAGUID,
      found: false,
      name: 'Unknown Authenticator',
      vendor: 'Unknown',
      type: 'unknown',
      icon: '',
    };
  }

  /**
   * 全AAGUIDリストを取得
   */
  async listAAGUIDs(vendor?: string): Promise<AAGUIDInfo[]> {
    const data = await getAllAAGUIDs();
    const results: AAGUIDInfo[] = [];

    for (const [aaguid, entry] of Object.entries(data)) {
      const detectedVendor = this.extractVendor(entry.name);
      
      // ベンダーフィルタがある場合は適用
      if (vendor && !detectedVendor.toLowerCase().includes(vendor.toLowerCase())) {
        continue;
      }

      results.push({
        aaguid,
        found: true,
        name: entry.name,
        vendor: detectedVendor,
        type: this.detectType(entry.name),
        icon: entry.icon_dark || entry.icon_light || '',
      });
    }

    // 名前でソート
    return results.sort((a, b) => a.name.localeCompare(b.name));
  }

  /**
   * ヘルスチェック（バックエンド不要なので常に成功）
   */
  async healthCheck(): Promise<{ status: string; version: string }> {
    return {
      status: 'healthy',
      version: '2.0.0-frontend-only',
    };
  }

  /**
   * AAGUIDを標準フォーマットに正規化
   */
  private normalizeAAGUID(aaguid: string): string {
    const clean = aaguid.replace(/-/g, '').toLowerCase();
    if (clean.length !== 32) {
      return aaguid;
    }
    return `${clean.slice(0, 8)}-${clean.slice(8, 12)}-${clean.slice(12, 16)}-${clean.slice(16, 20)}-${clean.slice(20)}`;
  }

  /**
   * 名前からベンダーを推定
   */
  private extractVendor(name: string): string {
    const lowerName = name.toLowerCase();
    
    if (lowerName.includes('yubikey') || lowerName.includes('yubico')) return 'Yubico';
    if (lowerName.includes('apple') || lowerName.includes('icloud')) return 'Apple';
    if (lowerName.includes('google') || lowerName.includes('chrome') || lowerName.includes('android')) return 'Google';
    if (lowerName.includes('microsoft') || lowerName.includes('windows')) return 'Microsoft';
    if (lowerName.includes('feitian')) return 'Feitian';
    if (lowerName.includes('solo')) return 'SoloKeys';
    if (lowerName.includes('1password')) return '1Password';
    if (lowerName.includes('bitwarden')) return 'Bitwarden';
    if (lowerName.includes('dashlane')) return 'Dashlane';
    if (lowerName.includes('keeper')) return 'Keeper';
    if (lowerName.includes('samsung')) return 'Samsung';
    if (lowerName.includes('token2')) return 'Token2';
    if (lowerName.includes('thetis')) return 'Thetis';
    if (lowerName.includes('gotrust')) return 'GoTrust';
    if (lowerName.includes('kensington')) return 'Kensington';
    if (lowerName.includes('nitrokey')) return 'NitroKey';
    if (lowerName.includes('onlykey')) return 'OnlyKey';
    if (lowerName.includes('idmelon')) return 'IDmelon';
    if (lowerName.includes('hideez')) return 'Hideez';
    if (lowerName.includes('cryptnox')) return 'Cryptnox';
    if (lowerName.includes('arculus')) return 'Arculus';
    if (lowerName.includes('swissbit')) return 'Swissbit';
    if (lowerName.includes('excelsecu')) return 'Excelsecu';
    if (lowerName.includes('authentrend')) return 'AuthenTrend';
    if (lowerName.includes('neowave')) return 'NEOWAVE';
    if (lowerName.includes('acs')) return 'ACS';
    if (lowerName.includes('thales')) return 'Thales';
    if (lowerName.includes('vincsmart')) return 'VinCSmart';
    if (lowerName.includes('ensurity')) return 'Ensurity';
    if (lowerName.includes('esecu')) return 'eSecu';
    if (lowerName.includes('crayonic')) return 'Crayonic';
    
    return 'Other';
  }

  /**
   * 名前から認証器タイプを推定
   */
  private detectType(name: string): string {
    const lowerName = name.toLowerCase();
    
    if (lowerName.includes('icloud') || lowerName.includes('windows hello') || 
        lowerName.includes('android') || lowerName.includes('touch id') ||
        lowerName.includes('face id') || lowerName.includes('chrome on')) {
      return 'platform';
    }
    
    if (lowerName.includes('password manager') || lowerName.includes('1password') ||
        lowerName.includes('bitwarden') || lowerName.includes('dashlane') ||
        lowerName.includes('keeper') || lowerName.includes('lastpass') ||
        lowerName.includes('nordpass') || lowerName.includes('proton')) {
      return 'password_manager';
    }
    
    if (lowerName.includes('yubikey') || lowerName.includes('security key') ||
        lowerName.includes('feitian') || lowerName.includes('solo') ||
        lowerName.includes('token2') || lowerName.includes('thetis') ||
        lowerName.includes('nitrokey') || lowerName.includes('onlykey')) {
      return 'hardware';
    }
    
    return 'unknown';
  }
}

export const apiClient = new AAGUIDClient();
