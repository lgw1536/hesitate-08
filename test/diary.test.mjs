import test from 'node:test';
import assert from 'node:assert/strict';
import { daysAgo, toAsk, recent } from '../lib/diary.js';

const now = new Date(2026, 11, 24, 18, 0).getTime(), H = 3600000;

test('먹고 난 뒤에만 한 번 묻는다', () => {
  assert.equal(toAsk([{ n: '치킨', at: now - 1 * H }], now), null);
  assert.equal(toAsk([{ n: '피자', at: now - 30 * H }, { n: '치킨', at: now - 22 * H }], now).n, '치킨');
  assert.equal(toAsk([{ n: '치킨', at: now - 22 * H, ok: true }], now), null);
  assert.equal(toAsk([{ n: '치킨', at: now - 8 * 24 * H }, { n: '예전 기록' }], now), null);
});

test('어제와 오늘 고른 음식만 카드에서 뺀다', () => {
  const log = [{ n: '피자', at: now - 50 * H }, { n: '치킨', at: now - 40 * H }, { n: '교촌치킨', at: now - 2 * H }, { n: '국밥' }];
  assert.equal(daysAgo(now - 40 * H, now), 1);
  assert.deepEqual(recent(log, ['치킨', '피자', '국밥'], now), ['치킨']);
});
