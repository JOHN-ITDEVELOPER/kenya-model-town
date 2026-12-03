import React, { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

const STORAGE_KEY = 'kmtb_theme_v1';
const THEME_CHANGE_EVENT = 'kmtb-theme-change';

export default function ThemeToggle({ compact = false }) {
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    const syncTheme = () => {
      setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
    };
    window.addEventListener(THEME_CHANGE_EVENT, syncTheme);

    let savedTheme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
    try {
      const storedTheme = window.localStorage.getItem(STORAGE_KEY);
      if (storedTheme === 'light' || storedTheme === 'dark') {
        savedTheme = storedTheme;
      }
    } catch {
      // Theme selection still works for the current page when storage is unavailable.
    }

    document.documentElement.dataset.theme = savedTheme;
    setTheme(savedTheme);

    return () => window.removeEventListener(THEME_CHANGE_EVENT, syncTheme);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = nextTheme;
    setTheme(nextTheme);
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));

    try {
      window.localStorage.setItem(STORAGE_KEY, nextTheme);
    } catch {
      // Keep the selected theme for the current page when storage is unavailable.
    }
  };

  const label = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
  const Icon = theme === 'dark' ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={theme === 'light'}
      title={label}
      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700 transition inline-flex items-center gap-1.5"
    >
      <Icon className="w-4 h-4" aria-hidden="true" />
      {!compact && (
        <span className="hidden sm:inline">{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
      )}
    </button>
  );
}
