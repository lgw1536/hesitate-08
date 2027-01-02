// 잠깐 쓰는 주소: 맛이 취향마다 다르다고 말한 답이 내 취향을 먼저 물었는지, 가게부터 댔는지 답 원문에서 확인한다. 확인하면 지운다.
import { FOODS } from '../../lib/foods.js';
import { excuseOf } from '../../lib/excuse.js';
import { cleanName } from '../../lib/names.js';

export const dynamic = 'force-dynamic';
const ASK = /알려|말씀|골라\s?주|[?？]/;

export async function GET() {
  const url = 'https://www.genrank.com/api/v2/questions/results?language=ko&slugs=' + FOODS.map(f => f.question).join(',');
  const res = await fetch(url, { headers: { Authorization: `Bearer ${process.env.GENRANK_API_KEY}` }, next: { revalidate: 21600 } });
  if (!res.ok) return Response.json({ status: res.status }, { status: 502 });
  const { results } = await res.json();
  return Response.json(FOODS.map(f => {
    const r = results.find(x => x.question.slug === f.question);
    return { name: f.name, week: r.week_start, answers: r.responses.filter(x => x.status === 'ok').map(x => {
      const text = x.response_text || '', says = excuseOf(text);
      const shops = [...x.entities].sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99)).map(e => [cleanName(e.name), text.indexOf(cleanName(e.name).split(' ')[0])]);
      let from = 0;
      const asks = text.split('\n').flatMap(l => l.split(/(?<=[.!?])\s+/)).map(s => { const at = text.indexOf(s, from); from = at; return [at, s]; }).filter(([, s]) => ASK.test(s) && !/https?:/.test(s)).map(([at, s]) => [at, s.slice(0, 170)]);
      return { ai: r.models.find(m => m.model_id === x.model_id)?.name, len: text.length, shops: shops.slice(0, 4), asks: asks.slice(0, 6), says, ...(says ? { head: text.slice(0, 420), tail: text.slice(-420) } : {}) };
    }) };
  }));
}
