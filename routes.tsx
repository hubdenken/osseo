import React from 'react';
import Home from './pages/Home';
import About from './pages/About';
import Services from './pages/Services';
import Plans from './pages/Plans';
import Contact from './pages/Contact';
import FAQ from './pages/FAQ';
import Terms from './pages/Terms';
import Privacy from './pages/Privacy';
import Athletes from './pages/Athletes';
import EbookLanding from './pages/EbookLanding';

export const pages = [
  { path: '/', Component: Home, section: 'Ósseo+' },
  { path: '/about', Component: About, section: 'Ósseo+' },
  { path: '/services', Component: Services, section: 'Ósseo+' },
  { path: '/plans', Component: Plans, section: 'Ósseo+' },
  { path: '/atletas', Component: Athletes, section: 'Ósseo+' },
  { path: '/faq', Component: FAQ, section: 'Informações e recursos' },
  { path: '/contact', Component: Contact, section: 'Informações e recursos' },
  { path: '/ebook', Component: EbookLanding, section: 'Informações e recursos', standalone: true },
  { path: '/terms', Component: Terms, section: 'Informações e recursos' },
  { path: '/privacy', Component: Privacy, section: 'Informações e recursos' },
] as const;
