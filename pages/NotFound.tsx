import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';

export default function NotFound() {
  const { t } = useTranslation();
  return (
    <section className="mx-auto max-w-3xl px-6 py-24 text-center">
      <SEO title={t('not_found.title')} description={t('not_found.description')} noindex />
      <h1 className="font-display text-4xl font-bold">{t('not_found.title')}</h1>
      <p className="mt-4">{t('not_found.description')}</p>
      <Link className="mt-6 inline-block font-bold text-primary underline" to="/">{t('common.home')}</Link>
    </section>
  );
}
