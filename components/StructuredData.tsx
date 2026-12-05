import React from 'react';

interface StructuredDataProps {
  type: 'LocalBusiness' | 'FAQPage' | 'AboutPage' | 'Person' | 'WebSite' | 'WebPage' | 'Service';
  data: Record<string, unknown>;
}

export default function StructuredData({ type, data }: StructuredDataProps) {
  const schema = JSON.stringify({ '@context': 'https://schema.org', '@type': type, ...data })
    .replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schema }} />;
}
