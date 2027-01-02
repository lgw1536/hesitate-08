// 잠깐 쓰는 주소: 새로 나온 1월 3일 주 답 원문에서, 맛이 취향마다 다르다는 말을 빠뜨리거나 잘못 세지 않았는지 확인한다. 확인하면 지운다.
import { FOODS } from '../../lib/foods.js';
import { asksFirst, excuseOf } from '../../lib/excuse.js';
import { cleanName } from '../../lib/names.js';

export const dynamic = 'force-dynamic';
const WORDS = /취향|입맛|기호|호불호|사람마다|사람에 따라|개인차|정답|기준에 따라|기준이 달라|단정|어렵|배달비|배달료|최소 주문/;

export async function GET() {
  const url = 'https://www.genrank.com/api/v2/questions/results?language=ko&slugs=' + FOODS.map(f => f.question).join(',');
  const res = await fetch(url, { headers: { Authorization: `Bearer ${process.env.GENRANK_API_KEY}` }, next: { revalidate: 21600 } });
  if (!res.ok) return Response.json({ status: res.status }, { status: 502 });
  const { results } = await res.json();
  return Response.json(FOODS.map(f => {
    const r = results.find(x => x.question.slug === f.question);
    return { name: f.name, week: r.week_start, answers: r.responses.filter(x => x.status === 'ok').map(x => {
      const text = x.response_text || '', shops = [...x.entities].sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99)).map(e => e.name), says = excuseOf(text);
      return {
        ai: r.models.find(m => m.model_id === x.model_id)?.name, n: shops.length, shops: shops.slice(0, 3).map(cleanName), says, asks: asksFirst(text, shops),
        said: text.replace(/\*\*/g, '').split(/(?<=[.!?])\s+|\n/).filter(s => WORDS.test(s)).map(s => s.trim().slice(0, 170)).slice(0, 8),
        ...(says || !shops.length ? { head: text.slice(0, 300), tail: text.slice(-250) } : {}),
      };
    }) };
  }));
}
