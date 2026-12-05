import React, { useEffect } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import LanguageDetector from 'i18next-browser-languagedetector';
import i18n from './i18n';
import './index.css';
import App from './App';

function BrowserApp() {
  useEffect(() => {
    const detector = new LanguageDetector(i18n.services);
    const setLanguage = (language: string) => {
      detector.cacheUserLanguage(language);
      document.documentElement.lang = language === 'pt' ? 'pt-PT' : language;
    };
    const detected = detector.detect();
    const preferred = i18n.services.languageUtils.getBestMatchFromCodes(
      Array.isArray(detected) ? detected : detected ? [detected] : [],
    );

    i18n.on('languageChanged', setLanguage);
    if (preferred && preferred !== i18n.language) {
      void i18n.changeLanguage(preferred);
    }
    return () => { i18n.off('languageChanged', setLanguage); };
  }, []);

  return <BrowserRouter><App /></BrowserRouter>;
}

const root = document.getElementById('root')!;
const app = <BrowserApp />;
if (root.hasChildNodes()) {
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}
