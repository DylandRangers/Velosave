import React from 'react';

interface HeaderProps {
  brand: string;
  nav: {
    features: string;
    howTo: string;
    history: string;
    faq: string;
  };
  topCta: string;
  onQuickPaste: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  brand,
  nav,
  topCta,
  onQuickPaste,
}) => {
  return (
    <header className="border-b border-slate-200 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/95">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#top"
          className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-white"
        >
          {brand}
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          <a
            href="#fitur"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-950 hover:underline underline-offset-4 dark:hover:text-white"
          >
            {nav.features}
          </a>
          <a
            href="#cara-pakai"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-950 hover:underline underline-offset-4 dark:hover:text-white"
          >
            {nav.howTo}
          </a>
          <a
            href="#riwayat"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-950 hover:underline underline-offset-4 dark:hover:text-white"
          >
            {nav.history}
          </a>
          <a
            href="#faq"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-950 hover:underline underline-offset-4 dark:hover:text-white"
          >
            {nav.faq}
          </a>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onQuickPaste}
            className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            {topCta}
          </button>
        </div>
      </div>
    </header>
  );
};
