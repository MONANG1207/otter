import type { ButtonHTMLAttributes } from 'react';
import styles from './components.module.css';

export type AppButtonProps = {
  variant?: 'primary' | 'secondary' | 'danger';
  busy?: boolean;
  fullWidthOnDesktop?: boolean;
} & ButtonHTMLAttributes<HTMLButtonElement>;

export function AppButton({
  variant = 'primary',
  busy = false,
  fullWidthOnDesktop = false,
  disabled,
  className = '',
  type = 'button',
  children,
  ...rest
}: AppButtonProps) {
  const variantClass =
    variant === 'primary'
      ? styles.btnPrimary
      : variant === 'danger'
        ? styles.btnDanger
        : styles.btnSecondary;

  return (
    <button
      type={type}
      disabled={disabled || busy}
      className={`${styles.btn} ${variantClass} ${fullWidthOnDesktop ? '' : styles.btnAuto} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
