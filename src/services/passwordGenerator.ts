import { PasswordAnalysis, PasswordStrength } from '@/types/vault';

const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz';
const DIGITS = '0123456789';
const SYMBOLS = '!@#$%^&*()_+-=[]{}|;:,.<>?';

export interface GeneratorOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  digits: boolean;
  symbols: boolean;
}

export function generatePassword(options: GeneratorOptions): string {
  let charset = '';
  const required: string[] = [];

  if (options.uppercase) { charset += UPPERCASE; required.push(UPPERCASE[Math.floor(Math.random() * UPPERCASE.length)]); }
  if (options.lowercase) { charset += LOWERCASE; required.push(LOWERCASE[Math.floor(Math.random() * LOWERCASE.length)]); }
  if (options.digits) { charset += DIGITS; required.push(DIGITS[Math.floor(Math.random() * DIGITS.length)]); }
  if (options.symbols) { charset += SYMBOLS; required.push(SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]); }

  if (!charset) charset = LOWERCASE + DIGITS;

  const password: string[] = [...required];
  const remaining = options.length - required.length;

  const randomValues = crypto.getRandomValues(new Uint32Array(remaining));
  for (let i = 0; i < remaining; i++) {
    password.push(charset[randomValues[i] % charset.length]);
  }

  // Shuffle
  for (let i = password.length - 1; i > 0; i--) {
    const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
    [password[i], password[j]] = [password[j], password[i]];
  }

  return password.join('');
}

export function analyzePassword(password: string): PasswordAnalysis {
  if (!password) return { strength: 'weak', score: 0, feedback: ['Enter a password'] };

  let score = 0;
  const feedback: string[] = [];

  // Length scoring
  if (password.length >= 8) score += 15;
  if (password.length >= 12) score += 15;
  if (password.length >= 16) score += 10;
  if (password.length >= 20) score += 10;
  if (password.length < 8) feedback.push('Use at least 8 characters');

  // Character variety
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);

  if (hasUpper) score += 10; else feedback.push('Add uppercase letters');
  if (hasLower) score += 10; else feedback.push('Add lowercase letters');
  if (hasDigit) score += 10; else feedback.push('Add numbers');
  if (hasSymbol) score += 15; else feedback.push('Add special characters');

  // Uniqueness
  const uniqueChars = new Set(password).size;
  const uniqueRatio = uniqueChars / password.length;
  if (uniqueRatio > 0.7) score += 5;

  score = Math.min(100, score);

  let strength: PasswordStrength;
  if (score < 25) strength = 'weak';
  else if (score < 45) strength = 'fair';
  else if (score < 65) strength = 'good';
  else if (score < 85) strength = 'strong';
  else strength = 'excellent';

  if (feedback.length === 0) feedback.push('Great password!');

  return { strength, score, feedback };
}
