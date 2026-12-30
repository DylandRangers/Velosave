export type AudioOutputFormat = 'mp3' | 'flac';
export type AudioBitrateOption = '320' | '192' | '128';

export interface LoudnormMeasurement {
  inputI: string;
  inputTp: string;
  inputLra: string;
  inputThresh: string;
  targetOffset: string;
}

export const MASTERING_TARGET_LUFS = -11.0;
export const MASTERING_TRUE_PEAK_DB = -1.0;
export const MASTERING_TARGET_LRA = 8.0;

/**
 * Pure mastering pre-filter chain designed for punchy low end, clear highs,
 * subtle noise cleanup, and zero clipping/pumping across social-media sources:
 * - adeclip: repairs clipped peaks in over-compressed uploads
 * - highpass 28Hz: clears sub-rumble mud so bass hits tighter and louder
 * - afftdn: gentle FFT denoise without underwater artifacts
 * - EQ: deep sub/bass boost (+2.8 dB @ 62 Hz, +1.2 dB @ 135 Hz), mud cut (-1.5 dB @ 290 Hz),
 *       vocal/presence clarity (+1.8 dB @ 3.2 kHz), air sheen (+2.0 dB @ 10.5 kHz)
 * - acompressor: smooth 2.4:1 glue compression for consistent volume without pumping
 */
export function buildMasteringPreFilter(): string {
  return [
    'adeclip=t=10:w=55',
    'highpass=f=28:poles=2',
    'afftdn=nf=-28:nr=7:tn=1',
    'equalizer=f=62:width_type=o:width=1.2:g=2.8',
    'equalizer=f=135:width_type=o:width=1.0:g=1.2',
    'equalizer=f=290:width_type=o:width=1.3:g=-1.5',
    'equalizer=f=3200:width_type=o:width=1.4:g=1.8',
    'equalizer=f=10500:width_type=o:width=1.5:g=2.0',
    'acompressor=threshold=-16dB:ratio=2.4:attack=15:release=180:knee=4:makeup=1',
  ].join(',');
}

export function resolveAudioFormatAndBitrate(
  rawFormat?: string,
  rawBitrate?: string
): {
  format: AudioOutputFormat;
  bitrate: AudioBitrateOption;
  ext: 'flac' | 'mp3';
  contentType: string;
} {
  const normalizedFmt = (rawFormat || '').trim().toLowerCase();
  const format: AudioOutputFormat = normalizedFmt === 'flac' ? 'flac' : 'mp3';
  const bitrate: AudioBitrateOption =
    rawBitrate === '128' || rawBitrate === '192' || rawBitrate === '320' ? rawBitrate : '320';

  if (format === 'flac') {
    return {
      format: 'flac',
      bitrate,
      ext: 'flac',
      contentType: 'audio/flac',
    };
  }

  return {
    format: 'mp3',
    bitrate,
    ext: 'mp3',
    contentType: 'audio/mpeg',
  };
}

function isFiniteNumericString(val: unknown): val is string {
  if (typeof val !== 'string') return false;
  const n = Number(val);
  return Number.isFinite(n);
}

export function parseLoudnormStats(stderr: string): LoudnormMeasurement | null {
  if (!stderr) return null;
  const matches = stderr.match(/\{[\s\S]*?"input_i"[\s\S]*?\}/g);
  if (!matches || matches.length === 0) return null;

  const rawJson = matches[matches.length - 1];
  try {
    const parsed = JSON.parse(rawJson) as Record<string, unknown>;
    if (
      !isFiniteNumericString(parsed.input_i) ||
      !isFiniteNumericString(parsed.input_tp) ||
      !isFiniteNumericString(parsed.input_lra) ||
      !isFiniteNumericString(parsed.input_thresh) ||
      !isFiniteNumericString(parsed.target_offset)
    ) {
      return null;
    }

    return {
      inputI: parsed.input_i,
      inputTp: parsed.input_tp,
      inputLra: parsed.input_lra,
      inputThresh: parsed.input_thresh,
      targetOffset: parsed.target_offset,
    };
  } catch {
    return null;
  }
}

export function buildLoudnormMeasureArgs(inputPath: string): string[] {
  const pre = buildMasteringPreFilter();
  const loudnormMeasure = `loudnorm=I=${MASTERING_TARGET_LUFS}:TP=${MASTERING_TRUE_PEAK_DB}:LRA=${MASTERING_TARGET_LRA}:print_format=json`;
  return ['-y', '-hide_banner', '-i', inputPath, '-vn', '-af', `${pre},${loudnormMeasure}`, '-f', 'null', '-'];
}

export function buildMasteringEncodeArgs(opts: {
  inputPath: string;
  outputPath: string;
  format: AudioOutputFormat;
  bitrate?: AudioBitrateOption;
  loudnorm?: LoudnormMeasurement | null;
}): string[] {
  const pre = buildMasteringPreFilter();
  const ln = opts.loudnorm;
  const loudnormFilter = ln
    ? `loudnorm=I=${MASTERING_TARGET_LUFS}:TP=${MASTERING_TRUE_PEAK_DB}:LRA=${MASTERING_TARGET_LRA}:measured_I=${ln.inputI}:measured_TP=${ln.inputTp}:measured_LRA=${ln.inputLra}:measured_thresh=${ln.inputThresh}:offset=${ln.targetOffset}:linear=true`
    : `loudnorm=I=${MASTERING_TARGET_LUFS}:TP=${MASTERING_TRUE_PEAK_DB}:LRA=${MASTERING_TARGET_LRA}`;

  // Final lookahead brickwall limiter capped at -1.0 dBTP (0.891) without makeup pumping
  const limiter = 'alimiter=limit=0.891:attack=5:release=60:level=disabled';
  const af = `${pre},${loudnormFilter},${limiter}`;

  if (opts.format === 'flac') {
    return [
      '-y',
      '-hide_banner',
      '-i',
      opts.inputPath,
      '-vn',
      '-af',
      af,
      '-ar',
      '48000',
      '-ac',
      '2',
      '-sample_fmt',
      's32',
      '-bits_per_raw_sample',
      '24',
      '-c:a',
      'flac',
      '-compression_level',
      '8',
      opts.outputPath,
    ];
  }

  const safeBitrate =
    opts.bitrate === '128' || opts.bitrate === '192' || opts.bitrate === '320'
      ? `${opts.bitrate}k`
      : '320k';

  return [
    '-y',
    '-hide_banner',
    '-i',
    opts.inputPath,
    '-vn',
    '-af',
    af,
    '-ar',
    '44100',
    '-ac',
    '2',
    '-c:a',
    'libmp3lame',
    '-b:a',
    safeBitrate,
    '-compression_level',
    '0',
    '-write_xing',
    '1',
    '-id3v2_version',
    '3',
    opts.outputPath,
  ];
}
