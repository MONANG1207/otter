import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './core/theme.css';
import { startStoreSync } from './data/store';
import { getSavedLanguage, initI18n } from './l10n';
import App from './App';

initI18n(getSavedLanguage() ?? 'en');
startStoreSync();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
