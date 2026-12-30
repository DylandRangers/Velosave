import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyCustomFilename,
  detectInputTarget,
  extractSaveTtCoverUrls,
  formatCreatorHandle,
  isAllowedDownloadHost,
  isAudioOnlyMediaUrl,
  isHtmlContentTypeOrMagic,
  isPrivateOrLoopbackHost,
  normalizeMediaContentType,
  SAMPLE_INPUTS,
  sanitizeDownloadFilename,
  withDownloadFilenameQuery,
} from './urlParser';

test('rejects empty or whitespace-only input', () => {
  assert.deepEqual(detectInputTarget('', 'all'), { ok: false, errorCode: 'empty' });
  assert.deepEqual(detectInputTarget('   ', 'tiktok-video'), { ok: false, errorCode: 'empty' });
});

test('detects TikTok URLs and honors tiktok-mp3 mode', () => {
  const autoRes = detectInputTarget('https://www.tiktok.com/@creator/video/123456', 'all');
  assert.equal(autoRes.ok, true);
  if (autoRes.ok) {
    assert.equal(autoRes.platform, 'tiktok');
    assert.equal(autoRes.inferredMode, 'tiktok-video');
    assert.equal(autoRes.isSample, false);
  }

  const mp3Res = detectInputTarget('https://vm.tiktok.com/ZM6abc123/', 'tiktok-mp3');
  assert.equal(mp3Res.ok, true);
  if (mp3Res.ok) {
    assert.equal(mp3Res.platform, 'tiktok');
    assert.equal(mp3Res.inferredMode, 'tiktok-mp3');
  }
});

test('detects Instagram Reels, Posts, Stories, and @username handles', () => {
  const reelRes = detectInputTarget('https://www.instagram.com/reel/C8abc123/', 'all');
  assert.equal(reelRes.ok, true);
  if (reelRes.ok) {
    assert.equal(reelRes.platform, 'instagram');
    assert.equal(reelRes.inferredMode, 'ig-media');
    assert.equal(reelRes.shortcode, 'C8abc123');
  }

  const storyUrlRes = detectInputTarget('https://www.instagram.com/stories/natgeo/12345/', 'all');
  assert.equal(storyUrlRes.ok, true);
  if (storyUrlRes.ok) {
    assert.equal(storyUrlRes.platform, 'instagram');
    assert.equal(storyUrlRes.inferredMode, 'ig-story');
    assert.equal(storyUrlRes.username, 'natgeo');
  }

  const handleRes = detectInputTarget('@Bali.Journal', 'all');
  assert.equal(handleRes.ok, true);
  if (handleRes.ok) {
    assert.equal(handleRes.platform, 'instagram');
    assert.equal(handleRes.inferredMode, 'ig-story');
    assert.equal(handleRes.username, 'bali.journal');
  }

  const userPrefixedReel = detectInputTarget('https://www.instagram.com/natgeo/reel/C9abc123/', 'all');
  assert.equal(userPrefixedReel.ok, true);
  if (userPrefixedReel.ok) {
    assert.equal(userPrefixedReel.platform, 'instagram');
    assert.equal(userPrefixedReel.inferredMode, 'ig-media');
    assert.equal(userPrefixedReel.username, 'natgeo');
    assert.equal(userPrefixedReel.shortcode, 'C9abc123');
  }

  const shareReel = detectInputTarget('https://www.instagram.com/share/reel/BAc123xyz/', 'all');
  assert.equal(shareReel.ok, true);
  if (shareReel.ok) {
    assert.equal(shareReel.platform, 'instagram');
    assert.equal(shareReel.inferredMode, 'ig-media');
    assert.equal(shareReel.shortcode, 'BAc123xyz');
  }

  const highlightShareUrl =
    'https://www.instagram.com/s/aGlnaGxpZ2h0OjE3OTA4MjA4NTA4NDY3MTE4?story_media_id=3967588230055887554_66777167470&fqnt=Nm9sZGdnZzE2dnJk';
  for (const activeMode of ['all', 'ig-story', 'ig-media'] as const) {
    const hlShare = detectInputTarget(highlightShareUrl, activeMode);
    assert.equal(hlShare.ok, true);
    if (hlShare.ok) {
      assert.equal(hlShare.platform, 'instagram');
      assert.equal(hlShare.shortcode, '17908208508467118');
      assert.equal(hlShare.isHighlight, true);
      assert.equal(hlShare.username, undefined);
      assert.equal(hlShare.inferredMode, activeMode === 'ig-media' ? 'ig-media' : 'ig-story');
    }
  }

  const canonicalHighlight = detectInputTarget(
    'https://www.instagram.com/stories/highlights/17908208508467118/',
    'ig-story'
  );
  assert.equal(canonicalHighlight.ok, true);
  if (canonicalHighlight.ok) {
    assert.equal(canonicalHighlight.platform, 'instagram');
    assert.equal(canonicalHighlight.shortcode, '17908208508467118');
    assert.equal(canonicalHighlight.isHighlight, true);
    assert.equal(canonicalHighlight.username, undefined);
  }

  const queryPostUrl = 'https://www.instagram.com/p/Dg2r6UnDCji/?hvrq=bjZmaTFxb3J2OXhj';
  for (const activeMode of ['all', 'ig-media', 'ig-story'] as const) {
    const postRes = detectInputTarget(queryPostUrl, activeMode);
    assert.equal(postRes.ok, true);
    if (postRes.ok) {
      assert.equal(postRes.platform, 'instagram');
      assert.equal(postRes.inferredMode, 'ig-media');
      assert.equal(postRes.shortcode, 'Dg2r6UnDCji');
    }
  }

  const igAudioUrl = 'https://www.instagram.com/reels/audio/1889203162486503?bqrl=ZW1meG5zMTh4N2ly';
  for (const activeMode of ['all', 'ig-media', 'ig-story'] as const) {
    const audioRes = detectInputTarget(igAudioUrl, activeMode);
    assert.equal(audioRes.ok, true);
    if (audioRes.ok) {
      assert.equal(audioRes.platform, 'instagram');
      assert.equal(audioRes.inferredMode, 'ig-media');
      assert.equal(audioRes.shortcode, '1889203162486503');
      assert.equal(audioRes.isAudio, true);
    }
  }
});

test('detects mode mismatch and unsupported domains', () => {
  const mismatch = detectInputTarget('https://www.tiktok.com/@user/video/999', 'ig-story');
  assert.deepEqual(mismatch, { ok: false, errorCode: 'mode_mismatch' });

  const unsupported = detectInputTarget('https://example.com/video/1', 'all');
  assert.deepEqual(unsupported, { ok: false, errorCode: 'unsupported_domain' });
});

test('recognizes built-in sample inputs', () => {
  const ttSample = detectInputTarget(SAMPLE_INPUTS['tiktok-video'], 'all');
  assert.equal(ttSample.ok, true);
  if (ttSample.ok) {
    assert.equal(ttSample.isSample, true);
    assert.equal(ttSample.sampleKey, 'tiktok-video');
  }

  const igSample = detectInputTarget(SAMPLE_INPUTS['ig-story'], 'ig-story');
  assert.equal(igSample.ok, true);
  if (igSample.ok) {
    assert.equal(igSample.isSample, true);
    assert.equal(igSample.sampleKey, 'ig-story');
  }
});

test('SSRF protection blocks localhost, private IPs, HTTP, and non-allowlisted hosts', () => {
  assert.equal(isPrivateOrLoopbackHost('127.0.0.1'), true);
  assert.equal(isPrivateOrLoopbackHost('169.254.169.254'), true);
  assert.equal(isPrivateOrLoopbackHost('192.168.1.10'), true);
  assert.equal(isPrivateOrLoopbackHost('10.0.0.1'), true);
  assert.equal(isPrivateOrLoopbackHost('localhost'), true);

  assert.equal(isAllowedDownloadHost('http://v16.tiktokcdn.com/video.mp4'), false);
  assert.equal(isAllowedDownloadHost('https://127.0.0.1/secret'), false);
  assert.equal(isAllowedDownloadHost('https://evil.com/payload.mp4'), false);
  assert.equal(isAllowedDownloadHost('https://v16-webapp-prime.tiktok.com/video/123.mp4'), true);
  assert.equal(isAllowedDownloadHost('https://scontent.cdninstagram.com/v/photo.jpg'), true);
  assert.equal(isAllowedDownloadHost('https://p-w.insnoop.com/token123'), true);
  assert.equal(isAllowedDownloadHost('https://d.rapidcdn.app/v2?token=abc'), true);
});

test('extracts embedded URL from mobile share text and trims trailing punctuation', () => {
  const shared = detectInputTarget(
    'Lihat video keren ini! https://vt.tiktok.com/ZSmAbCdEf/ #fyp',
    'all'
  );
  assert.equal(shared.ok, true);
  if (shared.ok) {
    assert.equal(shared.platform, 'tiktok');
    assert.equal(shared.normalizedInput, 'https://vt.tiktok.com/ZSmAbCdEf/');
  }

  const musicRes = detectInputTarget('https://www.tiktok.com/music/suara-asli-Ezza-Junior-7631969322415704833', 'all');
  assert.equal(musicRes.ok, true);
  if (musicRes.ok) {
    assert.equal(musicRes.platform, 'tiktok');
    assert.equal(musicRes.inferredMode, 'tiktok-mp3');
  }
});

test('detects CapCut shortlinks, share text, template-detail URLs, and CapCut CDN hosts', () => {
  const capcutShareText =
    'Saya menemukan template mengagumkan ini di CapCut. Ketuk tautan untuk mencobanya! https://www.capcut.com/tv2/ZSGmtm9tM/ kece';
  for (const activeMode of ['all', 'capcut'] as const) {
    const res = detectInputTarget(capcutShareText, activeMode);
    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.platform, 'capcut');
      assert.equal(res.inferredMode, 'capcut');
      assert.equal(res.normalizedInput, 'https://www.capcut.com/tv2/ZSGmtm9tM/');
      assert.equal(res.shortcode, 'ZSGmtm9tM');
    }
  }

  const detailRes = detectInputTarget(
    'https://www.capcut.com/id-id/template-detail/kece/7634035571085643015',
    'capcut'
  );
  assert.equal(detailRes.ok, true);
  if (detailRes.ok) {
    assert.equal(detailRes.platform, 'capcut');
    assert.equal(detailRes.shortcode, '7634035571085643015');
  }

  const mismatchCapCut = detectInputTarget('https://www.capcut.com/tv2/ZSGmtm9tM/', 'tiktok-video');
  assert.deepEqual(mismatchCapCut, { ok: false, errorCode: 'mode_mismatch' });

  const mismatchTikTok = detectInputTarget('https://www.tiktok.com/@user/video/999', 'capcut');
  assert.deepEqual(mismatchTikTok, { ok: false, errorCode: 'mode_mismatch' });

  assert.equal(isAllowedDownloadHost('https://v16-vod.capcutvod.com/abc/video.mp4'), true);
  assert.equal(isAllowedDownloadHost('https://p16-capcut-sign-sg.ibyteimg.com/cover.image'), true);
  assert.equal(isAllowedDownloadHost('https://www.capcut.com/template-detail/7634035571085643015'), true);
});

test('detects X (Twitter) URLs, mobile/share URLs, t.co, mode mismatch, and twimg CDN hosts', () => {
  const marvelUrl =
    'https://x.com/MarvelStudios/status/2131418732064874769?a=tYlWGhZhXATghDZ_HRI&s=20';
  for (const activeMode of ['all', 'x-twitter'] as const) {
    const res = detectInputTarget(marvelUrl, activeMode);
    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.platform, 'x');
      assert.equal(res.inferredMode, 'x-twitter');
      assert.equal(res.username, 'marvelstudios');
      assert.equal(res.shortcode, '2131418732064874769');
      assert.equal(res.isSample, false);
    }
  }

  const twitterClassic = detectInputTarget(
    'Lihat klip ini https://twitter.com/i/status/1857107228547592478/video/1',
    'all'
  );
  assert.equal(twitterClassic.ok, true);
  if (twitterClassic.ok) {
    assert.equal(twitterClassic.platform, 'x');
    assert.equal(twitterClassic.inferredMode, 'x-twitter');
    assert.equal(twitterClassic.shortcode, '1857107228547592478');
  }

  const tcoRes = detectInputTarget('https://t.co/VfdFqUZ9HD', 'x-twitter');
  assert.equal(tcoRes.ok, true);
  if (tcoRes.ok) {
    assert.equal(tcoRes.platform, 'x');
    assert.equal(tcoRes.inferredMode, 'x-twitter');
  }

  const xSample = detectInputTarget(SAMPLE_INPUTS['x-twitter'], 'all');
  assert.equal(xSample.ok, true);
  if (xSample.ok) {
    assert.equal(xSample.platform, 'x');
    assert.equal(xSample.isSample, true);
    assert.equal(xSample.sampleKey, 'x-twitter');
  }

  assert.deepEqual(detectInputTarget(marvelUrl, 'tiktok-video'), {
    ok: false,
    errorCode: 'mode_mismatch',
  });
  assert.deepEqual(detectInputTarget('https://www.tiktok.com/@user/video/999', 'x-twitter'), {
    ok: false,
    errorCode: 'mode_mismatch',
  });
  assert.deepEqual(detectInputTarget('@bali.journal', 'x-twitter'), {
    ok: false,
    errorCode: 'mode_mismatch',
  });

  assert.equal(
    isAllowedDownloadHost(
      'https://video.twimg.com/amplify_video/2131409063309168640/vid/avc1/1440x1080/Xvt8vfP1trumYHx7.mp4'
    ),
    true
  );
  assert.equal(
    isAllowedDownloadHost('https://pbs.twimg.com/media/GWxSample?format=jpg&name=orig'),
    true
  );
});

test('sanitizes download filenames against path traversal, non-ASCII Unicode, and special characters', () => {
  assert.equal(
    sanitizeDownloadFilename('../../etc/passwd?bad=1', 'mp4'),
    'etc-passwd-bad=1.mp4'
  );
  assert.equal(sanitizeDownloadFilename('   ', 'mp3'), 'velosave_media.mp3');

  const smallCaps = sanitizeDownloadFilename('ᴡᴇꜱ. ᴀʟʟ_7588877671883377425_audio', 'mp3');
  assert.equal(smallCaps, '7588877671883377425_audio.mp3');
  assert.equal(/^[\x20-\x7E]+$/.test(smallCaps), true);

  const emojiOnly = sanitizeDownloadFilename('🎵🔥✨', 'mp3');
  assert.equal(emojiOnly, 'velosave_media.mp3');
  assert.equal(/^[\x20-\x7E]+$/.test(emojiOnly), true);
});

test('formats creator handles safely for non-ASCII Unicode names', () => {
  assert.equal(formatCreatorHandle('ᴡᴇꜱ. ᴀʟʟ', 'tiktok.sound'), '@tiktok.sound');
  assert.equal(formatCreatorHandle('@Bali.Journal', 'ig.user'), '@bali.journal');
  assert.equal(formatCreatorHandle('...__', 'tiktok.sound'), '@tiktok.sound');
});

test('normalizes generic upstream media content types and detects HTML payloads', () => {
  assert.equal(
    normalizeMediaContentType('application/download', 'natgeo_story_01.mp4'),
    'video/mp4'
  );
  assert.equal(
    normalizeMediaContentType('application/octet-stream', 'instagram_reel.mp4'),
    'video/mp4'
  );
  assert.equal(
    normalizeMediaContentType('application/download', 'natgeo_story_02.jpg'),
    'image/jpeg'
  );
  assert.equal(
    normalizeMediaContentType('video/mp4', 'sound.mp3', 'https://v19.tiktokcdn-us.com/x?mime_type=audio_mpeg'),
    'audio/mpeg'
  );

  assert.equal(isHtmlContentTypeOrMagic('text/html; charset=utf-8'), true);
  assert.equal(
    isHtmlContentTypeOrMagic('application/octet-stream', Buffer.from('  <!DOCTYPE html><html>')),
    true
  );
  assert.equal(
    isHtmlContentTypeOrMagic('video/mp4', Buffer.from([0x00, 0x00, 0x00, 0x20, 0x66, 0x74, 0x79, 0x70])),
    false
  );
});

test('detects audio-only TikTok URLs while allowing real Live Photo MP4 URLs', () => {
  const musicUrl =
    'https://v19-ies-music.tiktokcdn-us.com/abc/video/tos/alisg/tos-alisg-v-27dcd7/sound123/?mime_type=audio_mpeg&bt=125';
  const samePathDiffHost =
    'https://v16-ies-music.tiktokcdn-us.com/abc/video/tos/alisg/tos-alisg-v-27dcd7/sound123/?mime_type=video_mp4';
  const livePhotoMp4 =
    'https://v16m.tiktokcdn-us.com/def/video/tos/alisg/tos-alisg-ve-150690-sg/live456/?mime_type=video_mp4&bt=636';
  const regularVideoMp4 =
    'https://v16-webapp-prime.tiktok.com/video/tos/alisg/tos-alisg-pve-0037/vid789/?mime_type=video_mp4';

  assert.equal(isAudioOnlyMediaUrl(musicUrl, musicUrl), true);
  assert.equal(isAudioOnlyMediaUrl(musicUrl), true);
  assert.equal(isAudioOnlyMediaUrl(samePathDiffHost, musicUrl), true);
  assert.equal(isAudioOnlyMediaUrl('https://cdn.tiktokcdn.com/track/sample.mp3'), true);
  assert.equal(isAudioOnlyMediaUrl('https://cdn.tiktokcdn.com/track/clip?mime_type=audio_mp4'), true);
  assert.equal(isAudioOnlyMediaUrl(livePhotoMp4, musicUrl), false);
  assert.equal(isAudioOnlyMediaUrl(regularVideoMp4, musicUrl), false);
});

test('applies custom download filenames safely with deduplicated extensions and optional suffixes', () => {
  assert.equal(applyCustomFilename('creator_123_hd.mp4', ''), 'creator_123_hd.mp4');
  assert.equal(applyCustomFilename('creator_123_hd.mp4', '   '), 'creator_123_hd.mp4');
  assert.equal(applyCustomFilename('creator_123_hd.mp4', 'video liburan'), 'video_liburan.mp4');
  assert.equal(applyCustomFilename('creator_123_hd.mp4', 'video_liburan.mp4'), 'video_liburan.mp4');
  assert.equal(applyCustomFilename('track_audio.mp3', 'lagu-keren.mp4'), 'lagu-keren.mp3');
  assert.equal(
    applyCustomFilename('creator_slide_1.jpg', 'foto bali', 'slide_1'),
    'foto_bali_slide_1.jpg'
  );
  assert.equal(
    applyCustomFilename('creator_123_hd.mp4', '../../unsafe:name*?', 'sd'),
    'unsafe-name_sd.mp4'
  );
  assert.equal(applyCustomFilename('creator_123_hd.mp4', '🎵🔥'), 'creator_123_hd.mp4');

  assert.equal(
    withDownloadFilenameQuery(
      '/api/proxy-download?url=https%3A%2F%2Fcdn.tiktokcdn.com%2Fv.mp4&filename=old.mp4',
      'baru.mp4'
    ),
    '/api/proxy-download?url=https%3A%2F%2Fcdn.tiktokcdn.com%2Fv.mp4&filename=baru.mp4'
  );
  assert.equal(
    withDownloadFilenameQuery('/api/proxy-audio-mp3?url=x&bitrate=320&filename=old.mp3', 'musik.mp3'),
    '/api/proxy-audio-mp3?url=x&bitrate=320&filename=musik.mp3'
  );
  assert.equal(
    withDownloadFilenameQuery('/api/sample-file/video-tiktok', 'baru.mp4'),
    '/api/sample-file/video-tiktok'
  );
});

test('extractSaveTtCoverUrls returns deduplicated allowlisted high-res covers in priority order', () => {
  const html = `
    <img src="/static/images/logo.png" alt="SaveTT">
    <img
      class="figure-img img-fluid rounded"
      src="https://p16-common-sign.tiktokcdn-us.com/cover_720.jpeg?a=1&amp;b=2"
      data-covers="{&#34;URL&#34;: [&#34;https://p16-common-sign.tiktokcdn-us.com/cover_1080.jpeg?a=1&amp;b=2&#34;, &#34;https://p16-common-sign.tiktokcdn-us.com/cover_720.jpeg?a=1&amp;b=2&#34;, &#34;https://evil.example/cover.jpg&#34;]}"
    >
    <select>
      <option value="{&#34;URL&#34;: [&#34;https://p16-common-sign.tiktokcdn-us.com/cover_1080.jpeg?a=1&amp;b=2&#34;, &#34;https://p16-common-sign.tiktokcdn-us.com/profile_1080.jpeg&#34;]}">Profile Picture</option>
      <option value="{&#34;URL&#34;: [&#34;https://v16m.tiktokcdn-us.com/audio.mp3&#34;]}">MP3</option>
    </select>
  `;

  assert.deepEqual(extractSaveTtCoverUrls(html), [
    'https://p16-common-sign.tiktokcdn-us.com/cover_1080.jpeg?a=1&b=2',
    'https://p16-common-sign.tiktokcdn-us.com/cover_720.jpeg?a=1&b=2',
    'https://p16-common-sign.tiktokcdn-us.com/profile_1080.jpeg',
  ]);
  assert.deepEqual(extractSaveTtCoverUrls(''), []);
});


