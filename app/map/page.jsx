import Link from 'next/link';
import Foot from '../../components/Foot.jsx';
import MapSection from '../../components/MapSection.jsx';
import Notice from '../../components/Notice.jsx';
import { getFoods } from '../../lib/genrank.js';
import { mapOf, SIDO, ABROAD } from '../../lib/region.js';
import { meta } from '../../lib/meta.js';

export const revalidate = 3600;

export async function generateMetadata() {
  const map = mapOf((await getFoods()).foods);
  const title = 'AI 맛집 지도: 우리 동네는 몇 곳 나올까?';
  const description = `AI 6개에게 지역은 말하지 않고 맛집을 물었더니 ${map.total}곳 중 ${map.count['서울']}곳이 서울, ${map.abroad}곳이 외국이었어요.${map.zero.length ? ` ${map.zero.join(', ')}에서는 한 곳도 나오지 않았어요.` : ''}`;
  return meta({ path: '/map', image: 'map', alt: 'AI가 말한 맛집을 지역 이름의 크기로 그린 글자 지도', title, description });
}

export default async function MapPage() {
  const { foods, live, notice } = await getFoods(), map = mapOf(foods);
  return (
    <main className="wrap">
      <Notice text={notice} />
      <nav className="nav"><Link href="/">망설임 0.8초</Link><Link href="/foods">음식 목록</Link></nav>
      <MapSection foods={foods} as="h1" />
      <div className="stack"><Link className="btn main" href="/">나는 뭐 먹고 싶은지 고르러 가기</Link></div>
      <h2 className="sub">AI가 말한 가게를 지역별로 모두 보기</h2>
      <ul className="ais">{[...SIDO, ...ABROAD].filter(r => map.count[r]).sort((a, b) => map.count[b] - map.count[a]).map(r => (
        <li key={r}><strong>{r} {map.count[r]}곳</strong>{foods.map(f => [f, map.shops.filter(s => s.region === r && s.food === f.name)]).filter(([, shops]) => shops.length).map(([f, shops]) => (
          <p key={f.slug}><b>{f.name}</b>{shops.map(s => s.name).join(', ')}</p>
        ))}</li>
      ))}</ul>
      <Foot week={foods[0].week} live={live} />
    </main>
  );
}
