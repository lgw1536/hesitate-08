// GenRank API는 서버에서만 부른다. 키가 브라우저로 나가지 않는다.
import snapshot from '../data/snapshot.json' with { type: 'json' };
import { FOODS } from './foods.js';
import { summarize } from './summarize.js';
import { weekText } from './korean.js';

// 새 자료를 받지 못했을 때 화면 맨 위(components/Notice.jsx)에 띄우는 까닭
const WHY = {
  slow: 'GenRank의 답이 늦어져서',
  limit: '오늘 GenRank에 물을 수 있는 횟수를 다 써서',
  empty: 'GenRank에서 빈 답이 와서',
  error: 'GenRank에서 새 자료를 받지 못해',
};
// 숫자는 일요일 0시(한국 시간)에 시작하는 한 주 동안 바뀌지 않는다. 저장해 둔 것이 이번 주 자료면 화면의 숫자가 똑같아서 알림을 띄우지 않는다.
export const thisWeek = (week, now = Date.now()) => now < Date.parse(week + 'T00:00+09:00') + 7 * 864e5;
const notice = why => `${WHY[why]}, 저장해 둔 ${weekText(snapshot[0].week)} 자료를 보여 드려요. 음식 고르기는 그대로 할 수 있어요.`;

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
// 늦거나(12초) 틀리거나 비었으면 저장해 둔 자료를 쓰고, 그 까닭을 화면에 알린다.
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
  return { foods: snapshot, live: false, notice: thisWeek(snapshot[0].week) ? null : notice(why) };
}
