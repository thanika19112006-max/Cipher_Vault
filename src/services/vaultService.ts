import { Credential, VaultData, UserProfile } from '@/types/vault';
import { encrypt, decrypt, generateSalt, hashMasterPassword } from './encryption';

const PROFILES_KEY = 'vault_profiles';
const VAULT_PREFIX = 'vault_data_';

function getProfiles(): UserProfile[] {
  const data = localStorage.getItem(PROFILES_KEY);
  return data ? JSON.parse(data) : [];
}

function saveProfiles(profiles: UserProfile[]) {
  localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
}

export async function registerUser(name: string, masterPassword: string): Promise<UserProfile> {
  const profiles = getProfiles();
  if (profiles.find(p => p.name === name)) throw new Error('Profile already exists');

  const salt = await generateSalt();
  const hash = await hashMasterPassword(masterPassword, salt);

  const profile: UserProfile = {
    id: crypto.randomUUID(),
    name,
    masterPasswordHash: hash,
    salt,
    createdAt: Date.now(),
  };

  profiles.push(profile);
  saveProfiles(profiles);

  // Initialize empty vault
  const emptyVault: VaultData = { credentials: [], categories: ['Social', 'Email', 'Finance', 'Work', 'Shopping', 'Other'] };
  const encrypted = await encrypt(JSON.stringify(emptyVault), masterPassword, salt);
  localStorage.setItem(VAULT_PREFIX + profile.id, encrypted);

  return profile;
}

export async function loginUser(name: string, masterPassword: string): Promise<UserProfile> {
  const profiles = getProfiles();
  const profile = profiles.find(p => p.name === name);
  if (!profile) throw new Error('Profile not found');

  const hash = await hashMasterPassword(masterPassword, profile.salt);
  if (hash !== profile.masterPasswordHash) throw new Error('Invalid password');

  return profile;
}

export function listProfiles(): UserProfile[] {
  return getProfiles();
}

export async function loadVault(profileId: string, masterPassword: string, salt: string): Promise<VaultData> {
  const encrypted = localStorage.getItem(VAULT_PREFIX + profileId);
  if (!encrypted) return { credentials: [], categories: ['Social', 'Email', 'Finance', 'Work', 'Shopping', 'Other'] };

  const decrypted = await decrypt(encrypted, masterPassword, salt);
  return JSON.parse(decrypted);
}

export async function saveVault(profileId: string, masterPassword: string, salt: string, data: VaultData) {
  const encrypted = await encrypt(JSON.stringify(data), masterPassword, salt);
  localStorage.setItem(VAULT_PREFIX + profileId, encrypted);
}

export async function exportVault(profileId: string, masterPassword: string, salt: string): Promise<string> {
  const vault = await loadVault(profileId, masterPassword, salt);
  // Re-encrypt with a new layer for export
  const exportSalt = await generateSalt();
  const exportData = JSON.stringify({ salt: exportSalt, data: await encrypt(JSON.stringify(vault), masterPassword, exportSalt) });
  return btoa(exportData);
}

export async function importVault(profileId: string, masterPassword: string, salt: string, exportString: string): Promise<VaultData> {
  const parsed = JSON.parse(atob(exportString));
  const decrypted = await decrypt(parsed.data, masterPassword, parsed.salt);
  const vault: VaultData = JSON.parse(decrypted);
  await saveVault(profileId, masterPassword, salt, vault);
  return vault;
}

export function createCredential(partial: Partial<Credential>): Credential {
  return {
    id: crypto.randomUUID(),
    type: 'login',
    title: '',
    username: '',
    password: '',
    url: '',
    notes: '',
    category: 'Other',
    tags: [],
    favorite: false,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    passwordHistory: [],
    ...partial,
  };
}
