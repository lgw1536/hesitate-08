import Source, { Sources } from './Source.jsx';
import Where from './Where.jsx';
import { mapOf, PEOPLE } from '../lib/region.js';
import { stick, un, weekText } from '../lib/korean.js';

// 충북부터 본다. 충북이 나온 주에는 한 곳도 안 나온 다른 시도를, 그것도 없으면 서울이 몇 곳인지 말한다.
export function mapTitle(map) {
  const miss = map.zero.includes('충북') ? '충북' : map.zero[0], japan = map.count['일본'];
  return miss && japan ? ['AI가 말한 맛집,', `${stick(`일본은 ${japan}곳`)} ${stick(`${un(miss)} 0곳`)}`] : ['AI가 말한 맛집,', `${stick(`${map.total}곳 중`)} ${stick(`${map.count['서울']}곳이 서울`)}`];
}

const percent = (part, all) => Math.round(100 * part / all);

// 이 서비스에서만 볼 수 있는 자료: 지역을 말하지 않고 물었을 때 AI가 말한 가게가 어느 지역에 있는지(lib/region.js).
export default function MapSection({ foods, as: Title = 'h2' }) {
  const map = mapOf(foods), local = foods.filter(f => f.local), [first, second] = mapTitle(map);
  return (
    <>
      <Title>{first}<br />{second}</Title>
      <p>AI 6개에게 지역은 말하지 않고 {local.map(f => f.name).join(', ')} 맛집을 물었어요. 이번 주에 나온 {map.total}곳 중 <b>{map.count['서울']}곳이 서울</b>이에요. 글자가 클수록 많이 나온 곳이에요. <b>우리 동네를 눌러 보세요.</b></p>
      <Where map={map} first={map.zero.includes('충북') ? '충북' : map.zero[0]} sources={local.map(({ name, source }) => ({ name, source }))} />
      <p>국내 가게만 세면 <b>{percent(map.metro, map.home)}%가 서울, 경기, 인천</b>이에요. 그곳에 사는 사람은 {percent(PEOPLE.metro, PEOPLE.all)}%인데 말이에요. <Source href={PEOPLE.url}>인구: {PEOPLE.text}</Source></p>
      <p>답 {map.answers}개 중 어느 지역이냐고 먼저 물은 답은 {map.back}개뿐이에요. 나머지는 내가 어디 있는지 모르면서 가게부터 말했어요. 그래서 이런 음식을 고르면 <b>내 근처 지도</b>를 먼저 열어 드려요. 치킨이나 햄버거처럼 어디서나 시킬 수 있는 가게는 AI가 말한 곳으로 한 번 더 골라요.</p>
      <p><small>가게의 지역은 AI의 답에 적힌 동네 이름을 읽어서 붙였어요. GenRank가 가게로 가려낸 이름만 셌어요.{map.unknown > 0 && ` 답에 동네가 없는 ${map.unknown}곳은 뺐어요.`} {weekText(local[0].week)}의 답이고, 매주 일요일에 새로 세요.</small></p>
      <Sources label="읽은 GenRank 질문:" foods={local} />
    </>
  );
}
