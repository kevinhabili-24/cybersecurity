import { useState, useCallback } from 'react';
import { PasswordGeneratorOptions } from '../types';
import { generatePassword } from '../utils/passwordGenerator';
import { PasswordStrengthMeter } from './PasswordStrengthMeter';
import { cn } from '../utils/cn';

interface PasswordGeneratorProps {
  onUsePassword?: (password: string) => void;
}

export function PasswordGenerator({ onUsePassword }: PasswordGeneratorProps) {
  const [options, setOptions] = useState<PasswordGeneratorOptions>({
    length: 16,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
  });
  const [generatedPassword, setGeneratedPassword] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerate = useCallback(() => {
    const password = generatePassword(options);
    setGeneratedPassword(password);
    setCopied(false);
  }, [options]);

  const handleCopy = useCallback(async () => {
    if (generatedPassword) {
      await navigator.clipboard.writeText(generatedPassword);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [generatedPassword]);

  const handleUse = useCallback(() => {
    if (generatedPassword && onUsePassword) {
      onUsePassword(generatedPassword);
    }
  }, [generatedPassword, onUsePassword]);

  return (
    <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <svg className="w-5 h-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
        </svg>
        Password Generator
      </h3>

      {/* Generated Password Display */}
      <div className="mb-4">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={generatedPassword}
            readOnly
            placeholder="Click Generate to create a password"
            className="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 text-white font-mono text-lg tracking-wider focus:outline-none focus:border-cyan-500"
          />
          <button
            onClick={handleCopy}
            disabled={!generatedPassword}
            className={cn(
              "p-3 rounded-lg transition-colors",
              generatedPassword ? "bg-slate-700 hover:bg-slate-600 text-white" : "bg-slate-800 text-slate-500 cursor-not-allowed"
            )}
            title="Copy to clipboard"
          >
            {copied ? (
              <svg className="w-5 h-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Strength Meter */}
      {generatedPassword && (
        <div className="mb-4">
          <PasswordStrengthMeter password={generatedPassword} showFeedback={false} />
        </div>
      )}

      {/* Length Slider */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <label className="text-slate-300 text-sm">Password Length</label>
          <span className="text-cyan-400 font-mono font-bold">{options.length}</span>
        </div>
        <input
          type="range"
          min="8"
          max="64"
          value={options.length}
          onChange={(e) => setOptions({ ...options, length: parseInt(e.target.value) })}
          className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
        />
        <div className="flex justify-between text-xs text-slate-500 mt-1">
          <span>8</span>
          <span>64</span>
        </div>
      </div>

      {/* Character Options */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        {[
          { key: 'uppercase', label: 'Uppercase (A-Z)', icon: 'ABC' },
          { key: 'lowercase', label: 'Lowercase (a-z)', icon: 'abc' },
          { key: 'numbers', label: 'Numbers (0-9)', icon: '123' },
          { key: 'symbols', label: 'Symbols (!@#)', icon: '!@#' },
        ].map(({ key, label, icon }) => (
          <label
            key={key}
            className={cn(
              "flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors",
              options[key as keyof PasswordGeneratorOptions]
                ? "bg-cyan-500/10 border-cyan-500/50 text-white"
                : "bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600"
            )}
          >
            <input
              type="checkbox"
              checked={options[key as keyof PasswordGeneratorOptions] as boolean}
              onChange={(e) => setOptions({ ...options, [key]: e.target.checked })}
              className="sr-only"
            />
            <span className="font-mono text-xs bg-slate-700 px-2 py-1 rounded">{icon}</span>
            <span className="text-sm">{label}</span>
          </label>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button
          onClick={handleGenerate}
          className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-semibold py-3 px-6 rounded-lg transition-all flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Generate
        </button>
        {onUsePassword && (
          <button
            onClick={handleUse}
            disabled={!generatedPassword}
            className={cn(
              "px-6 py-3 rounded-lg font-semibold transition-all flex items-center gap-2",
              generatedPassword
                ? "bg-emerald-500 hover:bg-emerald-600 text-white"
                : "bg-slate-700 text-slate-500 cursor-not-allowed"
            )}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Use
          </button>
        )}
      </div>
    </div>
  );
}
