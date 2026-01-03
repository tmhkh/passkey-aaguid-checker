/**
 * Passkey情報コンポーネント
 */
const PasskeyInfo = () => {
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">📚 Passkeyとは？</h2>
      
      <div className="space-y-4 text-gray-600">
        <p>
          <strong>Passkey（パスキー）</strong>は、パスワードに代わる新しい認証方式です。
          FIDO2/WebAuthn標準に基づき、生体認証やPINを使用して安全にログインできます。
        </p>

        <div className="bg-blue-50 p-4 rounded-lg">
          <h3 className="font-bold text-blue-800 mb-2">🔑 AAGUIDとは？</h3>
          <p className="text-blue-700">
            <strong>AAGUID（Authenticator Attestation GUID）</strong>は、
            WebAuthn認証器を識別するための128ビットのUUIDです。
            各認証器（YubiKey、Touch ID、Windows Hello等）には固有のAAGUIDが割り当てられています。
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-4 mt-4">
          <div className="bg-green-50 p-4 rounded-lg">
            <h3 className="font-bold text-green-800 mb-2">✅ Passkeyのメリット</h3>
            <ul className="list-disc list-inside text-green-700 space-y-1">
              <li>パスワード不要で安全</li>
              <li>フィッシング耐性が高い</li>
              <li>複数デバイスで同期可能</li>
              <li>生体認証で簡単ログイン</li>
            </ul>
          </div>
          
          <div className="bg-purple-50 p-4 rounded-lg">
            <h3 className="font-bold text-purple-800 mb-2">🏢 AWS Cognito連携</h3>
            <ul className="list-disc list-inside text-purple-700 space-y-1">
              <li>Cognitoでパスキー設定可能</li>
              <li>ユーザープールで管理</li>
              <li>既存認証との併用可能</li>
              <li>Hosted UIでの統合サポート</li>
            </ul>
          </div>
        </div>

        <div className="mt-4 p-4 bg-gray-100 rounded-lg">
          <h3 className="font-bold text-gray-800 mb-2">🔗 参考リンク</h3>
          <ul className="space-y-1">
            <li>
              <a 
                href="https://fidoalliance.org/passkeys/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                FIDO Alliance - Passkeys
              </a>
            </li>
            <li>
              <a 
                href="https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-user-pools-authentication-flow.html" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                AWS Cognito - Authentication Flow
              </a>
            </li>
            <li>
              <a 
                href="https://webauthn.io/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                WebAuthn.io - デモサイト
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default PasskeyInfo;
