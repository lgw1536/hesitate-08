// GenRank 질문 결과 하나를 화면에 필요한 만큼으로 줄인다. 횟수만 세고 점수는 새로 만들지 않는다.
import { NOT_SHOPS } from './foods.js';
import { asksFirst, excuseOf, palateOf } from './excuse.js';
import { brandKey, cleanName, mergeKeys } from './names.js';
import { talked, whereShops } from './region.js';
import { sayings } from './worry.js';
export { brandKey, cleanName, mergeKeys };

// 가게를 고르지 않고 첫머리부터 되물은 답. 추천해 놓고 끝에서 물은 답은, GenRank가 가게 이름을 가려내지 못했더라도 되물은 답이 아니다.
export const askedBack = r => r.status === 'ok' && r.entities.length === 0 && /[?？]/.test(quoteOf(r.response_text));

// 같은 AI에게 4주 동안 같은 질문을 여러 번 물었을 때, 가게를 몇 번 다시 말했는지 센다.
// 표기가 다른 같은 가게는 횟수를 더해서(물은 수를 넘지 않게) '바뀌었다'는 쪽을 부풀리지 않는다.
export function repeats(result) {
  const names = new Map(result.entities.filter(e => !NOT_SHOPS.has(e.name)).map(e => [e.id, e])), key = mergeKeys([...names.values()].map(e => e.name)), pairs = new Map();
  for (const c of result.cells_4w.cells) {
    const e = names.get(c.entity_id);
    if (!e || !c.mentions || c.trials < 3) continue; // 두 번 이하로 물은 AI는 바뀌었는지 말하기 어렵다
    const id = c.model_id + ' ' + key(e.name), p = pairs.get(id) || { key: key(e.name), ai: result.models.find(m => m.model_id === c.model_id)?.name || c.model_id, entity: e, most: 0, n: 0, of: c.trials };
    p.n = Math.min(p.of, p.n + c.mentions);
    if (c.mentions > p.most) { p.most = c.mentions; p.entity = e; }
    pairs.set(id, p);
  }
  return [...pairs.values()];
}

const firstLine = text => (text || '').split('\n')[0].replace(/\*\*/g, '').trim();

// 되물은 답은 90자 안에서 문장이 끝나는 곳까지만 옮긴다.
export const quoteOf = text => {
  const line = firstLine(text), cut = line.slice(0, 90), end = Math.max(...['.', '?', '!'].map(c => cut.lastIndexOf(c + ' ')));
  return line.length <= 90 ? line : end > 0 ? cut.slice(0, end + 1) : cut.trimEnd() + '…';
};

const page = slug => (slug ? `https://www.genrank.com/ko-kr/e/${encodeURIComponent(slug)}` : null);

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
    const shops = r.entities.filter(e => !NOT_SHOPS.has(e.name)).sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99)), [first] = shops, names = shops.map(e => e.name);
    const own = palateOf(r.response_text, names), pick = own && (names.find(n => own.includes(cleanName(n))) || names[0]); // pick: 자기 입맛이라고 한 가게. 문장에 가게 이름이 없으면("와퍼 한 표") 맨 먼저 댄 곳
    return [{ name: m.name, first: first ? cleanName(first.name) : null, askedBack: back, quote: back ? quoteOf(r.response_text) : null, says: excuseOf(r.response_text), own, pick: pick ? cleanName(pick) : null, asks: asksFirst(r.response_text, names) }];
  });

  // 이번 주에 가게마다 어느 AI가 말했는지
  const by = new Map(), key = mergeKeys(result.responses.flatMap(r => r.entities).map(e => e.name).filter(n => !NOT_SHOPS.has(n)));
  for (const m of result.models) for (const r of result.responses) {
    if (r.model_id !== m.model_id || r.status !== 'ok') continue;
    for (const e of r.entities) if (!NOT_SHOPS.has(e.name)) by.set(key(e.name), (by.get(key(e.name)) || new Set()).add(m.name));
  }
  const pairs = repeats(result), shopKey = mergeKeys([...names.values()].filter(n => !NOT_SHOPS.has(n)));
  const best = id => pairs.filter(p => p.key === shopKey(names.get(id))).sort((a, b) => b.n / b.of - a.n / a.of || b.of - a.of).map(({ ai, n, of }) => ({ ai, n, of }))[0] || null;
  const steady = new Map();
  for (const p of pairs) if (p.n === p.of) steady.set(p.key, { name: cleanName(p.entity.name), url: page(p.entity.slug), ais: [...(steady.get(p.key)?.ais || []), p.ai] });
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
      url: page(slugs.get(id)), best: best(id),
    })),
    // pairs: AI 하나가 말한 가게 하나를 한 쌍으로 센 수, once: 여러 번 물었는데 한 번만 나온 쌍, every: 물을 때마다 나온 쌍
    again: { asked: Math.max(0, ...pairs.map(p => p.of)), pairs: pairs.length, once: pairs.filter(p => p.n === 1).length, every: pairs.filter(p => p.n === p.of).length },
    steady: [...steady.values()].sort((a, b) => b.ais.length - a.ais.length || a.name.localeCompare(b.name, 'ko')),
    // answered: 가게를 말한 AI 수, total: 이번 주에 나온 가게 수, shared: 둘 이상이 말한 가게, all: 답한 AI가 모두 말한 가게
    week1: { answered, total: counts.length, shared: counts.filter(n => n > 1).length, all: counts.filter(n => n > 1 && n === answered).length },
    ais,
    says: ais.filter(a => a.says).length, // 맛은 취향마다 다르다고 말한 답의 수(lib/excuse.js)
    // 이번 주 답 가운데 배달비, 가격처럼 메뉴 앞에서 멈추는 까닭을 말한 답의 수(lib/worry.js)
    said: sayings(result),
    // 이번 주 답에 나온 가게와 그 가게가 있는 시도(lib/region.js)
    ...(food.local ? { where: whereShops(result), talked: talked(result) } : {}),
  };
}

// 가장 많이 나온 가게가 덜 자주 나올수록 AI가 더 망설인 음식이다.
export const topRate = f => (f.trials && f.shops[0] ? f.shops[0].count / f.trials : 0);
// 손가락이 거의 같은 빠르기로 누른 둘 가운데 AI가 덜 흔들린 음식, 가게면 AI가 더 자주 말한 가게. 같으면 고르지 않는다.
export function steadier(names, { foods, food }) {
  const [a, b] = names.map(n => (food ? food.shops.find(s => s.name === n)?.count || 0 : topRate(foods.find(f => f.name === n) || {})));
  return a === b ? null : names[a > b ? 0 : 1];
}
export const byHesitation = foods => [...foods].sort((a, b) => topRate(a) - topRate(b));

export const changed = again => (again.pairs ? Math.round(100 * again.once / again.pairs) : 0); // 다시 물었을 때 한 번만 나온 비율(%)

export function weekFacts(foods) {
  const ais = foods.flatMap(f => f.ais), local = foods.filter(f => f.local), sum = k => local.reduce((n, f) => n + f.week1[k], 0), add = k => local.reduce((n, f) => n + f.again[k], 0);
  return {
    answers: ais.length, back: ais.filter(a => a.askedBack).length, foods: foods.length,
    local: { foods: local, total: sum('total'), shared: sum('shared'), only: sum('total') - sum('shared'), all: sum('all'), again: { asked: Math.max(0, ...local.map(f => f.again.asked)), same: new Set(local.map(f => f.again.asked)).size === 1, pairs: add('pairs'), once: add('once'), every: add('every') } },
  };
}

// 고르는 화면(components/Game.jsx)에 필요한 것만 브라우저로 보낸다.
const tally = where => where?.reduce((n, s) => ({ ...n, [s.region]: (n[s.region] || 0) + 1 }), {});
export const forGame = foods => foods.map(({ slug, name, local, shops, trials, ais, source, week, again, says, said, where }) => ({ slug, name, local, shops, trials, source, week, again, says, said, places: tally(where), ais: ais.map(({ name, first, askedBack, own }) => ({ name, first, askedBack, ...(own && { own }) })) }));
