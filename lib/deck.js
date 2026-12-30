// 오늘 카드 여덟 장을 GenRank 자료로 뽑고, 다 고른 뒤에 나와 AI가 어디서 망설였는지 견준다.
import { shuffle, median } from './hesitation.js';
import { topRate } from './summarize.js';

// 같은 질문을 여러 번 물었을 때 가장 많이 나온 가게가 열 번 중 일곱 번은 나와야 AI가 바로 고른 음식으로 본다.
export const SURE = .7;
export const unsure = f => topRate(f) < SURE;

// AI가 바로 고른 음식과 AI도 망설인 음식을 반씩 뽑아 섞는다. 매주 새 자료가 나오면 어느 쪽인지도 다시 정해진다.
// skip: 최근에 고른 음식. 빼고 나서 한쪽이 모자라면 다른 쪽에서 채운다.
export function deal(foods, skip = [], size = 8, rnd = Math.random) {
  const left = shuffle(foods.filter(f => !skip.includes(f.name)), rnd), shaky = left.filter(unsure), sure = left.filter(f => !unsure(f));
  const half = Math.min(shaky.length, Math.max(size / 2, size - sure.length));
  return shuffle([...shaky.slice(0, half), ...sure.slice(0, size - half)], rnd).map(f => f.name);
}

// ai: AI가 망설인 카드, both: 그 가운데 나도 망설인 카드, me: AI는 바로 골랐는데 나는 망설인 카드
// 나는 이번 카드의 가운데값보다 오래, 0.3초 넘게 걸렸을 때 망설인 것으로 본다.
export function alike(foods, all) {
  const cards = all.filter(x => !x.away).flatMap(x => { const food = foods.find(f => f.name === x.n); return food ? [{ ...x, food }] : []; });
  if (!cards.length) return { ai: [], both: [], me: [] };
  const mid = median(cards.map(x => x.t)), slow = cards.filter(x => x.t > mid && x.t >= 300);
  return { ai: cards.filter(x => unsure(x.food)), both: slow.filter(x => unsure(x.food)), me: slow.filter(x => !unsure(x.food)) };
}
