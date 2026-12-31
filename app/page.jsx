import Link from 'next/link';
import Game from '../components/Game.jsx';
import How from '../components/How.jsx';
import Foot from '../components/Foot.jsx';
import Notice from '../components/Notice.jsx';
import Source from '../components/Source.jsx';
import Worry from '../components/Worry.jsx';
import MapSection from '../components/MapSection.jsx';
import { getFoods } from '../lib/genrank.js';
import { byHesitation, changed, forGame, weekFacts } from '../lib/summarize.js';
import { mapOf } from '../lib/region.js';
import { eul } from '../lib/korean.js';
import { SITE } from '../lib/site.js';
import { meta } from '../lib/meta.js';

export const revalidate = 3600;
export const metadata = meta({
  path: '/', image: 'home', alt: '별로라면서 손은 멈췄다. 별로와 좋아 사이에서 크게 튄 선',
  title: '망설임 0.8초: 별로라고 눌러도 들키는 오늘 저녁 메뉴',
  description: '입맛 거짓말 탐지기예요. 음식 8개에 별로, 좋아로 답하는 동안 손이 멈추면 바늘이 떨려요. 별로라고 한 음식 속에서 사실은 끌리는 메뉴를 찾고, 배달비가 걸렸으면 포장되는 곳을 찾아 드려요.',
});

export default async function Home() {
  const { foods, live, notice } = await getFoods();
  const easy = byHesitation(foods).at(-1), A = weekFacts(foods).local.again;
  const map = mapOf(foods);
  const ld = { '@context': 'https://schema.org', '@type': 'WebApplication', name: '망설임 0.8초', url: SITE, applicationCategory: 'LifestyleApplication', operatingSystem: 'Web', inLanguage: 'ko', offers: { '@type': 'Offer', price: 0, priceCurrency: 'KRW' } };
  return (
    <main className="wrap">
      <Notice text={notice} />
      <Game foods={forGame(foods)} />
      <How />
      <section className="about" id="worry"><Worry foods={foods} /></section>
      <section className="about" id="map">
        <MapSection foods={foods} />
        <p><Link href="/map">가게 {map.total}곳을 지역별로 모두 보기</Link></p>
      </section>
      <section className="about">
        <h2>음식마다 AI의 답 보기</h2>
        <p>같은 AI에게 {A.same ? `${A.asked}번` : '여러 번'} 물으면 동네 맛집 {changed(A)}%는 한 번만 나와요. {easy.name}처럼 {easy.trials}번 중 {easy.shops[0].count}번 {eul(easy.shops[0].name)} 말한 음식도 있어요. AI가 바로 고른 음식과 못 고른 음식을 네 개씩 섞어서 오늘 물을 여덟 개를 뽑아요. <Source href={easy.source}>GenRank {easy.name} 질문</Source></p>
        <ul className="chips">{foods.map(f => <li key={f.slug}><Link prefetch={false} href={`/food/${f.slug}`}>{f.name}</Link></li>)}</ul>
        <p><Link href="/foods">AI가 못 고르는 음식 순서로 보기</Link></p>
      </section>
      <Foot week={foods[0].week} live={live} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </main>
  );
}
