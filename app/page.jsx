import Link from 'next/link';
import Game from '../components/Game.jsx';
import Foot from '../components/Foot.jsx';
import { getFoods } from '../lib/genrank.js';
import { byHesitation, weekFacts } from '../lib/summarize.js';
import { eul, un, yeyo } from '../lib/korean.js';
import { SITE } from '../lib/site.js';

export const revalidate = 3600;

export default async function Home() {
  const { foods, live } = await getFoods();
  const order = byHesitation(foods), hard = order[0], easy = order.at(-1), facts = weekFacts(foods);
  const ld = { '@context': 'https://schema.org', '@type': 'WebApplication', name: '망설임 0.8초', url: SITE, applicationCategory: 'LifestyleApplication', operatingSystem: 'Web', inLanguage: 'ko', offers: { '@type': 'Offer', price: 0, priceCurrency: 'KRW' } };
  return (
    <main className="wrap">
      <Game foods={foods.map(({ slug, name, local, shops, trials, ais, source }) => ({ slug, name, local, shops, trials, source, ais: ais.map(a => ({ name: a.name, first: a.first, askedBack: a.askedBack })) }))} />
      <section>
        <h2>AI도 음식 앞에서 망설여요</h2>
        <p>이번 주 AI {hard.ais.length}개에 음식 {facts.foods}가지의 가게를 물었더니, 답 {facts.answers}개 중 <b>{facts.back}개는 가게를 고르지 않고 되물었어요.</b></p>
        <p>{easy.name} 앞에서는 {easy.trials}번 중 {easy.shops[0].count}번 {easy.shops[0].count === easy.trials ? `${eul(easy.shops[0].name)} 빠짐없이` : eul(easy.shops[0].name)} 말했어요. {un(hard.name)} 가장 많이 나온 가게도 {hard.trials}번 중 {hard.shops[0].count}번뿐이에요. AI가 가장 못 고르는 음식은 {yeyo(hard.name)}.</p>
        <ul className="chips">{foods.map(f => <li key={f.slug}><Link prefetch={false} href={`/food/${f.slug}`}>{f.name}</Link></li>)}</ul>
        <p><Link href="/foods">AI가 못 고르는 음식 순서로 보기</Link></p>
      </section>
      <Foot week={hard.week} live={live} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </main>
  );
}
