---
name: velosave-media-extractor
description: Patterns, security rules, platform extractors, and debugging workflows for building and maintaining VeloSave-style multi-platform media downloaders (TikTok, Instagram, CapCut, and X/Twitter) with Express proxy routes, SSRF protection, MP3 extraction, and binary integrity checks. Use when adding platforms, fixing broken downloads (HTML instead of MP4, audio saved as MP4, expired 403 CDN URLs), or auditing proxy/parser logic.
---

# VeloSave Media Extractor Skill

Follow these patterns when extending, fixing, or auditing a multi-platform media downloader built with React + Vite + Express (`server.ts`, `src/lib/urlParser.ts`, `src/lib/historyStorage.ts`, `src/components/ResultShowcase.tsx`).

## 1. Core Architecture

Keep parsing/validation pure and shared between client and server, and route all remote media fetching through hardened backend endpoints:

- **Pure URL & safety module (`src/lib/urlParser.ts`)**:
  - `detectInputTarget(rawInput, activeMode)`: Extract embedded URLs from mobile share text, trim trailing punctuation, handle schemeless links, detect platform/mode mismatches, and recognize `@username` inputs.
  - `isPrivateOrLoopbackHost` & `isAllowedDownloadHost`: HTTPS-only strict suffix allowlist of known platform CDNs. Block `localhost`, loopback, link-local, and RFC1918 private IPs.
  - `isAudioOnlyMediaUrl(url, referenceMusicUrl)`: Detect audio-only streams disguised as video fields (`mime_type=audio_*`, `-ies-music.*`, `.mp3`/`.m4a`/`.aac`/`.ogg`/`.wav`, or matching music URL pathname).
  - `sanitizeDownloadFilename` & `formatCreatorHandle`: NFKD-normalize and strip non-ASCII characters (small-caps, emoji, path traversal) so `Content-Disposition` headers stay strictly ASCII-safe.
  - `normalizeMediaContentType` & `isHtmlContentTypeOrMagic`: Normalize generic upstream MIME types (`application/octet-stream`, `application/download`), detect HTML error pages by header or first 128 bytes, and avoid mislabeling `audio/mpeg` streams.
- **Backend routes (`server.ts`)**:
  - `POST /api/extract`: Resolves shortlinks, dispatches to platform extractors, and returns normalized `ExtractionResult`.
  - `GET /api/proxy-download`: Streams binary media with manual redirect validation (re-checking `isAllowedDownloadHost` on every hop), Range pass-through (`206`), HTML rejection, and `X-Content-Type-Options: nosniff`.
  - `GET /api/proxy-audio-mp3`: Extracts/transcodes MP3 via `ffmpeg` (`128k`, `192k`, `320k`) when requested.

## 2. Platform Extraction Rules

1. **TikTok (`extractRealTikTok`)**:
   - Resolve shortlinks (`vt.tiktok.com`, `vm.tiktok.com`, `m.tiktok.com`, `/t/`) with `redirect: 'manual'` and strip noisy tracking params.
   - **Music links (`/music/`)**: Route directly to `extractTikTokViaSssTik` with fallback to `extractTikTokViaSaveTT`. Always run `probeTikTokMediaLiveness` (lightweight `Range: bytes=0-1` GET) in parallel so stale/expired `403 text/html` CDN links trigger fallback automatically.
   - **Video / Photo Mode / Live Photo links**: Query TikWM (`hd=1`, fallback `hd=0`), then fallback to HTML `__UNIVERSAL_DATA_FOR_REHYDRATION__`, SSSTik, and SaveTT.
     - Always inspect `data.live_images` for **TikTok Live Photos** (real H.264/AAC MP4 streams).
     - Filter `hdplay`, `play`, and `wmplay` through `!isAudioOnlyMediaUrl(url, musicRefUrl)` so Photo Mode background MP3s are never offered as `.mp4` downloads.
2. **Instagram (`extractRealInstagram`)**:
   - Support Reels, Posts, Carousels, Stories, Highlights (`/s/...` base64 share slugs + `story_media_id`), `@username`, and `/reels/audio/<id>`.
   - Send `User-Agent: TelegramBot (like TwitterBot)` on Instagram media CDN hosts when fetching via `safeFetchAllowedMedia`.
3. **CapCut (`extractRealCapCut`)**:
   - Follow shortlinks (`capcut.com/tv2/...`, `capcut.onelink.me`) to canonical `/template-detail/...` pages.
   - Extract template preset metadata (`templateId`, deep link `capcut://template/detail?template_id=...`, segments, ratio, usage count), direct MP4 video, cover JPG, and MP3 extraction links.
4. **X / Twitter (`extractRealXTwitter`)**:
   - Support `x.com`, `twitter.com`, `mobile.x.com`, `t.co`, `vxtwitter.com`, `fxtwitter.com`, `fixupx.com`.
   - Combine `cdn.syndication.twimg.com/tweet-result` (returns all MP4 resolution variants + mediaDetails) with `api.vxtwitter.com/<user>/status/<id>` (use a non-browser `User-Agent` like `VeloSave/1.0` to avoid Cloudflare 403 challenges).
   - Return a clear localized error when given a profile URL lacking `/status/<id>` since anonymous timeline access requires X login.

## 3. Binary Integrity & UI Safeguards

- **Never lie about file format**:
  - In `/api/proxy-download`, if `safeFilename` ends with `.mp4` but upstream `Content-Type` resolves to `audio/mpeg`, swap `Content-Disposition` filename to `.mp3`.
  - In `ResultShowcase.tsx`, trust `normalizeMediaContentType(contentType, filename, downloadUrl)` before falling back to `inferMimeTypeFromFilename(filename)`.
- **Avoid duplicate React keys & history crashes**:
  - Append unique timestamps/suffixes to generated result IDs, deduplicate history entries by both `id` and `sourceInput` in `historyStorage.ts`, and include fallback index keys when rendering history lists.
- **Avoid dependency resolver conflicts**:
  - Do not pin conflicting unused `esbuild` versions in `devDependencies` alongside Vite/tsx; keep lockfiles clean.

## 4. Verification & Debugging Workflow

When diagnosing a failing URL, always inspect real upstream behavior before changing code:

1. **Trace redirects** (`redirect: 'manual'`) to see whether the link resolves to a `/video/`, `/photo/`, `/music/`, `/status/`, or template page.
2. **Inspect extractor JSON/HTML** for hidden media arrays (`live_images`, `mediaDetails`, alternate variants) and check whether returned URLs match the music track.
3. **Probe actual CDN bytes** (`GET` with `Range: bytes=0-1024`), checking HTTP status, `Content-Type`, and magic bytes (`ftyp` for MP4, `ID3` or `0xff` frame sync for MP3, never `<!DOCTYPE html>` or `<html`). Use `ffprobe` when codec/duration matters.
4. **Add unit tests** in `src/lib/*.test.ts` (run with `npx --yes tsx --test src/lib/urlParser.test.ts src/lib/historyStorage.test.ts`).
5. **Verify live** with `compile_applet`, `lint_applet`, `restart_dev_server`, and Playwright (`playwright-cli`) testing the exact user URL end-to-end (including clicking the download button and asserting valid response status, MIME type, bytes, and zero console errors/warnings).

For concrete incident root causes and fixes, read [`references/platform-pitfalls.md`](references/platform-pitfalls.md).
