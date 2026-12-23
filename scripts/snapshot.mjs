// API가 답하지 않을 때 쓸 자료를 저장한다. 실행: node --env-file=.env.local scripts/snapshot.mjs
import { writeFile } from 'node:fs/promises';
import { fetchFoods } from '../lib/genrank.js';

const key = process.env.GENRANK_API_KEY;
if (!key) throw new Error('GENRANK_API_KEY가 필요합니다.');
const foods = await fetchFoods(key);
await writeFile(new URL('../data/snapshot.json', import.meta.url), JSON.stringify(foods, null, 1) + '\n');
console.log(`${foods.length}가지 저장, ${foods[0].week}`);
