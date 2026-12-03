import React from 'react';
import { Compass, Award, BookOpen, ShieldAlert } from 'lucide-react';
import { DISCLAIMER_TEXT, GUIDE_LINKS } from '../seo/routes';

export default function HomeSeoShell() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <header className="bg-slate-900/95 border-b border-emerald-800/60 px-4 py-3 shadow-lg">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-green-700 flex items-center justify-center shadow-md border border-emerald-300/30">
              <Compass className="w-6 h-6 text-white" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                KENYA MODEL TOWN BOARD
              </h1>
              <p className="text-xs text-slate-400">
                Interactive Driving School Model Town Board &amp; Lane Simulator
              </p>
            </div>
          </div>

          <nav aria-label="Study guides" className="flex flex-wrap items-center gap-2">
            {GUIDE_LINKS.map((g) => (
              <a
                key={g.path}
                href={g.path}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700"
              >
                {g.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8 space-y-6">
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-3">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-emerald-400" aria-hidden="true" />
            Practice the Model Town Board in Kenya
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Use this interactive simulator to practice Kenyan driving school model town board
            routes, roundabout lane options, closed-lane detours, and angle or flush parking rules
            before your practical driving test.
          </p>
          <p className="text-xs text-emerald-400 font-semibold">
            Loading interactive simulator board...
          </p>
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            Driving School Study Guides
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {GUIDE_LINKS.map((g) => (
              <a
                key={g.path}
                href={g.path}
                className="block rounded-xl border border-slate-800 bg-slate-950/70 p-4 hover:border-emerald-500/60 transition"
              >
                <span className="block text-sm font-bold text-emerald-300">{g.label}</span>
                <span className="block text-xs text-slate-400 mt-1">{g.shortDesc}</span>
              </a>
            ))}
          </div>
        </section>

        <div
          role="note"
          className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-200 flex items-start gap-2.5"
        >
          <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
          <p>{DISCLAIMER_TEXT}</p>
        </div>
      </main>
    </div>
  );
}
