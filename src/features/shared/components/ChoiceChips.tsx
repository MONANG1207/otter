import styles from './components.module.css';

export type ChipOption<T extends string> = {
  value: T;
  label: string;
};

export type ChoiceChipsProps<T extends string> = {
  label: string;
  options: readonly ChipOption<T>[];
  value: T | T[] | undefined;
  onChange: (value: T | T[]) => void;
  multiple?: boolean;
};

export function ChoiceChips<T extends string>({
  label,
  options,
  value,
  onChange,
  multiple = false,
}: ChoiceChipsProps<T>) {
  const isSelected = (v: T) => (Array.isArray(value) ? value.includes(v) : value === v);

  const handleTap = (v: T) => {
    if (!multiple) {
      onChange(v);
      return;
    }
    const current = Array.isArray(value) ? value : [];
    const next = current.includes(v) ? current.filter((item) => item !== v) : [...current, v];
    onChange(next);
  };

  return (
    <div className={styles.field}>
      <span className={styles.label}>{label}</span>
      <div className={styles.chipsRow} role="group" aria-label={label}>
        {options.map((opt) => {
          const selected = isSelected(opt.value);
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={selected}
              className={`${styles.chip} ${selected ? styles.chipSelected : ''}`}
              onClick={() => handleTap(opt.value)}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
