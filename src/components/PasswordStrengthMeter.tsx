import { useMemo } from 'react';
import { calculatePasswordStrength, calculateEntropy } from '../utils/passwordGenerator';
import { cn } from '../utils/cn';

interface PasswordStrengthMeterProps {
  password: string;
  showFeedback?: boolean;
}

export function PasswordStrengthMeter({ password, showFeedback = true }: PasswordStrengthMeterProps) {
  const { strength, feedback } = useMemo(
    () => calculatePasswordStrength(password),
    [password]
  );
  const entropy = useMemo(() => calculateEntropy(password), [password]);

  const strengthColors = {
    'weak': 'bg-red-500',
    'fair': 'bg-orange-500',
    'good': 'bg-yellow-500',
    'strong': 'bg-green-500',
    'very-strong': 'bg-emerald-500',
  };

  const strengthLabels = {
    'weak': 'Weak',
    'fair': 'Fair',
    'good': 'Good',
    'strong': 'Strong',
    'very-strong': 'Very Strong',
  };

  const strengthWidth = {
    'weak': 'w-1/5',
    'fair': 'w-2/5',
    'good': 'w-3/5',
    'strong': 'w-4/5',
    'very-strong': 'w-full',
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-slate-400">Strength: <span className={cn(
          'font-medium',
          strength === 'weak' && 'text-red-400',
          strength === 'fair' && 'text-orange-400',
          strength === 'good' && 'text-yellow-400',
          strength === 'strong' && 'text-green-400',
          strength === 'very-strong' && 'text-emerald-400',
        )}>{strengthLabels[strength]}</span></span>
        <span className="text-slate-500">Entropy: {entropy} bits</span>
      </div>
      
      <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
        <div
          className={cn(
            'h-full transition-all duration-300 rounded-full',
            strengthColors[strength],
            strengthWidth[strength]
          )}
        />
      </div>

      {showFeedback && feedback.length > 0 && (
        <ul className="text-xs text-slate-400 space-y-1">
          {feedback.map((item, index) => (
            <li key={index} className="flex items-center gap-1">
              <svg className="w-3 h-3 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
