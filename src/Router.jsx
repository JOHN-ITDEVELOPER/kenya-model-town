import React, { useState, useEffect } from 'react';
import App from './App';
import ModelTownBasicsPage from './pages/ModelTownBasicsPage';
import RoundaboutRulesPage from './pages/RoundaboutRulesPage';
import RoadSignsPage from './pages/RoadSignsPage';
import ParkingRulesPage from './pages/ParkingRulesPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsPage from './pages/TermsPage';
import NotFoundPage from './pages/NotFoundPage';
import CookieNoticeBanner from './components/CookieNoticeBanner';
import { getRouteMeta, normalizePath, ROUTES, SITE_URL, OG_IMAGE_URL } from './seo/routes';

const TheoryPracticePage = React.lazy(() => import('./pages/TheoryPracticePage'));

const GUIDE_COMPONENTS = {
  '/model-town-board-basics': ModelTownBasicsPage,
  '/roundabout-rules': RoundaboutRulesPage,
  '/road-signs': RoadSignsPage,
  '/parking-rules': ParkingRulesPage,
  '/privacy-policy': PrivacyPolicyPage,
  '/terms': TermsPage
};

function updateDocumentHead(pathname) {
  if (typeof document === 'undefined') return;
  const meta = getRouteMeta(pathname);
  document.title = meta.title;

  const setMeta = (selector, attr, value) => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute(attr, value);
  };

  const canonicalUrl = meta.path === '/404' ? `${SITE_URL}/` : `${SITE_URL}${meta.path}`;
  setMeta('meta[name="description"]', 'content', meta.description);
  setMeta('link[rel="canonical"]', 'href', canonicalUrl);
  setMeta('meta[property="og:title"]', 'content', meta.title);
  setMeta('meta[property="og:description"]', 'content', meta.description);
  setMeta('meta[property="og:url"]', 'content', canonicalUrl);
  setMeta('meta[property="og:type"]', 'content', meta.ogType || 'website');
  setMeta('meta[property="og:image"]', 'content', OG_IMAGE_URL);
  setMeta('meta[name="twitter:title"]', 'content', meta.title);
  setMeta('meta[name="twitter:description"]', 'content', meta.description);
  setMeta('meta[name="twitter:image"]', 'content', OG_IMAGE_URL);
}

export default function Router({ initialPath }) {
  const [pathname, setPathname] = useState(() =>
    normalizePath(
      initialPath || (typeof window !== 'undefined' ? window.location.pathname : '/')
    )
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handlePopState = () => {
      const next = normalizePath(window.location.pathname);
      setPathname(next);
      updateDocumentHead(next);
    };

    const handleDocumentClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const anchor = e.target.closest('a[href]');
      if (!anchor) return;
      if (anchor.target && anchor.target !== '_self') return;
      if (anchor.hasAttribute('download')) return;

      const href = anchor.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) {
        return;
      }

      let url;
      try {
        url = new URL(href, window.location.origin);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;
      if (url.pathname.startsWith('/api/')) return;

      const targetPath = normalizePath(url.pathname);
      if (!ROUTES[targetPath]) return;

      e.preventDefault();
      if (targetPath !== pathname) {
        window.history.pushState({}, '', targetPath);
        setPathname(targetPath);
        updateDocumentHead(targetPath);
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };

    window.addEventListener('popstate', handlePopState);
    document.addEventListener('click', handleDocumentClick);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      document.removeEventListener('click', handleDocumentClick);
    };
  }, [pathname]);

  let pageContent;
  if (pathname === '/') {
    pageContent = <App />;
  } else if (pathname === '/theory-practice') {
    pageContent = (
      <React.Suspense
        fallback={
          <main className="min-h-screen bg-slate-950 p-8 text-center text-slate-300">
            Loading theory practice…
          </main>
        }
      >
        <TheoryPracticePage />
      </React.Suspense>
    );
  } else {
    const GuideComponent = GUIDE_COMPONENTS[pathname];
    pageContent = GuideComponent ? <GuideComponent /> : <NotFoundPage />;
  }

  return (
    <>
      {pageContent}
      <CookieNoticeBanner />
    </>
  );
}
