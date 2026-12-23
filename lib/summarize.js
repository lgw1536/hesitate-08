// GenRank 질문 결과 하나를 화면에 필요한 만큼으로 줄인다. 횟수만 세고 점수는 새로 만들지 않는다.
import { NOT_SHOPS } from './foods.js';

export const cleanName = name => name.replace(/\s*\([^)]*\)/g, '').trim() || name;

// 가게를 하나도 말하지 않고 물음표로 되물은 답.
export const askedBack = r => r.status === 'ok' && r.entities.length === 0 && /[?？]/.test(r.response_text || '');

const firstLine = text => (text || '').split('\n')[0].replace(/\*\*/g, '').trim();

export function summarize(food, result) {
  const names = new Map(result.entities.map(e => [e.id, e.name]));
  const mentions = new Map(), trials = new Map();
  for (const c of result.cells_4w.cells) {
    mentions.set(c.entity_id, (mentions.get(c.entity_id) || 0) + c.mentions);
    trials.set(c.model_id, Math.max(trials.get(c.model_id) || 0, c.trials));
  }
  const named = [...mentions].filter(([id, n]) => n > 0 && names.has(id) && !NOT_SHOPS.has(names.get(id)));
  named.sort((a, b) => b[1] - a[1] || names.get(a[0]).localeCompare(names.get(b[0]), 'ko'));

  const ais = result.models.flatMap(m => {
    const r = result.responses.find(x => x.model_id === m.model_id && x.status === 'ok');
    if (!r) return [];
    const back = askedBack(r);
    const first = [...r.entities].filter(e => !NOT_SHOPS.has(e.name)).sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99))[0];
    return [{ name: m.name, first: first ? cleanName(first.name) : null, askedBack: back, quote: back ? firstLine(r.response_text).slice(0, 90) : null }];
  });

  return {
    slug: food.slug, name: food.name, local: !!food.local,
    question: result.question.text,
    source: `https://www.genrank.com/ko-kr/q/${food.question}`,
    week: result.week_start,
    trials: [...trials.values()].reduce((a, b) => a + b, 0),
    named: named.length,
    shops: named.slice(0, 6).map(([id, count]) => ({ name: cleanName(names.get(id)), count })),
    ais,
  };
}

// 가장 많이 나온 가게가 덜 자주 나올수록 AI가 더 망설인 음식이다.
export const topRate = f => (f.trials && f.shops[0] ? f.shops[0].count / f.trials : 0);
export const byHesitation = foods => [...foods].sort((a, b) => topRate(a) - topRate(b));

export function weekFacts(foods) {
  const ais = foods.flatMap(f => f.ais);
  return { answers: ais.length, back: ais.filter(a => a.askedBack).length, foods: foods.length };
}
