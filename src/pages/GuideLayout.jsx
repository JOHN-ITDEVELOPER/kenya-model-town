import React from 'react';
import { Compass, ArrowLeft, BookOpen, ShieldAlert, ExternalLink } from 'lucide-react';
import { DISCLAIMER_TEXT, GUIDE_LINKS, LEGAL_LINKS } from '../seo/routes';

export default function GuideLayout({
  currentPath,
  title,
  subtitle,
  breadcrumbLabel,
  officialSourceNote,
  children
}) {
  const otherGuides = GUIDE_LINKS.filter((g) => g.path !== currentPath);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <header className="bg-slate-900/95 border-b border-emerald-800/60 px-4 py-3 shadow-lg">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <a
            href="/"
            className="flex items-center gap-3 text-white hover:opacity-90 transition focus:outline-none focus:ring-2 focus:ring-emerald-400 rounded-lg"
          >
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-green-700 flex items-center justify-center shadow-md border border-emerald-300/30">
              <Compass className="w-5 h-5 text-white" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm sm:text-base font-extrabold tracking-tight">
                KENYA MODEL TOWN BOARD
              </span>
              <span className="block text-[11px] text-slate-400">
                Driving Study Guides &amp; Interactive Simulator
              </span>
            </span>
          </a>

          <nav aria-label="Guide navigation" className="flex flex-wrap items-center gap-2">
            <a
              href="/"
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Open Simulator
            </a>
            {GUIDE_LINKS.map((g) => {
              const isActive = g.path === currentPath;
              return (
                <a
                  key={g.path}
                  href={g.path}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition ${
                    isActive
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                      : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  {g.label}
                </a>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8">
        <nav aria-label="Breadcrumb" className="text-xs text-slate-400 mb-4 flex items-center gap-2">
          <a href="/" className="hover:text-emerald-300 underline underline-offset-2">
            Home (Simulator)
          </a>
          <span aria-hidden="true">/</span>
          <span className="text-slate-200 font-medium">{breadcrumbLabel}</span>
        </nav>

        <div
          role="note"
          className="mb-6 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-200 flex items-start gap-2.5"
        >
          <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
          <p>{DISCLAIMER_TEXT}</p>
        </div>

        <article className="space-y-8">
          <header className="space-y-3 border-b border-slate-800 pb-6">
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
              {title}
            </h1>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed">{subtitle}</p>
          </header>

          <div className="space-y-6 text-slate-200 leading-relaxed">{children}</div>

          {officialSourceNote && (
            <section
              aria-labelledby="official-sources-heading"
              className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-2"
            >
              <h2
                id="official-sources-heading"
                className="text-sm font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2"
              >
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
                Official Reference &amp; Verification Note
              </h2>
              <p className="text-sm text-slate-300">{officialSourceNote}</p>
            </section>
          )}

          <section
            aria-labelledby="related-guides-heading"
            className="rounded-2xl border border-emerald-800/50 bg-slate-900 p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2
                id="related-guides-heading"
                className="text-lg font-bold text-white flex items-center gap-2"
              >
                <BookOpen className="w-5 h-5 text-emerald-400" aria-hidden="true" />
                Continue Learning
              </h2>
              <a
                href="/"
                className="px-4 py-2 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition"
              >
                Practice on the Interactive Board
              </a>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {otherGuides.map((g) => (
                <a
                  key={g.path}
                  href={g.path}
                  className="block rounded-xl border border-slate-800 bg-slate-950/70 p-4 hover:border-emerald-500/60 hover:bg-slate-900 transition"
                >
                  <span className="block text-sm font-bold text-emerald-300">{g.label}</span>
                  <span className="block text-xs text-slate-400 mt-1">{g.shortDesc}</span>
                </a>
              ))}
            </div>
          </section>
        </article>
      </main>

      <footer className="border-t border-slate-800 bg-slate-900/70 px-4 py-6 text-xs text-slate-400">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="font-semibold text-slate-300">Kenya Model Town Board</p>
            <p>{DISCLAIMER_TEXT}</p>
          </div>
          <div className="flex flex-wrap gap-4">
            <a href="/" className="hover:text-emerald-300">
              Simulator
            </a>
            {GUIDE_LINKS.map((g) => (
              <a key={g.path} href={g.path} className="hover:text-emerald-300">
                {g.label}
              </a>
            ))}
            {LEGAL_LINKS.map((l) => (
              <a key={l.path} href={l.path} className="hover:text-emerald-300">
                {l.label}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
