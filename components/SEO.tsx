import React from 'react';
import { useLocation } from 'react-router-dom';
import { SITE_URL } from '../constants';

interface SEOProps {
  title: string;
  description: string;
  image?: string;
  noindex?: boolean;
}

export default function SEO({ title, description, image = '/osseo-mais-imagens1.png', noindex }: SEOProps) {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, '') || '/';
  const canonical = SITE_URL + path;
  const fullTitle = title + ' | Ósseo+';
  const imageUrl = SITE_URL + image;

  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'} />
      {!noindex && <>
        <link rel="canonical" href={canonical} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={fullTitle} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={imageUrl} />
        <meta property="og:url" content={canonical} />
        <meta property="og:site_name" content="Ósseo+" />
        <meta name="twitter:card" content="summary_large_image" />
      </>}
    </>
  );
}
