import type { ExtractionResult, HistoryItem, Platform } from '../types/downloader';

export const HISTORY_STORAGE_KEY = 'velosave_download_history_v1';
export const MAX_HISTORY_ITEMS = 25;

export function addResultToHistory(
  existing: HistoryItem[],
  result: ExtractionResult
): HistoryItem[] {
  const entry: HistoryItem = {
    id: result.id,
    platform: result.platform,
    kind: result.kind,
    title: result.title,
    authorHandle: result.authorHandle,
    coverUrl: result.coverUrl,
    sourceInput: result.sourceInput,
    extractedAt: result.extractedAt,
    result,
  };

  const filtered = existing.filter(
    (item) => item.sourceInput !== result.sourceInput && item.id !== result.id
  );
  return [entry, ...filtered].slice(0, MAX_HISTORY_ITEMS);
}

export function filterHistory(
  items: HistoryItem[],
  platformFilter: 'all' | Platform
): HistoryItem[] {
  if (platformFilter === 'all') {
    return items;
  }
  return items.filter((item) => item.platform === platformFilter);
}

export function removeHistoryItem(
  items: HistoryItem[],
  id: string
): HistoryItem[] {
  return items.filter((item) => item.id !== id);
}

export function loadHistoryFromStorage(storage: Pick<Storage, 'getItem'> | null): HistoryItem[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seenIds = new Set<string>();
    const seenInputs = new Set<string>();
    return parsed.filter((item): item is HistoryItem => {
      const valid =
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.sourceInput === 'string' &&
        (item.platform === 'tiktok' ||
          item.platform === 'instagram' ||
          item.platform === 'capcut' ||
          item.platform === 'x') &&
        Boolean(item.result) &&
        typeof item.result.title === 'string' &&
        Array.isArray(item.result.downloadOptions);
      if (!valid) return false;
      if (seenIds.has(item.id) || seenInputs.has(item.sourceInput)) {
        return false;
      }
      seenIds.add(item.id);
      seenInputs.add(item.sourceInput);
      return true;
    });
  } catch {
    return [];
  }
}

export function saveHistoryToStorage(
  storage: Pick<Storage, 'setItem'> | null,
  items: HistoryItem[]
): void {
  if (!storage) return;
  try {
    storage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(items.slice(0, MAX_HISTORY_ITEMS)));
  } catch {
    // Ignore storage quota errors cleanly
  }
}
