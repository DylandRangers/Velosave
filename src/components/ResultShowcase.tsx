import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileJson,
  FolderDown,
  Loader2,
  Pause,
  PencilLine,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import type { ExtractionResult, MediaSlideItem } from '../types/downloader';
import { COPY } from '../lib/i18n';
import type { Language } from '../types/downloader';
import {
  applyCustomFilename,
  inferMimeTypeFromFilename,
  isHtmlContentTypeOrMagic,
  normalizeMediaContentType,
  withDownloadFilenameQuery,
} from '../lib/urlParser';
import { MediaThumb } from './MediaThumb';

interface ResultShowcaseProps {
  result: ExtractionResult;
  lang: Language;
  onReset: () => void;
}

export const ResultShowcase: React.FC<ResultShowcaseProps> = ({
  result,
  lang,
  onReset,
}) => {
  const t = COPY[lang].result;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const defaultHighlightSelection =
    result.kind === 'ig-story' &&
    (!result.slides || result.slides.length === 0) &&
    result.highlights &&
    result.highlights.length > 0
      ? result.highlights[0].id
      : 'active-stories';

  const [selectedHighlightId, setSelectedHighlightId] = useState<string>(defaultHighlightSelection);
  const [downloadedFeedback, setDownloadedFeedback] = useState<string | null>(null);
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [copiedPreset, setCopiedPreset] = useState(false);
  const [customFilename, setCustomFilename] = useState('');

  useEffect(() => {
    setIsPlayingAudio(false);
    setAudioCurrentTime(0);
    setAudioDuration(0);
    setSelectedHighlightId(defaultHighlightSelection);
    setDownloadedFeedback(null);
    setDownloadingKey(null);
    setDownloadError(null);
    setCopiedPreset(false);
    setCustomFilename('');
  }, [result.id, defaultHighlightSelection]);

  const toggleAudioPlayback = async () => {
    const el = audioRef.current;
    if (!el) return;
    if (isPlayingAudio) {
      el.pause();
      setIsPlayingAudio(false);
    } else {
      try {
        await el.play();
        setIsPlayingAudio(true);
      } catch {
        setIsPlayingAudio(false);
      }
    }
  };

  const formatTime = (sec: number) => {
    if (!Number.isFinite(sec) || sec <= 0) return '00:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const triggerDownloadNotice = (filename: string) => {
    setDownloadedFeedback(filename);
    window.setTimeout(() => {
      setDownloadedFeedback((prev) => (prev === filename ? null : prev));
    }, 3500);
  };

  const handleDownloadFile = async (
    downloadUrl: string,
    filename: string,
    key: string
  ): Promise<boolean> => {
    if (downloadingKey) return false;
    setDownloadError(null);
    setDownloadingKey(key);

    try {
      const response = await fetch(downloadUrl, { credentials: 'same-origin' });
      const contentType = response.headers.get('content-type') || '';

      if (!response.ok || isHtmlContentTypeOrMagic(contentType)) {
        throw new Error('upstream_unavailable');
      }

      const rawBlob = await response.blob();
      if (rawBlob.size === 0) {
        throw new Error('invalid_media_payload');
      }
      const headBuf = await rawBlob.slice(0, 128).arrayBuffer();
      const firstBytes = new Uint8Array(headBuf);
      if (isHtmlContentTypeOrMagic(contentType, firstBytes)) {
        throw new Error('invalid_media_payload');
      }

      const normalizedCt = normalizeMediaContentType(contentType, filename, downloadUrl);
      const baseCt = normalizedCt.split(';')[0].trim().toLowerCase();
      const mimeType =
        baseCt && baseCt !== 'application/octet-stream' && baseCt !== 'binary/octet-stream'
          ? baseCt
          : inferMimeTypeFromFilename(filename) || 'application/octet-stream';
      const effectiveFilename =
        filename.toLowerCase().endsWith('.mp4') && baseCt === 'audio/mpeg'
          ? filename.replace(/\.mp4$/i, '.mp3')
          : filename;
      const typedBlob =
        rawBlob.type === mimeType ? rawBlob : rawBlob.slice(0, rawBlob.size, mimeType);
      const blobUrl = URL.createObjectURL(typedBlob);

      const anchor = document.createElement('a');
      anchor.href = blobUrl;
      anchor.download = effectiveFilename;
      anchor.rel = 'noopener noreferrer';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);

      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 15_000);
      triggerDownloadNotice(effectiveFilename);
      return true;
    } catch {
      setDownloadError(
        lang === 'id'
          ? 'Gagal mengunduh berkas media asli (tautan CDN mungkin kedaluwarsa). Silakan klik Download ulang di atas untuk menyegarkan tautan.'
          : 'Unable to download the binary media file (the CDN link may have expired). Please re-submit the link above to refresh it.'
      );
      return false;
    } finally {
      setDownloadingKey(null);
    }
  };

  const handleBatchDownload = async (items: MediaSlideItem[]) => {
    let savedCount = 0;
    for (const item of items) {
      const ok = await handleDownloadFile(item.downloadUrl, item.filename, item.id);
      if (ok) savedCount += 1;
    }
    if (savedCount > 0) {
      triggerDownloadNotice(`${savedCount} file`);
    }
  };

  const handleCopyPresetLink = async (urlToCopy: string) => {
    try {
      await navigator.clipboard.writeText(urlToCopy);
      setCopiedPreset(true);
      window.setTimeout(() => setCopiedPreset(false), 2500);
    } catch {
      // ignore clipboard errors gracefully
    }
  };

  const handleSavePresetJson = () => {
    if (!result.presetInfo) return;
    const payload = {
      platform: 'capcut',
      templateId: result.presetInfo.templateId,
      title: result.title,
      authorName: result.authorName,
      authorHandle: result.authorHandle,
      presetUrl: result.presetInfo.templateUrl,
      deepLinkUrl: result.presetInfo.deepLinkUrl,
      shareUrl: result.presetInfo.shareUrl || result.sourceInput,
      aspectRatio: result.presetInfo.aspectRatio,
      resolution: result.resolutionLabel,
      duration: result.durationLabel,
      clipCount: result.presetInfo.clipCount,
      usageCount: result.presetInfo.usageCount,
      categories: result.presetInfo.categories,
      description: result.presetInfo.description,
      exportedAt: new Date().toISOString(),
    };
    const defaultJsonFilename = `capcut_preset_${result.presetInfo.templateId}.json`;
    const filename = applyCustomFilename(defaultJsonFilename, customFilename);
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const blobUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = blobUrl;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 30_000);
    triggerDownloadNotice(filename);
  };

  const downloadOptions = Array.isArray(result.downloadOptions)
    ? result.downloadOptions
    : [];
  const activeHighlight = result.highlights?.find((h) => h.id === selectedHighlightId);
  const rawDisplayedSlides: MediaSlideItem[] =
    result.kind === 'ig-story' && activeHighlight
      ? activeHighlight.items
      : result.slides || [];

  const extCounts = new Map<string, number>();
  for (const opt of downloadOptions) {
    const ext = (opt.filename.match(/\.([a-zA-Z0-9]{2,5})$/)?.[1] || '').toLowerCase();
    if (ext) extCounts.set(ext, (extCounts.get(ext) || 0) + 1);
  }
  const hasUsedExt = new Set<string>();
  const resolvedDownloadOptions = downloadOptions.map((opt, idx) => {
    const ext = (opt.filename.match(/\.([a-zA-Z0-9]{2,5})$/)?.[1] || '').toLowerCase();
    const isDuplicateExt = (extCounts.get(ext) || 0) > 1;
    let suffix = '';
    if (isDuplicateExt) {
      if (opt.primary || (!hasUsedExt.has(ext) && idx === 0)) {
        suffix = '';
      } else {
        suffix = opt.quality || String(idx + 1);
      }
    }
    if (ext) hasUsedExt.add(ext);
    const effectiveFilename = applyCustomFilename(opt.filename, customFilename, suffix);
    const effectiveUrl = withDownloadFilenameQuery(opt.downloadUrl, effectiveFilename);
    return { ...opt, filename: effectiveFilename, downloadUrl: effectiveUrl };
  });

  const displayedSlides: MediaSlideItem[] = rawDisplayedSlides.map((slide, idx) => {
    const ext = (slide.filename.match(/\.([a-zA-Z0-9]{2,5})$/)?.[1] || '').toLowerCase();
    const needSlideSuffix = rawDisplayedSlides.length > 1 || (extCounts.get(ext) || 0) > 0;
    const suffix = needSlideSuffix ? `slide_${idx + 1}` : '';
    const effectiveFilename = applyCustomFilename(slide.filename, customFilename, suffix);
    const effectiveUrl = withDownloadFilenameQuery(slide.downloadUrl, effectiveFilename);
    return { ...slide, filename: effectiveFilename, downloadUrl: effectiveUrl };
  });

  const primaryPreviewFilename =
    resolvedDownloadOptions.find((o) => o.primary)?.filename ||
    resolvedDownloadOptions[0]?.filename ||
    displayedSlides[0]?.filename ||
    '';

  const platformLabel =
    result.platform === 'tiktok'
      ? 'TikTok'
      : result.platform === 'capcut'
        ? 'CapCut'
        : result.platform === 'x'
          ? 'X (Twitter)'
          : 'Instagram';

  return (
    <section
      aria-label="Extraction result"
      data-testid="extraction-result"
      className="mx-auto mt-8 max-w-5xl rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 dark:border-slate-800 dark:bg-slate-900"
    >
      {result.isSample && (
        <div className="mb-5 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs font-medium text-blue-900 dark:border-blue-900/60 dark:bg-blue-950/50 dark:text-blue-200">
          {t.sampleNotice}
        </div>
      )}

      {/* Result Header Bar */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-blue-700 dark:text-blue-400">
              {platformLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span>{result.authorHandle}</span>
            {result.resolutionLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{result.resolutionLabel}</span>
              </>
            )}
            {result.durationLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{result.durationLabel}</span>
              </>
            )}
            {result.platform === 'tiktok' && result.kind !== 'tiktok-mp3' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-700 dark:text-emerald-400">
                  {t.noWatermarkTag}
                </span>
              </>
            )}
          </div>

          <h2 className="mt-2 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
            {result.title}
          </h2>

          {result.stats && (result.stats.likes || result.stats.comments || result.stats.shares) && (
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 font-mono dark:text-slate-400">
              {result.stats.likes && <span className="whitespace-nowrap">{result.stats.likes} likes</span>}
              {result.stats.comments && (
                <span className="whitespace-nowrap">· {result.stats.comments} comments</span>
              )}
              {result.stats.shares && (
                <span className="whitespace-nowrap">· {result.stats.shares} shares</span>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          {t.openNewSearch}
        </button>
      </div>

      {/* Main Content Layout */}
      <div className="mt-6 grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-start">
        {/* Preview Column */}
        <div className="lg:col-span-5">
          {result.kind === 'tiktok-mp3' || result.kind === 'ig-audio' || result.kind === 'x-audio' ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950/70">
              <div className="mx-auto aspect-square w-full max-w-[260px] overflow-hidden rounded-xl border border-slate-200 bg-slate-200 dark:border-slate-800 dark:bg-slate-800">
                <MediaThumb
                  src={result.coverUrl}
                  alt={result.audioTitle || result.title}
                  kind="audio"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="mt-5">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {t.audioTrackHeading}
                </p>
                <p className="mt-1 truncate text-base font-bold text-slate-900 dark:text-white">
                  {result.audioTitle || result.title}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {result.audioAuthor || result.authorName}
                </p>

                {result.audioPreviewUrl && (
                  <div className="mt-4 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                    <audio
                      ref={audioRef}
                      src={result.audioPreviewUrl}
                      preload="metadata"
                      onTimeUpdate={() => {
                        if (audioRef.current) {
                          setAudioCurrentTime(audioRef.current.currentTime);
                        }
                      }}
                      onLoadedMetadata={() => {
                        if (audioRef.current) {
                          setAudioDuration(audioRef.current.duration);
                        }
                      }}
                      onEnded={() => setIsPlayingAudio(false)}
                    />
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={toggleAudioPlayback}
                        aria-label={isPlayingAudio ? t.pauseAudio : t.previewAudio}
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-700 text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
                      >
                        {isPlayingAudio ? (
                          <Pause className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Play className="h-4 w-4 ml-0.5" aria-hidden="true" />
                        )}
                      </button>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between text-xs font-mono text-slate-600 dark:text-slate-300">
                          <span className="inline-flex items-center gap-1.5 font-sans font-medium">
                            <Volume2 className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                            {isPlayingAudio ? t.pauseAudio : t.previewAudio}
                          </span>
                          <span>
                            {formatTime(audioCurrentTime)} / {formatTime(audioDuration || 4)}
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                          <div
                            className="h-full bg-blue-700 transition-all duration-150 dark:bg-blue-500"
                            style={{
                              width: `${
                                audioDuration > 0
                                  ? Math.min(100, (audioCurrentTime / audioDuration) * 100)
                                  : isPlayingAudio
                                    ? 35
                                    : 0
                              }%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-950">
                {result.videoPreviewUrl ? (
                  <video
                    controls
                    playsInline
                    preload="metadata"
                    poster={result.coverUrl || undefined}
                    src={result.videoPreviewUrl}
                    className="aspect-[9/14] w-full max-h-[460px] bg-slate-950 object-contain"
                  />
                ) : (
                  <MediaThumb
                    src={activeHighlight ? activeHighlight.coverUrl : result.coverUrl}
                    alt={activeHighlight ? activeHighlight.title : result.title}
                    kind="image"
                    className="aspect-[3/4] w-full max-h-[440px] object-cover"
                  />
                )}
              </div>

              {/* Extracted Audio Preview Bar for CapCut, X (Twitter), and TikTok Slide/Live Photo posts */}
              {(result.kind === 'capcut-template' ||
                result.kind === 'x-video' ||
                result.kind === 'x-carousel' ||
                result.kind === 'tiktok-slide') &&
                result.audioPreviewUrl && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/70">
                  <audio
                    ref={audioRef}
                    src={result.audioPreviewUrl}
                    preload="none"
                    onTimeUpdate={() => {
                      if (audioRef.current) {
                        setAudioCurrentTime(audioRef.current.currentTime);
                      }
                    }}
                    onLoadedMetadata={() => {
                      if (audioRef.current) {
                        setAudioDuration(audioRef.current.duration);
                      }
                    }}
                    onEnded={() => setIsPlayingAudio(false)}
                  />
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={toggleAudioPlayback}
                      aria-label={isPlayingAudio ? t.pauseAudio : t.previewAudio}
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-700 text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
                    >
                      {isPlayingAudio ? (
                        <Pause className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Play className="h-4 w-4 ml-0.5" aria-hidden="true" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
                        <span className="inline-flex items-center gap-1.5 truncate font-semibold">
                          <Volume2 className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                          <span className="truncate">{result.audioTitle || t.audioTrackHeading}</span>
                        </span>
                        <span className="font-mono shrink-0">
                          {formatTime(audioCurrentTime)} /{' '}
                          {audioDuration > 0 ? formatTime(audioDuration) : result.durationLabel || '00:00'}
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className="h-full bg-blue-700 transition-all duration-150 dark:bg-blue-500"
                          style={{
                            width: `${
                              audioDuration > 0
                                ? Math.min(100, (audioCurrentTime / audioDuration) * 100)
                                : isPlayingAudio
                                  ? 30
                                  : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Download Options / Slides Column */}
        <div className="lg:col-span-7">
          {result.kind === 'capcut-template' && result.presetInfo && (
            <div
              data-testid="capcut-preset-card"
              className="mb-5 rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950/60"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-slate-900 uppercase dark:text-white">
                  <Sparkles className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                  {t.capcutPresetHeading}
                </span>
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  ID: {result.presetInfo.templateId}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 border-y border-slate-200 py-3 sm:grid-cols-4 dark:border-slate-800">
                <div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {t.capcutTemplateId}
                  </p>
                  <p className="mt-0.5 font-mono text-xs font-semibold text-slate-900 dark:text-white">
                    {result.durationLabel || '—'}
                  </p>
                </div>
                {result.presetInfo.clipCount !== undefined && (
                  <div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t.capcutSegments}
                    </p>
                    <p className="mt-0.5 font-mono text-xs font-semibold text-slate-900 dark:text-white">
                      {result.presetInfo.clipCount} klip
                    </p>
                  </div>
                )}
                {result.presetInfo.aspectRatio && (
                  <div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t.capcutRatio}
                    </p>
                    <p className="mt-0.5 font-mono text-xs font-semibold text-slate-900 dark:text-white">
                      {result.presetInfo.aspectRatio}
                    </p>
                  </div>
                )}
                {result.presetInfo.usageCount && (
                  <div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t.capcutUsage}
                    </p>
                    <p className="mt-0.5 font-mono text-xs font-semibold text-slate-900 dark:text-white">
                      {result.presetInfo.usageCount}×
                    </p>
                  </div>
                )}
              </div>

              {result.presetInfo.categories && result.presetInfo.categories.length > 0 && (
                <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-400">
                  {result.presetInfo.categories.join(' · ')}
                </p>
              )}

              <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                <a
                  href={result.presetInfo.templateUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.capcutOpenPreset}
                </a>

                <button
                  type="button"
                  onClick={() => void handleCopyPresetLink(result.presetInfo!.templateUrl)}
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 whitespace-nowrap transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  {copiedPreset ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                      {t.capcutCopied}
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.capcutCopyPreset}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleSavePresetJson}
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 whitespace-nowrap transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  <FileJson className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.capcutSaveJson}
                </button>
              </div>
            </div>
          )}

          {result.kind === 'ig-story' && (
            <div className="mb-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {t.highlightsHeading}
                </h3>
                {displayedSlides.length > 1 && (
                  <button
                    type="button"
                    disabled={Boolean(downloadingKey)}
                    onClick={() => void handleBatchDownload(displayedSlides)}
                    className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-blue-800 disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500"
                  >
                    <FolderDown className="h-4 w-4" aria-hidden="true" />
                    {t.downloadAllStories} ({displayedSlides.length})
                  </button>
                )}
              </div>

              {/* Story & Highlight Selector Tabs */}
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedHighlightId('active-stories')}
                  className={`min-h-[40px] rounded-lg border px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                    selectedHighlightId === 'active-stories'
                      ? 'border-blue-700 bg-blue-700 text-white dark:border-blue-500 dark:bg-blue-600'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {t.storyStripHeading} ({result.slides?.length || 0})
                </button>
                {result.highlights?.map((hl) => (
                  <button
                    key={hl.id}
                    type="button"
                    onClick={() => setSelectedHighlightId(hl.id)}
                    className={`min-h-[40px] rounded-lg border px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                      selectedHighlightId === hl.id
                        ? 'border-blue-700 bg-blue-700 text-white dark:border-blue-500 dark:bg-blue-600'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {hl.title} ({hl.itemCount})
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Custom Filename Input */}
          {(resolvedDownloadOptions.length > 0 || displayedSlides.length > 0) && (
            <div className="mb-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="custom-filename-input"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200"
                >
                  <PencilLine className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                  {t.customFilenameLabel}
                </label>
                {primaryPreviewFilename && (
                  <span
                    data-testid="custom-filename-preview"
                    className="max-w-full truncate font-mono text-[11px] text-slate-500 dark:text-slate-400"
                  >
                    {t.customFilenamePreview}:{' '}
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {primaryPreviewFilename}
                    </span>
                  </span>
                )}
              </div>
              <div className="relative mt-2">
                <input
                  id="custom-filename-input"
                  type="text"
                  value={customFilename}
                  maxLength={64}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder={t.customFilenamePlaceholder}
                  onChange={(e) => setCustomFilename(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-9 pl-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-600 focus:outline-2 focus:outline-offset-0 focus:outline-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
                />
                {customFilename && (
                  <button
                    type="button"
                    aria-label={t.customFilenameClear}
                    onClick={() => setCustomFilename('')}
                    className="absolute top-1/2 right-2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Direct Download Options List */}
          {resolvedDownloadOptions.length > 0 && (
            <div className="space-y-3">
              {resolvedDownloadOptions.map((opt) => {
                const isBusy = downloadingKey === opt.id;
                return (
                  <div
                    key={opt.id}
                    className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-950/60"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-white">
                          {opt.label}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                        {opt.sublabel}
                        <span className="mx-1.5" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-mono">
                          {opt.format} · {opt.quality}
                          {opt.sizeLabel ? ` · ${opt.sizeLabel}` : ''}
                        </span>
                      </p>
                    </div>

                    <a
                      href={opt.downloadUrl}
                      download={opt.filename}
                      aria-busy={isBusy}
                      onClick={(e) => {
                        e.preventDefault();
                        void handleDownloadFile(opt.downloadUrl, opt.filename, opt.id);
                      }}
                      className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                        opt.primary
                          ? 'bg-blue-700 text-white hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500'
                          : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800'
                      } ${downloadingKey ? 'pointer-events-none opacity-70' : ''}`}
                    >
                      {isBusy ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Download className="h-4 w-4" aria-hidden="true" />
                      )}
                      {isBusy ? (lang === 'id' ? 'Mengunduh...' : 'Saving...') : opt.format}
                    </a>
                  </div>
                );
              })}
            </div>
          )}

          {/* Slides / Carousel / Story Items Grid */}
          {displayedSlides.length > 0 && (
            <div className={downloadOptions.length > 0 ? 'mt-7 border-t border-slate-200 pt-6 dark:border-slate-800' : ''}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {result.kind === 'ig-story'
                    ? activeHighlight
                      ? activeHighlight.title
                      : t.storyStripHeading
                    : t.slidesHeading}{' '}
                  ({displayedSlides.length})
                </h3>
                {result.kind !== 'ig-story' && displayedSlides.length > 1 && (
                  <button
                    type="button"
                    disabled={Boolean(downloadingKey)}
                    onClick={() => void handleBatchDownload(displayedSlides)}
                    className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 whitespace-nowrap transition-colors hover:bg-slate-100 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                  >
                    <FolderDown className="h-4 w-4" aria-hidden="true" />
                    {t.downloadAllSlides}
                  </button>
                )}
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {displayedSlides.map((slide) => {
                  const isBusy = downloadingKey === slide.id;
                  return (
                    <div
                      key={slide.id}
                      className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/60"
                    >
                      <div className="aspect-[3/4] w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
                        <MediaThumb
                          src={slide.thumbnailUrl}
                          alt={slide.label}
                          kind={slide.type}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
                        <div>
                          <p className="text-xs font-semibold text-slate-900 dark:text-white">
                            {slide.label}
                          </p>
                          <p className="mt-1 text-xs font-mono text-slate-500 dark:text-slate-400">
                            {slide.resolution || 'HD'}
                            {slide.durationSec ? ` · 00:${String(slide.durationSec).padStart(2, '0')}` : ''}
                          </p>
                        </div>
                        <a
                          href={slide.downloadUrl}
                          download={slide.filename}
                          aria-busy={isBusy}
                          onClick={(e) => {
                            e.preventDefault();
                            void handleDownloadFile(slide.downloadUrl, slide.filename, slide.id);
                          }}
                          className={`inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 ${
                            downloadingKey ? 'pointer-events-none opacity-70' : ''
                          }`}
                        >
                          {isBusy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          {isBusy
                            ? lang === 'id'
                              ? 'Mengunduh...'
                              : 'Saving...'
                            : `Download ${slide.type === 'video' ? 'MP4' : 'JPG'}`}
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Download / Audio Track Secondary Link for TikTok Video */}
          {result.kind === 'tiktok-video' && result.audioPreviewUrl && (
            <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-300">
              <div className="min-w-0 truncate">
                <span className="font-semibold text-slate-900 dark:text-white">
                  {result.audioTitle || 'Original Sound'}
                </span>
                {result.audioAuthor && (
                  <span className="ml-2 text-slate-500 dark:text-slate-400">
                    {result.audioAuthor}
                  </span>
                )}
              </div>
              <a
                href={result.sourceInput}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline whitespace-nowrap shrink-0 dark:text-blue-400"
              >
                Sumber
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          )}

          {downloadError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800 dark:border-red-900/60 dark:bg-red-950/60 dark:text-red-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{downloadError}</span>
            </div>
          )}

          {downloadedFeedback && (
            <div
              role="status"
              className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-300"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {lang === 'id' ? 'Memulai unduhan:' : 'Starting download:'} {downloadedFeedback}
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

