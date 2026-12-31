import { useId } from 'react';
import styles from './components.module.css';

export type AppTextFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  prefix?: string;
  type?: 'text' | 'tel' | 'email';
  maxLength?: number;
  autoComplete?: string;
};

export function AppTextField({
  label,
  value,
  onChange,
  error,
  placeholder,
  prefix,
  type = 'text',
  maxLength,
  autoComplete,
}: AppTextFieldProps) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      <div className={`${styles.inputWrap} ${error ? styles.inputWrapError : ''}`}>
        {prefix ? <span className={styles.prefix}>{prefix}</span> : null}
        <input
          id={id}
          className={styles.input}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          maxLength={maxLength}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
        />
      </div>
      {error ? <span className={styles.errorText}>{error}</span> : null}
    </div>
  );
}
