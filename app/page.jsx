import Link from 'next/link';
import Game from '../components/Game.jsx';
import How from '../components/How.jsx';
import Foot from '../components/Foot.jsx';
import Notice from '../components/Notice.jsx';
import Source from '../components/Source.jsx';
import Spread, { Wall } from '../components/Spread.jsx';
import MapSection from '../components/MapSection.jsx';
import { getFoods } from '../lib/genrank.js';
import { byHesitation, changed, forGame, weekFacts } from '../lib/summarize.js';
import { mapOf } from '../lib/region.js';
import { eul, un } from '../lib/korean.js';
import { SITE } from '../lib/site.js';

export const revalidate = 3600;

export default async function Home() {
  const { foods, live, notice } = await getFoods();
  const order = byHesitation(foods), hard = order[0], easy = order.at(-1), facts = weekFacts(foods), L = facts.local, A = L.again;
  const map = mapOf(foods);
  const steadyFood = [...foods].sort((a, b) => changed(a.again) - changed(b.again))[0];
  const ld = { '@context': 'https://schema.org', '@type': 'WebApplication', name: '망설임 0.8초', url: SITE, applicationCategory: 'LifestyleApplication', operatingSystem: 'Web', inLanguage: 'ko', offers: { '@type': 'Offer', price: 0, priceCurrency: 'KRW' } };
  return (
    <main className="wrap">
      <Notice text={notice} />
      <Game foods={forGame(foods)} />
      <How />
      <section className="about" id="map">
        <MapSection foods={foods} />
        <p><Link href="/map">가게 {map.total}곳을 지역별로 모두 보기</Link></p>
      </section>
      <section className="about">
        <h2>AI에게 {A.same ? `${A.asked}번` : '여러 번'} 물으면 동네 맛집 {changed(A)}%는 한 번만 나와요</h2>
        <p>한 번 더 묻는 방법은 AI에게도 통해요. 같은 AI에게 4주 동안 {L.foods.map(f => f.name).join(', ')} 맛집을 똑같이 {A.same ? `${A.asked}번씩` : '여러 번'} 물었더니, AI들이 댄 가게 이름 {A.pairs}개 중 <b>{A.once}개는 딱 한 번만 나왔어요.</b> 물을 때마다 나온 가게는 {A.every}개뿐이에요.</p>
        <Wall again={A} />
        <p><small>네모 하나가 AI 하나가 말한 가게 하나예요. 채운 네모는 물을 때마다 나온 가게예요. 표기가 다른 같은 가게는 합쳐서 셌어요. 센 답: </small>{L.foods.map(f => <Source key={f.slug} href={f.source}>GenRank {f.name} 질문</Source>)}</p>
        <p>반대로 {steadyFood.name} 가게는 {steadyFood.again.asked}번까지 물었는데도 {steadyFood.again.pairs}개 중 {steadyFood.again.once}개만 한 번 나왔어요. 그래서 가게를 고르면, 다시 물어도 흔들리지 않은 가게인지 알려 드려요. <Source href={steadyFood.source}>GenRank {steadyFood.name} 질문</Source></p>
        <h3>물을 때마다 나온 가게</h3>
        <Spread foods={L.foods} />
      </section>
      <section className="about">
        <h2>AI도 음식 앞에서 망설여요</h2>
        <p>음식 {facts.foods}가지를 물은 답 {facts.answers}개 중 <b>{facts.back}개는 가게를 고르지 않고 되물었어요.</b> 동네 맛집은 이번 주에 {L.total}곳이 나왔는데 {L.only}곳은 AI 하나만 말했고, {L.all === 0 ? '모두가 말한 곳은 없어요' : `모두가 말한 곳은 ${L.all}곳이에요`}. <Link href="/foods">음식마다 GenRank 질문과 함께 보기</Link></p>
        <p>{easy.name} 앞에서는 {easy.trials}번 중 {easy.shops[0].count}번 {easy.shops[0].count === easy.trials ? `${eul(easy.shops[0].name)} 빠짐없이` : eul(easy.shops[0].name)} 말했어요. <Source href={easy.source}>GenRank 질문 보기: {easy.question}</Source></p>
        <p>{un(hard.name)} 가장 많이 나온 가게도 {hard.trials}번 중 {hard.shops[0].count}번뿐이에요. <Source href={hard.source}>GenRank 질문 보기: {hard.question}</Source></p>
        <ul className="chips">{foods.map(f => <li key={f.slug}><Link prefetch={false} href={`/food/${f.slug}`}>{f.name}</Link></li>)}</ul>
        <p><Link href="/foods">AI가 못 고르는 음식 순서로 보기</Link></p>
        <p>AI의 답은 매주 일요일에 새로 재요. 다음 주에는 다른 음식에서 망설일 수 있어요.</p>
        <p><small>센 답:</small><br />{foods.map(f => <Source key={f.slug} href={f.source}>GenRank {f.name} 질문</Source>)}</p>
      </section>
      <Foot week={hard.week} live={live} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </main>
  );
}
