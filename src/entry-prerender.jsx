import React from 'react';
import { renderToString } from 'react-dom/server';
import HomeSeoShell from './pages/HomeSeoShell';
import ModelTownBasicsPage from './pages/ModelTownBasicsPage';
import RoundaboutRulesPage from './pages/RoundaboutRulesPage';
import RoadSignsPage from './pages/RoadSignsPage';
import ParkingRulesPage from './pages/ParkingRulesPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsPage from './pages/TermsPage';
import NotFoundPage from './pages/NotFoundPage';
import ErrorBoundary from './components/ErrorBoundary';
import { ROUTES, NOT_FOUND_ROUTE } from './seo/routes';

const PRERENDER_COMPONENTS = {
  '/': HomeSeoShell,
  '/model-town-board-basics': ModelTownBasicsPage,
  '/roundabout-rules': RoundaboutRulesPage,
  '/road-signs': RoadSignsPage,
  '/parking-rules': ParkingRulesPage,
  '/privacy-policy': PrivacyPolicyPage,
  '/terms': TermsPage
};

export function renderRoute(pathname) {
  const Component = PRERENDER_COMPONENTS[pathname];
  const meta = ROUTES[pathname] || NOT_FOUND_ROUTE;

  if (!Component) {
    const html = renderToString(<NotFoundPage />);
    return { html, meta: NOT_FOUND_ROUTE };
  }

  // Wrap guide pages in the exact same React.StrictMode + ErrorBoundary tree as src/main.jsx
  // so hydrateRoot matches server markup without hydration warnings.
  const element = meta.isGuide ? (
    <React.StrictMode>
      <ErrorBoundary>
        <Component />
      </ErrorBoundary>
    </React.StrictMode>
  ) : (
    <Component />
  );

  const html = renderToString(element);
  return { html, meta };
}

export const PRERENDER_PATHS = Object.keys(ROUTES).filter(
  (pathname) => pathname !== '/theory-practice'
);
