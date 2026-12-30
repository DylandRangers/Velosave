export type DownloaderMode =
  | 'all'
  | 'tiktok-video'
  | 'tiktok-mp3'
  | 'ig-story'
  | 'ig-media'
  | 'capcut'
  | 'x-twitter';

export type Platform = 'tiktok' | 'instagram' | 'capcut' | 'x';

export type MediaKind =
  | 'tiktok-video'
  | 'tiktok-slide'
  | 'tiktok-mp3'
  | 'ig-story'
  | 'ig-carousel'
  | 'ig-reel'
  | 'ig-audio'
  | 'capcut-template'
  | 'x-video'
  | 'x-photo'
  | 'x-audio'
  | 'x-carousel';

export type Language = 'id' | 'en';

export interface DownloadOption {
  id: string;
  label: string;
  sublabel: string;
  format: 'MP4' | 'MP3' | 'FLAC' | 'WAV' | 'JPG' | 'JSON';
  quality: string;
  sizeLabel?: string;
  downloadUrl: string;
  filename: string;
  primary?: boolean;
  isAudio?: boolean;
}

export interface CapCutPresetInfo {
  templateId: string;
  templateUrl: string;
  deepLinkUrl: string;
  shareUrl?: string;
  aspectRatio?: string;
  clipCount?: number;
  usageCount?: string;
  categories?: string[];
  description?: string;
}

export interface MediaSlideItem {
  id: string;
  index: number;
  type: 'video' | 'image';
  thumbnailUrl: string;
  previewUrl?: string;
  downloadUrl: string;
  filename: string;
  resolution?: string;
  durationSec?: number;
  label: string;
}

export interface StoryHighlightGroup {
  id: string;
  title: string;
  coverUrl: string;
  itemCount: number;
  items: MediaSlideItem[];
}

export interface ExtractionResult {
  id: string;
  platform: Platform;
  kind: MediaKind;
  sourceInput: string;
  isSample: boolean;
  title: string;
  authorName: string;
  authorHandle: string;
  authorAvatar?: string;
  coverUrl: string;
  durationLabel?: string;
  resolutionLabel?: string;
  audioTitle?: string;
  audioAuthor?: string;
  audioPreviewUrl?: string;
  videoPreviewUrl?: string;
  presetInfo?: CapCutPresetInfo;
  stats?: {
    likes?: string;
    comments?: string;
    shares?: string;
  };
  downloadOptions: DownloadOption[];
  slides?: MediaSlideItem[];
  highlights?: StoryHighlightGroup[];
  extractedAt: string;
}

export interface HistoryItem {
  id: string;
  platform: Platform;
  kind: MediaKind;
  title: string;
  authorHandle: string;
  coverUrl: string;
  sourceInput: string;
  extractedAt: string;
  result: ExtractionResult;
}
