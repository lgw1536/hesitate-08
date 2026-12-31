import Link from 'next/link';
import Foot from '../../components/Foot.jsx';
import Notice from '../../components/Notice.jsx';
import Pen, { Holes } from '../../components/Pen.jsx';
import Source, { Sources } from '../../components/Source.jsx';
import Spread, { Wall } from '../../components/Spread.jsx';
import { getFoods } from '../../lib/genrank.js';
import { byHesitation, changed, weekFacts } from '../../lib/summarize.js';
import { unsure, wobble } from '../../lib/deck.js';
import { un, yeyo } from '../../lib/korean.js';
import { meta } from '../../lib/meta.js';

export const revalidate = 3600;
export async function generateMetadata() {
  const order = byHesitation((await getFoods()).foods), hard = order[0], easy = order.at(-1);
  return meta({
    path: '/foods', image: 'foods', alt: 'AI가 가장 못 고르는 음식. 음식마다 AI의 답이 흔들린 만큼 튄 선',
    title: 'AI가 가장 못 고르는 음식 14가지',
    description: `AI 6개에 음식 14가지의 가게를 여러 번 물었어요. ${un(hard.name)} 가장 많이 나온 가게도 ${hard.trials}번 중 ${hard.shops[0].count}번뿐이고, ${un(easy.name)} ${easy.trials}번 ${easy.shops[0].count === easy.trials ? '모두' : `중 ${easy.shops[0].count}번`} ${yeyo(easy.shops[0].name)}. 매주 바뀌는 AI의 망설임을 순서대로 보여 드려요.`,
  });
}

export default async function Foods() {
  const { foods, live, notice } = await getFoods(), order = byHesitation(foods), facts = weekFacts(foods), L = facts.local, A = L.again, same = new Set(foods.map(f => f.trials)).size === 1;
  return (
    <main className="wrap">
      <Notice text={notice} />
      <nav className="nav"><Link href="/">망설임 0.8초</Link></nav>
      <h1>AI가 가장 못&nbsp;고르는 음식</h1>
      <p>AI를 거짓말 탐지기에 앉혔어요. 같은 질문을 여러 번 물었을 때 답이 자꾸 바뀐 음식일수록 바늘이 크게 튀어요.</p>
      <div className="paper">
        <Holes />
        <p className="who"><b>AI</b><br />{same ? `${order[0].trials}번` : '여러 번'} 물었을 때</p>
        <ul className="alone">{order.map((f, k) => {
          const { count } = f.shops[0];
          return <li className={'beat' + (k === 0 ? ' hit' : '')} key={f.slug}><strong><Link prefetch={false} href={`/food/${f.slug}`}>{f.name}</Link></strong><Pen side="ai" back={1} v={Math.round(62 * wobble(f))}><a href={f.source} target="_blank" rel="noopener" aria-label={`GenRank ${f.name} 질문, ${f.trials}번 중 ${count}번 같은 답`}>{count === f.trials ? `${count}번 모두 같은 답` : `${same ? '' : `${f.trials}번 중 `}${count}번${unsure(f) ? '만' : ''} 같은 답`}</a></Pen></li>;
        })}</ul>
      </div>
      <p><small>밑줄 친 횟수를 누르면 GenRank의 그 질문이 열려요. {same ? '' : '질문이 최근 4주 안에 새로 생긴 음식은 물은 횟수가 적어서 비율로 순서를 정했어요. '}순서는 이 사이트가 정한 것이고 GenRank의 순위가 아니에요.</small></p>
      <div className="stack"><Link className="btn main" href="/">나는 어떤 음식에서 망설일까?</Link></div>
      <section className="about">
        <h2>고르지 않고 되물은 답도 있어요</h2>
        <p>음식 {facts.foods}가지를 물은 답 {facts.answers}개 중 <b>{facts.back}개는 가게를 고르지 않고 되물었어요.</b> 동네 맛집은 이번 주에 {L.total}곳이 나왔는데 {L.only}곳은 AI 하나만 말했고, {L.all === 0 ? '모두가 말한 곳은 없어요' : `모두가 말한 곳은 ${L.all}곳이에요`}.</p>
        <Sources label="센 GenRank 질문:" foods={foods} />
      </section>
      <section className="about">
        <h2>AI에게 {A.same ? `${A.asked}번` : '여러 번'} 물으면 동네&nbsp;맛집 {changed(A)}%는 한&nbsp;번만 나와요</h2>
        <p>같은 AI에게 4주 동안 {L.foods.map(f => f.name).join(', ')} 맛집을 똑같이 {A.same ? `${A.asked}번씩` : '여러 번'} 물었더니, AI들이 댄 가게 이름 {A.pairs}개 중 <b>{A.once}개는 딱 한 번만 나왔어요.</b> 물을 때마다 나온 가게는 {A.every}개뿐이에요.</p>
        <Wall again={A} />
        <p>네모 하나가 AI 하나가 말한 가게 하나예요. 물을 때마다 나온 가게만 채웠고, 이름은 아래에 있어요.</p>
        <Spread foods={L.foods} />
      </section>
      <Foot week={order[0].week} live={live} />
    </main>
  );
}
