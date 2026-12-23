// GenRank 질문 결과 하나를 화면에 필요한 만큼으로 줄인다. 횟수만 세고 점수는 새로 만들지 않는다.
import { NOT_SHOPS } from './foods.js';

export const cleanName = name => name.replace(/\s*\([^)]*\)/g, '').trim() || name;

// 같은 가게인지 견줄 때만 쓰는 이름. 괄호와 지점 이름, 띄어쓰기를 지운다.
// 일부러 넉넉하게 같다고 보아서, 'AI 하나만 말한 가게'를 부풀리지 않는다.
export const brandKey = name => cleanName(name).replace(/\s+\S*점$/, '').replace(/(본점|직영점)$/, '').replace(/[\s·&-]/g, '').toLowerCase();

// '멘츠루'와 '멘츠루 성수', '동해루'와 '중랑구 동해루'처럼 낱말 단위로 이어지는 이름은 같은 가게로 합친다.
// '라공방'과 '마라공방'처럼 낱말 중간에서 겹치는 이름은 다른 가게라서 합치지 않는다.
export function mergeKeys(names) {
  const words = n => cleanName(n).split(/\s+/);
  const list = [...new Set(names)].sort((a, b) => brandKey(a).length - brandKey(b).length);
  const root = new Map();
  for (const n of list) {
    const k = brandKey(n), w = words(n);
    if (root.has(k)) continue;
    const tails = w.map((_, i) => brandKey(w.slice(i).join(' ')));
    root.set(k, [...new Set(root.values())].find(r => r.length >= 3 && (k.startsWith(r) || tails.includes(r))) || k);
  }
  return name => root.get(brandKey(name)) ?? brandKey(name);
}

// 가게를 하나도 말하지 않고 물음표로 되물은 답.
export const askedBack = r => r.status === 'ok' && r.entities.length === 0 && /[?？]/.test(r.response_text || '');

const firstLine = text => (text || '').split('\n')[0].replace(/\*\*/g, '').trim();

export function summarize(food, result) {
  const names = new Map(result.entities.map(e => [e.id, e.name])), slugs = new Map(result.entities.map(e => [e.id, e.slug]));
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

  // 이번 주에 가게마다 어느 AI가 말했는지
  const by = new Map(), key = mergeKeys(result.responses.flatMap(r => r.entities).map(e => e.name).filter(n => !NOT_SHOPS.has(n)));
  for (const m of result.models) for (const r of result.responses) {
    if (r.model_id !== m.model_id || r.status !== 'ok') continue;
    for (const e of r.entities) if (!NOT_SHOPS.has(e.name)) by.set(key(e.name), (by.get(key(e.name)) || new Set()).add(m.name));
  }
  const answered = ais.filter(a => a.first).length, counts = [...by.values()].map(x => x.size);

  return {
    slug: food.slug, name: food.name, local: !!food.local,
    question: result.question.text,
    source: `https://www.genrank.com/ko-kr/q/${food.question}`,
    week: result.week_start,
    trials: [...trials.values()].reduce((a, b) => a + b, 0),
    named: named.length,
    shops: named.slice(0, 6).map(([id, count]) => ({
      name: cleanName(names.get(id)), count, by: [...(by.get(key(names.get(id))) || [])],
      url: slugs.get(id) ? `https://www.genrank.com/ko-kr/e/${encodeURIComponent(slugs.get(id))}` : null,
    })),
    // answered: 가게를 말한 AI 수, total: 이번 주에 나온 가게 수, shared: 둘 이상이 말한 가게, all: 답한 AI가 모두 말한 가게
    week1: { answered, total: counts.length, shared: counts.filter(n => n > 1).length, all: counts.filter(n => n > 1 && n === answered).length },
    ais,
  };
}

// 가장 많이 나온 가게가 덜 자주 나올수록 AI가 더 망설인 음식이다.
export const topRate = f => (f.trials && f.shops[0] ? f.shops[0].count / f.trials : 0);
export const byHesitation = foods => [...foods].sort((a, b) => topRate(a) - topRate(b));

export function weekFacts(foods) {
  const ais = foods.flatMap(f => f.ais), local = foods.filter(f => f.local), sum = k => local.reduce((n, f) => n + f.week1[k], 0);
  return {
    answers: ais.length, back: ais.filter(a => a.askedBack).length, foods: foods.length,
    local: { foods: local, total: sum('total'), shared: sum('shared'), only: sum('total') - sum('shared'), all: sum('all') },
  };
}
