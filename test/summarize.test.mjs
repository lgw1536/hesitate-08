import test from 'node:test';
import assert from 'node:assert/strict';
import { summarize, byHesitation, weekFacts, cleanName, brandKey, mergeKeys, repeats, changed, steadier, quoteOf } from '../lib/summarize.js';
import { ro, un, yeyo } from '../lib/korean.js';
import snapshot from '../data/snapshot.json' with { type: 'json' };
import { FOODS } from '../lib/foods.js';

const result = {
  question: { text: '국밥 맛집 추천해 줘' }, week_start: '2026-12-20',
  models: [{ model_id: 'a', name: 'AI A' }, { model_id: 'b', name: 'AI B' }, { model_id: 'c', name: 'AI C' }],
  entities: [{ id: '1', name: '옥동식', slug: '옥동식' }, { id: '2', name: '광화문국밥 (본점)' }, { id: '3', name: '캐치테이블' }],
  responses: [
    { model_id: 'a', status: 'ok', response_text: '옥동식', entities: [{ id: '3', name: '캐치테이블', rank: 1 }, { id: '1', name: '옥동식', rank: 2 }] },
    { model_id: 'b', status: 'ok', response_text: '어느 **지역**에서 찾으세요?\n둘째 줄', entities: [] },
    { model_id: 'c', status: 'failed', response_text: null, entities: [] },
  ],
  cells_4w: { cells: [
    { model_id: 'a', entity_id: '1', trials: 3, mentions: 2 }, { model_id: 'b', entity_id: '1', trials: 3, mentions: 1 },
    { model_id: 'a', entity_id: '2', trials: 3, mentions: 1 }, { model_id: 'a', entity_id: '3', trials: 3, mentions: 3 },
  ] },
};

test('횟수를 세고, 되물은 답을 가려내고, 가게가 아닌 이름은 뺀다', () => {
  const s = summarize({ slug: 'gukbap', name: '국밥', question: 'q', local: true }, result);
  assert.equal(s.trials, 6);
  assert.deepEqual(s.shops.map(x => [x.name, x.count, x.by]), [['옥동식', 3, ['AI A']], ['광화문국밥', 1, []]]);
  assert.ok(s.shops[0].url.endsWith('/e/' + encodeURIComponent('옥동식')));
  assert.deepEqual(s.week1, { answered: 1, total: 1, shared: 0, all: 0 });
  assert.equal(s.ais.length, 2);
  assert.equal(s.ais[0].first, '옥동식');
  assert.deepEqual([s.ais[1].askedBack, s.ais[1].quote], [true, '어느 지역에서 찾으세요?']);
  const w = weekFacts([s]);
  assert.deepEqual([w.answers, w.back, w.local.total, w.local.only], [2, 1, 1, 1]);
});

test('저장해 둔 자료가 음식 순서와 맞고 모두 가게가 있다', () => {
  assert.deepEqual(snapshot.map(f => f.slug), FOODS.map(f => f.slug));
  for (const f of snapshot) { assert.ok(f.shops.length >= 5, f.slug); assert.ok(f.shops[0].count <= f.trials, f.slug); }
  const order = byHesitation(snapshot);
  assert.ok(order[0].shops[0].count / order[0].trials <= order.at(-1).shops[0].count / order.at(-1).trials);
});

test('지점과 띄어쓰기가 달라도 같은 가게로 본다', () => {
  assert.equal(brandKey('오레노라멘 본점'), brandKey('오레노라멘'));
  assert.equal(brandKey('무탄 코엑스점'), brandKey('무탄'));
  assert.notEqual(brandKey('옥동식'), brandKey('광화문국밥'));
  const key = mergeKeys(['멘츠루성수점', '멘츠루', '옥동식', '유즈라멘', '도마 유즈라멘']);
  assert.equal(key('멘츠루성수점'), key('멘츠루'));
  assert.equal(key('도마 유즈라멘'), key('유즈라멘'));
  assert.notEqual(key('옥동식'), key('멘츠루'));
  const mala = mergeKeys(['라공방', '마라공방']);
  assert.notEqual(mala('마라공방'), mala('라공방'));
});

test('이름과 조사', () => {
  assert.equal(cleanName('PEEPS(핍스)'), 'PEEPS');
  assert.deepEqual([ro('초밥'), ro('치킨'), ro('피자'), un('국밥'), yeyo('라멘')], ['초밥으로', '치킨으로', '피자로', '국밥은', '라멘이에요']);
});

test('같은 AI에게 다시 물었을 때 한 번만 나온 가게와 늘 나온 가게를 센다', () => {
  const cell = (model_id, entity_id, mentions, trials = 3) => ({ model_id, entity_id, mentions, trials });
  const r = { models: [{ model_id: 'a', name: 'AI A' }, { model_id: 'b', name: 'AI B' }], entities: [{ id: '1', name: '멘츠루' }, { id: '2', name: '멘츠루 성수점' }, { id: '3', name: '옥동식' }, { id: '4', name: '캐치테이블' }],
    cells_4w: { cells: [cell('a', '1', 2), cell('a', '2', 1), cell('a', '3', 1), cell('b', '3', 0), cell('b', '1', 1, 1), cell('a', '4', 3)] } };
  // 표기가 다른 멘츠루 두 줄은 합쳐서 세 번, 0번과 한 번만 물은 AI와 예약 앱은 뺀다
  assert.deepEqual(repeats(r).map(p => [p.ai, p.entity.name, p.n, p.of]), [['AI A', '멘츠루', 3, 3], ['AI A', '옥동식', 1, 3]]);
  assert.equal(changed({ pairs: 402, once: 264 }), 66);
});

test('두 음식을 거의 같은 빠르기로 눌렀으면 AI가 덜 흔들린 쪽을, 가게면 더 자주 말한 쪽을 고른다', () => {
  assert.equal(steadier(['라멘', '햄버거'], { foods: snapshot }), '햄버거');
  assert.equal(steadier(['햄버거', '라멘'], { foods: snapshot }), '햄버거');
  assert.equal(steadier(['라멘', '짜장면'], { foods: snapshot }), null); // 24번 중 6번으로 같다
  const food = snapshot[2], [a, b, c] = food.shops; // 동대문 엽기떡볶이 20번, 신전떡볶이 20번, 청년다방 17번
  assert.equal(steadier([c.name, a.name], { foods: snapshot, food }), a.name);
  assert.equal(steadier([a.name, b.name], { foods: snapshot, food }), null);
});

test('되물은 답은 문장이 끝나는 곳에서 자른다', () => {
  assert.equal(quoteOf('어느 **지역**에서 찾으세요?\n둘째 줄'), '어느 지역에서 찾으세요?');
  assert.equal(quoteOf('어느 지역에서 찾으세요? ' + '역 이름을 알려 주세요. '.repeat(9)).endsWith('알려 주세요.'), true);
  assert.equal(quoteOf('가'.repeat(120)).endsWith('…'), true);
  for (const f of snapshot) for (const a of f.ais) if (a.quote) assert.match(a.quote, /[.?!…~]$/, `${f.name} ${a.name}`);
});
