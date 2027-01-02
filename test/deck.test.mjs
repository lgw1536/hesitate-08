import test from 'node:test';
import assert from 'node:assert/strict';
import { deal, alike, unsure, record, aiPick, twoFaced, hasty } from '../lib/deck.js';
import snapshot from '../data/snapshot.json' with { type: 'json' };

const names = foods => foods.map(f => f.name), of = (foods, list) => list.map(n => foods.find(f => f.name === n));
const seeded = s => () => (s = s * 16807 % 2147483647) / 2147483647;

test('오늘 묻는 음식에는 AI가 바로 고른 것과 AI도 망설인 것이 네 개씩 들어간다', () => {
  for (let s = 1; s < 40; s++) {
    const cards = deal(snapshot, [], 8, seeded(s));
    assert.equal(new Set(cards).size, 8);
    assert.equal(of(snapshot, cards).filter(unsure).length, 4, cards.join());
  }
  assert.notDeepEqual(deal(snapshot, [], 8, seeded(1)), deal(snapshot, [], 8, seeded(2)));
});

test('최근에 고른 음식은 빼고, 한쪽이 모자라면 다른 쪽에서 채워 여덟 개를 맞춘다', () => {
  const shaky = names(snapshot.filter(unsure));
  for (const skip of [shaky.slice(0, 4), names(snapshot.filter(f => !unsure(f))).slice(0, 4), names(snapshot).slice(0, 2)]) {
    const cards = deal(snapshot, skip, 8, seeded(7));
    assert.equal(new Set(cards).size, 8);
    assert.ok(cards.every(n => !skip.includes(n)));
  }
});

// 스물네 번 물었을 때 가장 많이 나온 가게가 몇 번 나왔는지만 다른 음식
const food = (name, count) => ({ name, trials: 24, source: `https://www.genrank.com/${name}`, shops: [{ name: '가게', count }] });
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

test('모두 빨리 눌렀으면 망설였다고 하지 않고, 자리를 비운 음식과 가게 이름은 뺀다', () => {
  const quick = alike(foods, [{ n: '라멘', t: 290 }, { n: '족발', t: 100 }, { n: '치킨', t: 0 }]);
  assert.deepEqual([quick.ai.length, quick.both, quick.me], [1, [], []]);
  const r = alike(foods, [{ n: '라멘', t: 9000, away: true }, { n: '교촌치킨', t: 2000 }, { n: '치킨', t: 0 }]);
  assert.deepEqual([r.ai, r.both, r.me], [[], [], []]);
});

test('기록지의 왼쪽 바늘은 내가 멈춘 시간, 오른쪽 바늘은 AI의 답이 흔들린 정도다', () => {
  const cards = [{ n: '족발', t: 2900, like: true }, { n: '라멘', t: 1450, like: false }, { n: '치킨', t: 0, like: true }];
  const { rows, heads } = record(cards, { foods, slow: 1000, hit: '라멘' });
  assert.deepEqual(rows.map(r => [r.n, r.me, Math.round(r.ai * 24)]), [['족발', 1, 7], ['라멘', .5, 17], ['치킨', 0, 0]]);
  assert.deepEqual(rows.map(r => r.meText), [['2.9초', '좋아'], ['1.4초', '별로'], null]); // 바로 누른 줄에는 글을 붙이지 않는다
  assert.deepEqual(rows.map(r => r.aiText), [['17번'], ['7번만', '같은 답'], ['24번 모두']]);
  assert.deepEqual([heads[1], rows.map(r => r.hit)], [['AI', '24번 물었을 때'], [false, true, false]]);
  assert.deepEqual([rows[2].meSay, rows[2].aiSay], ['0.0초 멈추고 좋아', '24번 중 24번 가게']);
  assert.deepEqual(rows.map(r => r.href), ['족발', '라멘', '치킨'].map(n => `https://www.genrank.com/${n}`)); // 횟수마다 그 횟수가 나온 질문으로 간다
});

test('물은 횟수가 음식마다 다른 주에는 줄마다 몇 번 중 몇 번인지 적고, 자리를 비운 줄은 그리지 않는다', () => {
  const mixed = [...foods, { name: '피자', trials: 18, shops: [{ name: '가게', count: 5 }] }];
  const { rows, heads } = record([{ n: '라멘', t: 9000, away: true }, { n: '피자', t: 100, like: true }], { foods: mixed, slow: 1000 });
  assert.deepEqual([rows.map(r => r.aiText[0]), heads[1][1]], [['7/24번', '5/18번'], '여러 번 물었을 때']);
  assert.deepEqual([rows[0].me, rows[0].t, rows[0].meText], [0, 0, null]);
});

test('가게를 고를 때 오른쪽 바늘은 AI가 그 가게를 말한 횟수, 친구와 견줄 때는 친구가 멈춘 시간이다', () => {
  const ramen = { name: '라멘', trials: 24, source: '라멘 질문', shops: [{ name: '하쿠텐', count: 7, url: '하쿠텐 페이지' }, { name: '멘텐', count: 3, url: null }] };
  const shop = record([{ n: '하쿠텐', t: 0, like: true }, { n: '멘텐', t: 1200, like: false }], { food: ramen, slow: 1000 });
  assert.deepEqual([shop.rows.map(r => r.aiText), shop.rows[0].ai, shop.heads[1]], [[['7번'], ['3번']], 1, ['AI', '24번 중 말한 횟수']]);
  assert.deepEqual(shop.rows.map(r => r.href), ['하쿠텐 페이지', '라멘 질문']);
  const pair = record([{ n: '라멘', t: 400, like: true }, { n: '국밥', t: 0, like: false }], { foods, friend: [{ n: '라멘', t: 2000, like: false }], slow: 1000 });
  assert.deepEqual(pair.rows.map(r => [r.me, r.ai, r.aiText]), [[.2, 1, ['2.0초', '별로']], [0, 0, null]]);
  assert.equal(pair.heads[1][0], '친구');
});

test('AI 말을 들으면 먹게 되는 음식은 답이 가장 덜 흔들린 것이고, 같으면 AI들이 댄 가게가 적은 쪽이다', () => {
  const list = [['치킨', 24, 60], ['햄버거', 24, 45], ['라멘', 7, 53]].map(([n, count, pairs]) => ({ ...food(n, count), again: { pairs } }));
  assert.equal(aiPick(list, [{ n: '라멘' }, { n: '치킨' }, { n: '햄버거' }]).name, '햄버거');
  assert.equal(aiPick(list, [{ n: '라멘' }, { n: '치킨' }]).name, '치킨');
  assert.equal(aiPick(list, [{ n: '하쿠텐' }]), null);
});

test('AI도 말과 답을 견준다. 취향마다 다르다더니 늘 비슷하게 답한 음식과, 답이 바뀌는데 그런 말이 없는 음식을 가른다', () => {
  const say = (name, count, says) => ({ ...food(name, count), says, ais: [1, 2, 3, 4, 5, 6] });
  const r = twoFaced([say('치킨', 24, 0), say('마라탕', 19, 1), say('피자', 22, 4), say('라멘', 7, 0), say('햄버거', 24, 4), say('돈가스', 11, 1)]);
  assert.deepEqual([names(r.caught), names(r.loose), names(r.rest)], [['햄버거', '피자', '마라탕'], ['돈가스', '라멘'], ['치킨']]);
  const real = twoFaced(snapshot); // 12월 20일 주
  assert.deepEqual(real.caught.map(f => [f.name, f.says]), [['햄버거', 4], ['피자', 4], ['마라탕', 1]]);
  assert.deepEqual([real.caught[0].shops[0].name, real.caught[0].shops[0].count, real.caught[0].trials], ['버거킹', 26, 26]);
  assert.deepEqual(real.loose.filter(f => f.says).map(f => [f.name, f.says]), [['짜장면', 1]]);
  assert.ok(real.caught.every(f => hasty(f) === f.says)); // 그렇게 말한 답은 모두 취향을 묻기 전에 가게부터 댔다
  assert.deepEqual(snapshot.flatMap(f => f.ais.filter(a => a.asks).map(a => [f.name, a.name, a.says])), [['국밥', 'GPT-6 Luna', null], ['라멘', 'GPT-6 Luna', null]]); // 취향부터 물은 답은 그런 말을 하지 않았다
});
