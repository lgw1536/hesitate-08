import { changed, topRate } from '../lib/summarize.js';
import { eul, un, i as iga } from '../lib/korean.js';
import Source from './Source.jsx';
import { MINE } from './Where.jsx';
import { read } from '../lib/store.js';

// 음식을 정한 뒤 가게는 근처 지도에서 찾게 하는 까닭: AI가 말한 가게가 어느 지역이었는지. 지도에서 누른 우리 동네가 있으면 그곳으로 센다.
export function FarFromMe({ food }) {
  const mine = read(MINE), total = Object.entries(food.places).reduce((n, [r, k]) => n + (r === '모름' ? 0 : k), 0), here = food.places[mine] || 0, seoul = food.places['서울'] || 0;
  return <p>AI가 이번 주에 말한 {food.name} 가게 {total}곳 중 {mine && mine !== '서울' ? <><b>{un(mine)} {here ? `${here}곳` : '0곳'}</b>, 서울은 {seoul}곳이에요</> : <><b>{seoul}곳이 서울</b>이에요</>}. 가게는 내 근처에서 찾아보세요. <Source href={food.source}>GenRank 질문 보기</Source></p>;
}

// 내가 가장 오래 멈춘 음식과, 같은 카드 중 AI의 답이 가장 갈린 음식을 나란히 놓는다.
export function FoodVsAi({ foods, all }) {
  const seen = all.map(x => foods.find(f => f.name === x.n)).filter(Boolean);
  const me = all.find(x => !x.away);
  if (!me || !seen.length) return null;
  const ai = [...seen].sort((a, b) => topRate(a) - topRate(b))[0], mine = seen.find(f => f.name === me.n), back = f => f.ais.filter(a => a.askedBack).length;
  const line = (f, more = true) => <>{f.trials}번 물었는데 {f.shops[0].count === f.trials ? `${iga(f.shops[0].name)} 매번 나왔어요` : `가장 많이 나온 ${f.shops[0].name}도 ${f.shops[0].count}번이었어요`}.{more && back(f) > 0 && ` 이번 주에는 AI ${f.ais.length}개 중 ${back(f)}개가 고르지 않고 되물었어요.`}</>;
  return (
    <>
      <h3>AI는 어디서 망설였을까요?</h3>
      {ai.name === me.n
        ? <p>나와 AI 모두 <b>{ai.name}</b> 앞에서 가장 망설였어요. AI에게 {line(ai)}</p>
        : <><p>같은 카드 중에서 나는 <b>{me.n}</b>, AI는 <b>{ai.name}</b> 앞에서 가장 망설였어요. AI에게 {ai.name} 가게를 {line(ai)}</p><p>내가 망설인 {me.n} 가게는 AI에게 {line(mine, false)}</p></>}
      <p>같은 AI에게 {mine.again.asked}번까지 다시 물으면 {mine.name} 가게 <b>{changed(mine.again)}%</b>는 한 번만 나와요. {me.again && (me.again.like === me.like ? `나는 ${eul(me.n)} 다시 물어도 답이 그대로였어요.` : `나도 ${eul(me.n)} 다시 물으니 답이 바뀌었어요.`)}</p>
      <p><a href={`/food/${ai.slug}`}>AI가 {ai.name} 앞에서 뭐라고 했는지 보기</a></p>
      <p><Source href={ai.source}>출처: GenRank.com, {ai.name} 질문</Source>{ai.name !== me.n && <> <Source href={mine.source}>{me.n} 질문</Source></>}</p>
    </>
  );
}

// 고른 가게를 AI가 몇 번 말했고, 다시 물어도 말했는지 보여 준다.
export function ShopVsAi({ food, name }) {
  const shop = food.shops.find(s => s.name === name), first = food.ais.filter(a => a.first === name).map(a => a.name), said = food.ais.filter(a => a.first).length;
  if (!shop) return null;
  const n = shop.by.length;
  return (
    <>
      <h3>AI는 {name}, 얼마나 말했을까요?</h3>
      <p>{food.trials}번 중 <b>{shop.count}번</b> 나왔어요.{shop.count === food.trials ? ' AI는 전혀 망설이지 않았어요.' : ''}</p>
      <div className="dots" style={{ '--n': food.trials }} role="img" aria-label={`${food.trials}번 중 ${shop.count}번`}>{Array.from({ length: food.trials }, (_, k) => <i key={k} className={k < shop.count ? 'on' : ''} />)}</div>
      <p>{n === 0 ? '이번 주에는 어느 AI도 말하지 않은 곳이에요.' : n === 1 ? `이번 주에는 ${shop.by[0]}만 말한 곳이에요. 다른 AI에게 물었다면 못 봤을 가게예요.` : n === said ? `이번 주에 가게를 말한 AI ${said}개가 모두 말한 곳이에요.` : `이번 주에는 AI ${said}개 중 ${n}개가 말한 곳이에요.`}{first.length > 0 && ` 맨 먼저 말한 건 ${first.join(', ')}.`}</p>
      {shop.best && <p>{shop.best.n === shop.best.of ? <><b>{shop.best.ai}</b>에게 {shop.best.of}번 물었더니 {shop.best.of}번 다 나왔어요. 다시 물어도 흔들리지 않은 가게예요.</> : <>같은 AI에게 다시 물으면 빠질 때가 있는 가게예요. 가장 자주 말한 {shop.best.ai}도 {shop.best.of}번 중 {shop.best.n}번이에요.</>}</p>}
      <p><a href={`/food/${food.slug}`}>AI들의 {food.name} 답 모두 보기</a></p>
      <p><Source href={food.source}>출처: GenRank.com, {food.name} 질문</Source>{shop.url && <> <Source href={shop.url}>{name} 자료</Source></>}</p>
    </>
  );
}
