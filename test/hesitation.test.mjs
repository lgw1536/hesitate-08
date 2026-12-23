import test from 'node:test';
import assert from 'node:assert/strict';
import { readSpeed, hesitation, judge, packDeck, unpackDeck, together } from '../lib/hesitation.js';

const card = (n, like, t) => ({ n, like, t });

test('연습 속도에서 글자 읽는 시간을 뺀다', () => {
  assert.equal(readSpeed([{ n: 2, t: 550 }, { n: 2, t: 650 }, { n: 2, t: 600 }]), 550);
  assert.equal(hesitation(1500, 3, 550), 875);
  assert.equal(hesitation(300, 3, 550), 0);
});

test('별로라고 했지만 평소보다 오래 걸린 음식을 찾는다', () => {
  const r = judge([card('치킨', true, 200), card('피자', false, 300), card('국밥', false, 1800), card('라멘', false, 250)]);
  assert.equal(r.regret.n, '국밥');
  assert.equal(r.sure.n, '치킨');
});

test('모두 비슷하게 누르면 망설임이 없고, 8초를 넘으면 자리를 비운 것으로 본다', () => {
  assert.equal(judge([card('치킨', false, 200), card('피자', false, 300), card('국밥', false, 260)]).regret, null);
  const r = judge([card('치킨', false, 200), card('피자', false, 9000), card('국밥', true, 260)]);
  assert.equal(r.regret, null);
  assert.equal(r.all[0].away, true);
});

test('친구 링크는 그대로 되돌아오고, 망가진 값은 버린다', () => {
  const names = ['치킨', '햄버거', '떡볶이', '피자'];
  const deck = [card('피자', true, 400), card('치킨', false, 1800), card('떡볶이', true, 0), card('햄버거', false, 20000)];
  const back = unpackDeck(packDeck(deck, n => names.indexOf(n)), names);
  assert.deepEqual(back.slice(0, 3), deck.slice(0, 3));
  assert.equal(back[3].t, 9900);
  for (const bad of ['', null, 'zzzz', '0100', '0100010001000100', 'z100110021003100']) assert.equal(unpackDeck(bad, names), null);
});

test('둘 다 좋아한 음식을 먼저 고른다', () => {
  const a = [card('치킨', true, 900), card('피자', true, 100), card('국밥', false, 200)];
  const b = [card('치킨', true, 500), card('피자', false, 100), card('국밥', false, 200)];
  assert.equal(together(a, b).n, '치킨');
  assert.equal(together([card('치킨', false, 100)], [card('치킨', false, 100)]), null);
});
