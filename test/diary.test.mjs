import test from 'node:test';
import assert from 'node:assert/strict';
import { daysAgo, toAsk, recent, rate, oftenWhy } from '../lib/diary.js';

const now = new Date(2026, 11, 24, 18, 0).getTime(), H = 3600000;

test('먹고 난 뒤에만 한 번 묻는다', () => {
  assert.equal(toAsk([{ n: '치킨', at: now - 1 * H }], now), null);
  assert.equal(toAsk([{ n: '피자', at: now - 30 * H }, { n: '치킨', at: now - 22 * H }], now).n, '치킨');
  assert.equal(toAsk([{ n: '치킨', at: now - 22 * H, ok: true }], now), null);
  assert.equal(toAsk([{ n: '치킨', at: now - 8 * 24 * H }, { n: '예전 기록' }], now), null);
});

test('어제와 오늘 고른 음식만 묻지 않는다', () => {
  const log = [{ n: '피자', at: now - 50 * H }, { n: '치킨', at: now - 40 * H }, { n: '교촌치킨', at: now - 2 * H }, { n: '국밥' }];
  assert.equal(daysAgo(now - 40 * H, now), 1);
  assert.deepEqual(recent(log, ['치킨', '피자', '국밥'], now), ['치킨']);
});

test('음식과 가게를 이어 골랐으면 한 번만 묻고, 여러 번 골라도 물을 음식이 8개 남는다', () => {
  const log = rate([{ n: '치킨', at: now - 22 * H }, { n: '교촌치킨', at: now - 22 * H + 60000 }], now - 22 * H + 60000, true);
  assert.equal(toAsk(log, now), null);
  assert.equal(log.filter(x => x.ok !== undefined && !x.same).length, 1);
  const names = Array.from({ length: 14 }, (_, k) => '음식' + k);
  assert.deepEqual(recent(names.slice(0, 9).map((n, k) => ({ n, at: now - (10 - k) * 60000 })), names, now), ['음식8', '음식7', '음식6', '음식5']);
});

test('두 번 이상 걸린 까닭만 가장 자주 걸린 것으로 알린다', () => {
  assert.equal(oftenWhy([]), null);
  assert.equal(oftenWhy([{ n: '라멘', why: 'fee' }, { n: '치킨', why: 'price' }, { n: '국밥' }]), null);
  assert.deepEqual(oftenWhy([{ n: '라멘', why: 'fee' }, { n: '치킨', why: 'price' }, { n: '피자', why: 'fee' }]), { key: 'fee', n: 2 });
});
