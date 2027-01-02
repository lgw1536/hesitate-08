import { Fragment, useState } from 'react';
import { aiPick, alike, record, times, twoFaced, unsure, votes } from '../lib/deck.js';
import { eul, i as iga, ro, sec, un, weekText, yeyo } from '../lib/korean.js';
import Source from './Source.jsx';
import Trace from './Trace.jsx';
import { HOMES, MINE } from './Where.jsx';
import { read, write } from '../lib/store.js';

// 음식을 정한 다음: 같은 말을 AI에게 여러 번 물으면 어디로 가라고 하는지 자료로 보여 준다. 동네에서 먹는 음식이면 우리 동네는 몇 곳인지도 센다. 지도에서 누른 동네가 있으면 그곳부터 보여 준다.
// go: AI의 답이 흔들려서 지도를 앞에 둔 음식이면, 그래도 AI가 말한 가게로 골라 보러 가기
export function AskedAi({ food, go }) {
  const [mine, setMine] = useState(() => read(MINE) || ''), { places, trials, shops: [top] } = food;
  const total = Object.entries(places || {}).reduce((n, [r, k]) => n + (r === '모름' ? 0 : k), 0), pick = r => { write(MINE, r); setMine(r); };
  return (
    <div className="mine">
      <h3>AI에게 물으면 어디{places ? '로 가라고' : '서 시키라고'} 할까요?</h3>
      <p>{un(food.name)} {trials}번 물었는데 {unsure(food) ? <>가장 많이 나온 <b>{top.name}도 {top.count}번</b>이에요.</> : <>{food.says > 0 && 'AI도 말과 답이 달랐어요. 맛은 취향마다 다르다면서 '}<b>{top.count}번{top.count === trials ? ' 모두' : ''} {iga(top.name)}</b> 나왔어요.</>}{places && ` 이번 주에 말한 ${total}곳 중 ${places['서울'] || 0}곳은 서울이고요. 우리 동네는 몇 곳일까요?`} <Source href={food.source}>GenRank {food.name} 질문, {weekText(food.week)}</Source></p>
      {places && <label><select value={mine} onChange={e => pick(e.target.value)} aria-label="우리 동네"><option value="" disabled>우리 동네 고르기</option>{HOMES.map(r => <option key={r}>{r}</option>)}</select>{mine && <b role="status">{places[mine] || 0}곳</b>}</label>}
      {go && <div className="stack"><button className="btn" onClick={go}>AI가 말한 가게로 골라 보기</button></div>}
    </div>
  );
}

const Dots = ({ n, of }) => <div className="dots" style={{ '--n': of }} role="img" aria-label={`${of}번 중 ${n}번`}>{Array.from({ length: of }, (_, k) => <i key={k} className={k < n ? 'on' : ''} />)}</div>;

// 두 음식(가게)을 거의 같은 빠르기로 눌러서 손가락으로는 못 가릴 때: AI에게 물은 기록을 나란히 놓고, 덜 흔들린 쪽을 위에 둔다.
export function TieBreak({ foods, food, names }) {
  return (
    <div className="too">{names.map((n, k) => {
      const f = food || foods.find(x => x.name === n), { count } = food ? f.shops.find(s => s.name === n) : f.shops[0];
      return <Fragment key={n}><Dots n={count} of={f.trials} /><p><b>{n}</b> {food ? `${f.trials}번 중 ${count}번 나왔어요.` : `가게를 ${f.trials}번 물었는데 ${count}번${count === f.trials ? ' 모두' : ''} 같은 곳이 나왔어요.`} {(!food || k > 0) && <Source href={f.source}>GenRank {f.name} 질문</Source>}</p></Fragment>;
    })}</div>
  );
}

// 나와 AI(또는 친구)를 거짓말 탐지기에 나란히 앉힌 기록지(lib/deck.js의 record)
export const Record = ({ cards, ...more }) => <Trace {...record(cards, more)} />;

// 내가 본 음식의 기록지와 거기서 읽히는 것. 손가락 말을 듣기 싫으면 AI 말을 들을 수도 있다: 내가 본 음식 가운데 AI가 가장 흔들리지 않은 것
// offered: 결과 맨 위 버튼에 이미 있는 음식. 같은 버튼을 두 번 두지 않는다.
export function WithAi({ foods, friend, cards, hit, slow, best, offered, go, choose }) {
  const { both, me } = alike(foods, cards), list = xs => xs.map(x => x.n).join(', '), f = aiPick(foods, cards), came = x => `${times(x)} ${iga(x.shops[0].name)}`;
  const liar = twoFaced(foods).caught.find(x => cards.some(c => c.n === x.name)); // 취향마다 다르다더니 늘 비슷하게 답한 음식이 이번에 나왔으면 AI도 들켰다고 알린다
  const [vote] = liar ? votes(liar) : []; // 그 음식에서 자기 입맛을 말한 AI가 있으면 그 말도 옮긴다
  return (
    <>
      <h2 className="stop">{friend ? '나와 친구의 탐지 기록' : both.length ? `${list(both)} 앞에서 AI도 망설였어요` : me.length ? `${list(me)} 앞에서 나만 망설였어요` : 'AI가 망설인 음식을 나는 바로 눌렀어요'}</h2>
      <Record {...{ foods, friend, cards, hit, slow }} />
      {!friend && <p>AI에게는 음식마다 가게를 여러 번 물었어요. 답이 자꾸 바뀐 음식일수록 오른쪽 바늘이 크게 튀어요.{both.length > 0 && me.length > 0 && <> {list(me)} 앞에서는 나만 {me.length === 1 ? `${sec(me[0].t)} ` : ''}멈췄어요.</>}</p>}
      {liar && <p><b>{liar.name}에서는 AI도 들켰어요.</b> {vote && <>먹어 본 적 없는 {iga(vote.name)} &ldquo;{vote.own}&rdquo;라고 했어요. </>}맛은 취향마다 다르다더니 {came(liar)} 나왔어요. <Source href={liar.source}>GenRank {liar.name} 질문, {weekText(liar.week)}</Source></p>}
      {f && <p><b>AI 말을 들으면 {yeyo(f.name)}.</b> {f === liar ? '이번에 본 음식 가운데 답이 가장 덜 바뀌었어요.' : `${came(f)} 나와서 답이 가장 덜 흔들렸어요.`}{f.name === best && ' 내 손가락과 같은 답이에요.'} {f !== liar && <Source href={f.source}>GenRank {f.name} 질문, {weekText(f.week)}</Source>}</p>}
      {f && !offered.includes(f.name) && <div className="stack"><button className="btn" onClick={() => choose(f.name)}>AI 말대로 {ro(f.name)} {go}</button></div>}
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
