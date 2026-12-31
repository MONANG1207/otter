import { useTranslation } from 'react-i18next';

export default function App() {
  const { t } = useTranslation();
  return (
    <main style={{ padding: '16px' }}>
      <h1>Otter</h1>
      <p>{t('core.sellScrap')} — ₹1,50,000</p>
    </main>
  );
}
