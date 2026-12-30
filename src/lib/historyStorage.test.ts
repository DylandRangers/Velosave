import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addResultToHistory,
  filterHistory,
  HISTORY_STORAGE_KEY,
  loadHistoryFromStorage,
  MAX_HISTORY_ITEMS,
  removeHistoryItem,
} from './historyStorage';
import type { ExtractionResult } from '../types/downloader';

function makeSampleResult(
  id: string,
  platform: 'tiktok' | 'instagram' | 'capcut' | 'x',
  sourceInput: string
): ExtractionResult {
  return {
    id,
    platform,
    kind:
      platform === 'tiktok'
        ? 'tiktok-video'
        : platform === 'capcut'
          ? 'capcut-template'
          : platform === 'x'
            ? 'x-video'
            : 'ig-reel',
    sourceInput,
    isSample: true,
    title: `Media ${id}`,
    authorName: 'Creator',
    authorHandle: '@creator',
    coverUrl: '/src/assets/images/sample.jpg',
    downloadOptions: [],
    extractedAt: '2026-12-12T12:00:00.000Z',
  };
}

test('addResultToHistory prepends new entries and deduplicates by sourceInput or id', () => {
  const r1 = makeSampleResult('1', 'tiktok', 'https://tiktok.com/1');
  const r2 = makeSampleResult('2', 'instagram', 'https://instagram.com/2');
  const r1Again = makeSampleResult('3', 'tiktok', 'https://tiktok.com/1');
  const r2SameIdDiffUrl = makeSampleResult('2', 'instagram', 'https://instagram.com/2?share=1');

  let list = addResultToHistory([], r1);
  list = addResultToHistory(list, r2);
  assert.equal(list.length, 2);
  assert.equal(list[0].id, '2');

  list = addResultToHistory(list, r1Again);
  assert.equal(list.length, 2);
  assert.equal(list[0].id, '3');
  assert.equal(list[1].id, '2');

  list = addResultToHistory(list, r2SameIdDiffUrl);
  assert.equal(list.length, 2);
  assert.equal(list[0].sourceInput, 'https://instagram.com/2?share=1');
});

test('loadHistoryFromStorage deduplicates legacy duplicate IDs cleanly', () => {
  const a = makeSampleResult('tt-sss-7631969322415704833', 'tiktok', 'https://vt.tiktok.com/a');
  const b = makeSampleResult('tt-sss-7631969322415704833', 'tiktok', 'https://www.tiktok.com/music/b');
  const loaded = loadHistoryFromStorage({
    getItem: (key) =>
      key === HISTORY_STORAGE_KEY
        ? JSON.stringify([
            { ...a, result: a },
            { ...b, result: b },
          ])
        : null,
  });
  assert.equal(loaded.length, 1);
  assert.equal(loaded[0].sourceInput, 'https://vt.tiktok.com/a');
});

test('addResultToHistory caps items at MAX_HISTORY_ITEMS', () => {
  let list = [] as ReturnType<typeof addResultToHistory>;
  for (let i = 0; i < MAX_HISTORY_ITEMS + 5; i += 1) {
    list = addResultToHistory(
      list,
      makeSampleResult(String(i), 'tiktok', `https://tiktok.com/${i}`)
    );
  }
  assert.equal(list.length, MAX_HISTORY_ITEMS);
});

test('filterHistory and removeHistoryItem work accurately', () => {
  let list = addResultToHistory([], makeSampleResult('1', 'tiktok', 'https://tiktok.com/1'));
  list = addResultToHistory(list, makeSampleResult('2', 'instagram', 'https://instagram.com/2'));
  list = addResultToHistory(list, makeSampleResult('3', 'capcut', 'https://www.capcut.com/tv2/ZSGmtm9tM/'));
  list = addResultToHistory(
    list,
    makeSampleResult('4', 'x', 'https://x.com/MarvelStudios/status/2131418732064874769')
  );

  assert.equal(filterHistory(list, 'all').length, 4);
  assert.equal(filterHistory(list, 'tiktok').length, 1);
  assert.equal(filterHistory(list, 'instagram').length, 1);
  assert.equal(filterHistory(list, 'capcut').length, 1);
  assert.equal(filterHistory(list, 'x').length, 1);

  const afterRemove = removeHistoryItem(list, '1');
  assert.equal(afterRemove.length, 3);
  assert.equal(afterRemove[0].id, '4');
});
