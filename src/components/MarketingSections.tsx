import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { Language } from '../types/downloader';
import { COPY } from '../lib/i18n';

interface MarketingSectionsProps {
  lang: Language;
  onSelectFeatureMode: (index: number) => void;
}

export const MarketingSections: React.FC<MarketingSectionsProps> = ({
  lang,
  onSelectFeatureMode,
}) => {
  const cap = COPY[lang].capabilities;
  const how = COPY[lang].howTo;
  const faq = COPY[lang].faq;
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  return (
    <div className="mx-auto mt-20 max-w-6xl space-y-20 px-4 sm:px-6 lg:px-8">
      {/* Capabilities Asymmetric Bento Grid */}
      <section id="fitur" aria-labelledby="capabilities-heading">
        <div className="max-w-2xl">
          <h2
            id="capabilities-heading"
            className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
            style={{ textWrap: 'balance' }}
          >
            {cap.sectionTitle}
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
            {cap.sectionSubtitle}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {cap.items.map((item, idx) => {
            const spanClass =
              idx === 0 || idx === 3 || idx === 4 ? 'lg:col-span-7' : 'lg:col-span-5';
            return (
              <div
                key={item.index}
                className={`${spanClass} flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700`}
              >
                <div>
                  <div className="flex items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono font-semibold text-blue-700 dark:text-blue-400">
                      {item.index}.
                    </span>
                    <span>{item.sourceRef}</span>
                  </div>

                  <h3 className="mt-3 text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                    {item.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.summary}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    {item.formats}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectFeatureMode(idx)}
                    className="text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap dark:text-blue-400"
                  >
                    {lang === 'id' ? 'Gunakan mode ini' : 'Use this mode'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* How To Use */}
      <section
        id="cara-pakai"
        aria-labelledby="howto-heading"
        className="border-t border-slate-200 pt-16 dark:border-slate-800"
      >
        <div className="max-w-2xl">
          <h2
            id="howto-heading"
            className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
          >
            {how.title}
          </h2>
          <p className="mt-2 text-base text-slate-600 dark:text-slate-400">
            {how.subtitle}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {how.steps.map((step) => (
            <div
              key={step.num}
              className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <span className="font-mono text-sm font-semibold text-blue-700 dark:text-blue-400">
                {step.num}.
              </span>
              <h3 className="mt-2 text-base font-bold text-slate-900 dark:text-white">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {step.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="border-t border-slate-200 pt-16 dark:border-slate-800"
      >
        <h2
          id="faq-heading"
          className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
        >
          {faq.title}
        </h2>

        <div className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
          {faq.items.map((item, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50 sm:text-base dark:text-white dark:hover:bg-slate-800/50"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
