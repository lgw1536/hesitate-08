import test from 'node:test';
import assert from 'node:assert/strict';
import { readSpeed, fastest, hesitation, judge, askAgain, packDeck, unpackDeck, packAnswer, unpackAnswer, together, travel, tremblesAt, SLOWEST } from '../lib/hesitation.js';

const card = (n, like, t) => ({ n, like, t });

test('손 푸는 음식으로 잰 속도에서 글자 읽는 시간을 뺀다', () => {
  assert.equal(readSpeed([{ n: 2, t: 550 }, { n: 2, t: 650 }, { n: 2, t: 600 }]), 550);
  assert.equal(hesitation(1500, 3, 550), 875);
  assert.equal(hesitation(300, 3, 550), 0);
});

const slow = again => [card('치킨', true, 200), card('피자', false, 300), { ...card('국밥', false, 1800), again }, card('라멘', false, 250)];

test('고르는 동안의 바늘은 읽는 시간을 빼고 0.8초, 답이 세 개 모이면 그 사람의 망설임 기준까지 넘긴 뒤에만 떨린다', () => {
  assert.equal(tremblesAt([], 500, 2), 500 + 50 + 800);
  const raw = [450, 700, 1900, 520, 2600].map((t, k) => ({ n: '가나다라마'.slice(0, k % 3 + 1), t }));
  for (let k = 0; k <= raw.length; k++) for (const base of [400, 900, SLOWEST]) {
    const past = raw.slice(0, k), now = fastest(past, base), stalled = hesitation(tremblesAt(past, base, 3), 3, now);
    assert.ok(stalled >= 800);
    if (k > 2) assert.ok(stalled >= judge(past.map(x => ({ n: x.n, like: true, t: hesitation(x.t, x.n.length, now) }))).line - 1);
  }
});

test('별로라면서 오래 걸린 음식을 다시 묻고, 티 나지 않게 좋아한 음식을 섞는다', () => {
  assert.deepEqual(askAgain(slow()), ['국밥', '치킨']);
  assert.deepEqual(askAgain([card('치킨', false, 200), card('피자', false, 300)]), []);
});

test('다시 물어도 망설이거나 답을 바꿔야 끌리는 것으로 본다', () => {
  assert.equal(judge(slow({ like: false, t: 900 })).regret.n, '국밥');
  assert.equal(judge(slow({ like: true, t: 100 })).regret.n, '국밥');
  const r = judge(slow({ like: false, t: 100 }));
  assert.equal(r.regret, null);
  assert.equal(r.cleared.n, '국밥');
  assert.equal(r.sure.n, '치킨');
});

test('모두 비슷하게 누르면 망설임이 없고, 8초를 넘으면 자리를 비운 것으로 본다', () => {
  assert.equal(judge([card('치킨', false, 200), card('피자', false, 300), card('국밥', false, 260)]).regret, null);
  const r = judge([card('치킨', false, 200), card('피자', false, 9000), card('국밥', true, 260)]);
  assert.equal(r.regret, null);
  assert.equal(r.all[0].away, true);
});

test('친구 링크는 답과 시간을 되살리고, 망가진 값은 버린다', () => {
  const names = ['치킨', '햄버거', '떡볶이', '피자'];
  const deck = [card('피자', true, 400), { ...card('치킨', false, 1800), again: { like: true, t: 100 } }, card('떡볶이', true, 0), card('햄버거', false, 20000)];
  const back = unpackDeck(packDeck(deck, n => names.indexOf(n)), names);
  assert.deepEqual(back.map(x => [x.n, x.like, x.tell, x.t]), [['피자', true, false, 400], ['치킨', false, true, 1800], ['떡볶이', true, false, 0], ['햄버거', false, false, 9900]]);
  for (const bad of ['', null, 'zzzz', '0100', '0100010001000100', 'z100110021003100']) assert.equal(unpackDeck(bad, names), null);
});

test('아무거나 대신 보낸 답은 고른 음식까지 되살리고, 망가진 값은 버린다', () => {
  const names = ['치킨', '햄버거', '떡볶이', '피자'], index = n => names.indexOf(n);
  const deck = [card('피자', true, 400), { ...card('치킨', false, 2800), again: { like: true, t: 100 } }, card('떡볶이', true, 0), card('햄버거', false, 300)];
  const a = unpackAnswer(packAnswer(deck, index, '치킨'), names);
  assert.deepEqual([a.pick.n, a.pick.like, a.pick.tell, a.pick.t, a.deck.length], ['치킨', false, true, 2800, 4]);
  for (const bad of ['', null, 'x', packDeck(deck, index), packDeck(deck, index) + 'z', packDeck(deck, index) + '4']) assert.equal(unpackAnswer(bad, names), null);
});

test('다시 와서 손을 풀지 않은 사람은 이번에 가장 빨리 누른 것이 기준이 된다', () => {
  const raw = [{ n: '치킨', t: 900 }, { n: '국밥', t: 700 }, { n: '라멘', t: 2400 }], base = fastest(raw, SLOWEST);
  assert.equal(base, 650);
  assert.deepEqual(raw.map(x => hesitation(x.t, x.n.length, base)), [200, 0, 1700]);
  assert.equal(fastest([{ n: '치킨', t: 4000 }], SLOWEST), SLOWEST);
});

test('둘 다 끌리는 음식만 함께 고른다', () => {
  const f = (n, like, t, tell = false) => ({ n, like, t, tell });
  const mine = [card('치킨', true, 900), card('피자', true, 100), card('국밥', false, 200)];
  assert.equal(together(mine, [f('치킨', true, 500), f('피자', false, 100), f('국밥', false, 200)]).n, '치킨');
  assert.equal(together(mine, [f('치킨', false, 500), f('피자', false, 1500, true), f('국밥', true, 200)]).n, '피자');
  assert.equal(together(mine, [f('치킨', false, 500), f('피자', false, 100), f('국밥', true, 200)]), null);
});

test('별로라고 했지만 끌린 음식이 둘이면 둘 다 남겨서 고를 수 있게 한다', () => {
  const caught = (n, t) => ({ ...card(n, false, t), again: { like: true, t: 100 } });
  const two = [card('치킨', true, 200), card('피자', false, 300), caught('라멘', 1700), caught('국밥', 1900), card('초밥', false, 250)], names = two.map(x => x.n);
  const r = judge(two);
  assert.deepEqual([r.regret.n, r.caught.map(x => x.n)], ['국밥', ['국밥', '라멘']]);
  assert.deepEqual(unpackDeck(packDeck(two, n => names.indexOf(n)), names).filter(x => x.tell).map(x => x.n), ['라멘', '국밥']);
  assert.equal(together(two, [{ n: '라멘', like: true, t: 100 }]).n, '라멘');
});

test('마우스가 반대쪽 버튼까지 간 시간만 뺀다', () => {
  assert.equal(travel([], null), 0);                                   // 터치나 키보드
  assert.equal(travel([100, 116, 900, 950, 1000, 1050], 1000), 150);  // 멈춰서 생각한 시간은 빼지 않는다
  assert.equal(travel([900, 950, 1000], null), 0);                     // 같은 버튼 안에서 움직인 것
  assert.equal(travel(Array.from({ length: 40 }, (_, k) => k * 50), 1000), 500);
});
