import React from 'react';
import { ArrowUpRight, Trash2 } from 'lucide-react';
import type { HistoryItem, Language, Platform } from '../types/downloader';
import { COPY } from '../lib/i18n';
import { filterHistory } from '../lib/historyStorage';
import { MediaThumb } from './MediaThumb';

interface HistorySectionProps {
  items: HistoryItem[];
  filter: 'all' | Platform;
  lang: Language;
  onFilterChange: (filter: 'all' | Platform) => void;
  onReopen: (item: HistoryItem) => void;
  onRemove: (id: string) => void;
  onClearAll: () => void;
}

export const HistorySection: React.FC<HistorySectionProps> = ({
  items,
  filter,
  lang,
  onFilterChange,
  onReopen,
  onRemove,
  onClearAll,
}) => {
  const t = COPY[lang].history;
  const visibleItems = filterHistory(items, filter);

  return (
    <section
      id="riwayat"
      aria-labelledby="history-heading"
      className="mx-auto mt-16 max-w-6xl px-4 sm:px-6 lg:px-8"
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between dark:border-slate-800">
          <div>
            <h2
              id="history-heading"
              className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
            >
              {t.title} ({items.length})
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {t.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Filter download history"
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800"
            >
              {(['all', 'tiktok', 'instagram', 'capcut', 'x'] as const).map((key) => {
                const label =
                  key === 'all'
                    ? t.filterAll
                    : key === 'tiktok'
                      ? t.filterTikTok
                      : key === 'capcut'
                        ? t.filterCapCut
                        : key === 'x'
                          ? t.filterX
                          : t.filterInstagram;
                const active = filter === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onFilterChange(key)}
                    className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {items.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 whitespace-nowrap transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 dark:border-slate-700 dark:text-slate-300 dark:hover:border-red-900/60 dark:hover:bg-red-950/50 dark:hover:text-red-300"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                {t.clearAll}
              </button>
            )}
          </div>
        </div>

        {visibleItems.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            {t.empty}
          </div>
        ) : (
          <div
            data-testid="history-list"
            className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
          >
            {visibleItems.map((item, idx) => (
              <div
                key={`${item.id}-${idx}`}
                className="flex items-center gap-3.5 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-950/50"
              >
                <div className="h-16 w-14 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-200 dark:border-slate-800 dark:bg-slate-800">
                  <MediaThumb
                    src={item.coverUrl}
                    alt={item.title}
                    kind={
                      item.kind === 'tiktok-mp3' || item.kind === 'ig-audio' || item.kind === 'x-audio'
                        ? 'audio'
                        : 'video'
                    }
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-blue-700 dark:text-blue-400">
                      {item.platform === 'tiktok'
                        ? 'TikTok'
                        : item.platform === 'capcut'
                          ? 'CapCut'
                          : item.platform === 'x'
                            ? 'X (Twitter)'
                            : 'Instagram'}
                    </span>
                    <span className="mx-1.5" aria-hidden="true">
                      ·
                    </span>
                    <span>{item.authorHandle}</span>
                  </p>
                  <p className="mt-0.5 truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {item.title}
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onReopen(item)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline dark:text-blue-400"
                    >
                      {t.reopen}
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                      |
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      aria-label={`${t.remove} ${item.title}`}
                      className="text-xs font-medium text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400"
                    >
                      {t.remove}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
