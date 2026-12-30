import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import { execFile } from 'node:child_process';
import dns from 'node:dns';
import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { promisify } from 'node:util';

dns.setDefaultResultOrder('ipv4first');

process.on('unhandledRejection', (reason) => {
  console.error('[velosave] unhandledRejection:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('[velosave] uncaughtException:', err);
});
import {
  detectInputTarget,
  extractSaveTtCoverUrls,
  formatCreatorHandle,
  isAllowedDownloadHost,
  isAudioOnlyMediaUrl,
  isHtmlContentTypeOrMagic,
  normalizeMediaContentType,
  sanitizeDownloadFilename,
} from './src/lib/urlParser.ts';
import {
  buildLoudnormMeasureArgs,
  buildMasteringEncodeArgs,
  parseLoudnormStats,
  resolveAudioFormatAndBitrate,
  type AudioBitrateOption,
  type AudioOutputFormat,
} from './src/lib/audioMastering.ts';
import type {
  DownloaderMode,
  ExtractionResult,
  Language,
  MediaSlideItem,
  StoryHighlightGroup,
} from './src/types/downloader.ts';

const execFileAsync = promisify(execFile);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';
const ROOT_DIR = process.cwd();
const ASSETS_IMG_DIR = path.resolve(ROOT_DIR, 'src', 'assets', 'images');
const SAMPLE_CACHE_DIR = '/tmp/velosave-samples';

const SAMPLE_IMAGE_FILES = {
  tiktokVideo: 'sample_tiktok_video_1797122382553.jpg',
  tiktokAudio: 'sample_tiktok_audio_1797122382154.jpg',
  igStory: 'sample_ig_story_1797122383065.jpg',
  igCarousel: 'sample_ig_carousel_1797122383792.jpg',
} as const;

function buildSampleExtraction(
  sampleKey: 'tiktok-video' | 'tiktok-mp3' | 'ig-story' | 'ig-media' | 'capcut' | 'x-twitter',
  mode: DownloaderMode,
  sourceInput: string
): ExtractionResult {
  const now = new Date().toISOString();

  if (sampleKey === 'x-twitter') {
    return {
      id: `sample-x-${Date.now()}`,
      platform: 'x',
      kind: 'x-video',
      sourceInput,
      isSample: true,
      title: 'ONE WEEK. #AvengersDoomsday — Postingan Video X (Twitter)',
      authorName: 'Marvel Studios',
      authorHandle: '@marvelstudios',
      coverUrl: `/src/assets/images/${SAMPLE_IMAGE_FILES.tiktokVideo}`,
      durationLabel: '00:16',
      resolutionLabel: '1440×1080',
      audioTitle: 'Audio Postingan X — Marvel Studios',
      audioAuthor: '@marvelstudios',
      audioPreviewUrl: '/api/sample-file/audio-320?inline=1',
      videoPreviewUrl: '/api/sample-file/video-tiktok?inline=1',
      stats: {
        likes: '239.4K',
        comments: '2.5K',
        shares: '41.0K',
      },
      downloadOptions: [
        {
          id: 'x-mp4-hd',
          label: 'Download Video X Full HD (MP4)',
          sublabel: 'Kualitas tertinggi 1440×1080 MP4 dari video.twimg.com',
          format: 'MP4',
          quality: '1440×1080',
          sizeLabel: '1.4 MB',
          downloadUrl: '/api/sample-file/video-tiktok',
          filename: 'marvelstudios_2131418732064874769_1440x1080.mp4',
          primary: true,
        },
        {
          id: 'x-mp4-sd',
          label: 'Download Video X (MP4 720p)',
          sublabel: 'Resolusi seimbang 960×720 · Cepat diunduh',
          format: 'MP4',
          quality: '960×720',
          sizeLabel: '780 KB',
          downloadUrl: '/api/sample-file/video-tiktok',
          filename: 'marvelstudios_2131418732064874769_960x720.mp4',
        },
        {
          id: 'x-mp3-320',
          label: 'Audio MP3 (320 kbps CBR · Studio Master)',
          sublabel: 'Volume mantap, bass dalam, vokal jernih, tanpa distorsi',
          format: 'MP3',
          quality: '320 kbps CBR',
          downloadUrl: '/api/sample-file/audio-320',
          filename: 'marvelstudios_2131418732064874769_320kbps.mp3',
          isAudio: true,
        },
        {
          id: 'x-flac-24',
          label: 'Audio FLAC (24-bit Lossless · Studio Master)',
          sublabel: 'Mastering studio 48 kHz 24-bit tanpa kompresi ulang',
          format: 'FLAC',
          quality: '24-bit · 48 kHz',
          downloadUrl: '/api/sample-file/audio-flac',
          filename: 'marvelstudios_2131418732064874769_24bit.flac',
          isAudio: true,
        },
        {
          id: 'x-cover',
          label: 'Download Thumbnail Post (JPG)',
          sublabel: 'Gambar sampul resolusi penuh',
          format: 'JPG',
          quality: '1440×1080',
          sizeLabel: '190 KB',
          downloadUrl: '/api/sample-file/photo-tiktok-cover',
          filename: 'marvelstudios_2131418732064874769_cover.jpg',
        },
      ],
      extractedAt: now,
    };
  }

  if (sampleKey === 'capcut') {
    return {
      id: `sample-cc-${Date.now()}`,
      platform: 'capcut',
      kind: 'capcut-template',
      sourceInput,
      isSample: true,
      title: 'Kece Velocity Transition — Template & Preset CapCut',
      authorName: 'Ramze [AR]',
      authorHandle: '@ramze.ar',
      coverUrl: `/src/assets/images/${SAMPLE_IMAGE_FILES.tiktokVideo}`,
      durationLabel: '00:25',
      resolutionLabel: '720×960',
      audioTitle: 'Audio Ekstrak Template CapCut',
      audioAuthor: 'Ramze [AR]',
      audioPreviewUrl: '/api/sample-file/audio-320?inline=1',
      videoPreviewUrl: '/api/sample-file/video-tiktok?inline=1',
      presetInfo: {
        templateId: '7634035571085643015',
        templateUrl: 'https://www.capcut.com/id-id/template-detail/kece/7634035571085643015',
        deepLinkUrl: 'capcut://template/detail?template_id=7634035571085643015',
        shareUrl: sourceInput,
        aspectRatio: '3:4',
        clipCount: 1,
        usageCount: '93.1K',
        categories: ['Beat', 'For you', 'Status'],
        description: '#fyp',
      },
      stats: {
        likes: '5.5K',
        shares: '93.1K',
      },
      downloadOptions: [
        {
          id: 'cc-mp4',
          label: 'Download Video CapCut (MP4 HD)',
          sublabel: 'Video template MP4 bersih tanpa watermark',
          format: 'MP4',
          quality: '720×960',
          sizeLabel: '582 KB',
          downloadUrl: '/api/sample-file/video-tiktok',
          filename: 'capcut_kece_7634035571085643015.mp4',
          primary: true,
        },
        {
          id: 'cc-mp3-320',
          label: 'Audio MP3 (320 kbps CBR · Studio Master)',
          sublabel: 'Volume mantap, bass dalam, jernih & bebas distorsi',
          format: 'MP3',
          quality: '320 kbps CBR',
          downloadUrl: '/api/sample-file/audio-320',
          filename: 'capcut_kece_7634035571085643015_320kbps.mp3',
          isAudio: true,
        },
        {
          id: 'cc-flac-24',
          label: 'Audio FLAC (24-bit Lossless · Studio Master)',
          sublabel: 'Mastering studio 48 kHz 24-bit tanpa kompresi ulang',
          format: 'FLAC',
          quality: '24-bit · 48 kHz',
          downloadUrl: '/api/sample-file/audio-flac',
          filename: 'capcut_kece_7634035571085643015_24bit.flac',
          isAudio: true,
        },
        {
          id: 'cc-mp3-128',
          label: 'Audio MP3 (128 kbps CBR)',
          sublabel: 'Ukuran MP3 ringkas hasil mastering siap pakai',
          format: 'MP3',
          quality: '128 kbps CBR',
          downloadUrl: '/api/sample-file/audio-128',
          filename: 'capcut_kece_7634035571085643015_128kbps.mp3',
          isAudio: true,
        },
        {
          id: 'cc-cover',
          label: 'Download Cover Template (JPG)',
          sublabel: 'Gambar sampul resolusi penuh',
          format: 'JPG',
          quality: '720×960',
          sizeLabel: '660 KB',
          downloadUrl: '/api/sample-file/photo-tiktok-cover',
          filename: 'capcut_kece_cover.jpg',
        },
      ],
      extractedAt: now,
    };
  }

  if (sampleKey === 'tiktok-mp3' || (sampleKey === 'tiktok-video' && mode === 'tiktok-mp3')) {
    return {
      id: `sample-mp3-${Date.now()}`,
      platform: 'tiktok',
      kind: 'tiktok-mp3',
      sourceInput,
      isSample: true,
      title: 'Late Night Analog Synth Jam — Chill Lo-Fi Beat',
      authorName: 'Analog Studio',
      authorHandle: '@analog.studio',
      coverUrl: `/src/assets/images/${SAMPLE_IMAGE_FILES.tiktokAudio}`,
      durationLabel: '00:18',
      resolutionLabel: '320 kbps',
      audioTitle: 'Midnight Rhodes & Juno (Original Sound)',
      audioAuthor: 'Analog Studio',
      audioPreviewUrl: '/api/sample-file/audio-320?inline=1',
      stats: {
        likes: '142.8K',
        comments: '2.4K',
        shares: '18.1K',
      },
      downloadOptions: [
        {
          id: 'mp3-320',
          label: 'Download MP3 (320 kbps CBR · Studio Master)',
          sublabel: 'Volume lebih kencang, bass dalam, suara jernih tanpa distorsi',
          format: 'MP3',
          quality: '320 kbps CBR',
          downloadUrl: '/api/sample-file/audio-320',
          filename: 'analog_studio_midnight_rhodes_320kbps.mp3',
          primary: true,
          isAudio: true,
        },
        {
          id: 'flac-24',
          label: 'Download FLAC (24-bit Lossless · Studio Master)',
          sublabel: 'Output studio 24-bit / 48 kHz lossless tanpa kompresi ulang',
          format: 'FLAC',
          quality: '24-bit · 48 kHz',
          downloadUrl: '/api/sample-file/audio-flac',
          filename: 'analog_studio_midnight_rhodes_24bit.flac',
          isAudio: true,
        },
        {
          id: 'mp3-128',
          label: 'Download MP3 (128 kbps CBR)',
          sublabel: 'Ukuran ringkas hasil mastering · Cepat diunduh',
          format: 'MP3',
          quality: '128 kbps CBR',
          downloadUrl: '/api/sample-file/audio-128',
          filename: 'analog_studio_midnight_rhodes_128kbps.mp3',
          isAudio: true,
        },
        {
          id: 'cover-jpg',
          label: 'Simpan Cover Audio (JPG)',
          sublabel: 'Resolusi penuh 1080×1080',
          format: 'JPG',
          quality: '1080p',
          sizeLabel: '420 KB',
          downloadUrl: '/api/sample-file/cover-audio',
          filename: 'analog_studio_cover.jpg',
        },
      ],
      extractedAt: now,
    };
  }

  if (sampleKey === 'tiktok-video') {
    return {
      id: `sample-tt-${Date.now()}`,
      platform: 'tiktok',
      kind: 'tiktok-video',
      sourceInput,
      isSample: true,
      title: 'Golden hour concrete lines — Osaka skate session raw clip',
      authorName: 'Urban Skate',
      authorHandle: '@urban.skate',
      coverUrl: `/src/assets/images/${SAMPLE_IMAGE_FILES.tiktokVideo}`,
      durationLabel: '00:12',
      resolutionLabel: '1080×1920',
      audioTitle: 'Original Sound - Urban Skate',
      audioAuthor: '@urban.skate',
      audioPreviewUrl: '/api/sample-file/audio-192?inline=1',
      videoPreviewUrl: '/api/sample-file/video-tiktok?inline=1',
      stats: {
        likes: '328.4K',
        comments: '4.1K',
        shares: '29.7K',
      },
      downloadOptions: [
        {
          id: 'tt-hd',
          label: 'Download HD (Tanpa Watermark)',
          sublabel: 'Server 1 · MP4 1080p Full HD bersih',
          format: 'MP4',
          quality: '1080p HD',
          sizeLabel: '4.8 MB',
          downloadUrl: '/api/sample-file/video-tiktok',
          filename: 'urban_skate_hd_nowatermark.mp4',
          primary: true,
        },
        {
          id: 'tt-sd',
          label: 'Download MP4 (Server 2)',
          sublabel: 'Server cadangan cepat · Tanpa watermark',
          format: 'MP4',
          quality: '720p',
          sizeLabel: '2.6 MB',
          downloadUrl: '/api/sample-file/video-tiktok',
          filename: 'urban_skate_sd_nowatermark.mp4',
        },
        {
          id: 'tt-wm',
          label: 'Download Dengan Watermark',
          sublabel: 'Versi asli dengan tanda air kreator',
          format: 'MP4',
          quality: '720p WM',
          sizeLabel: '2.7 MB',
          downloadUrl: '/api/sample-file/video-tiktok',
          filename: 'urban_skate_watermark.mp4',
        },
        {
          id: 'tt-mp3',
          label: 'Audio MP3 (320 kbps CBR · Studio Master)',
          sublabel: 'Bass nendang, suara jernih, tanpa pecah atau distorsi',
          format: 'MP3',
          quality: '320 kbps CBR',
          downloadUrl: '/api/sample-file/audio-320',
          filename: 'urban_skate_sound_320kbps.mp3',
          isAudio: true,
        },
        {
          id: 'tt-flac',
          label: 'Audio FLAC (24-bit Lossless · Studio Master)',
          sublabel: 'Mastering studio 24-bit / 48 kHz tanpa kompresi ulang',
          format: 'FLAC',
          quality: '24-bit · 48 kHz',
          downloadUrl: '/api/sample-file/audio-flac',
          filename: 'urban_skate_sound_24bit.flac',
          isAudio: true,
        },
      ],
      extractedAt: now,
    };
  }

  if (sampleKey === 'ig-story') {
    return {
      id: `sample-igs-${Date.now()}`,
      platform: 'instagram',
      kind: 'ig-story',
      sourceInput: '@bali.journal',
      isSample: true,
      title: 'Active Stories & Highlights — @bali.journal',
      authorName: 'Bali Coastal Journal',
      authorHandle: '@bali.journal',
      coverUrl: `/src/assets/images/${SAMPLE_IMAGE_FILES.igStory}`,
      durationLabel: '3 Story Aktif',
      resolutionLabel: '1080×1920',
      downloadOptions: [],
      slides: [
        {
          id: 'story-1',
          index: 1,
          type: 'video',
          thumbnailUrl: `/src/assets/images/${SAMPLE_IMAGE_FILES.igStory}`,
          previewUrl: '/api/sample-file/video-ig-story?inline=1',
          downloadUrl: '/api/sample-file/video-ig-story',
          filename: 'bali_journal_story_01.mp4',
          resolution: '1080×1920',
          durationSec: 8,
          label: 'Story 1 · Video MP4 (2 jam lalu)',
        },
        {
          id: 'story-2',
          index: 2,
          type: 'image',
          thumbnailUrl: `/src/assets/images/${SAMPLE_IMAGE_FILES.igCarousel}`,
          downloadUrl: '/api/sample-file/photo-ig-carousel',
          filename: 'bali_journal_story_02.jpg',
          resolution: '1080×1350',
          label: 'Story 2 · Foto HD (4 jam lalu)',
        },
        {
          id: 'story-3',
          index: 3,
          type: 'image',
          thumbnailUrl: `/src/assets/images/${SAMPLE_IMAGE_FILES.tiktokVideo}`,
          downloadUrl: '/api/sample-file/photo-tiktok-cover',
          filename: 'bali_journal_story_03.jpg',
          resolution: '1080×1920',
          label: 'Story 3 · Foto HD (6 jam lalu)',
        },
      ],
      highlights: [
        {
          id: 'hl-uluwatu',
          title: 'Uluwatu Cliffs',
          coverUrl: `/src/assets/images/${SAMPLE_IMAGE_FILES.igStory}`,
          itemCount: 2,
          items: [
            {
              id: 'hl-1',
              index: 1,
              type: 'video',
              thumbnailUrl: `/src/assets/images/${SAMPLE_IMAGE_FILES.igStory}`,
              downloadUrl: '/api/sample-file/video-ig-story',
              filename: 'uluwatu_highlight_01.mp4',
              resolution: '1080×1920',
              durationSec: 10,
              label: 'Highlight 1 · Video MP4',
            },
            {
              id: 'hl-2',
              index: 2,
              type: 'image',
              thumbnailUrl: `/src/assets/images/${SAMPLE_IMAGE_FILES.igCarousel}`,
              downloadUrl: '/api/sample-file/photo-ig-carousel',
              filename: 'uluwatu_highlight_02.jpg',
              resolution: '1080×1350',
              label: 'Highlight 2 · Foto HD',
            },
          ],
        },
        {
          id: 'hl-coffee',
          title: 'Morning Espresso',
          coverUrl: `/src/assets/images/${SAMPLE_IMAGE_FILES.igCarousel}`,
          itemCount: 2,
          items: [
            {
              id: 'hl-3',
              index: 1,
              type: 'image',
              thumbnailUrl: `/src/assets/images/${SAMPLE_IMAGE_FILES.igCarousel}`,
              downloadUrl: '/api/sample-file/photo-ig-carousel',
              filename: 'morning_espresso_01.jpg',
              resolution: '1080×1350',
              label: 'Highlight 1 · Foto HD',
            },
            {
              id: 'hl-4',
              index: 2,
              type: 'image',
              thumbnailUrl: `/src/assets/images/${SAMPLE_IMAGE_FILES.tiktokAudio}`,
              downloadUrl: '/api/sample-file/cover-audio',
              filename: 'morning_espresso_02.jpg',
              resolution: '1080×1080',
              label: 'Highlight 2 · Foto HD',
            },
          ],
        },
      ],
      extractedAt: now,
    };
  }

  // ig-media (Carousel + Reels)
  return {
    id: `sample-igm-${Date.now()}`,
    platform: 'instagram',
    kind: 'ig-carousel',
    sourceInput,
    isSample: true,
    title: 'Morning Film & Espresso Notes — 3-Slide Carousel',
    authorName: 'Studio Linen',
    authorHandle: '@studio.linen',
    coverUrl: `/src/assets/images/${SAMPLE_IMAGE_FILES.igCarousel}`,
    durationLabel: '3 Slide Media',
    resolutionLabel: '1080×1350',
    stats: {
      likes: '48.2K',
      comments: '612',
    },
    downloadOptions: [
      {
        id: 'ig-reel-mp4',
        label: 'Download Video Reel (MP4 HD)',
        sublabel: 'Resolusi asli 1080p tanpa kompresi ulang',
        format: 'MP4',
        quality: '1080p HD',
        sizeLabel: '3.9 MB',
        downloadUrl: '/api/sample-file/video-ig-story',
        filename: 'studio_linen_reel_hd.mp4',
        primary: true,
      },
      {
        id: 'ig-cover-jpg',
        label: 'Download Foto Utama (JPG HD)',
        sublabel: 'Berkas gambar penuh 1080×1350',
        format: 'JPG',
        quality: '1080p',
        sizeLabel: '920 KB',
        downloadUrl: '/api/sample-file/photo-ig-carousel',
        filename: 'studio_linen_slide_01.jpg',
      },
    ],
    slides: [
      {
        id: 'car-1',
        index: 1,
        type: 'image',
        thumbnailUrl: `/src/assets/images/${SAMPLE_IMAGE_FILES.igCarousel}`,
        downloadUrl: '/api/sample-file/photo-ig-carousel',
        filename: 'studio_linen_carousel_01.jpg',
        resolution: '1080×1350',
        label: 'Slide 1 · Foto HD',
      },
      {
        id: 'car-2',
        index: 2,
        type: 'video',
        thumbnailUrl: `/src/assets/images/${SAMPLE_IMAGE_FILES.igStory}`,
        previewUrl: '/api/sample-file/video-ig-story?inline=1',
        downloadUrl: '/api/sample-file/video-ig-story',
        filename: 'studio_linen_carousel_02.mp4',
        resolution: '1080×1920',
        durationSec: 6,
        label: 'Slide 2 · Video Reels MP4',
      },
      {
        id: 'car-3',
        index: 3,
        type: 'image',
        thumbnailUrl: `/src/assets/images/${SAMPLE_IMAGE_FILES.tiktokAudio}`,
        downloadUrl: '/api/sample-file/cover-audio',
        filename: 'studio_linen_carousel_03.jpg',
        resolution: '1080×1080',
        label: 'Slide 3 · Foto HD',
      },
    ],
    extractedAt: now,
  };
}

function formatCompactCount(value: unknown): string | undefined {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return undefined;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return String(num);
}

function formatDuration(seconds: unknown): string | undefined {
  const sec = Number(seconds);
  if (!Number.isFinite(sec) || sec <= 0) return undefined;
  const mins = Math.floor(sec / 60);
  const rem = Math.floor(sec % 60);
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function makeProxyUrl(rawRemoteUrl: string, filename: string, inline = false): string {
  const params = new URLSearchParams({
    url: rawRemoteUrl,
    filename,
  });
  if (inline) {
    params.set('inline', '1');
  }
  return `/api/proxy-download?${params.toString()}`;
}

function formatSizeBytes(bytes: unknown): string | undefined {
  const num = Number(bytes);
  if (!Number.isFinite(num) || num <= 0) return undefined;
  if (num >= 1024 * 1024) return `${(num / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.round(num / 1024)} KB`;
}

function isTimeoutError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  return (
    err.name === 'TimeoutError' ||
    err.name === 'AbortError' ||
    /timeout|aborted/i.test(err.message)
  );
}

function formatFriendlyError(err: unknown, lang: Language): string {
  if (isTimeoutError(err)) {
    return lang === 'id'
      ? 'Server sumber membutuhkan waktu terlalu lama untuk merespons. Silakan coba kirim ulang tautan beberapa detik lagi.'
      : 'The upstream media server took too long to respond. Please retry your link in a moment.';
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return lang === 'id' ? 'Gagal memproses tautan media.' : 'Failed to process media link.';
}

const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

function isTikTokHost(hostname: string): boolean {
  const h = hostname.toLowerCase();
  return h === 'tiktok.com' || h.endsWith('.tiktok.com');
}

function cleanTikTokTrackingParams(rawUrl: string): string {
  try {
    const u = new URL(rawUrl);
    if (!isTikTokHost(u.hostname)) return rawUrl;

    // Strip noisy share/tracking query params that can break upstream URL parsers
    const canonicalMatch = u.pathname.match(/\/@[^/]+\/(video|photo)\/(\d+)/i);
    if (canonicalMatch) {
      return `https://www.tiktok.com${canonicalMatch[0]}`;
    }
    const mobileVMatch = u.pathname.match(/^\/v\/(\d+)(?:\.html)?/i);
    if (mobileVMatch) {
      return `https://www.tiktok.com/@tiktok/video/${mobileVMatch[1]}`;
    }

    u.search = '';
    u.hash = '';
    return u.toString();
  } catch {
    return rawUrl;
  }
}

async function resolveTikTokShortlink(rawUrl: string): Promise<string> {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();
    const isShortlink =
      host === 'vm.tiktok.com' ||
      host === 'vt.tiktok.com' ||
      host === 'm.tiktok.com' ||
      parsed.pathname.startsWith('/t/');

    if (!isShortlink) {
      return cleanTikTokTrackingParams(rawUrl);
    }

    let currentUrl = rawUrl;
    for (let hop = 0; hop < 6; hop += 1) {
      const checkUrl = new URL(currentUrl);
      if (checkUrl.protocol !== 'https:' || !isTikTokHost(checkUrl.hostname)) {
        break;
      }

      const resp = await fetch(currentUrl, {
        method: 'GET',
        redirect: 'manual',
        headers: {
          'User-Agent': BROWSER_UA,
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
        },
        signal: AbortSignal.timeout(7000),
      });

      if (resp.status >= 300 && resp.status < 400) {
        const loc = resp.headers.get('location');
        if (!loc) break;
        const nextUrl = new URL(loc, currentUrl).toString();
        currentUrl = nextUrl;
        if (/\/@[^/]+\/(video|photo)\/\d+/i.test(currentUrl)) {
          return cleanTikTokTrackingParams(currentUrl);
        }
        continue;
      }

      if (resp.ok) {
        const html = await resp.text();
        const canonicalMatch =
          html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["'](https:\/\/[^"']+)["']/i) ||
          html.match(/<meta[^>]+property=["']og:url["'][^>]+content=["'](https:\/\/[^"']+)["']/i) ||
          html.match(/"canonical"\s*:\s*"(https:[^"]+)"/i);
        const found = canonicalMatch?.[1]?.replace(/\\\//g, '/');
        if (found && isTikTokHost(new URL(found).hostname)) {
          return cleanTikTokTrackingParams(found);
        }
      }
      break;
    }

    return cleanTikTokTrackingParams(currentUrl);
  } catch {
    return cleanTikTokTrackingParams(rawUrl);
  }
}

type TikWmPayload = {
  code?: number;
  msg?: string;
  data?: {
    id?: string;
    title?: string;
    cover?: string;
    origin_cover?: string;
    duration?: number;
    play?: string;
    hdplay?: string;
    wmplay?: string;
    size?: number;
    hd_size?: number;
    wm_size?: number;
    music?: string;
    music_info?: {
      title?: string;
      author?: string;
      play?: string;
      cover?: string;
    };
    author?: {
      unique_id?: string;
      nickname?: string;
      avatar?: string;
    };
    images?: string[];
    live_images?: string[];
    digg_count?: number;
    comment_count?: number;
    share_count?: number;
  };
};

async function fetchTikWm(targetUrl: string, hd: boolean, timeoutMs: number): Promise<TikWmPayload> {
  const resp = await fetch('https://www.tikwm.com/api/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/json',
      'User-Agent': BROWSER_UA,
    },
    body: new URLSearchParams({
      url: targetUrl,
      hd: hd ? '1' : '0',
    }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!resp.ok) {
    throw new Error(`Extractor status ${resp.status}`);
  }
  return (await resp.json()) as TikWmPayload;
}

async function extractTikTokFromHtml(
  targetUrl: string,
  mode: DownloaderMode,
  lang: Language
): Promise<ExtractionResult | null> {
  try {
    const resp = await fetch(targetUrl, {
      headers: {
        'User-Agent': BROWSER_UA,
        Accept: 'text/html,application/xhtml+xml',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      signal: AbortSignal.timeout(9000),
    });
    if (!resp.ok) return null;
    const html = await resp.text();
    const match = html.match(
      /<script[^>]*id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/
    );
    if (!match?.[1]) return null;

    const json = JSON.parse(match[1]) as {
      __DEFAULT_SCOPE__?: {
        'webapp.video-detail'?: {
          itemInfo?: {
            itemStruct?: {
              id?: string;
              desc?: string;
              author?: {
                uniqueId?: string;
                nickname?: string;
              };
              video?: {
                duration?: number;
                cover?: string;
                originCover?: string;
                playAddr?: string;
                downloadAddr?: string;
              };
              music?: {
                title?: string;
                authorName?: string;
                playUrl?: string;
                coverLarge?: string;
                coverMedium?: string;
                coverThumb?: string;
              };
              imagePost?: {
                images?: Array<{ imageURL?: { urlList?: string[] } }>;
              };
              stats?: {
                diggCount?: number;
                commentCount?: number;
                shareCount?: number;
              };
            };
          };
        };
      };
    };

    const item = json.__DEFAULT_SCOPE__?.['webapp.video-detail']?.itemInfo?.itemStruct;
    if (!item) return null;

    const uniqueId = item.author?.uniqueId || 'tiktok.user';
    const baseSlug = sanitizeDownloadFilename(`${uniqueId}_${item.id || 'media'}`, 'tmp').replace(
      /\.tmp$/,
      ''
    );

    const rawPlayAddr = item.video?.playAddr;
    const rawDlAddr = item.video?.downloadAddr;
    const musicUrl = item.music?.playUrl;
    const playAddr =
      rawPlayAddr && !isAudioOnlyMediaUrl(rawPlayAddr, musicUrl || '') ? rawPlayAddr : undefined;
    const dlAddr =
      rawDlAddr && !isAudioOnlyMediaUrl(rawDlAddr, musicUrl || '') ? rawDlAddr : undefined;
    const rawVideoCover = item.video?.originCover || item.video?.cover || '';
    const rawMusicCover =
      item.music?.coverLarge || item.music?.coverMedium || item.music?.coverThumb || '';
    const imageSlides = item.imagePost?.images
      ?.map((img) => img.imageURL?.urlList?.[0])
      .filter((u): u is string => Boolean(u && isAllowedDownloadHost(u)));
    const coverUrlRaw =
      mode === 'tiktok-mp3'
        ? rawMusicCover || rawVideoCover || imageSlides?.[0] || ''
        : rawVideoCover || imageSlides?.[0] || rawMusicCover || '';

    if (!playAddr && !dlAddr && !musicUrl && (!imageSlides || imageSlides.length === 0)) {
      return null;
    }

    const downloadOptions: ExtractionResult['downloadOptions'] = [];
    if (playAddr && isAllowedDownloadHost(playAddr)) {
      const fname = `${baseSlug}_nowatermark.mp4`;
      downloadOptions.push({
        id: 'tt-hd',
        label: lang === 'id' ? 'Download MP4 (Tanpa Watermark)' : 'Download MP4 (No Watermark)',
        sublabel: lang === 'id' ? 'Aliran video langsung' : 'Direct video stream',
        format: 'MP4',
        quality: 'HD',
        downloadUrl: makeProxyUrl(playAddr, fname, false),
        filename: fname,
        primary: mode !== 'tiktok-mp3',
      });
    }
    if (dlAddr && dlAddr !== playAddr && isAllowedDownloadHost(dlAddr)) {
      const fname = `${baseSlug}_server2.mp4`;
      downloadOptions.push({
        id: 'tt-wm',
        label: lang === 'id' ? 'Download MP4 (Server 2)' : 'Download MP4 (Server 2)',
        sublabel: lang === 'id' ? 'Versi cadangan TikTok' : 'Backup TikTok video stream',
        format: 'MP4',
        quality: 'SD',
        downloadUrl: makeProxyUrl(dlAddr, fname, false),
        filename: fname,
      });
    }
    if (musicUrl && isAllowedDownloadHost(musicUrl)) {
      downloadOptions.push(
        ...buildMasteredAudioOptions(musicUrl, baseSlug, lang, {
          idPrefix: 'tt',
          primary: mode === 'tiktok-mp3',
          subtitle: item.music?.title || 'Original Sound',
        })
      );
    }

    const slides =
      imageSlides && imageSlides.length > 0
        ? imageSlides.map((u, idx) => {
            const fname = `${baseSlug}_slide_${idx + 1}.jpg`;
            return {
              id: `tt-slide-${idx + 1}`,
              index: idx + 1,
              type: 'image' as const,
              thumbnailUrl: makeProxyUrl(u, fname, true),
              downloadUrl: makeProxyUrl(u, fname, false),
              filename: fname,
              label: `Slide ${idx + 1} · Foto JPG`,
            };
          })
        : undefined;

    return {
      id: `tt-${item.id || 'media'}-${Date.now()}`,
      platform: 'tiktok',
      kind: slides ? 'tiktok-slide' : mode === 'tiktok-mp3' ? 'tiktok-mp3' : 'tiktok-video',
      sourceInput: targetUrl,
      isSample: false,
      title: item.desc || 'TikTok Video',
      authorName: item.author?.nickname || uniqueId,
      authorHandle: formatCreatorHandle(uniqueId, 'tiktok.user'),
      coverUrl:
        coverUrlRaw && isAllowedDownloadHost(coverUrlRaw)
          ? makeProxyUrl(coverUrlRaw, `${baseSlug}_cover.jpg`, true)
          : '',
      durationLabel: formatDuration(item.video?.duration),
      audioTitle: item.music?.title,
      audioAuthor: item.music?.authorName,
      audioPreviewUrl:
        musicUrl && isAllowedDownloadHost(musicUrl)
          ? makeProxyUrl(musicUrl, `${baseSlug}_preview.mp3`, true)
          : undefined,
      videoPreviewUrl:
        playAddr && isAllowedDownloadHost(playAddr)
          ? makeProxyUrl(playAddr, `${baseSlug}_preview.mp4`, true)
          : undefined,
      stats: {
        likes: formatCompactCount(item.stats?.diggCount),
        comments: formatCompactCount(item.stats?.commentCount),
        shares: formatCompactCount(item.stats?.shareCount),
      },
      downloadOptions,
      slides,
      extractedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

function decodeSssTikCdnUrl(rawHref: string): string | null {
  try {
    const cleanHref = rawHref.replace(/&amp;/g, '&').trim();
    const b64Match = cleanHref.match(/tikcdn\.io\/ssstik\/[a-z]+\/([A-Za-z0-9+/=_-]+)/i);
    if (b64Match?.[1]) {
      const normalizedB64 = b64Match[1].replace(/-/g, '+').replace(/_/g, '/');
      const decoded = Buffer.from(normalizedB64, 'base64').toString('utf8');
      if (decoded.startsWith('https://') && isAllowedDownloadHost(decoded)) {
        return decoded;
      }
    }
    if (cleanHref.startsWith('https://') && isAllowedDownloadHost(cleanHref)) {
      return cleanHref;
    }
  } catch {
    // ignore malformed URLs
  }
  return null;
}

function extractCookieHeader(headers: Headers): string {
  const getSetCookie = (headers as unknown as { getSetCookie?: () => string[] }).getSetCookie;
  if (typeof getSetCookie === 'function') {
    return getSetCookie
      .call(headers)
      .map((c) => c.split(';')[0]?.trim())
      .filter(Boolean)
      .join('; ');
  }
  const single = headers.get('set-cookie');
  return single ? single.split(';')[0]?.trim() || '' : '';
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&#34;|&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, code) => {
      const n = Number(code);
      return Number.isFinite(n) ? String.fromCodePoint(n) : _;
    });
}

function normalizeSssTikCover(rawCover: string, baseSlug: string): string {
  if (rawCover && isAllowedDownloadHost(rawCover)) {
    return makeProxyUrl(rawCover, `${baseSlug}_cover.jpg`, true);
  }
  return '';
}

async function fetchSaveTtHtml(resolvedUrl: string): Promise<string | null> {
  try {
    const homeResp = await fetch('https://savett.cc/en1/download', {
      headers: {
        'User-Agent': BROWSER_UA,
        'Accept-Language': 'en-US,en;q=0.9',
      },
      signal: AbortSignal.timeout(8000),
    });
    if (!homeResp.ok) return null;
    const cookieHeader = extractCookieHeader(homeResp.headers);
    const homeHtml = await homeResp.text();
    const csrf =
      homeHtml.match(/name=["']csrf_token["'][^>]*value=["']([^"']+)["']/i)?.[1] ||
      homeHtml.match(/value=["']([^"']+)["'][^>]*name=["']csrf_token["']/i)?.[1];
    if (!csrf) return null;

    const dlResp = await fetch('https://savett.cc/en1/download', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': BROWSER_UA,
        Origin: 'https://savett.cc',
        Referer: 'https://savett.cc/en1/download',
        ...(cookieHeader ? { Cookie: cookieHeader } : {}),
      },
      body: new URLSearchParams({
        csrf_token: csrf,
        url: resolvedUrl,
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!dlResp.ok) return null;
    return await dlResp.text();
  } catch {
    return null;
  }
}

async function pickFirstAliveCoverUrl(candidates: string[]): Promise<string | null> {
  for (const candidate of candidates) {
    if (!candidate || !isAllowedDownloadHost(candidate)) continue;
    const probe = await probeTikTokMediaLiveness(candidate);
    if (probe.alive) {
      return candidate;
    }
  }
  return null;
}

function appendCoverDownloadOption(
  result: ExtractionResult,
  coverRaw: string,
  baseSlug: string,
  lang: Language,
  idPrefix: string
): void {
  if (!coverRaw || !isAllowedDownloadHost(coverRaw)) return;
  const coverId = `${idPrefix}-cover`;
  if (result.downloadOptions.some((opt) => opt.id === coverId)) return;
  const coverDownloadName = `${baseSlug}_cover.jpg`;
  result.downloadOptions.push({
    id: coverId,
    label: lang === 'id' ? 'Cover Artwork Audio (JPG)' : 'Audio Cover Artwork (JPG)',
    sublabel: lang === 'id' ? 'Gambar sampul asli resolusi tinggi' : 'Original high-resolution cover artwork',
    format: 'JPG',
    quality: 'HD',
    downloadUrl: makeProxyUrl(coverRaw, coverDownloadName, false),
    filename: coverDownloadName,
  });
}

async function fetchTikTokOembed(targetUrl: string): Promise<{
  title: string;
  author: string;
  thumb: string;
}> {
  try {
    const resp = await fetch(`https://www.tiktok.com/oembed?url=${encodeURIComponent(targetUrl)}`, {
      headers: { 'User-Agent': BROWSER_UA },
      signal: AbortSignal.timeout(5000),
    });
    if (!resp.ok) return { title: '', author: '', thumb: '' };
    const oj = (await resp.json().catch(() => null)) as {
      title?: string;
      author_name?: string;
      thumbnail_url?: string;
    } | null;
    return {
      title: oj?.title || '',
      author: oj?.author_name || '',
      thumb: oj?.thumbnail_url || '',
    };
  } catch {
    return { title: '', author: '', thumb: '' };
  }
}

async function postSssTikOnce(targetUrl: string): Promise<string> {
  const homeResp = await fetch('https://ssstik.io/id/download-tiktok-mp3', {
    headers: {
      'User-Agent': BROWSER_UA,
      'Accept-Language': 'id-ID,id;q=0.9,en;q=0.8',
    },
    signal: AbortSignal.timeout(8000),
  });
  if (!homeResp.ok) return '';

  const cookieHeader = extractCookieHeader(homeResp.headers);
  const homeHtml = await homeResp.text();
  const tt =
    homeHtml.match(/s_tt\s*=\s*["']([^"']+)["']/)?.[1] ||
    homeHtml.match(/tt:\s*["']([^"']+)["']/)?.[1];
  if (!tt) return '';

  const dlResp = await fetch('https://ssstik.io/abc?url=dl', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
      'User-Agent': BROWSER_UA,
      'HX-Request': 'true',
      'HX-Target': 'target',
      'HX-Current-URL': 'https://ssstik.io/id/download-tiktok-mp3',
      Origin: 'https://ssstik.io',
      Referer: 'https://ssstik.io/id/download-tiktok-mp3',
      ...(cookieHeader ? { Cookie: cookieHeader } : {}),
    },
    body: new URLSearchParams({
      id: targetUrl,
      locale: 'id',
      tt,
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!dlResp.ok) return '';
  return await dlResp.text();
}

async function probeTikTokMediaLiveness(url: string): Promise<{
  alive: boolean;
  sizeLabel?: string;
}> {
  try {
    const resp = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      headers: {
        'User-Agent': BROWSER_UA,
        Range: 'bytes=0-1',
      },
      signal: AbortSignal.timeout(4000),
    });
    const ct = resp.headers.get('content-type') || '';
    const isDefinitivelyDead =
      resp.status === 401 ||
      resp.status === 403 ||
      resp.status === 404 ||
      resp.status === 410 ||
      resp.status >= 500 ||
      isHtmlContentTypeOrMagic(ct);

    let sizeLabel: string | undefined;
    if (resp.status === 206) {
      const rangeMatch = (resp.headers.get('content-range') || '').match(/\/(\d+)$/);
      sizeLabel = formatSizeBytes(rangeMatch?.[1] || null);
    } else if (resp.ok) {
      sizeLabel = formatSizeBytes(resp.headers.get('content-length'));
    }

    await resp.body?.cancel().catch(() => {});
    if (isDefinitivelyDead) {
      return { alive: false };
    }
    return { alive: true, sizeLabel };
  } catch {
    // Do not falsely discard a URL on transient probe timeouts
    return { alive: true };
  }
}

async function extractTikTokViaSssTik(
  resolvedUrl: string,
  originalInput: string,
  mode: DownloaderMode,
  lang: Language
): Promise<ExtractionResult | null> {
  try {
    const [firstHtml, oembed] = await Promise.all([
      postSssTikOnce(resolvedUrl),
      fetchTikTokOembed(resolvedUrl),
    ]);

    let resultHtml = firstHtml;
    if (!resultHtml || !resultHtml.includes('download_link')) {
      await new Promise((r) => setTimeout(r, 1500));
      resultHtml = await postSssTikOnce(resolvedUrl);
    }

    if (!resultHtml || !resultHtml.includes('download_link')) {
      return null;
    }

    const anchors = [
      ...resultHtml.matchAll(
        /<a\s+[^>]*href=["']([^"']+)["'][^>]*class=["']([^"']+)["'][^>]*>/gi
      ),
    ];
    let rawMp3Primary: string | null = null;
    let rawMp3Mirror: string | null = null;
    let rawVideoNoWm: string | null = null;
    let rawVideoHd: string | null = null;

    for (const m of anchors) {
      const href = m[1];
      const cls = m[2];
      const decoded = decodeSssTikCdnUrl(href);
      if (!decoded) continue;

      if (cls.includes('music_direct')) {
        rawMp3Mirror = decoded;
      } else if (cls.includes('music')) {
        rawMp3Primary = decoded;
      } else if (cls.includes('without_watermark_hd')) {
        rawVideoHd = decoded;
      } else if (cls.includes('without_watermark')) {
        rawVideoNoWm = decoded;
      }
    }

    const deadProbe: { alive: boolean; sizeLabel?: string } = { alive: false };
    const [mirrorProbe, primaryProbe, hdProbe, noWmProbe] = await Promise.all([
      rawMp3Mirror ? probeTikTokMediaLiveness(rawMp3Mirror) : Promise.resolve(deadProbe),
      rawMp3Primary
        ? rawMp3Primary === rawMp3Mirror
          ? Promise.resolve(null)
          : probeTikTokMediaLiveness(rawMp3Primary)
        : Promise.resolve(deadProbe),
      rawVideoHd ? probeTikTokMediaLiveness(rawVideoHd) : Promise.resolve(deadProbe),
      rawVideoNoWm ? probeTikTokMediaLiveness(rawVideoNoWm) : Promise.resolve(deadProbe),
    ]);

    const mp3Mirror = rawMp3Mirror && mirrorProbe.alive ? rawMp3Mirror : null;
    const effectivePrimaryProbe = primaryProbe === null ? mirrorProbe : primaryProbe;
    const mp3Primary = rawMp3Primary && effectivePrimaryProbe.alive ? rawMp3Primary : null;
    const videoHd = rawVideoHd && hdProbe.alive ? rawVideoHd : null;
    const videoNoWm = rawVideoNoWm && noWmProbe.alive ? rawVideoNoWm : null;

    const bestAudio = mp3Mirror || mp3Primary;
    if (!bestAudio && !videoNoWm && !videoHd) {
      return null;
    }

    const musicIdMatch = resolvedUrl.match(/(\d{10,24})/);
    const cleanTitle =
      oembed.title.replace(/^♬\s*/, '').trim() ||
      (resolvedUrl.includes('/music/') ? 'TikTok Sound' : 'TikTok Audio');
    const authorName = oembed.author || 'TikTok Creator';
    const baseSlug = sanitizeDownloadFilename(
      `${authorName}_${musicIdMatch?.[1] || 'tiktok'}`,
      'tmp'
    ).replace(/\.tmp$/, '');

    const audioSizeLabel = mp3Mirror ? mirrorProbe.sizeLabel : effectivePrimaryProbe.sizeLabel;

    const downloadOptions: ExtractionResult['downloadOptions'] = [];
    const isMusicOnly = resolvedUrl.includes('/music/') || (!videoNoWm && !videoHd);

    if (videoHd) {
      const fname = `${baseSlug}_hd_nowatermark.mp4`;
      downloadOptions.push({
        id: 'tt-hd',
        label: lang === 'id' ? 'Download HD (Tanpa Watermark)' : 'Download HD (No Watermark)',
        sublabel: lang === 'id' ? 'MP4 resolusi penuh bersih' : 'Clean full-resolution MP4',
        format: 'MP4',
        quality: 'HD',
        sizeLabel: hdProbe.sizeLabel,
        downloadUrl: makeProxyUrl(videoHd, fname, false),
        filename: fname,
        primary: mode !== 'tiktok-mp3',
      });
    }

    if (videoNoWm) {
      const fname = `${baseSlug}_nowatermark.mp4`;
      downloadOptions.push({
        id: 'tt-sd',
        label: lang === 'id' ? 'Download MP4 (Tanpa Watermark)' : 'Download MP4 (No Watermark)',
        sublabel: lang === 'id' ? 'Server MP4 cepat' : 'Fast MP4 server',
        format: 'MP4',
        quality: 'SD',
        sizeLabel: noWmProbe.sizeLabel,
        downloadUrl: makeProxyUrl(videoNoWm, fname, false),
        filename: fname,
        primary: !videoHd && mode !== 'tiktok-mp3',
      });
    }

    if (bestAudio) {
      downloadOptions.push(
        ...buildMasteredAudioOptions(bestAudio, baseSlug, lang, {
          idPrefix: 'tt',
          primary: isMusicOnly || mode === 'tiktok-mp3',
          subtitle: cleanTitle,
        })
      );
    }

    const safeCover = normalizeSssTikCover(oembed.thumb, baseSlug);

    const extracted: ExtractionResult = {
      id: `tt-sss-${musicIdMatch?.[1] || 'audio'}-${Date.now()}`,
      platform: 'tiktok',
      kind: isMusicOnly || mode === 'tiktok-mp3' ? 'tiktok-mp3' : 'tiktok-video',
      sourceInput: originalInput,
      isSample: false,
      title: cleanTitle,
      authorName,
      authorHandle: formatCreatorHandle(authorName, 'tiktok.sound'),
      coverUrl: safeCover,
      resolutionLabel: isMusicOnly ? 'MP3 · 320 kbps' : 'HD',
      audioTitle: cleanTitle,
      audioAuthor: authorName,
      audioPreviewUrl: bestAudio ? makeProxyUrl(bestAudio, `${baseSlug}_preview.mp3`, true) : undefined,
      videoPreviewUrl:
        videoNoWm || videoHd
          ? makeProxyUrl((videoNoWm || videoHd)!, `${baseSlug}_preview.mp4`, true)
          : undefined,
      downloadOptions,
      extractedAt: new Date().toISOString(),
    };
    if (isMusicOnly && oembed.thumb) {
      appendCoverDownloadOption(extracted, oembed.thumb, baseSlug, lang, 'tt');
    }
    return extracted;
  } catch {
    return null;
  }
}

async function extractTikTokViaSaveTT(
  resolvedUrl: string,
  originalInput: string,
  mode: DownloaderMode,
  lang: Language,
  prefetchedHtml?: string | null
): Promise<ExtractionResult | null> {
  try {
    const [html, oembed] = await Promise.all([
      typeof prefetchedHtml === 'string' && prefetchedHtml
        ? Promise.resolve(prefetchedHtml)
        : fetchSaveTtHtml(resolvedUrl),
      fetchTikTokOembed(resolvedUrl),
    ]);

    if (!html) return null;

    let mp3Url: string | null = null;
    let videoNoWmUrl: string | null = null;
    let videoWmUrl: string | null = null;
    let coverFromPage: string | null = null;

    const optionMatches = [
      ...html.matchAll(/<option[^>]*value=["']([^"']+)["'][^>]*>([^<]+)<\/option>/gi),
    ];
    for (const m of optionMatches) {
      const rawJson = decodeHtmlEntities(m[1]).trim();
      const label = m[2].trim().toLowerCase();
      try {
        const parsed = JSON.parse(rawJson) as { URL?: unknown };
        const candidate = Array.isArray(parsed.URL) ? parsed.URL[0] : undefined;
        if (typeof candidate !== 'string' || !isAllowedDownloadHost(candidate)) continue;

        if (label.includes('mp3')) {
          if (!mp3Url) mp3Url = candidate;
        } else if (label.includes('watermark') && !label.includes('no watermark')) {
          if (!videoWmUrl) videoWmUrl = candidate;
        } else if (label.includes('mp4') || label.includes('no watermark')) {
          if (!videoNoWmUrl) videoNoWmUrl = candidate;
        } else if (label.includes('profile') || label.includes('cover')) {
          if (!coverFromPage) coverFromPage = candidate;
        }
      } catch {
        // Skip non-JSON options
      }
    }

    const saveTtCovers = extractSaveTtCoverUrls(html);
    if (!coverFromPage && saveTtCovers.length > 0) {
      coverFromPage = saveTtCovers[0];
    }

    const deadProbe: { alive: boolean; sizeLabel?: string } = { alive: false };
    const [mp3Probe, noWmProbe, wmProbe] = await Promise.all([
      mp3Url ? probeTikTokMediaLiveness(mp3Url) : Promise.resolve(deadProbe),
      videoNoWmUrl ? probeTikTokMediaLiveness(videoNoWmUrl) : Promise.resolve(deadProbe),
      videoWmUrl ? probeTikTokMediaLiveness(videoWmUrl) : Promise.resolve(deadProbe),
    ]);

    if (!mp3Probe.alive) mp3Url = null;
    if (!noWmProbe.alive) videoNoWmUrl = null;
    if (!wmProbe.alive) videoWmUrl = null;

    if (!mp3Url && !videoNoWmUrl && !videoWmUrl) {
      return null;
    }

    const detailTitleMatch = html.match(/<h3[^>]*class=["'][^"']*detail-title[^"']*["'][^>]*>([\s\S]*?)<\/h3>/i);
    const detailTitleRaw = detailTitleMatch?.[1]
      ? decodeHtmlEntities(detailTitleMatch[1].replace(/<[^>]+>/g, '').trim())
      : '';
    const durMatch = html.match(/Duration:\s*(?:0:)?(\d{1,2}:\d{2})/i);

    const musicIdMatch = resolvedUrl.match(/(\d{10,24})/);
    const cleanTitle =
      oembed.title.replace(/^♬\s*/, '').trim() ||
      detailTitleRaw ||
      (resolvedUrl.includes('/music/') ? 'TikTok Sound' : 'TikTok Audio');
    const authorName = oembed.author || 'TikTok Creator';
    const baseSlug = sanitizeDownloadFilename(
      `${authorName}_${musicIdMatch?.[1] || 'tiktok'}`,
      'tmp'
    ).replace(/\.tmp$/, '');

    const audioSizeLabel = mp3Probe.sizeLabel;

    const downloadOptions: ExtractionResult['downloadOptions'] = [];
    const isMusicOnly = resolvedUrl.includes('/music/') || (!videoNoWmUrl && !videoWmUrl);

    if (videoNoWmUrl) {
      const fname = `${baseSlug}_nowatermark.mp4`;
      downloadOptions.push({
        id: 'tt-sd',
        label: lang === 'id' ? 'Download MP4 (Tanpa Watermark)' : 'Download MP4 (No Watermark)',
        sublabel: lang === 'id' ? 'MP4 bersih cepat' : 'Fast clean MP4',
        format: 'MP4',
        quality: 'HD',
        downloadUrl: makeProxyUrl(videoNoWmUrl, fname, false),
        filename: fname,
        primary: mode !== 'tiktok-mp3',
      });
    }

    if (videoWmUrl) {
      const fname = `${baseSlug}_watermark.mp4`;
      downloadOptions.push({
        id: 'tt-wm',
        label: lang === 'id' ? 'Download Dengan Watermark' : 'Download With Watermark',
        sublabel: lang === 'id' ? 'Versi asli dengan tanda air' : 'Original watermarked version',
        format: 'MP4',
        quality: 'WM',
        downloadUrl: makeProxyUrl(videoWmUrl, fname, false),
        filename: fname,
      });
    }

    if (mp3Url) {
      downloadOptions.push(
        ...buildMasteredAudioOptions(mp3Url, baseSlug, lang, {
          idPrefix: 'tt',
          primary: isMusicOnly || mode === 'tiktok-mp3',
          subtitle: cleanTitle,
        })
      );
    }

    const coverCandidates = [
      ...saveTtCovers,
      ...(coverFromPage ? [coverFromPage] : []),
      ...(oembed.thumb ? [oembed.thumb] : []),
    ];
    const chosenCover = (await pickFirstAliveCoverUrl(coverCandidates)) || '';
    const safeCover = normalizeSssTikCover(chosenCover, baseSlug);

    const extracted: ExtractionResult = {
      id: `tt-stt-${musicIdMatch?.[1] || 'audio'}-${Date.now()}`,
      platform: 'tiktok',
      kind: isMusicOnly || mode === 'tiktok-mp3' ? 'tiktok-mp3' : 'tiktok-video',
      sourceInput: originalInput,
      isSample: false,
      title: cleanTitle,
      authorName,
      authorHandle: formatCreatorHandle(authorName, 'tiktok.sound'),
      coverUrl: safeCover,
      durationLabel: durMatch?.[1],
      resolutionLabel: isMusicOnly ? 'MP3 · 320 kbps' : 'HD',
      audioTitle: cleanTitle,
      audioAuthor: authorName,
      audioPreviewUrl: mp3Url ? makeProxyUrl(mp3Url, `${baseSlug}_preview.mp3`, true) : undefined,
      videoPreviewUrl: videoNoWmUrl
        ? makeProxyUrl(videoNoWmUrl, `${baseSlug}_preview.mp4`, true)
        : undefined,
      downloadOptions,
      extractedAt: new Date().toISOString(),
    };
    if (isMusicOnly && chosenCover) {
      appendCoverDownloadOption(extracted, chosenCover, baseSlug, lang, 'tt');
    }
    return extracted;
  } catch {
    return null;
  }
}

async function extractRealTikTok(
  normalizedUrl: string,
  mode: DownloaderMode,
  lang: Language
): Promise<ExtractionResult> {
  const resolvedUrl = await resolveTikTokShortlink(normalizedUrl);

  // TikTok /music/ sound links require the dedicated music/SSSTik + SaveTT extractors.
  // Fetch SaveTT HTML in parallel because SSSTik & TikTok oEmbed omit cover art for /music/ URLs.
  if (/\/music\//i.test(resolvedUrl)) {
    const [musicResult, saveTtHtml] = await Promise.all([
      extractTikTokViaSssTik(resolvedUrl, normalizedUrl, mode, lang),
      fetchSaveTtHtml(resolvedUrl),
    ]);
    if (musicResult) {
      if (!musicResult.coverUrl && saveTtHtml) {
        const liveCover = await pickFirstAliveCoverUrl(extractSaveTtCoverUrls(saveTtHtml));
        if (liveCover) {
          const musicIdMatch = resolvedUrl.match(/(\d{10,24})/);
          const baseSlug = sanitizeDownloadFilename(
            `${musicResult.authorName}_${musicIdMatch?.[1] || 'tiktok'}`,
            'tmp'
          ).replace(/\.tmp$/, '');
          musicResult.coverUrl = makeProxyUrl(liveCover, `${baseSlug}_cover.jpg`, true);
          appendCoverDownloadOption(musicResult, liveCover, baseSlug, lang, 'tt');
        }
      }
      return musicResult;
    }
    const saveTtMusicResult = await extractTikTokViaSaveTT(
      resolvedUrl,
      normalizedUrl,
      mode,
      lang,
      saveTtHtml
    );
    if (saveTtMusicResult) {
      return saveTtMusicResult;
    }
    throw new Error(
      lang === 'id'
        ? 'Audio TikTok tidak dapat diambil (suara mungkin telah dihapus atau dibatasi hak cipta).'
        : 'Unable to extract this TikTok sound (the audio may have been removed or restricted).'
    );
  }

  let payload: TikWmPayload | null = null;
  let lastError: unknown = null;

  try {
    payload = await fetchTikWm(resolvedUrl, true, 16000);
  } catch (err) {
    lastError = err;
  }

  // Fallback to faster non-HD query if HD extraction timed out or failed
  if (!payload || payload.code !== 0 || !payload.data) {
    try {
      const fastPayload = await fetchTikWm(resolvedUrl, false, 12000);
      if (fastPayload.code === 0 && fastPayload.data) {
        payload = fastPayload;
      } else if (!payload) {
        payload = fastPayload;
      }
    } catch (err) {
      if (!lastError) lastError = err;
    }
  }

  // Fallback to direct TikTok HTML extraction, SSSTik, and SaveTT if tikwm failed
  if (!payload || payload.code !== 0 || !payload.data) {
    const htmlFallback = await extractTikTokFromHtml(resolvedUrl, mode, lang);
    if (htmlFallback) {
      return htmlFallback;
    }
    const sssFallback = await extractTikTokViaSssTik(resolvedUrl, normalizedUrl, mode, lang);
    if (sssFallback) {
      if (!sssFallback.coverUrl) {
        const saveTtHtml = await fetchSaveTtHtml(resolvedUrl);
        if (saveTtHtml) {
          const liveCover = await pickFirstAliveCoverUrl(extractSaveTtCoverUrls(saveTtHtml));
          if (liveCover) {
            const musicIdMatch = resolvedUrl.match(/(\d{10,24})/);
            const baseSlug = sanitizeDownloadFilename(
              `${sssFallback.authorName}_${musicIdMatch?.[1] || 'tiktok'}`,
              'tmp'
            ).replace(/\.tmp$/, '');
            sssFallback.coverUrl = makeProxyUrl(liveCover, `${baseSlug}_cover.jpg`, true);
          }
        }
      }
      return sssFallback;
    }
    const saveTtFallback = await extractTikTokViaSaveTT(resolvedUrl, normalizedUrl, mode, lang);
    if (saveTtFallback) {
      return saveTtFallback;
    }
  }

  if (!payload) {
    throw lastError instanceof Error
      ? lastError
      : new Error(
          lang === 'id'
            ? 'Gagal terhubung ke layanan ekstraksi TikTok.'
            : 'Unable to reach TikTok extractor service.'
        );
  }

  if (payload.code !== 0 || !payload.data) {
    const rawMsg = payload.msg || '';
    if (/url parsing is failed|please check url/i.test(rawMsg)) {
      throw new Error(
        lang === 'id'
          ? 'Tautan TikTok tidak dapat dikenali. Pastikan tautan mengarah langsung ke video atau foto slide publik (bukan halaman profil atau siaran live).'
          : 'Could not parse this TikTok link. Make sure it points directly to a public TikTok video or photo post (not a profile page or livestream).'
      );
    }
    throw new Error(
      rawMsg ||
        (lang === 'id'
          ? 'Video TikTok tidak ditemukan atau bersifat privat.'
          : 'TikTok video was not found or is private.')
    );
  }

  const d = payload.data;
  const authorHandle = d.author?.unique_id ? `@${d.author.unique_id}` : '@tiktok.user';
  const baseSlug = sanitizeDownloadFilename(
    `${d.author?.unique_id || 'tiktok'}_${d.id || 'media'}`,
    'tmp'
  ).replace(/\.tmp$/, '');

  const musicRefUrl = d.music || d.music_info?.play || '';
  const realHdPlay =
    d.hdplay && isAllowedDownloadHost(d.hdplay) && !isAudioOnlyMediaUrl(d.hdplay, musicRefUrl)
      ? d.hdplay
      : undefined;
  const realPlay =
    d.play && isAllowedDownloadHost(d.play) && !isAudioOnlyMediaUrl(d.play, musicRefUrl)
      ? d.play
      : undefined;
  const realWmPlay =
    d.wmplay && isAllowedDownloadHost(d.wmplay) && !isAudioOnlyMediaUrl(d.wmplay, musicRefUrl)
      ? d.wmplay
      : undefined;
  const realLiveVideos = Array.isArray(d.live_images)
    ? d.live_images.filter(
        (videoUrl): videoUrl is string =>
          typeof videoUrl === 'string' &&
          isAllowedDownloadHost(videoUrl) &&
          !isAudioOnlyMediaUrl(videoUrl, musicRefUrl)
      )
    : [];

  const validImages = Array.isArray(d.images)
    ? d.images.filter((imgUrl): imgUrl is string => typeof imgUrl === 'string' && isAllowedDownloadHost(imgUrl))
    : [];

  const slides =
    validImages.length > 0
      ? validImages.map((imgUrl, idx) => {
          const fname = `${baseSlug}_slide_${idx + 1}.jpg`;
          return {
            id: `tt-slide-${idx + 1}`,
            index: idx + 1,
            type: 'image' as const,
            thumbnailUrl: makeProxyUrl(imgUrl, fname, true),
            downloadUrl: makeProxyUrl(imgUrl, fname, false),
            filename: fname,
            label: `Slide ${idx + 1} · Foto JPG`,
          };
        })
      : undefined;

  const downloadOptions: ExtractionResult['downloadOptions'] = [];
  const hasStandardVideo = Boolean(realHdPlay || realPlay || realWmPlay);
  const hasLivePhotoVideo = !hasStandardVideo && realLiveVideos.length > 0;

  if (realHdPlay) {
    const fname = `${baseSlug}_hd_nowatermark.mp4`;
    downloadOptions.push({
      id: 'tt-hd',
      label: lang === 'id' ? 'Download HD (Tanpa Watermark)' : 'Download HD (No Watermark)',
      sublabel: lang === 'id' ? 'Kualitas maksimal MP4 bersih' : 'Maximum quality clean MP4',
      format: 'MP4',
      quality: 'HD',
      sizeLabel: formatSizeBytes(d.hd_size),
      downloadUrl: makeProxyUrl(realHdPlay, fname, false),
      filename: fname,
      primary: mode !== 'tiktok-mp3',
    });
  }

  if (realPlay) {
    const fname = `${baseSlug}_nowatermark.mp4`;
    downloadOptions.push({
      id: 'tt-sd',
      label: lang === 'id' ? 'Download MP4 (Tanpa Watermark)' : 'Download MP4 (No Watermark)',
      sublabel: lang === 'id' ? 'Server cepat standar' : 'Fast standard server',
      format: 'MP4',
      quality: 'SD',
      sizeLabel: formatSizeBytes(d.size),
      downloadUrl: makeProxyUrl(realPlay, fname, false),
      filename: fname,
      primary: !realHdPlay && mode !== 'tiktok-mp3',
    });
  }

  if (realWmPlay) {
    const fname = `${baseSlug}_watermark.mp4`;
    downloadOptions.push({
      id: 'tt-wm',
      label: lang === 'id' ? 'Download Dengan Watermark' : 'Download With Watermark',
      sublabel: lang === 'id' ? 'Versi asli dengan tanda air' : 'Original watermarked version',
      format: 'MP4',
      quality: 'WM',
      sizeLabel: formatSizeBytes(d.wm_size),
      downloadUrl: makeProxyUrl(realWmPlay, fname, false),
      filename: fname,
    });
  }

  if (hasLivePhotoVideo) {
    let liveSizeLabel: string | undefined;
    try {
      const headResp = await fetch(realLiveVideos[0], {
        method: 'HEAD',
        headers: { 'User-Agent': BROWSER_UA },
        signal: AbortSignal.timeout(3000),
      });
      if (headResp.ok) {
        liveSizeLabel = formatSizeBytes(headResp.headers.get('content-length'));
      }
    } catch {
      // Optional size probe
    }

    realLiveVideos.forEach((liveUrl, idx) => {
      const fname =
        realLiveVideos.length === 1
          ? `${baseSlug}_live_video.mp4`
          : `${baseSlug}_live_video_${idx + 1}.mp4`;
      downloadOptions.push({
        id: realLiveVideos.length === 1 ? 'tt-live-mp4' : `tt-live-mp4-${idx + 1}`,
        label:
          realLiveVideos.length === 1
            ? lang === 'id'
              ? 'Download Video MP4 (Live Photo)'
              : 'Download MP4 Video (Live Photo)'
            : lang === 'id'
              ? `Download Video MP4 Slide ${idx + 1} (Live Photo)`
              : `Download Slide ${idx + 1} MP4 Video (Live Photo)`,
        sublabel:
          lang === 'id'
            ? 'Video MP4 asli tanpa watermark dari postingan Live Photo'
            : 'Original watermark-free MP4 video from Live Photo post',
        format: 'MP4',
        quality: 'HD',
        sizeLabel: idx === 0 ? liveSizeLabel : undefined,
        downloadUrl: makeProxyUrl(liveUrl, fname, false),
        filename: fname,
        primary: idx === 0 && mode !== 'tiktok-mp3',
      });
    });
  }

  if (d.music && isAllowedDownloadHost(d.music)) {
    downloadOptions.push(
      ...buildMasteredAudioOptions(d.music, baseSlug, lang, {
        idPrefix: 'tt',
        primary: mode === 'tiktok-mp3' || (!hasStandardVideo && !hasLivePhotoVideo && !slides),
        subtitle: d.music_info?.title || 'Original Sound',
      })
    );
  }

  const rawCover =
    mode === 'tiktok-mp3'
      ? d.music_info?.cover || d.origin_cover || d.cover || validImages[0] || ''
      : d.origin_cover || d.cover || validImages[0] || d.music_info?.cover || '';
  const safeCover =
    rawCover && isAllowedDownloadHost(rawCover)
      ? makeProxyUrl(rawCover, `${baseSlug}_cover.jpg`, true)
      : '';

  const previewVideoRaw = realPlay || realHdPlay || realLiveVideos[0];
  const previewVideoUrl =
    previewVideoRaw && isAllowedDownloadHost(previewVideoRaw)
      ? makeProxyUrl(previewVideoRaw, `${baseSlug}_preview.mp4`, true)
      : undefined;

  const previewAudioUrl =
    d.music && isAllowedDownloadHost(d.music)
      ? makeProxyUrl(d.music, `${baseSlug}_preview.mp3`, true)
      : undefined;

  const resolvedKind: ExtractionResult['kind'] =
    mode === 'tiktok-mp3'
      ? 'tiktok-mp3'
      : hasLivePhotoVideo
        ? 'tiktok-video'
        : slides
          ? 'tiktok-slide'
          : 'tiktok-video';

  const resolutionLabel =
    mode === 'tiktok-mp3'
      ? 'MP3 Audio'
      : hasLivePhotoVideo
        ? 'Live Photo MP4'
        : !hasStandardVideo && slides
          ? lang === 'id'
            ? 'Foto Slide'
            : 'Photo Slide'
          : undefined;

  return {
    id: `tt-${d.id || 'media'}-${Date.now()}`,
    platform: 'tiktok',
    kind: resolvedKind,
    sourceInput: normalizedUrl,
    isSample: false,
    title: d.title || (hasLivePhotoVideo ? 'TikTok Live Photo' : slides ? 'TikTok Photo' : 'TikTok Video'),
    authorName: d.author?.nickname || d.author?.unique_id || 'TikTok Creator',
    authorHandle,
    coverUrl: safeCover,
    durationLabel: formatDuration(d.duration),
    resolutionLabel,
    audioTitle: d.music_info?.title,
    audioAuthor: d.music_info?.author,
    audioPreviewUrl: previewAudioUrl,
    videoPreviewUrl: previewVideoUrl,
    stats: {
      likes: formatCompactCount(d.digg_count),
      comments: formatCompactCount(d.comment_count),
      shares: formatCompactCount(d.share_count),
    },
    downloadOptions,
    slides,
    extractedAt: new Date().toISOString(),
  };
}

function isInstagramHost(hostname: string): boolean {
  const h = hostname.toLowerCase();
  return h === 'instagram.com' || h.endsWith('.instagram.com') || h === 'instagr.am';
}

function isInstagramMediaCdnHost(hostname: string): boolean {
  const h = hostname.toLowerCase();
  return (
    h === 'cdninstagram.com' ||
    h.endsWith('.cdninstagram.com') ||
    h === 'fbcdn.net' ||
    h.endsWith('.fbcdn.net')
  );
}

function decodeHunterScript(scriptText: string): string | null {
  const trimmedScript = scriptText.trim();
  const match = trimmedScript.match(
    /\("([^"]+)",(\d+),"([^"]+)",(\d+),(\d+),(\d+)\)\)(?:\s*;|\s*<\/script>|\s*$)/i
  );
  if (!match) return null;

  const h = match[1];
  const n = match[3];
  const t = Number(match[4]);
  const e = Number(match[5]);
  if (!h || !n || !Number.isFinite(t) || !Number.isFinite(e) || e <= 1 || e >= n.length + 10) {
    return null;
  }

  const baseDigits = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ+/';
  const fromBase = baseDigits.slice(0, e);

  const convertToDec = (token: string): number => {
    let acc = 0;
    for (let i = 0; i < token.length; i += 1) {
      const ch = token[token.length - 1 - i];
      const digit = fromBase.indexOf(ch);
      if (digit !== -1) {
        acc += digit * Math.pow(e, i);
      }
    }
    return acc;
  };

  let out = '';
  for (let i = 0; i < h.length; i += 1) {
    let s = '';
    while (i < h.length && h[i] !== n[e]) {
      s += h[i];
      i += 1;
    }
    for (let j = 0; j < n.length; j += 1) {
      s = s.split(n[j]).join(String(j));
    }
    out += String.fromCharCode(convertToDec(s) - t);
  }

  try {
    return decodeURIComponent(escape(out));
  } catch {
    return out;
  }
}

interface DecodedSnapsaveItem {
  type: 'video' | 'image';
  mediaUrl: string;
  thumbUrl: string;
  filenameHint?: string;
}

function decodeRapidCdnJwt(rawUrl: string): { url?: string; filename?: string } {
  try {
    const parsed = new URL(rawUrl);
    if (!parsed.hostname.toLowerCase().endsWith('rapidcdn.app')) {
      return {};
    }
    const token = parsed.searchParams.get('token');
    if (!token) return {};
    const parts = token.split('.');
    if (parts.length < 2) return {};
    const jsonStr = Buffer.from(parts[1], 'base64url').toString('utf8');
    const payload = JSON.parse(jsonStr) as { url?: unknown; filename?: unknown };
    return {
      url: typeof payload.url === 'string' ? payload.url : undefined,
      filename: typeof payload.filename === 'string' ? payload.filename : undefined,
    };
  } catch {
    return {};
  }
}

async function resolveInstagramShareUrl(rawUrl: string): Promise<string> {
  try {
    const u = new URL(rawUrl);
    if (u.hostname.toLowerCase() !== 'instagr.am' && !u.pathname.startsWith('/share/')) {
      return rawUrl;
    }
    let current = rawUrl;
    for (let hop = 0; hop < 4; hop += 1) {
      const check = new URL(current);
      if (check.protocol !== 'https:' || !isInstagramHost(check.hostname)) {
        break;
      }
      const resp = await fetch(current, {
        method: 'GET',
        redirect: 'manual',
        headers: { 'User-Agent': BROWSER_UA },
        signal: AbortSignal.timeout(6000),
      });
      if (resp.status >= 300 && resp.status < 400) {
        const loc = resp.headers.get('location');
        if (!loc) break;
        current = new URL(loc, current).toString();
        continue;
      }
      break;
    }
    return current;
  } catch {
    return rawUrl;
  }
}

function parseSnapsaveItemsFromHtml(rawScript: string): {
  items: DecodedSnapsaveItem[];
  alertText?: string;
} {
  const decoded = decodeHunterScript(rawScript) || rawScript;
  const unescaped = decoded.replace(/\\"/g, '"').replace(/\\\//g, '/');

  const alertMatch = unescaped.match(/#alert["']?\)\.innerHTML\s*=\s*["']([^"']+)["']/i);
  const blocks = unescaped.split(/<div\s+class=["'][^"']*download-items[^"']*["']>/i).slice(1);
  const items: DecodedSnapsaveItem[] = [];

  for (const block of blocks) {
    const thumbRaw = block.match(/<img[^>]+src=["']([^"']+)["']/i)?.[1]?.replace(/&amp;/g, '&');
    const hrefRaw = block.match(/<a[^>]+href=["']([^"']+)["']/i)?.[1]?.replace(/&amp;/g, '&');
    if (!hrefRaw) continue;

    const jwtMedia = decodeRapidCdnJwt(hrefRaw);
    const jwtThumb = thumbRaw ? decodeRapidCdnJwt(thumbRaw) : {};

    const preferredMedia =
      jwtMedia.url && isAllowedDownloadHost(jwtMedia.url)
        ? jwtMedia.url
        : isAllowedDownloadHost(hrefRaw)
          ? hrefRaw
          : null;

    if (!preferredMedia) continue;

    const preferredThumb =
      jwtThumb.url && isAllowedDownloadHost(jwtThumb.url)
        ? jwtThumb.url
        : thumbRaw && isAllowedDownloadHost(thumbRaw)
          ? thumbRaw
          : preferredMedia;

    const isVideo =
      /\.mp4(?:$|\?)/i.test(jwtMedia.filename || '') ||
      /\.mp4(?:$|\?)/i.test(preferredMedia) ||
      /icon-dlvideo|Download Video/i.test(block);

    items.push({
      type: isVideo ? 'video' : 'image',
      mediaUrl: preferredMedia,
      thumbUrl: preferredThumb,
      filenameHint: jwtMedia.filename,
    });
  }

  // Fallback sweep if Snapsave returned direct CDN anchors outside .download-items
  if (items.length === 0) {
    const seenUrls = new Set<string>();
    const anchorMatches = unescaped.matchAll(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi);
    for (const m of anchorMatches) {
      const hrefRaw = m[1]?.replace(/&amp;/g, '&');
      if (!hrefRaw) continue;
      const jwtMedia = decodeRapidCdnJwt(hrefRaw);
      const candidate =
        jwtMedia.url && isAllowedDownloadHost(jwtMedia.url)
          ? jwtMedia.url
          : isAllowedDownloadHost(hrefRaw)
            ? hrefRaw
            : null;
      if (!candidate || seenUrls.has(candidate)) continue;
      seenUrls.add(candidate);

      const isVideo =
        /\.mp4(?:$|\?)/i.test(jwtMedia.filename || '') ||
        /\.mp4(?:$|\?)/i.test(candidate) ||
        /Download Video/i.test(m[2] || '');

      items.push({
        type: isVideo ? 'video' : 'image',
        mediaUrl: candidate,
        thumbUrl: candidate,
        filenameHint: jwtMedia.filename,
      });
    }
  }

  return {
    items,
    alertText: alertMatch?.[1],
  };
}

async function extractInstagramViaSnapsave(
  targetUrl: string,
  snapsaveLang: 'id' | 'en' = 'id'
): Promise<{ items: DecodedSnapsaveItem[]; alertText?: string }> {
  let rawScript = '';
  let lastError: unknown;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const resp = await fetch(`https://snapsave.app/action.php?lang=${snapsaveLang}`, {
        method: 'POST',
        headers: {
          'User-Agent': BROWSER_UA,
          'Content-Type': 'application/x-www-form-urlencoded',
          Origin: 'https://snapsave.app',
          Referer:
            snapsaveLang === 'id'
              ? 'https://snapsave.app/id/download-instagram-video'
              : 'https://snapsave.app/',
        },
        body: new URLSearchParams({ url: targetUrl }),
        signal: AbortSignal.timeout(15000),
      });

      if (!resp.ok) {
        lastError = new Error(`Instagram extractor returned HTTP ${resp.status}`);
        if (resp.status >= 500 && attempt === 0) {
          await new Promise((r) => setTimeout(r, 600));
          continue;
        }
        throw lastError;
      }

      rawScript = await resp.text();
      break;
    } catch (err) {
      lastError = err;
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 600));
        continue;
      }
      throw err;
    }
  }

  if (!rawScript && lastError) {
    throw lastError;
  }

  return parseSnapsaveItemsFromHtml(rawScript);
}

async function detectInstagramOembedRestriction(
  cleanUrl: string
): Promise<'age_restricted' | null> {
  try {
    const resp = await fetch(
      `https://www.instagram.com/api/v1/oembed/?url=${encodeURIComponent(cleanUrl)}`,
      {
        headers: { 'User-Agent': BROWSER_UA },
        signal: AbortSignal.timeout(3500),
      }
    );
    if (resp.status === 400) {
      const payload = (await resp.json().catch(() => null)) as
        | { message?: string; gating_type?: string; title?: string }
        | null;
      if (
        payload?.message === 'geoblock_required' ||
        /under 17|under 18|age/i.test(payload?.title || '')
      ) {
        return 'age_restricted';
      }
    }
  } catch {
    // Ignore diagnostic lookup failure
  }
  return null;
}

interface InsnoopUserInfo {
  full_name?: string;
  pk?: string;
  is_private?: boolean;
  is_verified?: boolean;
  profile_pic_url?: string;
  highlight_reel_count?: number;
  username?: string;
  storyRequestID?: string;
  isBlocked?: boolean;
}

interface InsnoopMediaItem {
  id?: string;
  media_type?: number;
  image_url?: string;
  cover_url?: string;
  video_url?: string;
  download_video_url?: string;
  updated_at?: number;
}

interface InsnoopHighlightSummary {
  id?: string;
  cover_media_url?: string;
  name?: string;
}

function mapInsnoopMediaToSlides(
  rawItems: InsnoopMediaItem[],
  slugPrefix: string,
  lang: Language,
  labelPrefix: string
): MediaSlideItem[] {
  const slides: MediaSlideItem[] = [];

  for (let idx = 0; idx < rawItems.length; idx += 1) {
    const item = rawItems[idx];
    const isVideo = item.media_type === 2 || Boolean(item.video_url || item.download_video_url);
    const mediaRaw = isVideo
      ? item.download_video_url || item.video_url || ''
      : item.image_url || item.cover_url || '';
    const thumbRaw = item.cover_url || item.image_url || mediaRaw;

    if (!mediaRaw || !isAllowedDownloadHost(mediaRaw)) continue;

    const ext = isVideo ? 'mp4' : 'jpg';
    const fname = `${slugPrefix}_${String(idx + 1).padStart(2, '0')}.${ext}`;
    const safeThumb =
      thumbRaw && isAllowedDownloadHost(thumbRaw)
        ? makeProxyUrl(thumbRaw, `${slugPrefix}_${idx + 1}_thumb.jpg`, true)
        : '';

    slides.push({
      id: `${slugPrefix}-${item.id || idx + 1}`,
      index: idx + 1,
      type: isVideo ? 'video' : 'image',
      thumbnailUrl: safeThumb,
      previewUrl: isVideo ? makeProxyUrl(mediaRaw, `${slugPrefix}_${idx + 1}_preview.mp4`, true) : undefined,
      downloadUrl: makeProxyUrl(mediaRaw, fname, false),
      filename: fname,
      resolution: 'HD',
      label:
        lang === 'id'
          ? `${labelPrefix} ${idx + 1} · ${isVideo ? 'Video MP4' : 'Foto JPG'}`
          : `${labelPrefix} ${idx + 1} · ${isVideo ? 'MP4 Video' : 'JPG Photo'}`,
    });
  }

  return slides;
}

async function extractInstagramStoryByUsername(
  username: string,
  originalInput: string,
  lang: Language
): Promise<ExtractionResult> {
  const cleanUser = username.replace(/^@/, '').toLowerCase();
  const baseSlug = sanitizeDownloadFilename(cleanUser, 'tmp').replace(/\.tmp$/, '');

  let info: InsnoopUserInfo | null = null;
  let infoCode: number | undefined;

  try {
    const infoResp = await fetch(
      `https://insnoop.com/api/info/${encodeURIComponent(cleanUser)}?type=1&esf=false`,
      {
        headers: {
          'User-Agent': BROWSER_UA,
          Referer: 'https://insnoop.com/',
          'Cache-Control': 'no-store',
        },
        signal: AbortSignal.timeout(10000),
      }
    );
    if (infoResp.ok) {
      const infoJson = (await infoResp.json()) as { code?: number; info?: InsnoopUserInfo };
      infoCode = infoJson.code;
      if (infoJson.code === 1 && infoJson.info) {
        info = infoJson.info;
      }
    }
  } catch {
    // Fallback below via snapsave stories
  }

  if (infoCode === 0 || infoCode === 3) {
    throw new Error(
      lang === 'id'
        ? `Akun Instagram @${cleanUser} tidak ditemukan atau telah dihapus.`
        : `Instagram account @${cleanUser} was not found or has been removed.`
    );
  }

  if (info?.is_private) {
    throw new Error(
      lang === 'id'
        ? `Akun Instagram @${cleanUser} bersifat privat. Hanya Story dan Sorotan dari akun publik yang dapat diunduh secara anonim.`
        : `Instagram account @${cleanUser} is private. Only public accounts can be downloaded anonymously.`
    );
  }

  let activeStorySlides: MediaSlideItem[] = [];
  const highlights: StoryHighlightGroup[] = [];

  if (info?.pk) {
    const [storiesRes, hlListRes] = await Promise.allSettled([
      fetch(`https://insnoop.com/api/stories/${encodeURIComponent(cleanUser)}`, {
        method: 'POST',
        headers: {
          'User-Agent': BROWSER_UA,
          'Content-Type': 'application/json',
          Origin: 'https://insnoop.com',
          Referer: 'https://insnoop.com/',
        },
        body: JSON.stringify({
          token: '',
          pk: info.pk,
          storyRequestID: info.storyRequestID || '',
        }),
        signal: AbortSignal.timeout(10000),
      }).then((r) => r.json() as Promise<{ code?: number; data?: InsnoopMediaItem[] }>),
      fetch(`https://insnoop.com/api/highlights/${encodeURIComponent(cleanUser)}`, {
        headers: {
          'User-Agent': BROWSER_UA,
          Referer: 'https://insnoop.com/',
        },
        signal: AbortSignal.timeout(9000),
      }).then((r) => r.json() as Promise<{ code?: number; data?: InsnoopHighlightSummary[] }>),
    ]);

    if (
      storiesRes.status === 'fulfilled' &&
      storiesRes.value.code === 1 &&
      Array.isArray(storiesRes.value.data)
    ) {
      activeStorySlides = mapInsnoopMediaToSlides(
        storiesRes.value.data,
        `${baseSlug}_story`,
        lang,
        'Story'
      );
    }

    if (
      hlListRes.status === 'fulfilled' &&
      hlListRes.value.code === 1 &&
      Array.isArray(hlListRes.value.data) &&
      hlListRes.value.data.length > 0
    ) {
      const topHighlights = hlListRes.value.data.slice(0, 4).filter((h) => h.id);
      const hlDetailResults = await Promise.allSettled(
        topHighlights.map(async (hl) => {
          const r = await fetch(
            `https://insnoop.com/api/highlight/${encodeURIComponent(cleanUser)}`,
            {
              method: 'POST',
              headers: {
                'User-Agent': BROWSER_UA,
                'Content-Type': 'application/json',
                Origin: 'https://insnoop.com',
                Referer: 'https://insnoop.com/',
              },
              body: JSON.stringify({ id: hl.id }),
              signal: AbortSignal.timeout(8000),
            }
          );
          const payload = (await r.json()) as { code?: number; data?: InsnoopMediaItem[] };
          return { hl, items: Array.isArray(payload.data) ? payload.data : [] };
        })
      );

      for (const res of hlDetailResults) {
        if (res.status === 'fulfilled' && res.value.items.length > 0) {
          const hlTitle = (res.value.hl.name || 'Highlight').trim();
          const hlSlug = sanitizeDownloadFilename(`${baseSlug}_${hlTitle}`, 'tmp').replace(
            /\.tmp$/,
            ''
          );
          const mappedItems = mapInsnoopMediaToSlides(
            res.value.items,
            hlSlug,
            lang,
            hlTitle
          );
          if (mappedItems.length > 0) {
            const hlCoverRaw = res.value.hl.cover_media_url;
            const hlCover =
              hlCoverRaw && isAllowedDownloadHost(hlCoverRaw)
                ? makeProxyUrl(hlCoverRaw, `${hlSlug}_cover.jpg`, true)
                : mappedItems[0].thumbnailUrl;
            highlights.push({
              id: `hl-${res.value.hl.id}`,
              title: hlTitle,
              coverUrl: hlCover,
              itemCount: mappedItems.length,
              items: mappedItems,
            });
          }
        }
      }
    }
  }

  // Fallback / supplement active stories via Snapsave if insnoop returned 0 active stories
  if (activeStorySlides.length === 0) {
    try {
      const snapsaveStories = await extractInstagramViaSnapsave(
        `https://www.instagram.com/stories/${cleanUser}/`
      );
      if (snapsaveStories.items.length > 0) {
        activeStorySlides = snapsaveStories.items.map((item, idx) => {
          const ext = item.type === 'video' ? 'mp4' : 'jpg';
          const fname = `${baseSlug}_story_${String(idx + 1).padStart(2, '0')}.${ext}`;
          return {
            id: `snap-story-${idx + 1}`,
            index: idx + 1,
            type: item.type,
            thumbnailUrl: makeProxyUrl(item.thumbUrl, `${baseSlug}_story_${idx + 1}_thumb.jpg`, true),
            previewUrl:
              item.type === 'video'
                ? makeProxyUrl(item.mediaUrl, `${baseSlug}_story_${idx + 1}_preview.mp4`, true)
                : undefined,
            downloadUrl: makeProxyUrl(item.mediaUrl, fname, false),
            filename: fname,
            resolution: 'HD',
            label:
              lang === 'id'
                ? `Story ${idx + 1} · ${item.type === 'video' ? 'Video MP4' : 'Foto JPG'}`
                : `Story ${idx + 1} · ${item.type === 'video' ? 'MP4 Video' : 'JPG Photo'}`,
          };
        });
      }
    } catch {
      // ignore if snapsave also finds no active stories
    }
  }

  if (activeStorySlides.length === 0 && highlights.length === 0) {
    throw new Error(
      lang === 'id'
        ? `Akun @${cleanUser} sedang tidak memiliki Story aktif (24 jam) maupun Sorotan (Highlight) publik saat ini.`
        : `@${cleanUser} has no active 24h Stories or public Highlights available right now.`
    );
  }

  const avatarRaw = info?.profile_pic_url;
  const firstVisualThumb =
    activeStorySlides[0]?.thumbnailUrl ||
    highlights[0]?.coverUrl ||
    '';
  const coverUrl =
    avatarRaw && isAllowedDownloadHost(avatarRaw)
      ? makeProxyUrl(avatarRaw, `${baseSlug}_avatar.jpg`, true)
      : firstVisualThumb;

  const firstVideoSlide =
    activeStorySlides.find((s) => s.type === 'video') ||
    highlights[0]?.items.find((s) => s.type === 'video');

  return {
    id: `ig-story-${cleanUser}-${Date.now()}`,
    platform: 'instagram',
    kind: 'ig-story',
    sourceInput: originalInput,
    isSample: false,
    title:
      lang === 'id'
        ? `Story & Sorotan — ${info?.full_name || `@${cleanUser}`}`
        : `Stories & Highlights — ${info?.full_name || `@${cleanUser}`}`,
    authorName: info?.full_name || `@${cleanUser}`,
    authorHandle: `@${cleanUser}`,
    coverUrl,
    durationLabel:
      activeStorySlides.length > 0
        ? lang === 'id'
          ? `${activeStorySlides.length} Story Aktif`
          : `${activeStorySlides.length} Active Stories`
        : lang === 'id'
          ? `${highlights.length} Sorotan`
          : `${highlights.length} Highlights`,
    resolutionLabel: 'HD',
    videoPreviewUrl: firstVideoSlide?.previewUrl,
    downloadOptions: [],
    slides: activeStorySlides,
    highlights: highlights.length > 0 ? highlights : undefined,
    extractedAt: new Date().toISOString(),
  };
}

function makeAudioMp3ProxyUrl(
  remoteUrl: string,
  filename: string,
  bitrate: AudioBitrateOption = '320',
  inline = false,
  format: AudioOutputFormat = 'mp3'
): string {
  const params = new URLSearchParams({
    url: remoteUrl,
    filename,
    format,
    bitrate,
  });
  if (inline) {
    params.set('inline', '1');
  }
  return `/api/proxy-audio-mp3?${params.toString()}`;
}

function buildMasteredAudioOptions(
  remoteUrl: string,
  baseSlug: string,
  lang: Language,
  opts: {
    idPrefix: string;
    primary?: boolean;
    subtitle?: string;
    includeCompactMp3?: boolean;
  }
): ExtractionResult['downloadOptions'] {
  const mp3HighName = `${baseSlug}_320kbps.mp3`;
  const flacName = `${baseSlug}_24bit.flac`;
  const mp3StdName = `${baseSlug}_128kbps.mp3`;

  const list: ExtractionResult['downloadOptions'] = [
    {
      id: `${opts.idPrefix}-mp3-320`,
      label:
        lang === 'id'
          ? 'Audio MP3 (320 kbps CBR · Studio Master)'
          : 'MP3 Audio (320 kbps CBR · Studio Master)',
      sublabel:
        opts.subtitle ||
        (lang === 'id'
          ? 'Volume lebih kencang, bass dalam, jernih tanpa distorsi'
          : 'Louder balanced level, deep punchy bass, clean zero-distortion master'),
      format: 'MP3',
      quality: '320 kbps CBR',
      downloadUrl: makeAudioMp3ProxyUrl(remoteUrl, mp3HighName, '320', false, 'mp3'),
      filename: mp3HighName,
      primary: Boolean(opts.primary),
      isAudio: true,
    },
    {
      id: `${opts.idPrefix}-flac-24`,
      label:
        lang === 'id'
          ? 'Audio FLAC (24-bit Lossless · Studio Master)'
          : 'FLAC Audio (24-bit Lossless · Studio Master)',
      sublabel:
        lang === 'id'
          ? 'Mastering studio 24-bit / 48 kHz lossless tanpa kompresi ulang'
          : 'Studio-mastered 24-bit / 48 kHz lossless FLAC with zero re-compression loss',
      format: 'FLAC',
      quality: '24-bit · 48 kHz',
      downloadUrl: makeAudioMp3ProxyUrl(remoteUrl, flacName, '320', false, 'flac'),
      filename: flacName,
      isAudio: true,
    },
  ];

  if (opts.includeCompactMp3 !== false) {
    list.push({
      id: `${opts.idPrefix}-mp3-128`,
      label: lang === 'id' ? 'Audio MP3 (128 kbps CBR)' : 'MP3 Audio (128 kbps CBR)',
      sublabel:
        lang === 'id'
          ? 'Ukuran berkas ringkas hasil mastering studio'
          : 'Compact studio-mastered MP3 size for quick sharing',
      format: 'MP3',
      quality: '128 kbps CBR',
      downloadUrl: makeAudioMp3ProxyUrl(remoteUrl, mp3StdName, '128', false, 'mp3'),
      filename: mp3StdName,
      isAudio: true,
    });
  }

  return list;
}

async function runTwoPassStudioMastering(
  inputPath: string,
  outputPath: string,
  format: AudioOutputFormat,
  bitrate: AudioBitrateOption
): Promise<void> {
  let measured = null;
  try {
    const measureRes = await execFileAsync('ffmpeg', buildLoudnormMeasureArgs(inputPath), {
      timeout: 45000,
      maxBuffer: 10 * 1024 * 1024,
    });
    measured = parseLoudnormStats(measureRes.stderr || '');
  } catch {
    // Fallback cleanly to single-pass loudnorm + limiter if analysis fails on edge inputs
    measured = null;
  }

  await execFileAsync(
    'ffmpeg',
    buildMasteringEncodeArgs({
      inputPath,
      outputPath,
      format,
      bitrate,
      loudnorm: measured,
    }),
    { timeout: 60000, maxBuffer: 10 * 1024 * 1024 }
  );
}

function isCapCutHost(hostname: string): boolean {
  const h = hostname.toLowerCase();
  return h === 'capcut.com' || h.endsWith('.capcut.com') || h === 'capcut.onelink.me';
}

interface CapCutModernRouterDetail {
  templateId?: string;
  title?: string;
  desc?: string;
  coverUrl?: string;
  videoUrl?: string;
  videoRatio?: string;
  videoWidth?: number;
  videoHeight?: number;
  playAmount?: number;
  usageAmount?: number;
  segmentAmount?: number;
  likeAmount?: number;
  commentAmount?: number;
  templateDuration?: number;
  collections?: Array<{ text?: string }>;
  author?: {
    name?: string;
    avatarUrl?: string;
    profileUrl?: string;
  };
  structuredData?: {
    url?: string;
    contentUrl?: string;
    thumbnailUrl?: string;
    duration?: number;
    width?: number;
    height?: number;
    creator?: { name?: string };
  };
}

interface CapCutFetchedPage {
  finalUrl: string;
  canonicalPath?: string;
  templateId?: string;
  detail?: CapCutModernRouterDetail;
  ogVideo?: string;
  ogImage?: string;
  ogTitle?: string;
  ogDescription?: string;
}

function extractMetaContent(html: string, key: string): string | undefined {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m1 = html.match(
    new RegExp(`<meta[^>]+(?:property|name)=["']${escaped}["'][^>]+content=["']([^"']+)["']`, 'i')
  );
  if (m1?.[1]) return decodeHtmlEntities(m1[1]).trim();
  const m2 = html.match(
    new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${escaped}["']`, 'i')
  );
  if (m2?.[1]) return decodeHtmlEntities(m2[1]).trim();
  return undefined;
}

async function fetchCapCutTemplatePage(startUrl: string): Promise<CapCutFetchedPage | null> {
  let currentUrl = startUrl;
  for (let hop = 0; hop < 6; hop += 1) {
    let parsed: URL;
    try {
      parsed = new URL(currentUrl);
    } catch {
      return null;
    }
    if (parsed.protocol !== 'https:' || !isCapCutHost(parsed.hostname)) {
      return null;
    }

    const resp = await fetch(currentUrl, {
      method: 'GET',
      redirect: 'manual',
      headers: {
        'User-Agent': BROWSER_UA,
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
      },
      signal: AbortSignal.timeout(12000),
    });

    if (resp.status >= 300 && resp.status < 400) {
      const loc = resp.headers.get('location');
      if (!loc) return null;
      currentUrl = new URL(loc, currentUrl).toString();
      continue;
    }

    if (!resp.ok) return null;
    const html = await resp.text();
    const routerMatch = html.match(
      /<script[^>]*id=["']__MODERN_ROUTER_DATA__["'][^>]*>([\s\S]*?)<\/script>/i
    );

    let canonicalPath: string | undefined;
    let templateId: string | undefined;
    let detail: CapCutModernRouterDetail | undefined;

    if (routerMatch?.[1]) {
      try {
        const routerJson = JSON.parse(routerMatch[1]) as {
          loaderData?: Record<
            string,
            {
              templateId?: string;
              canonicalPath?: string;
              templateDetail?: CapCutModernRouterDetail;
            }
          >;
        };
        const root = routerJson?.loaderData?.['$'] || routerJson?.loaderData?.root;
        if (root) {
          templateId = root.templateId;
          canonicalPath = root.canonicalPath;
          detail = root.templateDetail;
        }
      } catch {
        // Fallback to OpenGraph meta tags below
      }
    }

    return {
      finalUrl: currentUrl,
      canonicalPath,
      templateId,
      detail,
      ogVideo: extractMetaContent(html, 'og:video:secure_url') || extractMetaContent(html, 'og:video:url'),
      ogImage: extractMetaContent(html, 'og:image'),
      ogTitle: extractMetaContent(html, 'og:title'),
      ogDescription: extractMetaContent(html, 'og:description'),
    };
  }
  return null;
}

async function extractRealCapCut(
  normalizedUrl: string,
  lang: Language
): Promise<ExtractionResult> {
  let page = await fetchCapCutTemplatePage(normalizedUrl);

  const tidFromUrl =
    normalizedUrl.match(/\/template-detail\/(?:[^/]+\/)?(\d{12,24})/i)?.[1] ||
    normalizedUrl.match(/[?&]template_id=(\d{12,24})/i)?.[1];

  if (
    (!page || (!page.detail?.videoUrl && !page.ogVideo)) &&
    (page?.templateId || tidFromUrl)
  ) {
    const fallbackTid = page?.templateId || tidFromUrl;
    const retryPage = await fetchCapCutTemplatePage(
      `https://www.capcut.com/id-id/template-detail/${fallbackTid}`
    );
    if (retryPage && (retryPage.detail?.videoUrl || retryPage.ogVideo)) {
      page = retryPage;
    }
  }

  const d = page?.detail;
  const videoUrl = [d?.videoUrl, d?.structuredData?.contentUrl, page?.ogVideo].find(
    (u): u is string => Boolean(u && isAllowedDownloadHost(u))
  );

  if (!page || !videoUrl) {
    throw new Error(
      lang === 'id'
        ? 'Template atau video CapCut tidak ditemukan atau telah dihapus. Pastikan tautan mengarah ke template CapCut publik.'
        : 'CapCut template or video could not be found or has been removed. Ensure the link points to a public CapCut template.'
    );
  }

  const templateId =
    d?.templateId || page.templateId || tidFromUrl || String(Date.now());
  const rawTitle =
    d?.title?.trim() ||
    page.ogTitle?.replace(/^Template CapCut:\s*/i, '').trim() ||
    `CapCut Template ${templateId}`;
  const authorName = d?.author?.name?.trim() || d?.structuredData?.creator?.name?.trim() || 'CapCut Creator';
  const authorHandle = formatCreatorHandle(authorName, `capcut.${templateId.slice(-6)}`);

  const rawCover = [d?.coverUrl, d?.structuredData?.thumbnailUrl, page.ogImage].find(
    (u): u is string => Boolean(u && isAllowedDownloadHost(u))
  );

  const baseSlug = sanitizeDownloadFilename(
    `capcut_${rawTitle}_${templateId}`,
    'tmp'
  ).replace(/\.tmp$/, '');

  const coverUrl = rawCover
    ? makeProxyUrl(rawCover, `${baseSlug}_cover.jpg`, true)
    : '';

  const durationMs = d?.templateDuration || d?.structuredData?.duration;
  const durationLabel = durationMs
    ? formatDuration(Math.max(1, Math.round(durationMs / 1000)))
    : undefined;

  const width = d?.videoWidth || d?.structuredData?.width;
  const height = d?.videoHeight || d?.structuredData?.height;
  const resolutionLabel =
    width && height ? `${width}×${height}` : d?.videoRatio || 'HD';

  const canonicalPath = page.canonicalPath || d?.structuredData?.url;
  const templateUrl = canonicalPath
    ? canonicalPath.startsWith('http')
      ? canonicalPath
      : `https://www.capcut.com${canonicalPath.startsWith('/') ? '' : '/'}${canonicalPath}`
    : `https://www.capcut.com/template-detail/${templateId}`;

  const categories = Array.isArray(d?.collections)
    ? d.collections
        .map((c) => c.text?.trim())
        .filter((t): t is string => Boolean(t))
        .slice(0, 6)
    : undefined;

  const videoName = `${baseSlug}.mp4`;
  const mp3HighName = `${baseSlug}_320kbps.mp3`;
  const mp3StdName = `${baseSlug}_128kbps.mp3`;

  const downloadOptions: ExtractionResult['downloadOptions'] = [
    {
      id: 'cc-mp4',
      label: lang === 'id' ? 'Download Video CapCut (MP4 HD)' : 'Download CapCut Video (MP4 HD)',
      sublabel:
        lang === 'id'
          ? 'Video template MP4 asli siap simpan'
          : 'Original CapCut template MP4 video',
      format: 'MP4',
      quality: resolutionLabel,
      downloadUrl: makeProxyUrl(videoUrl, videoName, false),
      filename: videoName,
      primary: true,
    },
    ...buildMasteredAudioOptions(videoUrl, baseSlug, lang, {
      idPrefix: 'cc',
      primary: false,
    }),
  ];

  if (rawCover) {
    const coverDlName = `${baseSlug}_cover.jpg`;
    downloadOptions.push({
      id: 'cc-cover',
      label: lang === 'id' ? 'Download Cover Template (JPG)' : 'Download Template Cover (JPG)',
      sublabel: lang === 'id' ? 'Gambar pratinjau template resolusi penuh' : 'Full-resolution template cover image',
      format: 'JPG',
      quality: resolutionLabel,
      downloadUrl: makeProxyUrl(rawCover, coverDlName, false),
      filename: coverDlName,
    });
  }

  return {
    id: `cc-${templateId}-${Date.now()}`,
    platform: 'capcut',
    kind: 'capcut-template',
    sourceInput: normalizedUrl,
    isSample: false,
    title: rawTitle,
    authorName,
    authorHandle,
    authorAvatar: d?.author?.avatarUrl,
    coverUrl,
    durationLabel,
    resolutionLabel,
    audioTitle:
      lang === 'id'
        ? `Audio Template — ${rawTitle}`
        : `Template Audio — ${rawTitle}`,
    audioAuthor: authorName,
    audioPreviewUrl: makeAudioMp3ProxyUrl(videoUrl, `${baseSlug}_preview.mp3`, '192', true),
    videoPreviewUrl: makeProxyUrl(videoUrl, `${baseSlug}_preview.mp4`, true),
    presetInfo: {
      templateId,
      templateUrl,
      deepLinkUrl: `capcut://template/detail?template_id=${templateId}`,
      shareUrl: page.finalUrl,
      aspectRatio: d?.videoRatio || (width && height ? `${width}:${height}` : undefined),
      clipCount: typeof d?.segmentAmount === 'number' && d.segmentAmount > 0 ? d.segmentAmount : undefined,
      usageCount: formatCompactCount(d?.usageAmount),
      categories: categories && categories.length > 0 ? categories : undefined,
      description: d?.desc?.trim() || undefined,
    },
    stats: {
      likes: formatCompactCount(d?.likeAmount),
      comments: formatCompactCount(d?.commentAmount),
      shares: formatCompactCount(d?.usageAmount),
    },
    downloadOptions,
    extractedAt: new Date().toISOString(),
  };
}

function buildXSyndicationToken(tweetId: string): string {
  try {
    const num = Number(tweetId);
    if (!Number.isFinite(num) || num <= 0) return 'a';
    const tok = ((num / 1e15) * Math.PI).toString(36).replace(/(0+|\.)/g, '');
    return tok || 'a';
  } catch {
    return 'a';
  }
}

function upgradeXPhotoUrl(rawUrl: string): string {
  try {
    const u = new URL(rawUrl);
    if (u.hostname.toLowerCase() === 'pbs.twimg.com' && u.pathname.startsWith('/media/')) {
      u.searchParams.set('name', 'orig');
      if (!u.searchParams.has('format') && !/\.(jpg|jpeg|png|webp)$/i.test(u.pathname)) {
        u.searchParams.set('format', 'jpg');
      }
      return u.toString();
    }
    return rawUrl;
  } catch {
    return rawUrl;
  }
}

function parseResolutionFromVariantUrl(variantUrl: string): {
  width?: number;
  height?: number;
  label: string;
} {
  const m = variantUrl.match(/\/(\d{2,4})x(\d{2,4})\//);
  if (m) {
    return {
      width: Number(m[1]),
      height: Number(m[2]),
      label: `${m[1]}×${m[2]}`,
    };
  }
  return { label: 'HD' };
}

async function resolveXShortlink(rawUrl: string): Promise<string> {
  try {
    let current = rawUrl;
    for (let hop = 0; hop < 5; hop += 1) {
      const u = new URL(current);
      const host = u.hostname.toLowerCase();
      if (host !== 't.co' && !host.endsWith('.t.co')) {
        return current;
      }
      const resp = await fetch(current, {
        method: 'GET',
        redirect: 'manual',
        headers: { 'User-Agent': BROWSER_UA },
        signal: AbortSignal.timeout(6000),
      });
      if (resp.status >= 300 && resp.status < 400) {
        const loc = resp.headers.get('location');
        if (!loc) break;
        const next = new URL(loc, current).toString();
        if (!isAllowedDownloadHost(next)) break;
        current = next;
        continue;
      }
      break;
    }
    return current;
  } catch {
    return rawUrl;
  }
}

interface XSyndicationVariant {
  bitrate?: number;
  content_type?: string;
  type?: string;
  url?: string;
  src?: string;
}

interface XSyndicationMediaDetail {
  type?: string;
  media_url_https?: string;
  original_info?: { width?: number; height?: number };
  video_info?: {
    duration_millis?: number;
    variants?: XSyndicationVariant[];
  };
}

interface XSyndicationTweet {
  id_str?: string;
  text?: string;
  favorite_count?: number;
  conversation_count?: number;
  user?: {
    name?: string;
    screen_name?: string;
    profile_image_url_https?: string;
  };
  mediaDetails?: XSyndicationMediaDetail[];
  photos?: Array<{ url?: string; width?: number; height?: number }>;
  video?: {
    durationMs?: number;
    poster?: string;
    variants?: XSyndicationVariant[];
  };
  quoted_tweet?: XSyndicationTweet;
}

interface XVxTwitterMediaExt {
  type?: string;
  url?: string;
  thumbnail_url?: string;
  duration_millis?: number;
  size?: { width?: number; height?: number };
}

interface XVxTwitterResponse {
  tweetID?: string;
  text?: string;
  likes?: number;
  replies?: number;
  retweets?: number;
  user_name?: string;
  user_screen_name?: string;
  user_profile_image_url?: string;
  media_extended?: XVxTwitterMediaExt[];
  mediaURLs?: string[];
  qrt?: XVxTwitterResponse | null;
}

interface NormalizedXMediaItem {
  type: 'video' | 'animated_gif' | 'photo';
  thumbUrl?: string;
  photoUrl?: string;
  durationMs?: number;
  width?: number;
  height?: number;
  mp4Variants: Array<{ url: string; bitrate: number; resolution: string }>;
}

async function extractRealXTwitter(
  normalizedUrl: string,
  lang: Language
): Promise<ExtractionResult> {
  const resolvedUrl = await resolveXShortlink(normalizedUrl);
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(resolvedUrl);
  } catch {
    throw new Error(
      lang === 'id'
        ? 'Tautan X (Twitter) tidak valid.'
        : 'Invalid X (Twitter) link.'
    );
  }

  const statusMatch = parsedUrl.pathname.match(
    /^\/(?:i\/(?:web\/)?status|(?:[^/]+)\/status(?:es)?)\/(\d{5,25})/i
  );
  const statusId = statusMatch?.[1];

  if (!statusId) {
    throw new Error(
      lang === 'id'
        ? 'Masukkan tautan postingan, video, foto, atau Reels X (Twitter) yang memiliki ID status (/status/...). Halaman profil atau Sorotan tanpa tautan status tidak dapat diakses tanpa login X.'
        : 'Please provide an X (Twitter) post, video, photo, or clip link containing a status ID (/status/...). Profile timelines cannot be accessed anonymously without X login.'
    );
  }

  const pathParts = parsedUrl.pathname.split('/').filter(Boolean);
  const screenNameFromPath =
    pathParts[0] &&
    !['i', 'intent', 'explore', 'search', 'hashtag', 'home'].includes(pathParts[0].toLowerCase())
      ? pathParts[0]
      : 'i';

  const token = buildXSyndicationToken(statusId);
  const syndicationUrl = `https://cdn.syndication.twimg.com/tweet-result?id=${encodeURIComponent(
    statusId
  )}&token=${encodeURIComponent(token)}`;
  const vxUrl = `https://api.vxtwitter.com/${encodeURIComponent(
    screenNameFromPath
  )}/status/${encodeURIComponent(statusId)}`;

  const [synResult, vxResult] = await Promise.allSettled([
    fetch(syndicationUrl, {
      headers: {
        'User-Agent': BROWSER_UA,
        Accept: 'application/json',
        Referer: 'https://platform.twitter.com/',
      },
      signal: AbortSignal.timeout(8000),
    }).then(async (r) => {
      if (!r.ok) return null;
      const text = await r.text();
      if (!text.trim().startsWith('{')) return null;
      return JSON.parse(text) as XSyndicationTweet;
    }),
    fetch(vxUrl, {
      headers: {
        'User-Agent': 'VeloSave/1.0',
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(8000),
    }).then(async (r) => {
      if (!r.ok) return null;
      const text = await r.text();
      if (!text.trim().startsWith('{')) return null;
      return JSON.parse(text) as XVxTwitterResponse;
    }),
  ]);

  const syn = synResult.status === 'fulfilled' ? synResult.value : null;
  const vx = vxResult.status === 'fulfilled' ? vxResult.value : null;

  if (!syn && !vx) {
    throw new Error(
      lang === 'id'
        ? 'Postingan X (Twitter) tidak ditemukan, dihapus, atau berasal dari akun privat.'
        : 'X (Twitter) post was not found, deleted, or belongs to a private account.'
    );
  }

  const normalizedMedia: NormalizedXMediaItem[] = [];

  const collectFromSyndication = (tweet: XSyndicationTweet | null | undefined) => {
    if (!tweet) return;
    if (Array.isArray(tweet.mediaDetails) && tweet.mediaDetails.length > 0) {
      for (const m of tweet.mediaDetails) {
        const rawType = (m.type || '').toLowerCase();
        const itemType: NormalizedXMediaItem['type'] =
          rawType === 'video'
            ? 'video'
            : rawType === 'animated_gif'
              ? 'animated_gif'
              : 'photo';

        const variantsRaw = m.video_info?.variants || tweet.video?.variants || [];
        const mp4Map = new Map<string, { url: string; bitrate: number; resolution: string }>();
        for (const v of variantsRaw) {
          const ct = (v.content_type || v.type || '').toLowerCase();
          const vUrl = v.url || v.src || '';
          if (ct === 'video/mp4' && vUrl && isAllowedDownloadHost(vUrl)) {
            const parsedRes = parseResolutionFromVariantUrl(vUrl);
            const resLabel =
              parsedRes.label !== 'HD'
                ? parsedRes.label
                : m.original_info?.width && m.original_info?.height
                  ? `${m.original_info.width}×${m.original_info.height}`
                  : 'HD';
            const existing = mp4Map.get(resLabel);
            const br = Number(v.bitrate || 0);
            if (!existing || br > existing.bitrate) {
              mp4Map.set(resLabel, { url: vUrl, bitrate: br, resolution: resLabel });
            }
          }
        }

        const mp4Variants = [...mp4Map.values()].sort((a, b) => b.bitrate - a.bitrate);
        const thumbUrl =
          m.media_url_https && isAllowedDownloadHost(m.media_url_https)
            ? upgradeXPhotoUrl(m.media_url_https)
            : tweet.video?.poster && isAllowedDownloadHost(tweet.video.poster)
              ? upgradeXPhotoUrl(tweet.video.poster)
              : undefined;
        const photoUrl = itemType === 'photo' ? thumbUrl : undefined;

        if (mp4Variants.length > 0 || photoUrl) {
          normalizedMedia.push({
            type: itemType,
            thumbUrl,
            photoUrl,
            durationMs: m.video_info?.duration_millis || tweet.video?.durationMs,
            width: m.original_info?.width,
            height: m.original_info?.height,
            mp4Variants,
          });
        }
      }
      return;
    }

    if (Array.isArray(tweet.photos) && tweet.photos.length > 0) {
      for (const p of tweet.photos) {
        if (p.url && isAllowedDownloadHost(p.url)) {
          const orig = upgradeXPhotoUrl(p.url);
          normalizedMedia.push({
            type: 'photo',
            thumbUrl: orig,
            photoUrl: orig,
            width: p.width,
            height: p.height,
            mp4Variants: [],
          });
        }
      }
    }
  };

  collectFromSyndication(syn);
  if (normalizedMedia.length === 0 && syn?.quoted_tweet) {
    collectFromSyndication(syn.quoted_tweet);
  }

  // Fallback or supplement from VxTwitter if Syndication yielded nothing
  if (normalizedMedia.length === 0 && vx) {
    const vxTarget =
      Array.isArray(vx.media_extended) && vx.media_extended.length > 0
        ? vx
        : vx.qrt && Array.isArray(vx.qrt.media_extended) && vx.qrt.media_extended.length > 0
          ? vx.qrt
          : vx;

    if (Array.isArray(vxTarget.media_extended) && vxTarget.media_extended.length > 0) {
      for (const m of vxTarget.media_extended) {
        const t = (m.type || '').toLowerCase();
        const isVid = t === 'video' || t === 'gif';
        const rawMediaUrl = m.url || '';
        const rawThumb = m.thumbnail_url || rawMediaUrl;
        if (!rawMediaUrl || !isAllowedDownloadHost(rawMediaUrl)) continue;
        const safeThumb =
          rawThumb && isAllowedDownloadHost(rawThumb) ? upgradeXPhotoUrl(rawThumb) : undefined;
        if (isVid) {
          const parsedRes = parseResolutionFromVariantUrl(rawMediaUrl);
          const resLabel =
            m.size?.width && m.size?.height
              ? `${m.size.width}×${m.size.height}`
              : parsedRes.label;
          normalizedMedia.push({
            type: t === 'gif' ? 'animated_gif' : 'video',
            thumbUrl: safeThumb,
            durationMs: m.duration_millis,
            width: m.size?.width,
            height: m.size?.height,
            mp4Variants: [{ url: rawMediaUrl, bitrate: 1, resolution: resLabel }],
          });
        } else {
          const origPhoto = upgradeXPhotoUrl(rawMediaUrl);
          normalizedMedia.push({
            type: 'photo',
            thumbUrl: origPhoto,
            photoUrl: origPhoto,
            width: m.size?.width,
            height: m.size?.height,
            mp4Variants: [],
          });
        }
      }
    }
  }

  if (normalizedMedia.length === 0) {
    throw new Error(
      lang === 'id'
        ? 'Postingan X (Twitter) ini hanya berisi teks atau tautan eksternal tanpa video, foto, atau audio yang dapat diunduh.'
        : 'This X (Twitter) post contains text only and no downloadable video, photo, or audio media.'
    );
  }

  const authorName =
    syn?.user?.name?.trim() ||
    vx?.user_name?.trim() ||
    (screenNameFromPath !== 'i' ? screenNameFromPath : 'X Creator');
  const rawScreenName =
    syn?.user?.screen_name ||
    vx?.user_screen_name ||
    (screenNameFromPath !== 'i' ? screenNameFromPath : 'x.user');
  const authorHandle = formatCreatorHandle(rawScreenName, 'x.user');

  const rawTweetText = (syn?.text || vx?.text || '')
    .replace(/https:\/\/t\.co\/[a-zA-Z0-9]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const title =
    rawTweetText ||
    (lang === 'id'
      ? `Postingan X (${authorHandle}) — ${statusId}`
      : `X Post (${authorHandle}) — ${statusId}`);

  const baseSlug = sanitizeDownloadFilename(
    `${rawScreenName}_${statusId}`,
    'tmp'
  ).replace(/\.tmp$/, '');

  const firstVideoMedia = normalizedMedia.find(
    (m) => m.type === 'video' || m.type === 'animated_gif'
  );
  const firstPhotoMedia = normalizedMedia.find((m) => m.type === 'photo');
  const firstThumbRaw =
    firstVideoMedia?.thumbUrl ||
    firstPhotoMedia?.photoUrl ||
    normalizedMedia[0]?.thumbUrl;

  const coverUrl =
    firstThumbRaw && isAllowedDownloadHost(firstThumbRaw)
      ? makeProxyUrl(firstThumbRaw, `${baseSlug}_cover.jpg`, true)
      : '';

  const downloadOptions: ExtractionResult['downloadOptions'] = [];

  if (firstVideoMedia && firstVideoMedia.mp4Variants.length > 0) {
    const topVariants = firstVideoMedia.mp4Variants.slice(0, 3);
    topVariants.forEach((variant, idx) => {
      const cleanResSlug = variant.resolution.replace(/[^0-9x]/gi, '') || `v${idx + 1}`;
      const fname = `${baseSlug}_${cleanResSlug}.mp4`;
      downloadOptions.push({
        id: `x-mp4-${idx + 1}`,
        label:
          idx === 0
            ? lang === 'id'
              ? `Download Video X Full HD (MP4 ${variant.resolution})`
              : `Download X Video Full HD (MP4 ${variant.resolution})`
            : lang === 'id'
              ? `Download Video X (MP4 ${variant.resolution})`
              : `Download X Video (MP4 ${variant.resolution})`,
        sublabel:
          idx === 0
            ? lang === 'id'
              ? 'Kualitas MP4 tertinggi langsung dari CDN X'
              : 'Highest-bitrate MP4 stream from X CDN'
            : lang === 'id'
              ? 'Alternatif ukuran berkas lebih ringkas'
              : 'Alternative compact resolution',
        format: 'MP4',
        quality: variant.resolution,
        downloadUrl: makeProxyUrl(variant.url, fname, false),
        filename: fname,
        primary: idx === 0,
      });
    });

    if (firstVideoMedia.type === 'video') {
      const bestMp4Url = firstVideoMedia.mp4Variants[0].url;
      downloadOptions.push(
        ...buildMasteredAudioOptions(bestMp4Url, baseSlug, lang, {
          idPrefix: 'x',
          primary: false,
        })
      );
    }

    if (firstVideoMedia.thumbUrl && isAllowedDownloadHost(firstVideoMedia.thumbUrl)) {
      const coverDlName = `${baseSlug}_thumbnail.jpg`;
      downloadOptions.push({
        id: 'x-cover',
        label: lang === 'id' ? 'Download Thumbnail Video (JPG)' : 'Download Video Thumbnail (JPG)',
        sublabel: lang === 'id' ? 'Gambar pratinjau resolusi asli' : 'Original-resolution video poster',
        format: 'JPG',
        quality:
          firstVideoMedia.width && firstVideoMedia.height
            ? `${firstVideoMedia.width}×${firstVideoMedia.height}`
            : 'HD',
        downloadUrl: makeProxyUrl(firstVideoMedia.thumbUrl, coverDlName, false),
        filename: coverDlName,
      });
    }
  } else if (firstPhotoMedia?.photoUrl) {
    const photoName = `${baseSlug}_photo_01.jpg`;
    const photoRes =
      firstPhotoMedia.width && firstPhotoMedia.height
        ? `${firstPhotoMedia.width}×${firstPhotoMedia.height}`
        : 'Orig HD';
    downloadOptions.push({
      id: 'x-photo-main',
      label: lang === 'id' ? 'Download Foto X Asli (JPG)' : 'Download Original X Photo (JPG)',
      sublabel:
        normalizedMedia.length > 1
          ? lang === 'id'
            ? `Slide 1 dari ${normalizedMedia.length} media postingan X`
            : `Slide 1 of ${normalizedMedia.length} X post media items`
          : lang === 'id'
            ? 'Foto kualitas penuh tanpa kompresi (?name=orig)'
            : 'Full-resolution uncompressed photo (?name=orig)',
      format: 'JPG',
      quality: photoRes,
      downloadUrl: makeProxyUrl(firstPhotoMedia.photoUrl, photoName, false),
      filename: photoName,
      primary: true,
    });
  }

  const slides: MediaSlideItem[] | undefined =
    normalizedMedia.length > 1
      ? normalizedMedia.map((m, idx) => {
          const isVid = m.type === 'video' || m.type === 'animated_gif';
          const mediaRaw = isVid ? m.mp4Variants[0]?.url || '' : m.photoUrl || '';
          const thumbRaw = m.thumbUrl || m.photoUrl || '';
          const ext = isVid ? 'mp4' : 'jpg';
          const fname = `${baseSlug}_slide_${idx + 1}.${ext}`;
          const resLabel = isVid
            ? m.mp4Variants[0]?.resolution || 'HD'
            : m.width && m.height
              ? `${m.width}×${m.height}`
              : 'Orig HD';
          return {
            id: `x-slide-${idx + 1}`,
            index: idx + 1,
            type: isVid ? 'video' : 'image',
            thumbnailUrl:
              thumbRaw && isAllowedDownloadHost(thumbRaw)
                ? makeProxyUrl(thumbRaw, `${baseSlug}_thumb_${idx + 1}.jpg`, true)
                : coverUrl,
            previewUrl:
              isVid && mediaRaw
                ? makeProxyUrl(mediaRaw, `${baseSlug}_preview_${idx + 1}.mp4`, true)
                : undefined,
            downloadUrl: makeProxyUrl(mediaRaw, fname, false),
            filename: fname,
            resolution: resLabel,
            durationSec: m.durationMs ? Math.max(1, Math.round(m.durationMs / 1000)) : undefined,
            label:
              lang === 'id'
                ? `Media ${idx + 1} · ${isVid ? 'Video MP4' : 'Foto JPG'}`
                : `Media ${idx + 1} · ${isVid ? 'MP4 Video' : 'JPG Photo'}`,
          };
        })
      : undefined;

  const isMulti = normalizedMedia.length > 1;
  const kind: ExtractionResult['kind'] = isMulti
    ? 'x-carousel'
    : firstVideoMedia
      ? 'x-video'
      : 'x-photo';

  const bestVidUrl = firstVideoMedia?.mp4Variants[0]?.url;
  const durationSec = firstVideoMedia?.durationMs
    ? Math.max(1, Math.round(firstVideoMedia.durationMs / 1000))
    : undefined;

  const resolutionLabel = firstVideoMedia
    ? firstVideoMedia.mp4Variants[0]?.resolution || 'HD'
    : firstPhotoMedia?.width && firstPhotoMedia?.height
      ? `${firstPhotoMedia.width}×${firstPhotoMedia.height}`
      : 'Orig HD';

  return {
    id: `x-${statusId}-${Date.now()}`,
    platform: 'x',
    kind,
    sourceInput: normalizedUrl,
    isSample: false,
    title,
    authorName,
    authorHandle,
    authorAvatar: syn?.user?.profile_image_url_https || vx?.user_profile_image_url,
    coverUrl,
    durationLabel: isMulti
      ? lang === 'id'
        ? `${normalizedMedia.length} Media X`
        : `${normalizedMedia.length} X Media`
      : durationSec
        ? formatDuration(durationSec)
        : undefined,
    resolutionLabel,
    audioTitle:
      firstVideoMedia?.type === 'video'
        ? lang === 'id'
          ? `Audio Postingan X — ${authorName}`
          : `X Post Audio — ${authorName}`
        : undefined,
    audioAuthor: firstVideoMedia?.type === 'video' ? authorHandle : undefined,
    audioPreviewUrl:
      firstVideoMedia?.type === 'video' && bestVidUrl
        ? makeAudioMp3ProxyUrl(bestVidUrl, `${baseSlug}_preview.mp3`, '192', true)
        : undefined,
    videoPreviewUrl: bestVidUrl
      ? makeProxyUrl(bestVidUrl, `${baseSlug}_preview.mp4`, true)
      : undefined,
    stats: {
      likes: formatCompactCount(syn?.favorite_count ?? vx?.likes),
      comments: formatCompactCount(syn?.conversation_count ?? vx?.replies),
      shares: formatCompactCount(vx?.retweets),
    },
    downloadOptions,
    slides,
    extractedAt: new Date().toISOString(),
  };
}

interface IgAudioApiResponse {
  metadata?: {
    music_info?: {
      music_asset_info?: {
        title?: string;
        display_artist?: string;
        ig_username?: string;
        duration_in_ms?: number;
        cover_artwork_uri?: string;
        cover_artwork_thumbnail_uri?: string;
        progressive_download_url?: string;
        fast_start_progressive_download_url?: string;
        dash_manifest?: string;
      };
      music_consumption_info?: {
        formatted_clips_media_count?: string;
        ig_artist?: {
          username?: string;
          full_name?: string;
          profile_pic_url?: string;
        };
      };
    };
    original_sound_info?: {
      original_audio_title?: string;
      duration_in_ms?: number;
      progressive_download_url?: string;
      dash_manifest?: string;
      formatted_clips_media_count?: string;
      ig_artist?: {
        username?: string;
        full_name?: string;
        profile_pic_url?: string;
      };
    };
  };
  items?: Array<{
    media?: {
      video_versions?: Array<{ url?: string }>;
      image_versions2?: { candidates?: Array<{ url?: string }> };
      clips_metadata?: {
        music_info?: NonNullable<IgAudioApiResponse['metadata']>['music_info'];
        original_sound_info?: NonNullable<IgAudioApiResponse['metadata']>['original_sound_info'];
      };
    };
  }>;
}

function extractDashBaseUrl(dashXml?: string): string | undefined {
  if (!dashXml) return undefined;
  const match = dashXml.match(/<BaseURL>([^<]+)<\/BaseURL>/i);
  return match?.[1]?.replace(/&amp;/g, '&');
}

async function fetchIgAudioApiPayload(
  audioId: string
): Promise<IgAudioApiResponse | null> {
  const igAndroidUa =
    'Instagram 275.0.0.27.98 Android (33/13; 420dpi; 1080x2400; Google/google; Pixel 7; panther; panther; en_US; 458229237)';

  for (const field of ['audio_cluster_id', 'original_sound_audio_asset_id'] as const) {
    try {
      const resp = await fetch('https://i.instagram.com/api/v1/clips/music/', {
        method: 'POST',
        headers: {
          'User-Agent': igAndroidUa,
          'Content-Type': 'application/x-www-form-urlencoded',
          'X-IG-App-ID': '936619743392459',
        },
        body: new URLSearchParams({ [field]: audioId }),
        signal: AbortSignal.timeout(10000),
      });
      if (!resp.ok) continue;
      const json = (await resp.json().catch(() => null)) as IgAudioApiResponse | null;
      if (json && (json.metadata || (Array.isArray(json.items) && json.items.length > 0))) {
        return json;
      }
    } catch {
      // try next parameter key
    }
  }
  return null;
}

async function extractInstagramAudioById(
  audioId: string,
  originalInput: string,
  lang: Language
): Promise<ExtractionResult> {
  const cleanAudioId = audioId.replace(/[^0-9A-Za-z_-]/g, '');
  const payload = await fetchIgAudioApiPayload(cleanAudioId);

  const firstMedia = payload?.items?.[0]?.media;
  const musicInfo =
    payload?.metadata?.music_info || firstMedia?.clips_metadata?.music_info;
  const origSound =
    payload?.metadata?.original_sound_info || firstMedia?.clips_metadata?.original_sound_info;
  const musicAsset = musicInfo?.music_asset_info;
  const musicConsumption = musicInfo?.music_consumption_info;

  const candidateAudioUrls = [
    musicAsset?.progressive_download_url,
    musicAsset?.fast_start_progressive_download_url,
    extractDashBaseUrl(musicAsset?.dash_manifest),
    origSound?.progressive_download_url,
    extractDashBaseUrl(origSound?.dash_manifest),
    firstMedia?.video_versions?.[0]?.url,
  ].filter((u): u is string => Boolean(u && isAllowedDownloadHost(u)));

  const audioSourceUrl = candidateAudioUrls[0];
  if (!audioSourceUrl) {
    throw new Error(
      lang === 'id'
        ? 'Audio Reels Instagram ini tidak tersedia untuk diunduh secara publik atau telah dihapus.'
        : 'This Instagram Reels audio is unavailable for public download or has been removed.'
    );
  }

  const audioTitle =
    musicAsset?.title ||
    origSound?.original_audio_title ||
    (lang === 'id' ? `Audio Reels Instagram (${cleanAudioId})` : `Instagram Reels Audio (${cleanAudioId})`);
  const artistName =
    musicAsset?.display_artist ||
    musicConsumption?.ig_artist?.full_name ||
    origSound?.ig_artist?.full_name ||
    musicConsumption?.ig_artist?.username ||
    origSound?.ig_artist?.username ||
    'Instagram Audio';
  const rawHandle =
    musicConsumption?.ig_artist?.username ||
    musicAsset?.ig_username ||
    origSound?.ig_artist?.username ||
    '';
  const authorHandle = formatCreatorHandle(rawHandle, `ig.audio.${cleanAudioId.slice(0, 8)}`);

  const coverRaw =
    musicAsset?.cover_artwork_uri ||
    musicAsset?.cover_artwork_thumbnail_uri ||
    musicConsumption?.ig_artist?.profile_pic_url ||
    origSound?.ig_artist?.profile_pic_url ||
    firstMedia?.image_versions2?.candidates?.[0]?.url;

  const baseSlug = sanitizeDownloadFilename(`${audioTitle}_${cleanAudioId}`, 'tmp').replace(
    /\.tmp$/,
    ''
  );
  const coverUrl =
    coverRaw && isAllowedDownloadHost(coverRaw)
      ? makeProxyUrl(coverRaw, `${baseSlug}_cover.jpg`, true)
      : '';

  const durationMs = musicAsset?.duration_in_ms || origSound?.duration_in_ms;
  const durationSec = durationMs ? Math.max(1, Math.round(durationMs / 1000)) : undefined;
  const durationLabel = durationSec
    ? `${String(Math.floor(durationSec / 60)).padStart(2, '0')}:${String(durationSec % 60).padStart(2, '0')}`
    : undefined;
  const usageLabel =
    musicConsumption?.formatted_clips_media_count || origSound?.formatted_clips_media_count;

  const downloadOptions: ExtractionResult['downloadOptions'] = [
    ...buildMasteredAudioOptions(audioSourceUrl, baseSlug, lang, {
      idPrefix: 'ig-audio',
      primary: true,
    }),
  ];

  if (coverRaw && isAllowedDownloadHost(coverRaw)) {
    const coverDownloadName = `${baseSlug}_cover.jpg`;
    downloadOptions.push({
      id: 'ig-audio-cover',
      label: lang === 'id' ? 'Cover Artwork Audio (JPG)' : 'Audio Cover Artwork (JPG)',
      sublabel: lang === 'id' ? 'Gambar sampul trek audio' : 'Audio track cover image',
      format: 'JPG',
      quality: 'HD',
      downloadUrl: makeProxyUrl(coverRaw, coverDownloadName, false),
      filename: coverDownloadName,
    });
  }

  return {
    id: `ig-audio-${cleanAudioId}-${Date.now()}`,
    platform: 'instagram',
    kind: 'ig-audio',
    sourceInput: originalInput,
    isSample: false,
    title: `${audioTitle} — ${artistName}`,
    authorName: artistName,
    authorHandle,
    coverUrl,
    durationLabel,
    resolutionLabel: usageLabel || 'MP3 · 320 kbps',
    audioTitle,
    audioAuthor: artistName,
    audioPreviewUrl: makeProxyUrl(audioSourceUrl, `${baseSlug}_preview.mp4`, true),
    downloadOptions,
    extractedAt: new Date().toISOString(),
  };
}

async function extractRealInstagram(
  normalizedUrl: string,
  opts: {
    shortcode?: string;
    username?: string;
    isHighlight?: boolean;
    isAudio?: boolean;
    inferredMode: Exclude<DownloaderMode, 'all'>;
  },
  lang: Language
): Promise<ExtractionResult> {
  if (opts.isAudio && opts.shortcode) {
    return extractInstagramAudioById(opts.shortcode, normalizedUrl, lang);
  }
  // Handle Story / Profile / @username mode ONLY for real usernames (never for /s/... or /stories/highlights/ URLs)
  const hasExplicitUsername = Boolean(opts.username && opts.username !== 'highlights');
  if (
    !opts.isHighlight &&
    !opts.shortcode &&
    (hasExplicitUsername || (opts.inferredMode === 'ig-story' && !/^https?:\/\//i.test(normalizedUrl)))
  ) {
    const targetUser = opts.username || normalizedUrl.replace(/^@/, '');
    return extractInstagramStoryByUsername(targetUser, normalizedUrl, lang);
  }
  if (!opts.isHighlight && opts.inferredMode === 'ig-story' && hasExplicitUsername) {
    return extractInstagramStoryByUsername(opts.username!, normalizedUrl, lang);
  }

  const resolvedUrl = await resolveInstagramShareUrl(normalizedUrl);
  const resolvedCodeMatch = resolvedUrl.match(/\/(?:p|reel|reels|tv)\/([^/?#]+)/i);
  const finalShortcode = resolvedCodeMatch?.[1] || opts.shortcode || 'post';
  const cleanSnapsaveUrl = resolvedCodeMatch
    ? resolvedUrl.split('?')[0].split('#')[0]
    : resolvedUrl;

  const snapsaveStrategies: Array<{ url: string; lang: 'id' | 'en' }> = [
    { url: cleanSnapsaveUrl, lang: 'id' },
    { url: cleanSnapsaveUrl, lang: 'en' },
  ];
  if (resolvedUrl !== cleanSnapsaveUrl) {
    snapsaveStrategies.push({ url: resolvedUrl, lang: 'en' });
  }
  if (opts.isHighlight && opts.shortcode && /\/s\//i.test(cleanSnapsaveUrl)) {
    snapsaveStrategies.push({
      url: `https://www.instagram.com/stories/highlights/${opts.shortcode}/`,
      lang: 'id',
    });
  }

  let items: DecodedSnapsaveItem[] = [];
  let alertText: string | undefined;
  let primaryError: unknown;

  for (let i = 0; i < snapsaveStrategies.length; i += 1) {
    const strategy = snapsaveStrategies[i];
    try {
      const res = await extractInstagramViaSnapsave(strategy.url, strategy.lang);
      if (res.items.length > 0) {
        items = res.items;
        alertText = res.alertText;
        primaryError = undefined;
        break;
      }
      if (!alertText && res.alertText) {
        alertText = res.alertText;
      }
    } catch (err) {
      if (!primaryError) {
        primaryError = err;
      }
    }

    if (i < snapsaveStrategies.length - 1) {
      await new Promise((r) => setTimeout(r, 450));
    }
  }

  if (items.length === 0 && primaryError && !alertText) {
    throw primaryError;
  }

  if (items.length === 0) {
    const restriction = await detectInstagramOembedRestriction(cleanSnapsaveUrl);
    if (restriction === 'age_restricted') {
      throw new Error(
        lang === 'id'
          ? 'Kiriman Instagram ini memiliki pembatasan usia/wilayah (17+) sehingga memerlukan login Instagram dan saat ini dibatasi oleh Instagram.'
          : 'This Instagram post has age/region restrictions (17+) and is currently restricted by Instagram without login.'
      );
    }

    if (alertText && /unable to connect|not found|private|invalid/i.test(alertText)) {
      throw new Error(
        lang === 'id'
          ? 'Media Instagram tidak ditemukan, tautan salah, atau kiriman berasal dari akun privat.'
          : 'Instagram post was not found, link is invalid, or the post belongs to a private account.'
      );
    }
    throw new Error(
      lang === 'id'
        ? 'Media tidak dapat diekstrak dari tautan Instagram ini. Pastikan tautan mengarah ke kiriman, Sorotan, atau Reels publik.'
        : 'Could not extract media from this Instagram link. Make sure it points to a public post, Highlight, or Reel.'
    );
  }

  const baseSlug = sanitizeDownloadFilename(
    `${opts.username || 'instagram'}_${finalShortcode}`,
    'tmp'
  ).replace(/\.tmp$/, '');

  const isSingleReelVideo = items.length === 1 && items[0].type === 'video';
  const slides: MediaSlideItem[] = items.map((item, idx) => {
    const ext = item.type === 'video' ? 'mp4' : 'jpg';
    const fname = `${baseSlug}_slide_${idx + 1}.${ext}`;
    return {
      id: `ig-slide-${idx + 1}`,
      index: idx + 1,
      type: item.type,
      thumbnailUrl: makeProxyUrl(item.thumbUrl, `${baseSlug}_thumb_${idx + 1}.jpg`, true),
      previewUrl:
        item.type === 'video'
          ? makeProxyUrl(item.mediaUrl, `${baseSlug}_preview_${idx + 1}.mp4`, true)
          : undefined,
      downloadUrl: makeProxyUrl(item.mediaUrl, fname, false),
      filename: fname,
      resolution: 'HD',
      label:
        lang === 'id'
          ? `Slide ${idx + 1} · ${item.type === 'video' ? 'Video MP4' : 'Foto JPG'}`
          : `Slide ${idx + 1} · ${item.type === 'video' ? 'MP4 Video' : 'JPG Photo'}`,
    };
  });

  const downloadOptions: ExtractionResult['downloadOptions'] = [];
  const firstVideo = items.find((i) => i.type === 'video');
  const firstImage = items.find((i) => i.type === 'image');

  if (firstVideo) {
    const fname = `${baseSlug}_reel.mp4`;
    downloadOptions.push({
      id: 'ig-video',
      label: lang === 'id' ? 'Download Video HD (MP4)' : 'Download HD Video (MP4)',
      sublabel: lang === 'id' ? 'Resolusi asli tanpa kompresi ulang' : 'Original full-resolution MP4',
      format: 'MP4',
      quality: 'HD',
      downloadUrl: makeProxyUrl(firstVideo.mediaUrl, fname, false),
      filename: fname,
      primary: true,
    });

    if (firstVideo.thumbUrl && firstVideo.thumbUrl !== firstVideo.mediaUrl) {
      const thumbName = `${baseSlug}_cover.jpg`;
      downloadOptions.push({
        id: 'ig-cover',
        label: lang === 'id' ? 'Download Cover / Thumbnail (JPG)' : 'Download Cover / Thumbnail (JPG)',
        sublabel: lang === 'id' ? 'Gambar sampul resolusi penuh' : 'Full-resolution cover photo',
        format: 'JPG',
        quality: 'HD',
        downloadUrl: makeProxyUrl(firstVideo.thumbUrl, thumbName, false),
        filename: thumbName,
      });
    }
  } else if (firstImage) {
    const fname = `${baseSlug}_photo.jpg`;
    downloadOptions.push({
      id: 'ig-photo',
      label: lang === 'id' ? 'Download Foto HD (JPG)' : 'Download HD Photo (JPG)',
      sublabel:
        items.length > 1
          ? lang === 'id'
            ? `Slide 1 dari ${items.length} media carousel`
            : `Slide 1 of ${items.length} carousel items`
          : lang === 'id'
            ? 'Gambar beresolusi penuh'
            : 'Full-resolution image',
      format: 'JPG',
      quality: 'HD',
      downloadUrl: makeProxyUrl(firstImage.mediaUrl, fname, false),
      filename: fname,
      primary: true,
    });
  }

  return {
    id: `ig-${finalShortcode}-${Date.now()}`,
    platform: 'instagram',
    kind: isSingleReelVideo ? 'ig-reel' : 'ig-carousel',
    sourceInput: normalizedUrl,
    isSample: false,
    title: opts.isHighlight
      ? items.length > 1
        ? lang === 'id'
          ? `Sorotan Instagram (${items.length} Slide) — ${finalShortcode}`
          : `Instagram Highlight (${items.length} Slides) — ${finalShortcode}`
        : lang === 'id'
          ? `Sorotan Instagram (${finalShortcode})`
          : `Instagram Highlight (${finalShortcode})`
      : items.length > 1
        ? lang === 'id'
          ? `Carousel Instagram (${items.length} Slide) — ${finalShortcode}`
          : `Instagram Carousel (${items.length} Slides) — ${finalShortcode}`
        : isSingleReelVideo
          ? `Instagram Reels (${finalShortcode})`
          : `Instagram Post (${finalShortcode})`,
    authorName: opts.username ? `@${opts.username}` : opts.isHighlight ? 'Instagram Highlight' : 'Instagram Creator',
    authorHandle: opts.username
      ? `@${opts.username}`
      : opts.isHighlight
        ? '@ig.highlight'
        : `@ig.${finalShortcode.slice(0, 10)}`,
    coverUrl: slides[0]?.thumbnailUrl || '',
    durationLabel:
      items.length > 1
        ? lang === 'id'
          ? `${items.length} Slide Media`
          : `${items.length} Slides`
        : undefined,
    resolutionLabel: 'HD',
    videoPreviewUrl: firstVideo
      ? makeProxyUrl(firstVideo.mediaUrl, `${baseSlug}_preview.mp4`, true)
      : undefined,
    downloadOptions,
    slides: isSingleReelVideo ? undefined : slides,
    extractedAt: new Date().toISOString(),
  };
}

async function safeFetchAllowedMedia(
  startUrl: string,
  rangeHeader?: string,
  maxRedirects = 3
): Promise<globalThis.Response> {
  let currentUrl = startUrl;
  for (let i = 0; i <= maxRedirects; i += 1) {
    if (!isAllowedDownloadHost(currentUrl)) {
      throw new Error('Blocked disallowed host');
    }
    const host = new URL(currentUrl).hostname.toLowerCase();
    const useTelegramUa = isInstagramMediaCdnHost(host);

    const headers: Record<string, string> = {
      'User-Agent': useTelegramUa ? 'TelegramBot (like TwitterBot)' : BROWSER_UA,
    };
    if (rangeHeader && /^bytes=\d+-\d*$/.test(rangeHeader)) {
      headers.Range = rangeHeader;
    }

    // Only time out the header handshake, never abort mid-body download
    const connectController = new AbortController();
    const connectTimer = setTimeout(() => connectController.abort(), 15000);
    let resp: globalThis.Response;
    try {
      resp = await fetch(currentUrl, {
        redirect: 'manual',
        headers,
        signal: connectController.signal,
      });
    } finally {
      clearTimeout(connectTimer);
    }

    if (resp.status >= 300 && resp.status < 400) {
      const loc = resp.headers.get('location');
      if (!loc) {
        throw new Error('Redirect without location');
      }
      currentUrl = new URL(loc, currentUrl).toString();
      continue;
    }
    return resp;
  }
  throw new Error('Too many redirects');
}

function synthesizeWavChord(durationSeconds: number, baseFreq: number): Buffer {
  const sampleRate = 22050;
  const numSamples = Math.floor(sampleRate * durationSeconds);
  const dataSize = numSamples * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // PCM chunk size
  buffer.writeUInt16LE(1, 20); // PCM format
  buffer.writeUInt16LE(1, 22); // mono
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  const notes = [baseFreq, baseFreq * 1.25, baseFreq * 1.5, baseFreq * 1.875];
  for (let i = 0; i < numSamples; i += 1) {
    const t = i / sampleRate;
    const noteIdx = Math.min(notes.length - 1, Math.floor((t / durationSeconds) * notes.length));
    const freq = notes[noteIdx];
    const localT = (t * notes.length) % durationSeconds;
    const envelope = Math.min(1, localT * 12) * Math.exp(-localT * 1.2);
    const val =
      (Math.sin(2 * Math.PI * freq * t) * 0.55 +
        Math.sin(2 * Math.PI * freq * 0.5 * t) * 0.3) *
      envelope;
    const int16 = Math.max(-32767, Math.min(32767, Math.round(val * 14000)));
    buffer.writeInt16LE(int16, 44 + i * 2);
  }

  return buffer;
}

async function ensureSampleMp4(imageFilename: string, outName: string): Promise<string | null> {
  const safeImgPath = path.resolve(ASSETS_IMG_DIR, imageFilename);
  if (!safeImgPath.startsWith(ASSETS_IMG_DIR + path.sep) || !fs.existsSync(safeImgPath)) {
    return null;
  }

  fs.mkdirSync(SAMPLE_CACHE_DIR, { recursive: true });
  const outPath = path.resolve(SAMPLE_CACHE_DIR, outName);
  if (!outPath.startsWith(SAMPLE_CACHE_DIR + path.sep)) {
    return null;
  }

  if (fs.existsSync(outPath)) {
    return outPath;
  }

  try {
    await execFileAsync(
      'ffmpeg',
      [
        '-y',
        '-loop',
        '1',
        '-i',
        safeImgPath,
        '-t',
        '4',
        '-vf',
        'scale=720:-2,format=yuv420p',
        '-c:v',
        'libx264',
        '-movflags',
        '+faststart',
        outPath,
      ],
      { timeout: 10000 }
    );
    return outPath;
  } catch {
    return null;
  }
}

const EXTRACTION_CACHE_TTL_MS = 3 * 60 * 1000;
const EXTRACTION_CACHE_MAX = 50;
const extractionCache = new Map<string, { expiresAt: number; data: ExtractionResult }>();
const inFlightExtractions = new Map<string, Promise<ExtractionResult>>();

function getCachedExtraction(key: string): ExtractionResult | null {
  const entry = extractionCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    extractionCache.delete(key);
    return null;
  }
  return entry.data;
}

function setCachedExtraction(key: string, data: ExtractionResult): void {
  if (extractionCache.size >= EXTRACTION_CACHE_MAX) {
    const oldestKey = extractionCache.keys().next().value;
    if (oldestKey) extractionCache.delete(oldestKey);
  }
  extractionCache.set(key, {
    expiresAt: Date.now() + EXTRACTION_CACHE_TTL_MS,
    data,
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/extract', async (req: Request, res: Response) => {
    const rawInput = typeof req.body?.input === 'string' ? req.body.input : '';
    const rawMode = typeof req.body?.mode === 'string' ? req.body.mode : 'all';
    const lang: Language = req.body?.lang === 'en' ? 'en' : 'id';

    const validModes: DownloaderMode[] = [
      'all',
      'tiktok-video',
      'tiktok-mp3',
      'ig-story',
      'ig-media',
      'capcut',
      'x-twitter',
    ];
    const mode: DownloaderMode = validModes.includes(rawMode as DownloaderMode)
      ? (rawMode as DownloaderMode)
      : 'all';

    const parsed = detectInputTarget(rawInput, mode);
    if (!parsed.ok) {
      res.status(400).json({
        errorCode: parsed.errorCode,
      });
      return;
    }

    if (parsed.isSample && parsed.sampleKey) {
      const result = buildSampleExtraction(
        parsed.sampleKey,
        mode,
        parsed.normalizedInput
      );
      res.json(result);
      return;
    }

    const normalizedCacheMode =
      parsed.platform === 'instagram' && (parsed.isHighlight || parsed.isAudio || parsed.shortcode)
        ? 'ig-url'
        : parsed.inferredMode;
    const cacheKey = `${parsed.normalizedInput}|${normalizedCacheMode}|${lang}`;
    const cached = getCachedExtraction(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    try {
      let pending = inFlightExtractions.get(cacheKey);
      if (!pending) {
        pending = (async () => {
          const result =
            parsed.platform === 'x'
              ? await extractRealXTwitter(parsed.normalizedInput, lang)
              : parsed.platform === 'capcut'
                ? await extractRealCapCut(parsed.normalizedInput, lang)
                : parsed.platform === 'tiktok'
                  ? await extractRealTikTok(parsed.normalizedInput, mode, lang)
                  : await extractRealInstagram(
                      parsed.normalizedInput,
                      {
                        shortcode: parsed.shortcode,
                        username: parsed.username,
                        isHighlight: parsed.isHighlight,
                        isAudio: parsed.isAudio,
                        inferredMode: parsed.inferredMode,
                      },
                      lang
                    );
          setCachedExtraction(cacheKey, result);
          return result;
        })().finally(() => {
          inFlightExtractions.delete(cacheKey);
        });
        inFlightExtractions.set(cacheKey, pending);
      }

      const result = await pending;
      res.json(result);
    } catch (err) {
      const message = formatFriendlyError(err, lang);
      res.status(isTimeoutError(err) ? 504 : 422).json({
        errorCode: 'extraction_failed',
        message,
      });
    }
  });

  app.get('/api/proxy-download', async (req: Request, res: Response) => {
    const targetUrl = typeof req.query.url === 'string' ? req.query.url : '';
    const requestedName =
      typeof req.query.filename === 'string' ? req.query.filename : 'velosave_media';
    const isInline = req.query.inline === '1';

    if (!targetUrl || !isAllowedDownloadHost(targetUrl)) {
      res.status(400).json({ error: 'Invalid or disallowed download URL' });
      return;
    }

    const extMatch = requestedName.match(/\.([a-zA-Z0-9]{2,5})$/);
    const safeFilename = sanitizeDownloadFilename(
      requestedName.replace(/\.[a-zA-Z0-9]{2,5}$/, ''),
      extMatch?.[1] || 'mp4'
    ).replace(/[^\x20-\x7E]/g, '');

    try {
      const rangeHeader = typeof req.headers.range === 'string' ? req.headers.range : undefined;
      const upstream = await safeFetchAllowedMedia(targetUrl, rangeHeader);
      if ((!upstream.ok && upstream.status !== 206) || !upstream.body) {
        res.status(502).json({ error: 'Upstream media unavailable' });
        return;
      }

      const rawContentType = upstream.headers.get('content-type') || '';
      if (isHtmlContentTypeOrMagic(rawContentType)) {
        await upstream.body.cancel().catch(() => {});
        res.status(502).json({ error: 'Upstream returned an HTML page instead of media' });
        return;
      }

      const contentType = normalizeMediaContentType(rawContentType, safeFilename, targetUrl);
      const baseContentType = contentType.split(';')[0].trim().toLowerCase();
      const responseFilename =
        safeFilename.toLowerCase().endsWith('.mp4') && baseContentType === 'audio/mpeg'
          ? safeFilename.replace(/\.mp4$/i, '.mp3')
          : safeFilename;
      const contentLength = upstream.headers.get('content-length');
      const contentRange = upstream.headers.get('content-range');
      const acceptRanges = upstream.headers.get('accept-ranges');

      const nodeStream = Readable.fromWeb(
        upstream.body as unknown as import('node:stream/web').ReadableStream
      );
      nodeStream.on('error', () => {
        // Handled cleanly by try/catch or close listener
      });
      req.on('close', () => {
        if (!res.writableEnded) {
          nodeStream.destroy();
        }
      });

      const iterator = nodeStream[Symbol.asyncIterator]();
      const firstChunk = await iterator.next();
      if (firstChunk.done || !firstChunk.value) {
        nodeStream.destroy();
        res.status(502).json({ error: 'Upstream media stream was empty' });
        return;
      }

      const firstBuf = Buffer.isBuffer(firstChunk.value)
        ? firstChunk.value
        : Buffer.from(firstChunk.value);

      if (isHtmlContentTypeOrMagic(rawContentType, firstBuf)) {
        nodeStream.destroy();
        res.status(502).json({ error: 'Upstream returned an HTML page instead of media' });
        return;
      }

      if (upstream.status === 206) {
        res.status(206);
      }
      res.setHeader('Content-Type', contentType);
      if (contentLength) {
        res.setHeader('Content-Length', contentLength);
      }
      if (contentRange) {
        res.setHeader('Content-Range', contentRange);
      }
      if (acceptRanges) {
        res.setHeader('Accept-Ranges', acceptRanges);
      }
      res.setHeader(
        'Content-Disposition',
        `${isInline ? 'inline' : 'attachment'}; filename="${responseFilename}"`
      );
      res.setHeader('X-Content-Type-Options', 'nosniff');

      async function* prependFirstChunk() {
        yield firstBuf;
        while (true) {
          const next = await iterator.next();
          if (next.done) break;
          yield next.value;
        }
      }

      await pipeline(Readable.from(prependFirstChunk()), res);
    } catch {
      if (!res.headersSent) {
        res.status(502).json({ error: 'Failed to stream remote media' });
      } else {
        res.end();
      }
    }
  });

  app.get('/api/proxy-audio-mp3', async (req: Request, res: Response) => {
    const targetUrl = typeof req.query.url === 'string' ? req.query.url : '';
    const isInline = req.query.inline === '1';
    const rawFormat = typeof req.query.format === 'string' ? req.query.format : undefined;
    const rawBitrate = typeof req.query.bitrate === 'string' ? req.query.bitrate : '320';
    const resolved = resolveAudioFormatAndBitrate(rawFormat, rawBitrate);
    const requestedName =
      typeof req.query.filename === 'string'
        ? req.query.filename
        : `velosave_audio.${resolved.ext}`;

    if (!targetUrl || !isAllowedDownloadHost(targetUrl)) {
      res.status(400).json({ error: 'Invalid or disallowed audio URL' });
      return;
    }

    const safeFilename = sanitizeDownloadFilename(
      requestedName.replace(/\.[a-zA-Z0-9]{2,5}$/, ''),
      resolved.ext
    ).replace(/[^\x20-\x7E]/g, '');

    const workDir = '/tmp/velosave-audio';
    fs.mkdirSync(workDir, { recursive: true });
    const token = `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    const tmpIn = path.join(workDir, `${token}_in.media`);
    const tmpOut = path.join(workDir, `${token}_out.${resolved.ext}`);

    try {
      const upstream = await safeFetchAllowedMedia(targetUrl);
      if (!upstream.ok || !upstream.body) {
        res.status(502).json({ error: 'Upstream audio stream unavailable' });
        return;
      }

      const rawContentType = upstream.headers.get('content-type') || '';
      if (isHtmlContentTypeOrMagic(rawContentType)) {
        await upstream.body.cancel().catch(() => {});
        res.status(502).json({ error: 'Upstream returned an HTML page instead of audio' });
        return;
      }

      const MAX_AUDIO_BYTES = 40 * 1024 * 1024;
      let totalBytes = 0;
      let isFirstChunk = true;
      const nodeStream = Readable.fromWeb(
        upstream.body as unknown as import('node:stream/web').ReadableStream
      );
      nodeStream.on('error', () => {
        // Handled cleanly by try/catch below
      });
      const writeStream = fs.createWriteStream(tmpIn);
      try {
        for await (const chunk of nodeStream) {
          const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
          if (isFirstChunk) {
            isFirstChunk = false;
            if (isHtmlContentTypeOrMagic(rawContentType, buf)) {
              nodeStream.destroy();
              writeStream.destroy();
              res.status(502).json({ error: 'Upstream returned an HTML page instead of audio' });
              return;
            }
          }
          totalBytes += buf.length;
          if (totalBytes > MAX_AUDIO_BYTES) {
            nodeStream.destroy();
            writeStream.destroy();
            res.status(413).json({ error: 'Audio source exceeds size limit' });
            return;
          }
          if (!writeStream.write(buf)) {
            await new Promise<void>((resolve) => writeStream.once('drain', resolve));
          }
        }
        await new Promise<void>((resolve, reject) => {
          writeStream.once('error', reject);
          writeStream.end(() => resolve());
        });
      } catch (streamErr) {
        writeStream.destroy();
        throw streamErr;
      }

      if (totalBytes === 0) {
        res.status(502).json({ error: 'Upstream audio stream was empty' });
        return;
      }

      await runTwoPassStudioMastering(tmpIn, tmpOut, resolved.format, resolved.bitrate);

      const outStat = await fs.promises.stat(tmpOut);
      res.setHeader('Content-Type', resolved.contentType);
      res.setHeader('Content-Length', String(outStat.size));
      res.setHeader(
        'Content-Disposition',
        `${isInline ? 'inline' : 'attachment'}; filename="${safeFilename}"`
      );
      res.setHeader('X-Content-Type-Options', 'nosniff');

      await pipeline(fs.createReadStream(tmpOut), res);
    } catch {
      if (!res.headersSent) {
        res.status(502).json({ error: 'Failed to master and convert media audio' });
      } else {
        res.end();
      }
    } finally {
      await Promise.allSettled([
        fs.promises.unlink(tmpIn).catch(() => {}),
        fs.promises.unlink(tmpOut).catch(() => {}),
      ]);
    }
  });

  app.get('/api/sample-file/:kind', async (req: Request, res: Response) => {
    const kind = req.params.kind;
    const isInline = req.query.inline === '1';

    const serveImage = (filename: string, downloadName: string) => {
      const resolved = path.resolve(ASSETS_IMG_DIR, filename);
      if (!resolved.startsWith(ASSETS_IMG_DIR + path.sep) || !fs.existsSync(resolved)) {
        res.status(404).end();
        return;
      }
      res.setHeader('Content-Type', 'image/jpeg');
      res.setHeader(
        'Content-Disposition',
        `${isInline ? 'inline' : 'attachment'}; filename="${downloadName}"`
      );
      res.sendFile(resolved);
    };

    if (kind === 'audio-flac' || kind === 'audio-320' || kind === 'audio-192' || kind === 'audio-128') {
      const format: AudioOutputFormat = kind === 'audio-flac' ? 'flac' : 'mp3';
      const bitrate: AudioBitrateOption =
        kind === 'audio-128' ? '128' : kind === 'audio-192' ? '192' : '320';
      const ext = format === 'flac' ? 'flac' : 'mp3';
      const contentType = format === 'flac' ? 'audio/flac' : 'audio/mpeg';
      const wav = synthesizeWavChord(4, kind === 'audio-320' || kind === 'audio-flac' ? 261.63 : 220);
      if (isInline) {
        res.setHeader('Content-Type', 'audio/wav');
        res.setHeader('Content-Disposition', `inline; filename="velosave_sample_${kind}.wav"`);
        res.send(wav);
        return;
      }

      const workDir = '/tmp/velosave-audio';
      fs.mkdirSync(workDir, { recursive: true });
      const cachedOut = path.join(workDir, `sample_master_${kind}.${ext}`);
      if (!fs.existsSync(cachedOut)) {
        const tmpWav = path.join(workDir, `sample_${kind}_${Date.now()}.wav`);
        try {
          await fs.promises.writeFile(tmpWav, wav);
          await runTwoPassStudioMastering(tmpWav, cachedOut, format, bitrate);
        } finally {
          await fs.promises.unlink(tmpWav).catch(() => {});
        }
      }
      res.setHeader('Content-Type', contentType);
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="velosave_sample_${kind}.${ext}"`
      );
      res.sendFile(cachedOut);
      return;
    }

    if (kind === 'cover-audio') {
      serveImage(SAMPLE_IMAGE_FILES.tiktokAudio, 'analog_studio_cover.jpg');
      return;
    }
    if (kind === 'photo-tiktok-cover') {
      serveImage(SAMPLE_IMAGE_FILES.tiktokVideo, 'urban_skate_cover.jpg');
      return;
    }
    if (kind === 'photo-ig-carousel') {
      serveImage(SAMPLE_IMAGE_FILES.igCarousel, 'studio_linen_photo.jpg');
      return;
    }
    if (kind === 'video-tiktok' || kind === 'video-ig-story') {
      const imgFile =
        kind === 'video-tiktok'
          ? SAMPLE_IMAGE_FILES.tiktokVideo
          : SAMPLE_IMAGE_FILES.igStory;
      const outName = `${kind}.mp4`;
      const mp4Path = await ensureSampleMp4(imgFile, outName);
      if (mp4Path) {
        res.setHeader('Content-Type', 'video/mp4');
        res.setHeader(
          'Content-Disposition',
          `${isInline ? 'inline' : 'attachment'}; filename="${outName}"`
        );
        res.sendFile(mp4Path);
        return;
      }
      serveImage(imgFile, `${kind}.jpg`);
      return;
    }

    res.status(404).json({ error: 'Sample media not found' });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VeloSave server listening on http://localhost:${PORT}`);
  });
}

startServer();
