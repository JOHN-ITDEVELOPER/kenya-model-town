import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import Router from './Router';
import ErrorBoundary from './components/ErrorBoundary';
import { getRouteMeta, normalizePath } from './seo/routes';
import './index.css';

// The service worker only runs in production. It caches the learning interface
// and bundled board content; account, payment, and API calls are never cached.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.warn('Offline practice mode could not be enabled:', error);
    });
  });
}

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
