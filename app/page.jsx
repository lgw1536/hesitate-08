import Link from 'next/link';
import Game from '../components/Game.jsx';
import How from '../components/How.jsx';
import Foot from '../components/Foot.jsx';
import Notice from '../components/Notice.jsx';
import Source, { Sources } from '../components/Source.jsx';
import { Wall } from '../components/Spread.jsx';
import MapSection from '../components/MapSection.jsx';
import { getFoods } from '../lib/genrank.js';
import { byHesitation, changed, forGame, weekFacts } from '../lib/summarize.js';
import { mapOf } from '../lib/region.js';
import { eul } from '../lib/korean.js';
import { SITE } from '../lib/site.js';

export const revalidate = 3600;

export default async function Home() {
  const { foods, live, notice } = await getFoods();
  const easy = byHesitation(foods).at(-1), facts = weekFacts(foods), L = facts.local, A = L.again;
  const map = mapOf(foods);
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
        <h2>AI에게 {A.same ? `${A.asked}번` : '여러 번'} 물으면 동네&nbsp;맛집 {changed(A)}%는 한&nbsp;번만 나와요</h2>
        <p>한 번 더 묻는 방법은 AI에게도 통해요. 같은 AI에게 4주 동안 {L.foods.map(f => f.name).join(', ')} 맛집을 똑같이 {A.same ? `${A.asked}번씩` : '여러 번'} 물었더니, AI들이 댄 가게 이름 {A.pairs}개 중 <b>{A.once}개는 딱 한 번만 나왔어요.</b> 물을 때마다 나온 가게는 {A.every}개뿐이에요.</p>
        <Wall again={A} />
        <p>네모 하나가 AI 하나가 말한 가게 하나예요. 물을 때마다 나온 가게만 채웠어요.</p>
        <Sources label="센 GenRank 질문:" foods={L.foods} />
        <p>{easy.name}처럼 AI가 흔들리지 않는 음식도 있어요. {easy.trials}번 중 {easy.shops[0].count}번 {eul(easy.shops[0].name)} 말했어요. <Source href={easy.source}>GenRank {easy.name} 질문</Source></p>
        <h3>음식마다 AI가 뭐라고 했는지 보기</h3>
        <ul className="chips">{foods.map(f => <li key={f.slug}><Link prefetch={false} href={`/food/${f.slug}`}>{f.name}</Link></li>)}</ul>
        <p><Link href="/foods">AI가 못 고르는 음식 순서로 보기</Link></p>
      </section>
      <Foot week={foods[0].week} live={live} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </main>
  );
}
