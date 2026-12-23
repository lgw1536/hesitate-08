// GenRank API는 서버에서만 부른다. 키가 브라우저로 나가지 않는다.
import snapshot from '../data/snapshot.json' with { type: 'json' };
import { FOODS } from './foods.js';
import { summarize } from './summarize.js';

const URL_ALL = 'https://www.genrank.com/api/v2/questions/results?language=ko&slugs=' + FOODS.map(f => f.question).join(',');

export async function fetchFoods(key, init = {}) {
  const res = await fetch(URL_ALL, { ...init, headers: { Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(12000) });
  if (!res.ok) throw Object.assign(new Error(`GenRank ${res.status}`), { why: res.status === 429 ? 'limit' : 'error' });
  const { results } = await res.json();
  const bySlug = new Map(results.map(r => [r.question.slug, r]));
  // 하나라도 빠지면 섞어 쓰지 않고 통째로 저장해 둔 자료를 쓴다.
  return FOODS.map(f => {
    const r = bySlug.get(f.question);
    if (!r) throw Object.assign(new Error(`질문이 없음: ${f.question}`), { why: 'empty' });
    const s = summarize(f, r);
    if (s.shops.length < 3) throw Object.assign(new Error(`가게가 부족함: ${f.slug}`), { why: 'empty' });
    return s;
  });
}

// 한국어 지수는 일주일에 한 번 바뀐다. 6시간마다 한 번만 읽어도 하루 56건이라 한도(1,000건) 안이다.
// 실패한 까닭(why)을 화면에 넘겨 Notice가 알린다.
export async function getFoods() {
  const key = process.env.GENRANK_API_KEY;
  let why = 'error';
  if (key) {
    try {
      return { foods: await fetchFoods(key, { next: { revalidate: 21600 } }), live: true };
    } catch (e) {
      console.error('GenRank 자료를 새로 받지 못해 저장해 둔 자료를 씁니다:', e.message);
      why = e.why || (e.name === 'TimeoutError' ? 'slow' : 'error');
    }
  }
  return { foods: snapshot, live: false, why };
}
