// 햄버거 질문의 답을 한 주씩 읽어, AI가 자기 입맛을 말한 답을 data/palate.json에 적는다(lib/palate.js가 쓴다). 답 원문은 저장소에 담지 않고 센 것과 그 문장만 적는다.
// 실행: node --env-file=.env.local scripts/palate.mjs 2026-12-13 2027-01-03 (첫 주와 마지막 주의 일요일)
import { readFileSync, writeFileSync } from 'node:fs';
import { findFood } from '../lib/foods.js';
import { tally } from '../lib/palate.js';
import { summarize } from '../lib/summarize.js';

const out = new URL('../data/palate.json', import.meta.url), { slug } = JSON.parse(readFileSync(out, 'utf8')), food = findFood(slug), weeks = [];
for (let t = Date.parse(process.argv[2]); t <= Date.parse(process.argv[3]); t += 7 * 864e5) {
  const week = new Date(t).toISOString().slice(0, 10);
  const res = await fetch(`https://www.genrank.com/api/v2/questions/${food.question}/results?language=ko&week=${week}`, { headers: { Authorization: `Bearer ${process.env.GENRANK_API_KEY}` } });
  if (!res.ok) throw new Error(`${week}: GenRank ${res.status}`);
  const result = await res.json();
  if (result.week_start !== week) throw new Error(`${week}를 물었는데 ${result.week_start}가 옴`);
  weeks.push(tally(summarize(food, result)));
}
writeFileSync(out, JSON.stringify({ slug, weeks }, null, 1) + '\n');
const sum = k => weeks.reduce((n, w) => n + w[k], 0);
console.log(`${weeks.length}주 답 ${sum('answers')}개: 자기 입맛 ${weeks.flatMap(w => w.votes).length}개, 취향마다 다르다 ${sum('says')}개, 내 취향부터 물음 ${sum('asks')}개`);
