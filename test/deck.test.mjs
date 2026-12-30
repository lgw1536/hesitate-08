import test from 'node:test';
import assert from 'node:assert/strict';
import { deal, alike, unsure } from '../lib/deck.js';
import snapshot from '../data/snapshot.json' with { type: 'json' };

const names = foods => foods.map(f => f.name), of = (foods, list) => list.map(n => foods.find(f => f.name === n));
const seeded = s => () => (s = s * 16807 % 2147483647) / 2147483647;

test('오늘 카드에는 AI가 바로 고른 음식과 AI도 망설인 음식이 네 장씩 들어간다', () => {
  for (let s = 1; s < 40; s++) {
    const cards = deal(snapshot, [], 8, seeded(s));
    assert.equal(new Set(cards).size, 8);
    assert.equal(of(snapshot, cards).filter(unsure).length, 4, cards.join());
  }
  assert.notDeepEqual(deal(snapshot, [], 8, seeded(1)), deal(snapshot, [], 8, seeded(2)));
});

test('최근에 고른 음식은 빼고, 한쪽이 모자라면 다른 쪽에서 채워 여덟 장을 맞춘다', () => {
  const shaky = names(snapshot.filter(unsure));
  for (const skip of [shaky.slice(0, 4), names(snapshot.filter(f => !unsure(f))).slice(0, 4), names(snapshot).slice(0, 2)]) {
    const cards = deal(snapshot, skip, 8, seeded(7));
    assert.equal(new Set(cards).size, 8);
    assert.ok(cards.every(n => !skip.includes(n)));
  }
});

// 스물네 번 물었을 때 가장 많이 나온 가게가 몇 번 나왔는지만 다른 음식
const food = (name, count) => ({ name, trials: 24, shops: [{ name: '가게', count }] });
const foods = [food('라멘', 7), food('국밥', 7), food('족발', 17), food('치킨', 24)];

test('나와 AI가 함께 망설인 음식, 나만 망설인 음식을 가른다', () => {
  const r = alike(foods, [{ n: '족발', t: 2900 }, { n: '라멘', t: 2800 }, { n: '국밥', t: 200 }, { n: '치킨', t: 100 }]);
  assert.deepEqual([r.ai, r.both, r.me].map(xs => xs.map(x => x.n)), [['라멘', '국밥'], ['라멘'], ['족발']]);
});

test('내가 망설였는지는 결과와 같은 기준(평소의 1.5배, 0.3초 이상)으로 본다', () => {
  const quick = ['돈가스', '피자', '초밥', '짜장면', '햄버거'].map(n => ({ n, t: 200 })), all = [...foods, ...quick.map(x => food(x.n, 7))];
  const r = alike(all, [{ n: '라멘', t: 1800 }, { n: '족발', t: 1800 }, { n: '국밥', t: 300 }, ...quick]);
  assert.deepEqual([r.both, r.me].map(xs => xs.map(x => x.n)), [['라멘'], ['족발']]);
});

test('모두 빨리 눌렀으면 망설였다고 하지 않고, 자리를 비운 카드와 가게 카드는 뺀다', () => {
  const quick = alike(foods, [{ n: '라멘', t: 290 }, { n: '족발', t: 100 }, { n: '치킨', t: 0 }]);
  assert.deepEqual([quick.ai.length, quick.both, quick.me], [1, [], []]);
  const r = alike(foods, [{ n: '라멘', t: 9000, away: true }, { n: '교촌치킨', t: 2000 }, { n: '치킨', t: 0 }]);
  assert.deepEqual([r.ai, r.both, r.me], [[], [], []]);
});
