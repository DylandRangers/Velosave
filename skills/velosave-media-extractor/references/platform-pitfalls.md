# Platform Pitfalls & Verified Fixes

Real failure modes encountered and resolved in VeloSave. Check this list first when debugging a user-reported link.

## 1. TikTok Live Photo Downloads as MP3
- **Symptom**: User pastes a `vt.tiktok.com` link and clicks "Download HD MP4", but gets an audio file (MP3) instead of video.
- **Root Cause**: The link resolves to `/@user/photo/<id>` (TikTok Live Photo). TikWM returns `duration: 0`, populates the real H.264/AAC MP4 inside `data.live_images[]`, and places the background MP3 (`mime_type=audio_mpeg`, host `*-ies-music.*`) inside `play`, `hdplay`, and `wmplay`.
- **Fix**:
  - Read `data.live_images` first for real MP4 video streams and set `videoPreviewUrl` to `live_images[0]`.
  - Reject `hdplay`/`play`/`wmplay` when `isAudioOnlyMediaUrl(url, musicRefUrl)` is true.
  - Keep background music as a separate MP3 option and static cover/photo in `slides`.

## 2. TikTok `/music/` Link Fails With "CDN Expired" / 403
- **Symptom**: `Gagal mengunduh berkas media asli (tautan CDN mungkin kedaluwarsa)`.
- **Root Cause**: SSSTik sometimes returns stale cached `v16-ies-music.tiktokcdn-us.com` URLs whose signature has expired (`403 text/html`). Previously, the extractor swallowed `HEAD` errors and returned the dead URL without trying SaveTT.
- **Fix**:
  - Run `probeTikTokMediaLiveness(url)` (`GET` with `Range: bytes=0-1`, checking `401`/`403`/`404`/`410`/`5xx` and HTML content types) in parallel on SSSTik and SaveTT candidates.
  - Drop definitively dead URLs so `extractTikTokViaSssTik` returns `null` and automatically falls back to `extractTikTokViaSaveTT`.
  - Extract total file size from `Content-Range` (`/<total>`) when status is `206`.

## 3. SaveTT MP3 Returns `Content-Type: video/mp4`
- **Symptom**: A valid MP3 stream (starting with `ID3` magic bytes) arrives from TikTok CDN with `Content-Type: video/mp4` and URL query `mime_type=audio_mpeg`.
- **Fix**: `normalizeMediaContentType` checks `safeFilename.endsWith('.mp3') && baseCt === 'video/mp4' && /mime_type=audio_mpeg|\.mp3\b/i.test(targetUrl)` and returns `'audio/mpeg'`.

## 4. Client Blob Download Forces Wrong MIME Type
- **Symptom**: Even when the server accurately sends `audio/mpeg`, the browser saves a mislabeled `.mp4` blob if `inferMimeTypeFromFilename(filename)` runs before `normalizeMediaContentType`.
- **Fix**: Resolve `normalizeMediaContentType(contentType, filename, downloadUrl)` first on both server (`/api/proxy-download`) and client (`ResultShowcase.tsx`), and downgrade `.mp4` filename to `.mp3` if the real stream is `audio/mpeg`.

## 5. Video Saves as HTML Page (Instagram / Expired CDN)
- **Symptom**: Downloaded `.mp4` file actually contains HTML markup.
- **Fix**:
  - Use `isHtmlContentTypeOrMagic(contentType, firstBytes)` on both proxy response headers and first streamed chunk (`<!DOCTYPE html`, `<html`, `<head`).
  - Use `User-Agent: TelegramBot (like TwitterBot)` for Instagram CDN hosts (`isInstagramMediaCdnHost`) inside `safeFetchAllowedMedia`.

## 6. X (Twitter) `api.vxtwitter.com` Returns Cloudflare 403
- **Symptom**: Sending `User-Agent: Mozilla/5.0 ...` to `api.vxtwitter.com` triggers a Cloudflare 403 HTML challenge.
- **Fix**:
  - Use `cdn.syndication.twimg.com/tweet-result?id=<id>&token=<token>` for rich MP4 bitrate variants and metadata.
  - Use a custom non-browser `User-Agent` (e.g., `VeloSave/1.0`) when calling `api.vxtwitter.com`.
  - Do not block on `api.fxtwitter.com` when unreachable; treat profile URLs without `/status/<id>` as unsupported anonymously.

## 7. React Duplicate Key Warning on Repeated Extractions
- **Symptom**: `Encountered two children with the same key, tt-sss-<id>`.
- **Fix**:
  - Append `-${Date.now()}` to generated extraction IDs on the server.
  - Deduplicate history items by both `id` and `sourceInput` on save and load in `src/lib/historyStorage.ts`.
  - Include array index suffix on history row React keys.

## 8. `bun install failed: exit status 1`
- **Symptom**: `EEXIST` / peerOptional conflict between explicit `esbuild` version and `vite` / `tsx`.
- **Fix**: Remove conflicting unused `esbuild` from `package.json` `devDependencies` and regenerate `bun.lock`.
