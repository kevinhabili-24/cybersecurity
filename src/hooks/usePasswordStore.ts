import { useState, useCallback } from 'react';
import { PasswordEntry } from '../types';
import { encryptData, decryptData, hashPassword } from '../utils/crypto';

const STORAGE_KEY = 'securevault_data';
const MASTER_HASH_KEY = 'securevault_master_hash';

export function usePasswordStore() {
  const [passwords, setPasswords] = useState<PasswordEntry[]>([]);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [masterPassword, setMasterPassword] = useState('');
  const [isInitialized, setIsInitialized] = useState(() => {
    return localStorage.getItem(MASTER_HASH_KEY) !== null;
  });

  const initialize = useCallback(async (newMasterPassword: string) => {
    const hash = await hashPassword(newMasterPassword);
    localStorage.setItem(MASTER_HASH_KEY, hash);
    
    const encryptedData = await encryptData(JSON.stringify([]), newMasterPassword);
    localStorage.setItem(STORAGE_KEY, encryptedData);
    
    setMasterPassword(newMasterPassword);
    setIsInitialized(true);
    setIsUnlocked(true);
    setPasswords([]);
  }, []);

  const unlock = useCallback(async (inputPassword: string): Promise<boolean> => {
    const storedHash = localStorage.getItem(MASTER_HASH_KEY);
    const inputHash = await hashPassword(inputPassword);

    if (storedHash !== inputHash) {
      return false;
    }

    const encryptedData = localStorage.getItem(STORAGE_KEY);
    if (encryptedData) {
      try {
        const decryptedData = await decryptData(encryptedData, inputPassword);
        setPasswords(JSON.parse(decryptedData));
      } catch {
        return false;
      }
    }

    setMasterPassword(inputPassword);
    setIsUnlocked(true);
    return true;
  }, []);

  const lock = useCallback(() => {
    setIsUnlocked(false);
    setMasterPassword('');
    setPasswords([]);
  }, []);

  const savePasswords = useCallback(async (updatedPasswords: PasswordEntry[]) => {
    const encryptedData = await encryptData(JSON.stringify(updatedPasswords), masterPassword);
    localStorage.setItem(STORAGE_KEY, encryptedData);
    setPasswords(updatedPasswords);
  }, [masterPassword]);

  const addPassword = useCallback(async (entry: Omit<PasswordEntry, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newEntry: PasswordEntry = {
      ...entry,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    const updatedPasswords = [...passwords, newEntry];
    await savePasswords(updatedPasswords);
    return newEntry;
  }, [passwords, savePasswords]);

  const updatePassword = useCallback(async (id: string, updates: Partial<PasswordEntry>) => {
    const updatedPasswords = passwords.map(p =>
      p.id === id ? { ...p, ...updates, updatedAt: Date.now() } : p
    );
    await savePasswords(updatedPasswords);
  }, [passwords, savePasswords]);

  const deletePassword = useCallback(async (id: string) => {
    const updatedPasswords = passwords.filter(p => p.id !== id);
    await savePasswords(updatedPasswords);
  }, [passwords, savePasswords]);

  const resetVault = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(MASTER_HASH_KEY);
    setPasswords([]);
    setIsUnlocked(false);
    setMasterPassword('');
    setIsInitialized(false);
  }, []);

  return {
    passwords,
    isUnlocked,
    isInitialized,
    initialize,
    unlock,
    lock,
    addPassword,
    updatePassword,
    deletePassword,
    resetVault,
  };
}
