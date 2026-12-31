import { useId } from 'react';
import styles from './components.module.css';

export type NumberFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  unit?: string;
  mode?: 'numeric' | 'decimal';
  onUnitChange?: (unit: 'kg' | 't') => void;
  unitValue?: 'kg' | 't';
  placeholder?: string;
};

export function NumberField({
  label,
  value,
  onChange,
  error,
  unit,
  mode = 'numeric',
  onUnitChange,
  unitValue,
  placeholder,
}: NumberFieldProps) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      <div className={`${styles.inputWrap} ${error ? styles.inputWrapError : ''}`}>
        <input
          id={id}
          className={styles.input}
          type="text"
          inputMode={mode}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
        />
        {onUnitChange && unitValue ? (
          <div className={styles.unitSwitch} role="group" aria-label={label}>
            <button
              type="button"
              className={`${styles.unitBtn} ${unitValue === 'kg' ? styles.unitBtnActive : ''}`}
              onClick={() => onUnitChange('kg')}
            >
              kg
            </button>
            <button
              type="button"
              className={`${styles.unitBtn} ${unitValue === 't' ? styles.unitBtnActive : ''}`}
              onClick={() => onUnitChange('t')}
            >
              t
            </button>
          </div>
        ) : unit ? (
          <span className={styles.unitStatic}>{unit}</span>
        ) : null}
      </div>
      {error ? <span className={styles.errorText}>{error}</span> : null}
    </div>
  );
}
