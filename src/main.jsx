import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import Router from './Router';
import ErrorBoundary from './components/ErrorBoundary';
import { getRouteMeta, normalizePath } from './seo/routes';
import './index.css';

const rootEl = document.getElementById('root');
const currentPath = normalizePath(window.location.pathname);
const routeMeta = getRouteMeta(currentPath);

const appTree = (
  <React.StrictMode>
    <ErrorBoundary>
      <Router initialPath={currentPath} />
    </ErrorBoundary>
  </React.StrictMode>
);

// Only hydrate when server-rendered markup matches client markup (the 4 static guide pages).
// On '/' (where HomeSeoShell is replaced by the interactive simulator) or unknown routes, use createRoot.
if (routeMeta.isGuide && rootEl.hasChildNodes()) {
  hydrateRoot(rootEl, appTree);
} else {
  createRoot(rootEl).render(appTree);
}
