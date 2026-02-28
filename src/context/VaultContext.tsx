import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { UserProfile, VaultData, Credential, AppSettings } from '@/types/vault';
import { loadVault, saveVault } from '@/services/vaultService';

interface VaultContextType {
  profile: UserProfile | null;
  masterPassword: string;
  vault: VaultData | null;
  settings: AppSettings;
  isLocked: boolean;
  setAuth: (profile: UserProfile, password: string) => void;
  lock: () => void;
  logout: () => void;
  refreshVault: () => Promise<void>;
  updateVault: (vault: VaultData) => Promise<void>;
  addCredential: (cred: Credential) => Promise<void>;
  updateCredential: (cred: Credential) => Promise<void>;
  deleteCredential: (id: string) => Promise<void>;
  updateSettings: (s: Partial<AppSettings>) => void;
}

const VaultContext = createContext<VaultContextType | null>(null);

export const useVault = () => {
  const ctx = useContext(VaultContext);
  if (!ctx) throw new Error('useVault must be used within VaultProvider');
  return ctx;
};

const DEFAULT_SETTINGS: AppSettings = {
  autoLockMinutes: 5,
  defaultCategory: 'Other',
  clipboardClearSeconds: 30,
};

export const VaultProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [masterPassword, setMasterPassword] = useState('');
  const [vault, setVaultState] = useState<VaultData | null>(null);
  const [isLocked, setIsLocked] = useState(false);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (profile && settings.autoLockMinutes > 0) {
      timerRef.current = setTimeout(() => {
        setIsLocked(true);
      }, settings.autoLockMinutes * 60 * 1000);
    }
  }, [profile, settings.autoLockMinutes]);

  useEffect(() => {
    const handler = () => resetTimer();
    window.addEventListener('mousemove', handler);
    window.addEventListener('keydown', handler);
    resetTimer();
    return () => {
      window.removeEventListener('mousemove', handler);
      window.removeEventListener('keydown', handler);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [resetTimer]);

  const setAuth = useCallback(async (p: UserProfile, pw: string) => {
    setProfile(p);
    setMasterPassword(pw);
    setIsLocked(false);
    const data = await loadVault(p.id, pw, p.salt);
    setVaultState(data);
  }, []);

  const lock = useCallback(() => setIsLocked(true), []);

  const logout = useCallback(() => {
    setProfile(null);
    setMasterPassword('');
    setVaultState(null);
    setIsLocked(false);
  }, []);

  const refreshVault = useCallback(async () => {
    if (!profile) return;
    const data = await loadVault(profile.id, masterPassword, profile.salt);
    setVaultState(data);
  }, [profile, masterPassword]);

  const updateVault = useCallback(async (newVault: VaultData) => {
    if (!profile) return;
    setVaultState(newVault);
    await saveVault(profile.id, masterPassword, profile.salt, newVault);
  }, [profile, masterPassword]);

  const addCredential = useCallback(async (cred: Credential) => {
    if (!vault) return;
    const newVault = { ...vault, credentials: [...vault.credentials, cred] };
    await updateVault(newVault);
  }, [vault, updateVault]);

  const updateCredential = useCallback(async (cred: Credential) => {
    if (!vault) return;
    const newVault = {
      ...vault,
      credentials: vault.credentials.map(c => c.id === cred.id ? { ...cred, updatedAt: Date.now() } : c),
    };
    await updateVault(newVault);
  }, [vault, updateVault]);

  const deleteCredential = useCallback(async (id: string) => {
    if (!vault) return;
    const newVault = { ...vault, credentials: vault.credentials.filter(c => c.id !== id) };
    await updateVault(newVault);
  }, [vault, updateVault]);

  const updateSettings = useCallback((s: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...s }));
  }, []);

  return (
    <VaultContext.Provider value={{
      profile, masterPassword, vault, settings, isLocked,
      setAuth, lock, logout, refreshVault, updateVault,
      addCredential, updateCredential, deleteCredential, updateSettings,
    }}>
      {children}
    </VaultContext.Provider>
  );
};
