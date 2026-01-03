/**
 * AAGUID Database
 * 
 * Source: https://github.com/passkeydeveloper/passkey-authenticator-aaguids
 * This file contains AAGUID (Authenticator Attestation Global Unique Identifier) data
 * for known passkey authenticators.
 */

export interface AAGUIDEntry {
  name: string;
  icon_dark?: string;
  icon_light?: string;
}

// Data URL for fetching AAGUID data from public repository
export const AAGUID_DATA_URL = 'https://raw.githubusercontent.com/passkeydeveloper/passkey-authenticator-aaguids/main/aaguid.json';

// Cache for AAGUID data
let cachedAAGUIDData: Record<string, AAGUIDEntry> | null = null;
let fetchPromise: Promise<Record<string, AAGUIDEntry>> | null = null;

/**
 * Fetch AAGUID data from the public repository
 * Results are cached after the first successful fetch
 */
export async function fetchAAGUIDData(): Promise<Record<string, AAGUIDEntry>> {
  // Return cached data if available
  if (cachedAAGUIDData) {
    return cachedAAGUIDData;
  }

  // If a fetch is already in progress, wait for it
  if (fetchPromise) {
    return fetchPromise;
  }

  // Start fetching
  fetchPromise = fetch(AAGUID_DATA_URL)
    .then(response => {
      if (!response.ok) {
        throw new Error(`Failed to fetch AAGUID data: ${response.statusText}`);
      }
      return response.json();
    })
    .then(data => {
      cachedAAGUIDData = data;
      return data;
    })
    .catch(error => {
      console.error('Error fetching AAGUID data:', error);
      // Return fallback data on error
      return FALLBACK_AAGUID_DATABASE;
    })
    .finally(() => {
      fetchPromise = null;
    });

  return fetchPromise;
}

/**
 * Look up AAGUID information
 */
export async function lookupAAGUID(aaguid: string): Promise<AAGUIDEntry | null> {
  const normalizedAAGUID = aaguid.toLowerCase().replace(/-/g, '');
  const formattedAAGUID = formatAAGUID(normalizedAAGUID);
  
  const data = await fetchAAGUIDData();
  
  // Try exact match first
  if (data[formattedAAGUID]) {
    return data[formattedAAGUID];
  }
  
  // Try case-insensitive match
  const lowerKey = Object.keys(data).find(
    key => key.toLowerCase() === formattedAAGUID.toLowerCase()
  );
  
  if (lowerKey) {
    return data[lowerKey];
  }
  
  return null;
}

/**
 * Format AAGUID to standard format (xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx)
 */
function formatAAGUID(aaguid: string): string {
  const clean = aaguid.replace(/-/g, '').toLowerCase();
  if (clean.length !== 32) {
    return aaguid;
  }
  return `${clean.slice(0, 8)}-${clean.slice(8, 12)}-${clean.slice(12, 16)}-${clean.slice(16, 20)}-${clean.slice(20)}`;
}

/**
 * Get all AAGUIDs
 */
export async function getAllAAGUIDs(): Promise<Record<string, AAGUIDEntry>> {
  return fetchAAGUIDData();
}

/**
 * Fallback AAGUID database for offline use or when fetch fails
 * Contains common authenticators
 */
export const FALLBACK_AAGUID_DATABASE: Record<string, AAGUIDEntry> = {
  // YubiKey Series
  "cb69481e-8ff7-4039-93ec-0a2729a154a8": {
    name: "YubiKey 5 Series"
  },
  "c5ef55ff-ad9a-4b9f-b580-adebafe026d0": {
    name: "YubiKey 5 FIPS Series"
  },
  "ee882879-721c-4913-9775-3dfcce97072a": {
    name: "YubiKey 5Ci"
  },
  "fa2b99dc-9e39-4257-8f92-4a30d23c4118": {
    name: "YubiKey 5 NFC"
  },
  "2fc0579f-8113-47ea-b116-bb5a8db9202a": {
    name: "YubiKey 5 Nano"
  },
  "73bb0cd4-e502-49b8-9c6f-b59445bf720b": {
    name: "YubiKey 5C"
  },
  "85203421-48f9-4355-9bc8-8a53846e5083": {
    name: "YubiKey 5C Nano"
  },
  "c1f9a0bc-1dd2-404a-b27f-8e29047a43fd": {
    name: "YubiKey 5C NFC"
  },
  "f8a011f3-8c0a-4d15-8006-17111f9edc7d": {
    name: "Security Key by Yubico"
  },
  "b92c3f9a-c014-4056-887f-140a2501163b": {
    name: "Security Key NFC by Yubico"
  },
  "6d44ba9b-f6ec-2e49-b930-0c8fe920cb73": {
    name: "Security Key by Yubico with NFC"
  },
  // Platform Authenticators
  "08987058-cadc-4b81-b6e1-30de50dcbe96": {
    name: "Windows Hello Hardware Authenticator"
  },
  "9ddd1817-af5a-4672-a2b9-3e3dd95000a9": {
    name: "Windows Hello Software Authenticator"
  },
  "6028b017-b1d4-4c02-b4b3-afcdafc96bb2": {
    name: "Windows Hello VBS Hardware Authenticator"
  },
  "fbfc3007-154e-4ecc-8c0b-6e020557d7bd": {
    name: "iCloud Keychain (Managed)"
  },
  "dd4ec289-e01d-41c9-bb89-70fa845d4bf2": {
    name: "iCloud Keychain"
  },
  "531126d6-e717-415c-9320-3d9aa6981239": {
    name: "Dashlane"
  },
  "bada5566-a7aa-401f-bd96-45619a55120d": {
    name: "1Password"
  },
  "d548826e-79b4-db40-a3d8-11116f7e8349": {
    name: "Bitwarden"
  },
  "ea9b8d66-4d01-1d21-3ce4-b6b48cb575d4": {
    name: "Google Password Manager"
  },
  "adce0002-35bc-c60a-648b-0b25f1f05503": {
    name: "Chrome on Mac"
  },
  "b5397571-8a0e-4d9f-8a07-a3b7d5a3b1f7": {
    name: "Chrome on Windows"
  },
  // Feitian Keys
  "77010bd7-212a-4fc9-b236-d2ca5e9d4084": {
    name: "Feitian BioPass FIDO2 Authenticator"
  },
  "12ded745-4bed-47d4-abaa-e713f51d6393": {
    name: "Feitian ePass FIDO2 Authenticator"
  },
  "ee041bce-25e5-4cdb-8f86-897fd6418464": {
    name: "Feitian ePass FIDO2-NFC Authenticator"
  },
  // SoloKeys
  "8876631b-d4a0-427f-5773-0ec71c9e0279": {
    name: "Solo (USB + NFC)"
  },
  "88bbd2f0-342a-42e7-9729-dd158be5407a": {
    name: "Solo Hacker (USB)"
  },
  // Token2
  "ab32f0c6-2239-afbb-c470-d2ef4e254db7": {
    name: "Token2 FIDO2 Security Key"
  },
  // Thetis
  "30b5035e-d297-4fc1-b00b-addc96ba6a98": {
    name: "Thetis FIDO2 Security Key"
  },
  // GoTrust
  "3e22415d-7fdf-4ea4-8a0c-dd60c4249b9d": {
    name: "GoTrust Idem Key"
  },
  // Kensington
  "54d9fee8-e621-4291-8b18-7157b99c5bec": {
    name: "Kensington VeriMark Guard Fingerprint Key"
  },
  // NitroKey
  "e86addcd-7711-47e5-b5b8-9b306770436c": {
    name: "NitroKey FIDO2"
  },
  // Excelsecu
  "5626bed4-e756-430b-a7ff-ca78c8b12738": {
    name: "Excelsecu eSecu FIDO2 Security Key"
  },
  // OnlyKey
  "a81cd31b-4947-4d85-a916-be45dc0e3f2e": {
    name: "OnlyKey"
  },
  // Samsung Pass
  "53414d53-554e-4700-0000-000000000000": {
    name: "Samsung Pass"
  }
};
