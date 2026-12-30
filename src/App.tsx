import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ClipboardPaste,
  Download,
  Globe,
  Loader2,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import type {
  DownloaderMode,
  ExtractionResult,
  HistoryItem,
  Language,
  Platform,
} from './types/downloader';
import { COPY } from './lib/i18n';
import { detectInputTarget, SAMPLE_INPUTS } from './lib/urlParser';
import {
  addResultToHistory,
  loadHistoryFromStorage,
  removeHistoryItem,
  saveHistoryToStorage,
} from './lib/historyStorage';
import { Header } from './components/Header';
import { ResultShowcase } from './components/ResultShowcase';
import { HistorySection } from './components/HistorySection';
import { MarketingSections } from './components/MarketingSections';

const MODE_ORDER: DownloaderMode[] = [
  'all',
  'tiktok-video',
  'tiktok-mp3',
  'ig-story',
  'ig-media',
  'capcut',
  'x-twitter',
];

const MODE_LABELS_ID: Record<Exclude<DownloaderMode, 'all'>, string> = {
  'tiktok-video': 'TikTok Video HD',
  'tiktok-mp3': 'TikTok MP3 Audio',
  'ig-story': 'Instagram Story & Highlights',
  'ig-media': 'Instagram Reels & Post',
  capcut: 'CapCut Preset, Video & MP3',
  'x-twitter': 'X (Twitter) Video, Foto & Audio',
};

const MODE_LABELS_EN: Record<Exclude<DownloaderMode, 'all'>, string> = {
  'tiktok-video': 'TikTok Video HD',
  'tiktok-mp3': 'TikTok MP3 Audio',
  'ig-story': 'Instagram Story & Highlights',
  'ig-media': 'Instagram Reels & Post',
  capcut: 'CapCut Preset, Video & MP3',
  'x-twitter': 'X (Twitter) Video, Photo & Audio',
};

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    try {
      return window.localStorage.getItem('velosave_lang') === 'en' ? 'en' : 'id';
    } catch {
      return 'id';
    }
  });

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return window.localStorage.getItem('velosave_theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [mode, setMode] = useState<DownloaderMode>('all');
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<ExtractionResult | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>(() =>
    typeof window !== 'undefined' ? loadHistoryFromStorage(window.localStorage) : []
  );
  const [historyFilter, setHistoryFilter] = useState<'all' | Platform>('all');

  const inputRef = useRef<HTMLInputElement | null>(null);
  const t = COPY[lang];

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem('velosave_theme', theme);
    } catch {
      // ignore storage write failures
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem('velosave_lang', lang);
    } catch {
      // ignore storage write failures
    }
  }, [lang]);

  useEffect(() => {
    saveHistoryToStorage(window.localStorage, history);
  }, [history]);

  const liveDetection = useMemo(() => {
    if (!inputValue.trim()) return null;
    return detectInputTarget(inputValue, mode);
  }, [inputValue, mode]);

  const getErrorText = (code: string, serverMessage?: string): string => {
    if (serverMessage) return serverMessage;
    switch (code) {
      case 'empty':
        return t.errors.empty;
      case 'unsupported_domain':
        return t.errors.unsupported_domain;
      case 'invalid_format':
        return t.errors.invalid_format;
      case 'mode_mismatch':
        return t.errors.mode_mismatch;
      default:
        return t.errors.network;
    }
  };

  const runExtraction = async (rawInput: string, targetMode: DownloaderMode) => {
    const parsed = detectInputTarget(rawInput, targetMode);
    if (!parsed.ok) {
      setErrorMessage(getErrorText(parsed.errorCode));
      return;
    }

    setErrorMessage(null);
    setIsLoading(true);

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 38000);

    try {
      const response = await fetch('/api/extract', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          input: rawInput,
          mode: targetMode,
          lang,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMessage(getErrorText(data?.errorCode || 'network', data?.message));
        return;
      }

      const extracted = data as ExtractionResult;
      setResult(extracted);
      setHistory((prev) => addResultToHistory(prev, extracted));
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setErrorMessage(
          lang === 'id'
            ? 'Permintaan memakan waktu terlalu lama. Periksa koneksi Anda dan coba lagi.'
            : 'The request took too long to respond. Please check your connection and try again.'
        );
      } else {
        setErrorMessage(t.errors.network);
      }
    } finally {
      window.clearTimeout(timer);
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runExtraction(inputValue, mode);
  };

  const handlePasteClipboard = async () => {
    setErrorMessage(null);
    inputRef.current?.focus();
    try {
      if (navigator.clipboard?.readText) {
        const text = await navigator.clipboard.readText();
        if (text.trim()) {
          setInputValue(text.trim());
          return;
        }
      }
      setErrorMessage(t.errors.clipboard_denied);
    } catch {
      setErrorMessage(t.errors.clipboard_denied);
    }
  };

  const handleSampleClick = (
    sampleKey: keyof typeof SAMPLE_INPUTS,
    preferredMode: DownloaderMode
  ) => {
    const sampleUrl = SAMPLE_INPUTS[sampleKey];
    setMode(preferredMode);
    setInputValue(sampleUrl);
    setErrorMessage(null);
    void runExtraction(sampleUrl, preferredMode);
  };

  const handleSelectFeatureMode = (featureIndex: number) => {
    const map: DownloaderMode[] = [
      'tiktok-video',
      'tiktok-mp3',
      'ig-story',
      'ig-media',
      'capcut',
      'x-twitter',
    ];
    const nextMode = map[featureIndex] || 'all';
    setMode(nextMode);
    setErrorMessage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(() => {
      inputRef.current?.focus();
    }, 250);
  };

  const handleReopenHistory = (item: HistoryItem) => {
    setInputValue(item.sourceInput);
    setResult(item.result);
    setErrorMessage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const detectedModeLabel =
    liveDetection && liveDetection.ok
      ? lang === 'id'
        ? MODE_LABELS_ID[liveDetection.inferredMode]
        : MODE_LABELS_EN[liveDetection.inferredMode]
      : null;

  return (
    <div id="top" className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Header
        brand={t.brand}
        nav={t.nav}
        topCta={t.topCta}
        onQuickPaste={() => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          void handlePasteClipboard();
        }}
      />

      <main className="pb-20">
        {/* Hero & Unified Downloader Workspace */}
        <section
          aria-labelledby="hero-heading"
          className="border-b border-slate-200 bg-white pt-12 pb-14 sm:pt-16 sm:pb-20 dark:border-slate-800 dark:bg-slate-900/40"
        >
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <h1
                id="hero-heading"
                className="font-display text-3xl font-extrabold tracking-tight text-slate-950 sm:text-5xl sm:leading-[1.12] dark:text-white"
                style={{ textWrap: 'balance' }}
              >
                {t.hero.title}
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                {t.hero.subtitle}
              </p>
            </div>

            {/* Unified Workspace Card */}
            <div className="mx-auto mt-10 max-w-4xl rounded-2xl border border-slate-200 bg-slate-50/70 p-4 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900">
              {/* Mode Tabs */}
              <div
                role="tablist"
                aria-label="Downloader modes"
                className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-200/70 p-1.5 sm:flex sm:flex-wrap sm:items-center dark:bg-slate-950"
              >
                {MODE_ORDER.map((modeKey) => {
                  const active = mode === modeKey;
                  return (
                    <button
                      key={modeKey}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setMode(modeKey);
                        setErrorMessage(null);
                      }}
                      className={`min-h-[40px] rounded-lg px-3 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 sm:flex-1 sm:px-3.5 sm:text-sm ${
                        modeKey === 'all' ? 'col-span-2 sm:col-span-1' : ''
                      } ${
                        active
                          ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-800 dark:text-white'
                          : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                      }`}
                    >
                      {t.modes[modeKey].label}
                    </button>
                  );
                })}
              </div>

              <p className="mt-4 text-sm font-medium text-slate-700 dark:text-slate-300">
                {t.modes[mode].shortDesc}
              </p>

              {/* URL / Username Input Form */}
              <form onSubmit={handleSubmit} className="mt-3">
                <label htmlFor="media-url-input" className="sr-only">
                  {t.input.label}
                </label>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
                  <div className="relative flex flex-1 items-center rounded-xl border border-slate-300 bg-white transition-colors focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:focus-within:border-blue-500">
                    <input
                      ref={inputRef}
                      id="media-url-input"
                      type="text"
                      value={inputValue}
                      onChange={(e) => {
                        setInputValue(e.target.value);
                        if (errorMessage) setErrorMessage(null);
                      }}
                      placeholder={t.modes[mode].placeholder}
                      autoComplete="off"
                      spellCheck={false}
                      className="min-h-[48px] w-full bg-transparent px-4 py-3 pr-28 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-base dark:text-white dark:placeholder:text-slate-500"
                    />

                    <div className="absolute right-2 flex items-center gap-1">
                      {inputValue ? (
                        <button
                          type="button"
                          onClick={() => {
                            setInputValue('');
                            setErrorMessage(null);
                            inputRef.current?.focus();
                          }}
                          aria-label={t.input.clear}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t.input.clear}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void handlePasteClipboard()}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                          <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t.input.paste}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm font-bold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:text-base dark:bg-blue-600 dark:hover:bg-blue-500"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>{t.input.submitting}</span>
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4" aria-hidden="true" />
                        <span>{t.input.submit}</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Live Detection / Format Hint */}
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  {detectedModeLabel ? (
                    <span className="font-medium text-blue-700 dark:text-blue-400">
                      {t.input.detectedPrefix} {detectedModeLabel}
                    </span>
                  ) : (
                    <span>{t.modes[mode].hint}</span>
                  )}
                </div>

                {/* Inline Validation / Extraction Error */}
                {errorMessage && (
                  <div
                    role="alert"
                    className="mt-3 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/60 dark:text-red-200"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{errorMessage}</span>
                  </div>
                )}
              </form>

              {/* Quick Interactive Sample Links */}
              <div className="mt-5 flex flex-wrap items-center gap-x-3.5 gap-y-2 border-t border-slate-200 pt-4 text-xs dark:border-slate-800">
                <span className="font-medium text-slate-500 dark:text-slate-400">
                  {t.input.samplesTitle}
                </span>
                <button
                  type="button"
                  onClick={() => handleSampleClick('tiktok-video', 'tiktok-video')}
                  className="font-semibold text-slate-700 underline decoration-slate-300 underline-offset-4 transition-colors hover:text-blue-700 hover:decoration-blue-600 dark:text-slate-300 dark:decoration-slate-700 dark:hover:text-blue-400"
                >
                  {t.input.samples.tiktokVideo}
                </button>
                <button
                  type="button"
                  onClick={() => handleSampleClick('tiktok-mp3', 'tiktok-mp3')}
                  className="font-semibold text-slate-700 underline decoration-slate-300 underline-offset-4 transition-colors hover:text-blue-700 hover:decoration-blue-600 dark:text-slate-300 dark:decoration-slate-700 dark:hover:text-blue-400"
                >
                  {t.input.samples.tiktokMp3}
                </button>
                <button
                  type="button"
                  onClick={() => handleSampleClick('ig-story', 'ig-story')}
                  className="font-semibold text-slate-700 underline decoration-slate-300 underline-offset-4 transition-colors hover:text-blue-700 hover:decoration-blue-600 dark:text-slate-300 dark:decoration-slate-700 dark:hover:text-blue-400"
                >
                  {t.input.samples.igStory}
                </button>
                <button
                  type="button"
                  onClick={() => handleSampleClick('ig-media', 'ig-media')}
                  className="font-semibold text-slate-700 underline decoration-slate-300 underline-offset-4 transition-colors hover:text-blue-700 hover:decoration-blue-600 dark:text-slate-300 dark:decoration-slate-700 dark:hover:text-blue-400"
                >
                  {t.input.samples.igMedia}
                </button>
                <button
                  type="button"
                  onClick={() => handleSampleClick('capcut', 'capcut')}
                  className="font-semibold text-slate-700 underline decoration-slate-300 underline-offset-4 transition-colors hover:text-blue-700 hover:decoration-blue-600 dark:text-slate-300 dark:decoration-slate-700 dark:hover:text-blue-400"
                >
                  {t.input.samples.capcut}
                </button>
                <button
                  type="button"
                  onClick={() => handleSampleClick('x-twitter', 'x-twitter')}
                  className="font-semibold text-slate-700 underline decoration-slate-300 underline-offset-4 transition-colors hover:text-blue-700 hover:decoration-blue-600 dark:text-slate-300 dark:decoration-slate-700 dark:hover:text-blue-400"
                >
                  {t.input.samples.xTwitter}
                </button>
              </div>
            </div>

            {/* Loading Skeleton */}
            {isLoading && (
              <div
                aria-busy="true"
                aria-label="Loading extraction result"
                className="mx-auto mt-8 max-w-5xl rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="animate-pulse space-y-4">
                  <div className="h-4 w-48 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-7 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="grid grid-cols-1 gap-6 pt-4 lg:grid-cols-12">
                    <div className="h-64 rounded-xl bg-slate-200 lg:col-span-5 dark:bg-slate-800" />
                    <div className="space-y-3 lg:col-span-7">
                      <div className="h-16 rounded-xl bg-slate-200 dark:bg-slate-800" />
                      <div className="h-16 rounded-xl bg-slate-200 dark:bg-slate-800" />
                      <div className="h-16 rounded-xl bg-slate-200 dark:bg-slate-800" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Extraction Result */}
            {!isLoading && result && (
              <ResultShowcase
                result={result}
                lang={lang}
                onReset={() => {
                  setResult(null);
                  setInputValue('');
                  setErrorMessage(null);
                  inputRef.current?.focus();
                }}
              />
            )}
          </div>
        </section>

        <HistorySection
          items={history}
          filter={historyFilter}
          lang={lang}
          onFilterChange={setHistoryFilter}
          onReopen={handleReopenHistory}
          onRemove={(id) => setHistory((prev) => removeHistoryItem(prev, id))}
          onClearAll={() => setHistory([])}
        />

        <MarketingSections
          lang={lang}
          onSelectFeatureMode={handleSelectFeatureMode}
        />
      </main>

      {/* Quiet Footer with Language & Theme Controls */}
      <footer className="border-t border-slate-200 bg-white py-10 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <span className="font-display text-base font-bold text-slate-900 dark:text-white">
              {t.brand}
            </span>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {t.footer.disclaimer}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'id' ? 'en' : 'id'))}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'id' ? 'Bahasa: ID' : 'Language: EN'}</span>
            </button>

            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.footer.themeDark}</span>
                </>
              ) : (
                <>
                  <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.footer.themeLight}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
