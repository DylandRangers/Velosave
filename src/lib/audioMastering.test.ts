import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildLoudnormMeasureArgs,
  buildMasteringEncodeArgs,
  buildMasteringPreFilter,
  parseLoudnormStats,
  resolveAudioFormatAndBitrate,
} from './audioMastering';

test('resolves mp3 and flac formats and validates bitrates safely', () => {
  assert.deepEqual(resolveAudioFormatAndBitrate('flac', '320'), {
    format: 'flac',
    bitrate: '320',
    ext: 'flac',
    contentType: 'audio/flac',
  });
  assert.deepEqual(resolveAudioFormatAndBitrate('FLAC', '999'), {
    format: 'flac',
    bitrate: '320',
    ext: 'flac',
    contentType: 'audio/flac',
  });
  assert.deepEqual(resolveAudioFormatAndBitrate('mp3', '128'), {
    format: 'mp3',
    bitrate: '128',
    ext: 'mp3',
    contentType: 'audio/mpeg',
  });
  assert.deepEqual(resolveAudioFormatAndBitrate(undefined, 'invalid'), {
    format: 'mp3',
    bitrate: '320',
    ext: 'mp3',
    contentType: 'audio/mpeg',
  });
});

test('parses valid ffmpeg loudnorm JSON stats and rejects non-finite values', () => {
  const stderr = `
[Parsed_adeclip_0 @ 0x123] Detected clips in 0 of 100 samples
[Parsed_loudnorm_9 @ 0x456]
{
  "input_i" : "-18.42",
  "input_tp" : "-3.10",
  "input_lra" : "6.50",
  "input_thresh" : "-28.90",
  "output_i" : "-11.02",
  "output_tp" : "-1.05",
  "output_lra" : "5.80",
  "output_thresh" : "-21.40",
  "normalization_type" : "linear",
  "target_offset" : "0.02"
}`;
  assert.deepEqual(parseLoudnormStats(stderr), {
    inputI: '-18.42',
    inputTp: '-3.10',
    inputLra: '6.50',
    inputThresh: '-28.90',
    targetOffset: '0.02',
  });

  const silentStderr = `{
  "input_i" : "-inf",
  "input_tp" : "-inf",
  "input_lra" : "0.00",
  "input_thresh" : "-70.00",
  "target_offset" : "inf"
}`;
  assert.equal(parseLoudnormStats(silentStderr), null);
  assert.equal(parseLoudnormStats('no json here'), null);
});

test('builds mastering filter chains and encode args for 24-bit FLAC and 320 kbps CBR MP3', () => {
  const pre = buildMasteringPreFilter();
  assert.ok(pre.includes('adeclip'));
  assert.ok(pre.includes('highpass=f=28'));
  assert.ok(pre.includes('afftdn'));
  assert.ok(pre.includes('equalizer=f=62'));
  assert.ok(pre.includes('acompressor'));

  const measureArgs = buildLoudnormMeasureArgs('/tmp/in.media');
  assert.ok(measureArgs.includes('null'));
  assert.ok(measureArgs.some((a) => a.includes('print_format=json')));

  const measured = {
    inputI: '-19.10',
    inputTp: '-2.50',
    inputLra: '5.40',
    inputThresh: '-29.20',
    targetOffset: '0.10',
  };

  const flacArgs = buildMasteringEncodeArgs({
    inputPath: '/tmp/in.media',
    outputPath: '/tmp/out.flac',
    format: 'flac',
    loudnorm: measured,
  });
  assert.ok(flacArgs.includes('flac'));
  assert.ok(flacArgs.includes('24'));
  assert.ok(flacArgs.includes('48000'));
  assert.ok(flacArgs.some((a) => a.includes('linear=true')));
  assert.ok(flacArgs.some((a) => a.includes('alimiter=limit=0.891')));

  const mp3Args = buildMasteringEncodeArgs({
    inputPath: '/tmp/in.media',
    outputPath: '/tmp/out.mp3',
    format: 'mp3',
    bitrate: '320',
    loudnorm: null,
  });
  assert.ok(mp3Args.includes('libmp3lame'));
  assert.ok(mp3Args.includes('320k'));
  assert.ok(mp3Args.includes('44100'));
  assert.ok(mp3Args.includes('-id3v2_version'));
});
