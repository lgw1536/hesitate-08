import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { palate } from '../lib/palate.js';
import past from '../data/palate.json' with { type: 'json' };
import snapshot from '../data/snapshot.json' with { type: 'json' };

const sum = (weeks, k) => weeks.reduce((n, w) => n + w[k], 0);

test('화면과 README에 적는 숫자: 네 주 답 24개 중 5개가 자기 입맛을 말했고 모두 버거킹이었다', () => {
  const p = palate(snapshot);
  assert.deepEqual([p.weeks[0].week, p.weeks.length, p.answers, p.votes.length, p.shop, p.same], ['2026-12-13', 4, 24, 5, '버거킹', 5]);
  assert.deepEqual([sum(p.weeks, 'says'), sum(p.weeks, 'asks')], [18, 0]);
  assert.deepEqual(p.ais.map(a => [a.ai, a.times, a.week]), [['GPT-6 Luna', 3, '2026-12-13'], ['Google AI Overviews', 2, '2027-01-03']]);
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  for (const a of p.ais) assert.ok(readme.includes(`> "${a.own}" (${a.ai}, 4주 중 ${a.times}주)`), a.ai);
});

test('이번 주는 API 응답에서 세고, 새 주가 오면 지난 주들에 더한다', () => {
  const next = week => snapshot.map(f => ({ ...f, week, ais: f.ais.map(a => ({ ...a, own: null, pick: null })) }));
  const p = palate(next('2027-01-10')); // 아무 AI도 자기 입맛을 말하지 않은 주
  assert.deepEqual([p.weeks.length, p.answers, p.votes.length], [5, 30, 5]);
  assert.equal(palate(next('2027-01-03')).votes.length, 3); // 같은 주면 적어 둔 것 대신 응답에서 센다
  assert.deepEqual([palate(next('2026-12-13')).votes.length, palate(next('2026-12-13')).shop], [0, undefined]);
  assert.equal(past.weeks.at(-1).week, snapshot[0].week);
});
