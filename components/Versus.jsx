import { Fragment, useState } from 'react';
import { topRate } from '../lib/summarize.js';
import { alike, SURE } from '../lib/deck.js';
import { eul, yeyo, sec, i as iga } from '../lib/korean.js';
import Source, { Sources } from './Source.jsx';
import { HOMES, MINE } from './Where.jsx';
import { read, write } from '../lib/store.js';

// 동네에서 먹는 음식을 정했을 때: AI가 말한 가게 가운데 우리 동네는 몇 곳인지 알려 주고, 그 가게들로 골라 보게 한다. 지도에서 누른 동네가 있으면 그곳부터 보여 준다.
export function FarFromMe({ food, go }) {
  const [mine, setMine] = useState(() => read(MINE) || ''), total = Object.entries(food.places).reduce((n, [r, k]) => n + (r === '모름' ? 0 : k), 0);
  const pick = r => { write(MINE, r); setMine(r); };
  return (
    <div className="mine">
      <h3>AI가 말한 {food.name} 가게</h3>
      <p>이번 주에 말한 {total}곳 중 <b>{food.places['서울'] || 0}곳이 서울</b>이에요. 우리 동네는 몇 곳일까요? <Source href={food.source}>GenRank {food.name} 질문</Source></p>
      <label><select value={mine} onChange={e => pick(e.target.value)} aria-label="우리 동네"><option value="" disabled>우리 동네 고르기</option>{HOMES.map(r => <option key={r}>{r}</option>)}</select>{mine && <b role="status">{food.places[mine] || 0}곳</b>}</label>
      <div className="stack"><button className="btn" onClick={go}>AI가 말한 가게로 골라 보기</button></div>
    </div>
  );
}

const Dots = ({ n, of }) => <div className="dots" style={{ '--n': of }} role="img" aria-label={`${of}번 중 ${n}번`}>{Array.from({ length: of }, (_, k) => <i key={k} className={k < n ? 'on' : ''} />)}</div>;

// 결과의 나머지 반쪽: 내 손가락이 멈춘 시간 바로 아래에, 같은 음식(가게)을 물었을 때 AI가 얼마나 흔들렸는지 GenRank 자료로 놓는다.
export function AiToo({ foods, food, name, mine }) {
  const f = food || foods.find(x => x.name === name), shop = food ? food.shops.find(s => s.name === name) : f?.shops[0];
  if (!shop) return null;
  const { count } = shop, of = f.trials, rate = count / of;
  return (
    <div className="too">
      <Dots n={count} of={of} />
      <p>{food
        ? <><b>AI는 {f.name} 가게를 물은 {of}번 중 {count}번 {eul(name)} 말했어요.</b>{rate === 1 ? ' 한 번도 망설이지 않았어요.' : ''}</>
        : rate >= SURE
          ? <><b>AI는 {rate === 1 ? '' : '거의 '}망설이지 않았어요.</b> {f.name} 가게를 {of}번 물었는데 {rate === 1 ? `${of}번 모두` : `${count}번`} {iga(shop.name)} 나왔어요.</>
          : <><b>{mine ? 'AI도' : 'AI는'} 망설였어요.</b> {f.name} 가게를 {of}번 물었는데 가장 많이 나온 {shop.name}도 {count}번이에요.</>} <Source href={f.source}>GenRank {f.name} 질문</Source></p>
    </div>
  );
}

// 두 음식(가게)을 거의 같은 빠르기로 눌러서 손가락으로는 못 가릴 때: AI에게 물은 기록을 나란히 놓고, 덜 흔들린 쪽을 위에 둔다.
export function TieBreak({ foods, food, names }) {
  return (
    <div className="too">{names.map((n, k) => {
      const f = food || foods.find(x => x.name === n), { count } = food ? f.shops.find(s => s.name === n) : f.shops[0];
      return <Fragment key={n}><Dots n={count} of={f.trials} /><p><b>{n}</b> {food ? `${f.trials}번 중 ${count}번 나왔어요.` : `가게를 ${f.trials}번 물었는데 ${count}번${count === f.trials ? ' 모두' : ''} 같은 곳이 나왔어요.`} {(!food || k > 0) && <Source href={f.source}>GenRank {f.name} 질문</Source>}</p></Fragment>;
    })}</div>
  );
}

// 다 고른 카드를 나와 AI가 어디서 망설였는지 견준다(lib/deck.js). 내 쪽은 누른 시간, AI 쪽은 GenRank에서 여러 번 물은 기록이다.
export function WithAi({ foods, all }) {
  const { ai, both, me } = alike(foods, all), list = cards => cards.map(x => x.n).join(', ');
  if (!ai.length) return null; // 친구가 보낸 카드에는 AI가 망설인 음식이 없을 수도 있다
  const worst = [...ai].sort((a, b) => topRate(a.food) - topRate(b.food))[0];
  return (
    <>
      <h2 className="sub">{both.length ? `AI와 함께 망설인 음식은 ${yeyo(list(both))}` : 'AI가 망설인 음식을 나는 바로 눌렀어요'}</h2>
      <p>AI는 이 카드 중에서 {list(ai)} 앞에서 망설였어요. 여러 번 물으면 답이 자꾸 바뀌는 음식이에요.{me.length > 0 && <> <b>AI가 바로 고른 {list(me)} 앞에서는 나만 {me.length === 1 ? `${sec(me[0].t)} ` : ''}멈췄어요.</b></>}</p>
      <p><a href={`/food/${worst.food.slug}`}>{worst.n}, AI마다 뭐라고 했는지 보기</a></p>
      <Sources label="출처: GenRank.com 질문" foods={[...ai, ...me].map(x => x.food)} />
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
      <h2 className="sub">{eul(name)} 말한 AI</h2>
      <p>{n === 0 ? '이번 주에는 어느 AI도 말하지 않은 곳이에요.' : n === 1 ? `이번 주에는 ${shop.by[0]}만 말한 곳이에요. 다른 AI에게 물었다면 못 봤을 가게예요.` : n === said ? `이번 주에 가게를 말한 AI ${said}개가 모두 말한 곳이에요.` : `이번 주에는 AI ${said}개 중 ${n}개가 말한 곳이에요.`}{first.length > 0 && ` 맨 먼저 말한 건 ${first.join(', ')}.`}</p>
      {shop.best && <p>{shop.best.n === shop.best.of ? <><b>{shop.best.ai}</b>에게 {shop.best.of}번 물었더니 {shop.best.of}번 다 나왔어요. 다시 물어도 흔들리지 않은 가게예요.</> : <>같은 AI에게 다시 물으면 빠질 때가 있는 가게예요. 가장 자주 말한 {shop.best.ai}도 {shop.best.of}번 중 {shop.best.n}번이에요.</>}</p>}
      <p><a href={`/food/${food.slug}`}>AI들의 {food.name} 답 모두 보기</a></p>
      <p><Source href={food.source}>출처: GenRank.com, {food.name} 질문</Source>{shop.url && <> <Source href={shop.url}>{name} 자료</Source></>}</p>
    </>
  );
}
