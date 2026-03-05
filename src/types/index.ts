export interface PasswordEntry {
  id: string;
  website: string;
  username: string;
  password: string;
  category: string;
  notes: string;
  createdAt: number;
  updatedAt: number;
}

export interface PasswordGeneratorOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
}

export type PasswordStrength = 'weak' | 'fair' | 'good' | 'strong' | 'very-strong';
