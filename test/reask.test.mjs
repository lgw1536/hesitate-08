import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { count } from '../scripts/reask.mjs';
import reask from '../data/reask.json' with { type: 'json' };

// 실험 자료와 같은 모양의 작은 표. 한 사람이 간식 짝마다 두 번 골랐다: [짝, 첫 번째에 걸린 초, 첫 번째에 고른 쪽, 두 번째에 고른 쪽]
const table = (who, pairs) => [1, 2].flatMap(turn => pairs.map(([pair, sec, ...pick]) => [who, pair, '감자칩', '초콜릿', turn === 1 ? sec : .6, turn, pick[turn - 1]].join(',')));
const csv = rows => ['Participant,Pair,Left_Item,Right_Item,RT,Presentation,Chose_right', ...rows].join('\r');

test('같은 짝을 다시 골랐을 때 바뀐 답을, 이 앱의 기준으로 망설인 답과 바로 고른 답으로 나눠 센다', () => {
  const quick = [1, 2, 3, 4, 5, 6].map(k => [k, .6, 1, 1]);
  const r = count(csv([...table('가', [...quick, [7, 2.6, 1, 0], [8, 3, 0, 0], [9, 20, 1, 0]]), ...table('나', [...quick, [7, .7, 0, 1], [8, 2.5, 1, 1]])]));
  assert.deepEqual([r.people, r.away], [2, 1]); // 20초는 자리를 비운 것이라 어느 쪽에도 넣지 않는다
  assert.deepEqual([r.slow.n, r.slow.changed, r.quick.n, r.quick.changed], [3, 1, 13, 1]);
  assert.equal(r.more, 1); // 망설인 답이 더 많이 바뀐 사람은 '가' 하나
});

test('화면과 README에 적는 숫자: 망설인 답이 바로 고른 답보다 세 배 더 바뀌었다', () => {
  const { people, pairs, away, more, slow, quick } = reask;
  assert.equal(slow.n + quick.n + away, pairs);
  assert.equal(Math.round(slow.changed / slow.n / (quick.changed / quick.n)), 3);
  assert.ok(more > people * .9);
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  for (const text of [`${people}명 중 ${more}명`, ...[slow, quick].flatMap(x => [`${x.n.toLocaleString('ko')}개 중 ${x.changed}개`, `${Math.round(x.n / x.changed)}번에 1번`, `${(x.t / 1000).toFixed(1)}초`])]) assert.ok(readme.includes(text), text);
});
