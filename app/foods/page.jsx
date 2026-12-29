import Link from 'next/link';
import Foot from '../../components/Foot.jsx';
import Notice from '../../components/Notice.jsx';
import Source, { Sources } from '../../components/Source.jsx';
import Spread, { Wall } from '../../components/Spread.jsx';
import { getFoods } from '../../lib/genrank.js';
import { byHesitation, changed, topRate, weekFacts } from '../../lib/summarize.js';

export const revalidate = 3600;
export const metadata = {
  title: 'AI가 가장 못 고르는 음식',
  description: 'AI 6개에 음식 14가지의 가게를 물었을 때 답이 가장 많이 갈린 음식부터 보여 드려요. 짜장면, 라멘, 국밥, 치킨, 햄버거까지 매주 바뀌는 AI의 망설임.',
  alternates: { canonical: '/foods' },
  openGraph: { title: 'AI가 가장 못 고르는 음식', images: ['/og/home.png'] },
};

export default async function Foods() {
  const { foods, live, notice } = await getFoods(), order = byHesitation(foods), facts = weekFacts(foods), L = facts.local, A = L.again;
  return (
    <main className="wrap">
      <Notice text={notice} />
      <nav className="nav"><Link href="/">망설임 0.8초</Link></nav>
      <h1>AI가 가장 못&nbsp;고르는 음식</h1>
      <p>AI들이 가장 자주 말한 가게가 몇 번 나왔는지 셌어요. 적게 나올수록 답이 갈린 음식이에요.</p>
      <ul className="rows">{order.map((f, k) => (
        <li className={'row' + (k === 0 ? ' hit' : '')} key={f.slug}><b><Link prefetch={false} href={`/food/${f.slug}`}>{f.name}</Link></b>
          <div className="track"><i style={{ width: `${Math.round(55 * topRate(f))}%` }} /><span>{f.trials}번 중 {f.shops[0].count}번</span></div>
          <div className="under"><Source href={f.source}>GenRank 질문 보기: {f.question}</Source></div></li>
      ))}</ul>
      <p><small>질문이 최근 4주 안에 새로 생긴 음식은 물은 횟수가 적어서 비율로 순서를 정했어요. 순서는 이 사이트가 정한 것이고 GenRank의 순위가 아니에요.</small></p>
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
