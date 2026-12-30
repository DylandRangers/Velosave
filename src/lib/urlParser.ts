import type { DownloaderMode, Platform } from '../types/downloader';

export interface ParsedTarget {
  ok: true;
  platform: Platform;
  inferredMode: Exclude<DownloaderMode, 'all'>;
  normalizedInput: string;
  isSample: boolean;
  sampleKey?: 'tiktok-video' | 'tiktok-mp3' | 'ig-story' | 'ig-media' | 'capcut' | 'x-twitter';
  username?: string;
  shortcode?: string;
  isHighlight?: boolean;
  isAudio?: boolean;
}

function decodeInstagramShareSlug(token: string): {
  kind: 'highlight' | 'story' | 'unknown';
  id?: string;
} {
  try {
    const normalized = token.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
    const decoded = atob(padded);
    const hlMatch = decoded.match(/^highlight:(\d+)$/i);
    if (hlMatch) {
      return { kind: 'highlight', id: hlMatch[1] };
    }
    const storyMatch = decoded.match(/^story:(\d+)$/i);
    if (storyMatch) {
      return { kind: 'story', id: storyMatch[1] };
    }
  } catch {
    // Ignore malformed base64 share tokens
  }
  return { kind: 'unknown' };
}

export interface ParseError {
  ok: false;
  errorCode: 'empty' | 'unsupported_domain' | 'invalid_format' | 'mode_mismatch';
}

export type ParseResult = ParsedTarget | ParseError;

const TIKTOK_HOSTS = new Set([
  'tiktok.com',
  'www.tiktok.com',
  'm.tiktok.com',
  'vm.tiktok.com',
  'vt.tiktok.com',
]);

const INSTAGRAM_HOSTS = new Set([
  'instagram.com',
  'www.instagram.com',
  'm.instagram.com',
  'instagr.am',
]);

const CAPCUT_HOSTS = new Set([
  'capcut.com',
  'www.capcut.com',
  'm.capcut.com',
  'mobile.capcut.com',
  'capcut.onelink.me',
]);

const X_HOSTS = new Set([
  'x.com',
  'www.x.com',
  'mobile.x.com',
  'm.x.com',
  'twitter.com',
  'www.twitter.com',
  'mobile.twitter.com',
  'm.twitter.com',
  't.co',
  'fxtwitter.com',
  'www.fxtwitter.com',
  'vxtwitter.com',
  'www.vxtwitter.com',
  'fixupx.com',
  'www.fixupx.com',
  'twittpr.com',
]);

const ALLOWED_DOWNLOAD_CDN_SUFFIXES = [
  'tiktok.com',
  'tiktokcdn.com',
  'tiktokcdn-us.com',
  'tiktokcdn-eu.com',
  'tiktokcdn-in.com',
  'tiktokv.com',
  'tikwm.com',
  'muscdn.com',
  'byteoversea.com',
  'byteimg.com',
  'ibyteimg.com',
  'ibytedtos.com',
  'ttwstatic.com',
  'akamaized.net',
  'capcutvod.com',
  'capcut.com',
  'capcutstatic.com',
  'bytecdn.cn',
  'instagram.com',
  'cdninstagram.com',
  'fbcdn.net',
  'insnoop.com',
  'rapidcdn.app',
  'twimg.com',
  'x.com',
  'twitter.com',
  't.co',
  'vxtwitter.com',
  'fxtwitter.com',
];

const IG_USERNAME_RE = /^@?([a-zA-Z0-9](?:[a-zA-Z0-9._]{0,28}[a-zA-Z0-9])?)$/;

export const SAMPLE_INPUTS: Record<
  'tiktok-video' | 'tiktok-mp3' | 'ig-story' | 'ig-media' | 'capcut' | 'x-twitter',
  string
> = {
  'tiktok-video': 'https://www.tiktok.com/@urban.skate/video/7481920384712031238?sample=1',
  'tiktok-mp3': 'https://www.tiktok.com/@analog.studio/video/7481920384712099881?sample=mp3',
  'ig-story': '@bali.journal?sample=story',
  'ig-media': 'https://www.instagram.com/p/C9xSampleCarousel/?sample=1',
  capcut: 'https://www.capcut.com/template-detail/7634035571085643015?sample=capcut',
  'x-twitter': 'https://x.com/MarvelStudios/status/2131418732064874769?sample=x',
};

export function detectSampleKey(
  trimmed: string
): 'tiktok-video' | 'tiktok-mp3' | 'ig-story' | 'ig-media' | 'capcut' | 'x-twitter' | null {
  if (trimmed === SAMPLE_INPUTS['tiktok-video'] || trimmed === 'sample://tiktok-video') {
    return 'tiktok-video';
  }
  if (trimmed === SAMPLE_INPUTS['tiktok-mp3'] || trimmed === 'sample://tiktok-mp3') {
    return 'tiktok-mp3';
  }
  if (trimmed === SAMPLE_INPUTS['ig-story'] || trimmed === 'sample://ig-story') {
    return 'ig-story';
  }
  if (trimmed === SAMPLE_INPUTS['ig-media'] || trimmed === 'sample://ig-media') {
    return 'ig-media';
  }
  if (trimmed === SAMPLE_INPUTS['capcut'] || trimmed === 'sample://capcut') {
    return 'capcut';
  }
  if (trimmed === SAMPLE_INPUTS['x-twitter'] || trimmed === 'sample://x-twitter') {
    return 'x-twitter';
  }
  return null;
}

export function detectInputTarget(
  rawInput: string,
  activeMode: DownloaderMode = 'all'
): ParseResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { ok: false, errorCode: 'empty' };
  }

  const sampleKey = detectSampleKey(trimmed);
  if (sampleKey) {
    if (sampleKey === 'tiktok-video') {
      return {
        ok: true,
        platform: 'tiktok',
        inferredMode: activeMode === 'tiktok-mp3' ? 'tiktok-mp3' : 'tiktok-video',
        normalizedInput: trimmed,
        isSample: true,
        sampleKey,
      };
    }
    if (sampleKey === 'tiktok-mp3') {
      return {
        ok: true,
        platform: 'tiktok',
        inferredMode: 'tiktok-mp3',
        normalizedInput: trimmed,
        isSample: true,
        sampleKey,
      };
    }
    if (sampleKey === 'ig-story') {
      return {
        ok: true,
        platform: 'instagram',
        inferredMode: 'ig-story',
        normalizedInput: '@bali.journal',
        username: 'bali.journal',
        isSample: true,
        sampleKey,
      };
    }
    if (sampleKey === 'capcut') {
      return {
        ok: true,
        platform: 'capcut',
        inferredMode: 'capcut',
        normalizedInput: trimmed,
        shortcode: '7634035571085643015',
        isSample: true,
        sampleKey,
      };
    }
    if (sampleKey === 'x-twitter') {
      return {
        ok: true,
        platform: 'x',
        inferredMode: 'x-twitter',
        normalizedInput: trimmed,
        username: 'marvelstudios',
        shortcode: '2131418732064874769',
        isSample: true,
        sampleKey,
      };
    }
    return {
      ok: true,
      platform: 'instagram',
      inferredMode: 'ig-media',
      normalizedInput: trimmed,
      shortcode: 'C9xSampleCarousel',
      isSample: true,
      sampleKey,
    };
  }

  // Handle direct Instagram @username input (for IG Story / SnapGram mode or auto)
  if (!trimmed.includes('://') && !trimmed.includes('/') && !trimmed.includes(' ')) {
    const match = trimmed.match(IG_USERNAME_RE);
    if (match && (trimmed.startsWith('@') || activeMode === 'ig-story')) {
      const username = match[1].toLowerCase();
      if (
        activeMode === 'tiktok-video' ||
        activeMode === 'tiktok-mp3' ||
        activeMode === 'capcut' ||
        activeMode === 'x-twitter'
      ) {
        return { ok: false, errorCode: 'mode_mismatch' };
      }
      return {
        ok: true,
        platform: 'instagram',
        inferredMode: 'ig-story',
        normalizedInput: `@${username}`,
        username,
        isSample: false,
      };
    }
  }

  // Extract embedded URL if user pasted mobile share text (e.g. "Check this out! https://vt.tiktok.com/ZSm123/ #fyp" or CapCut/X share text)
  let candidateUrl = trimmed;
  const embeddedUrlMatch = trimmed.match(/https?:\/\/[^\s"'<>]+/i);
  if (embeddedUrlMatch) {
    candidateUrl = embeddedUrlMatch[0].replace(/[),.;!?]+$/, '');
  } else if (!/^https?:\/\//i.test(candidateUrl)) {
    if (
      /^(www\.|m\.|mobile\.|vm\.|vt\.)?(tiktok\.com|instagram\.com|instagr\.am|capcut\.com|capcut\.onelink\.me|x\.com|twitter\.com|t\.co|vxtwitter\.com|fxtwitter\.com|fixupx\.com)\//i.test(
        candidateUrl
      )
    ) {
      candidateUrl = `https://${candidateUrl}`;
    } else {
      return { ok: false, errorCode: 'invalid_format' };
    }
  }

  let parsed: URL;
  try {
    parsed = new URL(candidateUrl);
  } catch {
    return { ok: false, errorCode: 'invalid_format' };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { ok: false, errorCode: 'invalid_format' };
  }

  const host = parsed.hostname.toLowerCase();

  if (X_HOSTS.has(host)) {
    if (activeMode !== 'all' && activeMode !== 'x-twitter') {
      return { ok: false, errorCode: 'mode_mismatch' };
    }
    const statusMatch = parsed.pathname.match(
      /^\/(?:i\/(?:web\/)?status|(?:[^/]+)\/status(?:es)?)\/(\d{5,25})/i
    );
    const userMatch = parsed.pathname.match(/^\/([a-zA-Z0-9_]{1,30})(?:\/|$)/);
    const username =
      userMatch && !['i', 'intent', 'explore', 'search', 'hashtag', 'home'].includes(userMatch[1].toLowerCase())
        ? userMatch[1].toLowerCase()
        : undefined;
    return {
      ok: true,
      platform: 'x',
      inferredMode: 'x-twitter',
      normalizedInput: parsed.toString(),
      username,
      shortcode: statusMatch?.[1],
      isSample: false,
    };
  }

  if (CAPCUT_HOSTS.has(host)) {
    if (activeMode !== 'all' && activeMode !== 'capcut') {
      return { ok: false, errorCode: 'mode_mismatch' };
    }
    const segments = parsed.pathname.split('/').filter(Boolean);
    const numericSeg = [...segments].reverse().find((seg) => /^\d{12,24}$/.test(seg));
    const queryTid = parsed.searchParams.get('template_id') || undefined;
    const shortCode = segments[1] || segments[0] || undefined;
    return {
      ok: true,
      platform: 'capcut',
      inferredMode: 'capcut',
      normalizedInput: parsed.toString(),
      shortcode: numericSeg || queryTid || shortCode,
      isSample: false,
    };
  }

  if (TIKTOK_HOSTS.has(host)) {
    if (
      activeMode === 'ig-story' ||
      activeMode === 'ig-media' ||
      activeMode === 'capcut' ||
      activeMode === 'x-twitter'
    ) {
      return { ok: false, errorCode: 'mode_mismatch' };
    }
    const isMusicPath = parsed.pathname.toLowerCase().startsWith('/music/');
    return {
      ok: true,
      platform: 'tiktok',
      inferredMode: activeMode === 'tiktok-mp3' || isMusicPath ? 'tiktok-mp3' : 'tiktok-video',
      normalizedInput: parsed.toString(),
      isSample: false,
    };
  }

  if (INSTAGRAM_HOSTS.has(host)) {
    if (
      activeMode === 'tiktok-video' ||
      activeMode === 'tiktok-mp3' ||
      activeMode === 'capcut' ||
      activeMode === 'x-twitter'
    ) {
      return { ok: false, errorCode: 'mode_mismatch' };
    }

    const segments = parsed.pathname.split('/').filter(Boolean);
    if (segments[0] === 'stories') {
      if (segments[1]?.toLowerCase() === 'highlights' && segments[2]) {
        return {
          ok: true,
          platform: 'instagram',
          inferredMode: activeMode === 'ig-media' ? 'ig-media' : 'ig-story',
          normalizedInput: parsed.toString(),
          shortcode: segments[2],
          isHighlight: true,
          isSample: false,
        };
      }

      const username = segments[1]?.toLowerCase();
      return {
        ok: true,
        platform: 'instagram',
        inferredMode: 'ig-story',
        normalizedInput: parsed.toString(),
        username,
        isSample: false,
      };
    }

    if (segments[0] === 's' && segments[1]) {
      const decodedShare = decodeInstagramShareSlug(segments[1]);
      const storyMediaId = parsed.searchParams.get('story_media_id')?.split('_')[0];
      return {
        ok: true,
        platform: 'instagram',
        inferredMode: activeMode === 'ig-media' ? 'ig-media' : 'ig-story',
        normalizedInput: parsed.toString(),
        shortcode: decodedShare.id || storyMediaId || segments[1].slice(0, 24),
        isHighlight: decodedShare.kind === 'highlight' || Boolean(storyMediaId),
        isSample: false,
      };
    }

    if (
      (segments[0] === 'reels' && segments[1] === 'audio' && segments[2]) ||
      (segments[0] === 'audio' && segments[1])
    ) {
      const audioId = segments[0] === 'reels' ? segments[2] : segments[1];
      return {
        ok: true,
        platform: 'instagram',
        inferredMode: 'ig-media',
        normalizedInput: parsed.toString(),
        shortcode: audioId,
        isAudio: true,
        isSample: false,
      };
    }

    if (segments[0] === 'p' || segments[0] === 'reel' || segments[0] === 'reels' || segments[0] === 'tv') {
      return {
        ok: true,
        platform: 'instagram',
        inferredMode: 'ig-media',
        normalizedInput: parsed.toString(),
        shortcode: segments[1],
        isSample: false,
      };
    }

    // Handle instagram.com/<username>/reel/<shortcode>/ or /p/<shortcode>/ and /share/reel/<id>/
    if (
      segments.length >= 3 &&
      (segments[1] === 'p' || segments[1] === 'reel' || segments[1] === 'reels' || segments[1] === 'tv') &&
      IG_USERNAME_RE.test(segments[0])
    ) {
      return {
        ok: true,
        platform: 'instagram',
        inferredMode: 'ig-media',
        normalizedInput: parsed.toString(),
        username: segments[0].toLowerCase(),
        shortcode: segments[2],
        isSample: false,
      };
    }

    if (segments[0] === 'share' && segments.length >= 2) {
      return {
        ok: true,
        platform: 'instagram',
        inferredMode: 'ig-media',
        normalizedInput: parsed.toString(),
        shortcode: segments[2] || segments[1],
        isSample: false,
      };
    }

    // Profile URL like instagram.com/username -> treat as IG Story lookup
    if (segments.length === 1 && IG_USERNAME_RE.test(segments[0])) {
      return {
        ok: true,
        platform: 'instagram',
        inferredMode: activeMode === 'ig-media' ? 'ig-media' : 'ig-story',
        normalizedInput: parsed.toString(),
        username: segments[0].toLowerCase(),
        isSample: false,
      };
    }

    return {
      ok: true,
      platform: 'instagram',
      inferredMode: activeMode === 'ig-story' ? 'ig-story' : 'ig-media',
      normalizedInput: parsed.toString(),
      isSample: false,
    };
  }

  return { ok: false, errorCode: 'unsupported_domain' };
}

export function isPrivateOrLoopbackHost(hostname: string): boolean {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    h === 'localhost' ||
    h === '0.0.0.0' ||
    h === '::1' ||
    h.endsWith('.local') ||
    h.endsWith('.internal')
  ) {
    return true;
  }

  // IPv4 literal checks
  const ipv4Match = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const a = Number(ipv4Match[1]);
    const b = Number(ipv4Match[2]);
    if (a === 127 || a === 10 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
  }

  return false;
}

export function isAllowedDownloadHost(urlString: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(urlString);
  } catch {
    return false;
  }

  if (parsed.protocol !== 'https:') {
    return false;
  }

  const host = parsed.hostname.toLowerCase();
  if (isPrivateOrLoopbackHost(host)) {
    return false;
  }

  return ALLOWED_DOWNLOAD_CDN_SUFFIXES.some(
    (suffix) => host === suffix || host.endsWith(`.${suffix}`)
  );
}

export function sanitizeDownloadFilename(rawName: string, extension: string): string {
  const cleanExt = extension.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'bin';
  const asciiNormalized = rawName.normalize('NFKD').replace(/[^\x20-\x7E]/g, '');
  const base = asciiNormalized
    .replace(/[/\\?%*:|"<>;]/g, '-')
    .replace(/[\x00-\x1f\x7f]/g, '')
    .replace(/\s+/g, '_')
    .replace(/-+/g, '-')
    .replace(/^[-_.]+|[-_.]+$/g, '')
    .slice(0, 64);

  const safeBase = base || 'velosave_media';
  return `${safeBase}.${cleanExt}`;
}

export function formatCreatorHandle(rawName: string, fallback = 'tiktok.user'): string {
  const clean = rawName
    .normalize('NFKD')
    .replace(/[^\x20-\x7E]/g, '')
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9._]/g, '')
    .replace(/^[._]+|[._]+$/g, '')
    .slice(0, 32);

  return `@${clean || fallback}`;
}

export function inferMimeTypeFromFilename(filename: string): string | null {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.mp4') || lower.endsWith('.m4v')) return 'video/mp4';
  if (lower.endsWith('.mp3')) return 'audio/mpeg';
  if (lower.endsWith('.flac')) return 'audio/flac';
  if (lower.endsWith('.m4a')) return 'audio/mp4';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  return null;
}

export function normalizeMediaContentType(
  upstreamContentType: string,
  safeFilename: string,
  targetUrl = ''
): string {
  const baseCt = (upstreamContentType || '').split(';')[0].trim().toLowerCase();
  const isGeneric =
    !baseCt ||
    baseCt === 'application/octet-stream' ||
    baseCt === 'binary/octet-stream' ||
    baseCt === 'application/download' ||
    baseCt === 'application/force-download';

  const inferred = inferMimeTypeFromFilename(safeFilename);
  if (inferred && isGeneric) {
    return inferred;
  }

  if (
    safeFilename.toLowerCase().endsWith('.mp3') &&
    baseCt === 'video/mp4' &&
    /mime_type=audio_mpeg|\.mp3\b/i.test(targetUrl)
  ) {
    return 'audio/mpeg';
  }

  return upstreamContentType || inferred || 'application/octet-stream';
}

export function isHtmlContentTypeOrMagic(
  contentType: string,
  firstBytes?: Uint8Array
): boolean {
  if (/\b(?:text\/html|application\/xhtml\+xml)\b/i.test(contentType || '')) {
    return true;
  }
  if (firstBytes && firstBytes.length > 0) {
    const sample = new TextDecoder('utf-8', { fatal: false })
      .decode(firstBytes.subarray(0, 128))
      .trimStart();
    if (/^(?:<!doctype\s+html\b|<html\b|<head\b)/i.test(sample)) {
      return true;
    }
  }
  return false;
}

export function isAudioOnlyMediaUrl(urlString: string, referenceMusicUrl = ''): boolean {
  if (!urlString) return false;
  const trimmed = urlString.trim();
  if (!trimmed) return false;

  const ref = referenceMusicUrl.trim();
  if (ref && trimmed === ref) {
    return true;
  }

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    const pathname = parsed.pathname.toLowerCase();
    const mimeParam = (parsed.searchParams.get('mime_type') || '').toLowerCase();

    if (ref) {
      try {
        const refParsed = new URL(ref);
        if (pathname && pathname !== '/' && pathname === refParsed.pathname.toLowerCase()) {
          return true;
        }
      } catch {
        // Ignore malformed reference URL
      }
    }

    if (mimeParam.startsWith('audio_') || mimeParam.startsWith('audio/')) {
      return true;
    }

    if (host.includes('-ies-music.') || host.startsWith('music.')) {
      return true;
    }

    if (/\.(?:mp3|m4a|aac|ogg|wav|flac)$/i.test(pathname)) {
      return true;
    }
  } catch {
    if (/(?:mime_type=audio[_/]|-ies-music\.|\.(?:mp3|m4a|aac|ogg|wav)(?:$|[?#]))/i.test(trimmed)) {
      return true;
    }
  }

  return false;
}

export function applyCustomFilename(
  originalFilename: string,
  customBaseName: string,
  suffix = ''
): string {
  const trimmedCustom = customBaseName.trim();
  if (!trimmedCustom) {
    return originalFilename;
  }

  const extMatch = originalFilename.match(/\.([a-zA-Z0-9]{2,5})$/);
  const ext = (extMatch?.[1] || 'bin').toLowerCase();

  // Strip a trailing duplicate extension if the user typed it (e.g. "clip.mp4" -> "clip")
  const stripped = trimmedCustom.replace(
    new RegExp(`\\.(?:${ext}|mp4|mp3|flac|m4a|jpg|jpeg|png|webp|json)$`, 'i'),
    ''
  );
  const cleanBase = sanitizeDownloadFilename(stripped, 'tmp')
    .replace(/\.tmp$/, '')
    .replace(/^velosave_media$/, '');
  const cleanSuffix = suffix
    .normalize('NFKD')
    .replace(/[^\x20-\x7E]/g, '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .replace(/^_+|_+$/g, '');

  if (!cleanBase || !cleanBase.replace(/[^a-zA-Z0-9]/g, '')) {
    return originalFilename;
  }

  const combined = cleanSuffix ? `${cleanBase}_${cleanSuffix}` : cleanBase;
  return sanitizeDownloadFilename(combined, ext);
}

export function withDownloadFilenameQuery(downloadUrl: string, filename: string): string {
  if (!downloadUrl || !filename) return downloadUrl;
  const isProxyRoute =
    downloadUrl.startsWith('/api/proxy-download?') ||
    downloadUrl.startsWith('/api/proxy-audio-mp3?');
  if (!isProxyRoute) {
    return downloadUrl;
  }

  try {
    const u = new URL(downloadUrl, 'http://localhost');
    u.searchParams.set('filename', filename);
    return `${u.pathname}${u.search}`;
  } catch {
    return downloadUrl;
  }
}

function decodeBasicHtmlEntities(input: string): string {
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

export function extractSaveTtCoverUrls(html: string): string[] {
  if (!html) return [];
  const results: string[] = [];
  const seen = new Set<string>();

  const pushCandidate = (raw: unknown) => {
    if (typeof raw !== 'string') return;
    const decoded = decodeBasicHtmlEntities(raw).trim();
    if (!decoded || seen.has(decoded) || !isAllowedDownloadHost(decoded)) return;
    seen.add(decoded);
    results.push(decoded);
  };

  // 1. Parse data-covers JSON arrays on figure-img / preview images (SaveTT lists 1080->720->100)
  for (const m of html.matchAll(/<img\b[^>]*data-covers=["']([^"']+)["'][^>]*>/gi)) {
    try {
      const parsed = JSON.parse(decodeBasicHtmlEntities(m[1]).trim()) as { URL?: unknown };
      if (Array.isArray(parsed.URL)) {
        for (const u of parsed.URL) pushCandidate(u);
      }
    } catch {
      // Ignore malformed data-covers JSON
    }
  }

  // 2. Parse <option> entries labeled Profile Picture / Cover
  for (const m of html.matchAll(/<option\b[^>]*value=["']([^"']+)["'][^>]*>([^<]+)<\/option>/gi)) {
    const label = m[2].trim().toLowerCase();
    if (!label.includes('profile') && !label.includes('cover')) continue;
    try {
      const parsed = JSON.parse(decodeBasicHtmlEntities(m[1]).trim()) as { URL?: unknown };
      if (Array.isArray(parsed.URL)) {
        for (const u of parsed.URL) pushCandidate(u);
      }
    } catch {
      // Ignore non-JSON option values
    }
  }

  // 3. Parse <img class="...figure-img..." src="..."> regardless of attribute order
  for (const m of html.matchAll(/<img\b([^>]*)>/gi)) {
    const attrs = m[1];
    if (!/class=["'][^"']*figure-img[^"']*["']/i.test(attrs)) continue;
    const srcMatch = attrs.match(/\bsrc=["'](https:\/\/[^"']+)["']/i);
    if (srcMatch?.[1]) {
      pushCandidate(srcMatch[1]);
    }
  }

  return results;
}

