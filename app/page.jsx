import Link from 'next/link';
import Game from '../components/Game.jsx';
import Foot from '../components/Foot.jsx';
import Notice from '../components/Notice.jsx';
import Source from '../components/Source.jsx';
import Spread from '../components/Spread.jsx';
import { getFoods } from '../lib/genrank.js';
import { byHesitation, weekFacts } from '../lib/summarize.js';
import { eul, un } from '../lib/korean.js';
import { SITE } from '../lib/site.js';

export const revalidate = 3600;

export default async function Home() {
  const { foods, live } = await getFoods();
  const order = byHesitation(foods), hard = order[0], easy = order.at(-1), facts = weekFacts(foods), L = facts.local;
  const ld = { '@context': 'https://schema.org', '@type': 'WebApplication', name: '망설임 0.8초', url: SITE, applicationCategory: 'LifestyleApplication', operatingSystem: 'Web', inLanguage: 'ko', offers: { '@type': 'Offer', price: 0, priceCurrency: 'KRW' } };
  return (
    <main className="wrap">
      <Notice live={live} week={hard.week} />
      <Game foods={foods.map(({ slug, name, local, shops, trials, ais, source }) => ({ slug, name, local, shops, trials, source, ais: ais.map(a => ({ name: a.name, first: a.first, askedBack: a.askedBack })) }))} />
      <section className="about">
        <h2>{L.all === 0 ? 'AI가 다 같이 말한 동네 맛집은 한 곳도 없어요' : `AI가 다 같이 말한 동네 맛집은 ${L.all}곳뿐이에요`}</h2>
        <p>이번 주 AI들에게 {L.foods.map(f => f.name).join(', ')} 맛집을 물었더니 가게 {L.total}곳이 나왔어요. 그중 <b>{L.only}곳은 AI 하나만 말한 곳</b>이에요. 어느 AI에게 묻느냐에 따라 다른 가게에 가게 되는 거예요.</p>
        <p><small>네모 하나가 가게 하나이고, 채운 네모는 AI 둘 이상이 말한 곳이에요. 가게를 말하지 않고 되물은 AI는 빼고 셌어요.</small></p>
        <Spread foods={L.foods} />
      </section>
      <section className="about">
        <h2>AI도 음식 앞에서 망설여요</h2>
        <p>음식 {facts.foods}가지를 물은 답 {facts.answers}개 중 <b>{facts.back}개는 가게를 고르지 않고 되물었어요.</b></p>
        <p>{easy.name} 앞에서는 {easy.trials}번 중 {easy.shops[0].count}번 {easy.shops[0].count === easy.trials ? `${eul(easy.shops[0].name)} 빠짐없이` : eul(easy.shops[0].name)} 말했어요. <Source href={easy.source}>GenRank 질문 보기: {easy.question}</Source></p>
        <p>{un(hard.name)} 가장 많이 나온 가게도 {hard.trials}번 중 {hard.shops[0].count}번뿐이에요. <Source href={hard.source}>GenRank 질문 보기: {hard.question}</Source></p>
        <ul className="chips">{foods.map(f => <li key={f.slug}><Link prefetch={false} href={`/food/${f.slug}`}>{f.name}</Link></li>)}</ul>
        <p><Link href="/foods">AI가 못 고르는 음식 순서로 보기</Link></p>
        <p>AI의 답은 매주 일요일에 새로 재요. 다음 주에는 다른 음식에서 망설일 수 있어요.</p>
      </section>
      <Foot week={hard.week} live={live} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </main>
  );
}
