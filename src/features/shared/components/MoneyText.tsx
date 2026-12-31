import { formatMoney } from '../../../core/format';
import styles from './components.module.css';

export type MoneyTextProps = {
  paise: number;
  size?: 'display' | 'title' | 'body';
};

export function MoneyText({ paise, size = 'body' }: MoneyTextProps) {
  const cls =
    size === 'display'
      ? styles.moneyDisplay
      : size === 'title'
        ? styles.moneyTitle
        : styles.moneyBody;

  return <span className={cls}>{formatMoney(paise)}</span>;
}
