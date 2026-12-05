import React, { useEffect } from 'react';
import { useLocation, useRoutes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import FloatingActions from './components/FloatingActions';
import CookieBanner from './components/CookieBanner';
import NotFound from './pages/NotFound';
import { pages } from './routes';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="flex-grow">{children}</main>
      <Footer />
      <FloatingActions />
    </>
  );
}

export default function App() {
  const page = useRoutes([
    ...pages.map((page) => {
      const { path, Component } = page;
      return {
        path,
        caseSensitive: true,
        element: 'standalone' in page ? <main><Component /></main> : <MainLayout><Component /></MainLayout>,
      };
    }),
    { path: '*', element: <MainLayout><NotFound /></MainLayout> },
  ]);

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans">
      <ScrollToTop />
      {page}
      <CookieBanner />
    </div>
  );
}
