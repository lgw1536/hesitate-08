// 잠깐 쓰는 주소: 이번 주 답 원문에서 '못 고르겠다', '취향에 따라 다르다'는 말을 찾아 새 사실이 맞는지 확인한다. 확인하면 지운다.
import { FOODS } from '../../lib/foods.js';

export const dynamic = 'force-dynamic';
const WORDS = /어렵|힘들|쉽지 않|단정|정답|취향|입맛|사람마다|기준에 따라|하나만|한 곳만|딱 (하나|한)/;

export async function GET() {
  const url = 'https://www.genrank.com/api/v2/questions/results?language=ko&slugs=' + FOODS.map(f => f.question).join(',');
  const res = await fetch(url, { headers: { Authorization: `Bearer ${process.env.GENRANK_API_KEY}` }, next: { revalidate: 21600 } });
  if (!res.ok) return Response.json({ status: res.status }, { status: 502 });
  const { results } = await res.json();
  return Response.json(FOODS.map(f => {
    const r = results.find(x => x.question.slug === f.question);
    return { name: f.name, week: r.week_start, answers: r.responses.filter(x => x.status === 'ok').map(x => ({
      ai: r.models.find(m => m.model_id === x.model_id)?.name, shops: [...x.entities].sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99)).map(e => e.name).slice(0, 3), n: x.entities.length,
      said: (x.response_text || '').replace(/\*\*/g, '').split(/(?<=[.!?])\s+|\n/).filter(s => WORDS.test(s)).map(s => s.trim().slice(0, 140)).slice(0, 6),
    })) };
  }));
}
