export type EntryType = 'login' | 'card' | 'note' | 'identity';

export interface Credential {
  id: string;
  type: EntryType;
  title: string;
  username?: string;
  password?: string;
  url?: string;
  notes?: string;
  category: string;
  tags: string[];
  favorite: boolean;
  cardNumber?: string;
  cardExpiry?: string;
  cardCvv?: string;
  cardHolder?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  address?: string;
  createdAt: number;
  updatedAt: number;
  passwordHistory: { password: string; changedAt: number }[];
}

export interface VaultData {
  credentials: Credential[];
  categories: string[];
}

export interface UserProfile {
  id: string;
  name: string;
  masterPasswordHash: string;
  salt: string;
  createdAt: number;
}

export type PasswordStrength = 'weak' | 'fair' | 'good' | 'strong' | 'excellent';

export interface PasswordAnalysis {
  strength: PasswordStrength;
  score: number; // 0-100
  feedback: string[];
}

export interface AppSettings {
  autoLockMinutes: number;
  defaultCategory: string;
  clipboardClearSeconds: number;
}
