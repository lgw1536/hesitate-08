import Link from 'next/link';
import Game from '../components/Game.jsx';
import How from '../components/How.jsx';
import Foot from '../components/Foot.jsx';
import Notice from '../components/Notice.jsx';
import Caught from '../components/Caught.jsx';
import { getFoods } from '../lib/genrank.js';
import { forGame } from '../lib/summarize.js';
import { mapOf } from '../lib/region.js';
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
  const ld = { '@context': 'https://schema.org', '@type': 'WebApplication', name: '망설임 0.8초', url: SITE, applicationCategory: 'LifestyleApplication', operatingSystem: 'Web', inLanguage: 'ko', offers: { '@type': 'Offer', price: 0, priceCurrency: 'KRW' } };
  return (
    <main className="wrap">
      <Notice text={notice} />
      <Game foods={forGame(foods)} />
      <How />
      <section className="about" id="ai"><Caught foods={foods} /></section>
      <section className="about">
        <h2>음식마다 AI의 답 보기</h2>
        <p>AI가 바로 고른 음식과 못 고른 음식을 네 개씩 섞어서 오늘 물을 여덟 개를 뽑아요. 음식을 누르면 AI마다 댄 가게와 그 답이 있는 GenRank 질문이 나와요.</p>
        <ul className="chips">{foods.map(f => <li key={f.slug}><Link prefetch={false} href={`/food/${f.slug}`}>{f.name}</Link></li>)}</ul>
        <p><Link href="/foods">AI가 못 고르는 음식 순서로 보기</Link></p>
        <p><Link href="/map">AI가 말한 맛집 {mapOf(foods).total}곳, 어느 지역에 있을까요?</Link></p>
      </section>
      <Foot week={foods[0].week} live={live} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </main>
  );
}
