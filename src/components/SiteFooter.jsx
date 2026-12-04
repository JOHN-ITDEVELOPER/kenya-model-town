import React from 'react';
import { Mail, Share2 } from 'lucide-react';
import { DISCLAIMER_TEXT, GUIDE_LINKS, LEGAL_LINKS } from '../seo/routes';

export default function SiteFooter() {
  return (
    <footer className="border-t border-slate-800/80 bg-slate-900/60 px-4 py-6 text-xs text-slate-400">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="w-full max-w-2xl space-y-2">
          <p className="font-semibold text-slate-300">Kenya Model Town Board</p>
          <p className="text-slate-300">
            Practice roundabout lane discipline, closed-lane detours, and parking rules for your driving school revision.
          </p>
          <p className="text-[11px] text-amber-300/90">{DISCLAIMER_TEXT}</p>
          <div className="flex flex-col gap-1.5 pt-1 sm:flex-row sm:items-center sm:gap-4">
            <a href="mailto:support@kenyamodeltown.co.ke" className="inline-flex w-fit items-center gap-1.5 text-emerald-300 hover:text-emerald-200 transition font-semibold">
              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
              support@kenyamodeltown.co.ke
            </a>
            <a href="tel:+254751172749" className="inline-flex w-fit items-center gap-1.5 text-emerald-300 hover:text-emerald-200 transition font-semibold">
              Call: 0751 172 749
            </a>
          </div>
        </div>

        <div className="w-full flex flex-col gap-3 lg:w-auto lg:items-end">
          <nav aria-label="Footer navigation" className="grid w-full grid-cols-2 gap-2 sm:flex sm:flex-wrap lg:w-auto">
            {GUIDE_LINKS.map((link) => (
              <a key={link.path} href={link.path} className="px-2.5 py-2 text-center rounded-md bg-slate-800/90 border border-slate-700 text-slate-200 hover:border-emerald-500/60 hover:text-emerald-300 transition font-medium">
                {link.label}
              </a>
            ))}
            {LEGAL_LINKS.map((link) => (
              <a key={link.path} href={link.path} className="px-2.5 py-2 text-center rounded-md bg-slate-900 border border-slate-800 text-slate-400 hover:border-emerald-500/60 hover:text-emerald-300 transition font-medium">
                {link.label}
              </a>
            ))}
          </nav>
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-800 pt-3 lg:border-0 lg:pt-0" aria-label="Social media channels coming soon">
            <span className="flex w-full items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-500 lg:w-auto">
              <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
              Socials coming soon
            </span>
            {['Facebook', 'Instagram', 'TikTok', 'YouTube'].map((platform) => (
              <span key={platform} className="rounded-md border border-slate-800 bg-slate-950/40 px-2.5 py-1 text-[11px] font-medium text-slate-500 cursor-not-allowed" aria-label={`${platform} channel coming soon`}>
                {platform}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
