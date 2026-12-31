import { useRef } from 'react';
import styles from './components.module.css';

export type OtpBoxesProps = {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  shakeKey?: number;
};

export function OtpBoxes({ value, onChange, error, shakeKey }: OtpBoxesProps) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] ?? '');

  const setAt = (index: number, char: string) => {
    const clean = char.replace(/\D/g, '');
    if (!clean) {
      const next = [...digits];
      next[index] = '';
      onChange(next.join(''));
      return;
    }
    if (clean.length > 1) {
      const sliced = clean.slice(0, 6);
      onChange(sliced);
      const focusIdx = Math.min(5, sliced.length - 1);
      refs.current[focusIdx]?.focus();
      return;
    }
    const next = [...digits];
    next[index] = clean;
    onChange(next.join(''));
    if (index < 5) refs.current[index + 1]?.focus();
  };

  return (
    <div className={styles.field}>
      <div
        key={shakeKey}
        className={`${styles.otpRow} ${error ? 'shake-once' : ''}`}
        role="group"
        aria-label="6-digit code"
      >
        {digits.map((d, idx) => (
          <input
            key={idx}
            ref={(el) => {
              refs.current[idx] = el;
            }}
            className={`${styles.otpBox} ${error ? styles.otpBoxError : ''}`}
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={d}
            aria-label={`Digit ${idx + 1}`}
            onChange={(e) => setAt(idx, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
                refs.current[idx - 1]?.focus();
              }
            }}
            onPaste={(e) => {
              const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
              if (pasted) {
                e.preventDefault();
                onChange(pasted);
                refs.current[Math.min(5, pasted.length - 1)]?.focus();
              }
            }}
          />
        ))}
      </div>
      {error ? <span className={styles.errorText}>{error}</span> : null}
    </div>
  );
}
