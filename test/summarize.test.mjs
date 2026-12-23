import test from 'node:test';
import assert from 'node:assert/strict';
import { summarize, byHesitation, weekFacts, cleanName } from '../lib/summarize.js';
import { ro, un, yeyo } from '../lib/korean.js';
import snapshot from '../data/snapshot.json' with { type: 'json' };
import { FOODS } from '../lib/foods.js';

const result = {
  question: { text: '국밥 맛집 추천해 줘' }, week_start: '2026-12-20',
  models: [{ model_id: 'a', name: 'AI A' }, { model_id: 'b', name: 'AI B' }, { model_id: 'c', name: 'AI C' }],
  entities: [{ id: '1', name: '옥동식' }, { id: '2', name: '광화문국밥 (본점)' }, { id: '3', name: '캐치테이블' }],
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
  assert.deepEqual(s.shops, [{ name: '옥동식', count: 3 }, { name: '광화문국밥', count: 1 }]);
  assert.equal(s.ais.length, 2);
  assert.equal(s.ais[0].first, '옥동식');
  assert.deepEqual([s.ais[1].askedBack, s.ais[1].quote], [true, '어느 지역에서 찾으세요?']);
  assert.deepEqual(weekFacts([s]), { answers: 2, back: 1, foods: 1 });
});

test('저장해 둔 자료가 음식 순서와 맞고 모두 가게가 있다', () => {
  assert.deepEqual(snapshot.map(f => f.slug), FOODS.map(f => f.slug));
  for (const f of snapshot) { assert.ok(f.shops.length >= 5, f.slug); assert.ok(f.shops[0].count <= f.trials, f.slug); }
  const order = byHesitation(snapshot);
  assert.ok(order[0].shops[0].count / order[0].trials <= order.at(-1).shops[0].count / order.at(-1).trials);
});

test('이름과 조사', () => {
  assert.equal(cleanName('PEEPS(핍스)'), 'PEEPS');
  assert.deepEqual([ro('초밥'), ro('치킨'), ro('피자'), un('국밥'), yeyo('라멘')], ['초밥으로', '치킨으로', '피자로', '국밥은', '라멘이에요']);
});
