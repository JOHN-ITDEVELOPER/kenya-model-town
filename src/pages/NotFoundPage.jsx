import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { DISCLAIMER_TEXT, GUIDE_LINKS } from '../seo/routes';
import ThemeToggle from '../components/ThemeToggle';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <header className="bg-slate-900/95 border-b border-emerald-800/60 px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <a href="/" className="flex items-center gap-2 text-white font-extrabold text-sm">
            <img src="/favicon.svg" alt="" aria-hidden="true" className="w-8 h-8" />
            KENYA MODEL TOWN BOARD
          </a>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-16 text-center space-y-6">
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">404</p>
        <h1 className="text-3xl font-extrabold text-white">Page Not Found</h1>
        <p className="text-sm text-slate-300">
          The page you requested does not exist. Return to the interactive simulator or open one of
          the model town board study guides below.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <a
            href="/"
            className="px-4 py-2 rounded-lg text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Simulator
          </a>
          {GUIDE_LINKS.map((g) => (
            <a
              key={g.path}
              href={g.path}
              className="px-3 py-2 rounded-lg text-xs font-semibold bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700"
            >
              {g.label}
            </a>
          ))}
        </div>
      </main>

      <footer className="border-t border-slate-800 px-4 py-4 text-center text-xs text-slate-500">
        {DISCLAIMER_TEXT}
      </footer>
    </div>
  );
}
