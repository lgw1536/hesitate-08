'use client';
import { unsure } from '../lib/deck.js';
import { sec, yeyo } from '../lib/korean.js';
import { nearby } from '../lib/share.js';
import Held from './Held.jsx';

// '아무거나'라던 친구가 보낸 답. 친구의 손이 멈춘 시간을 그대로 다시 보여 주고, 바로 갈 곳을 찾게 한다. 지도인지 가게 고르기인지는 내가 정했을 때와 같은 규칙으로 정한다(components/Result.jsx).
export default function Answer({ answer: { deck, pick }, foods, start, home }) {
  const food = foods.find(f => f.name === pick.n), others = deck.filter(x => x !== pick && (x.like || x.tell)).map(x => x.n);
  return (
    <>
      <h1>친구의 답은 {pick.n}</h1>
      {pick.t >= 800 && <Held t={pick.t} />}
      <p>{pick.like
        ? pick.t < 100 ? '보자마자 좋다고 눌렀어요.' : <><b>{sec(pick.t)}</b> 만에 좋다고 눌렀어요.</>
        : <>별로라고 눌렀지만 <b>{sec(pick.t)}</b> 망설였어요. 한 번 더 물어보고 찾아낸 답이에요.</>}</p>
      <div className="stack">
        {unsure(food)
          ? <a className="btn main" href={nearby(pick.n)} target="_blank" rel="noopener">근처 {pick.n} 찾기</a>
          : <button className="btn main" onClick={() => start({ food })}>{pick.n} 가게 고르기</button>}
        <button className="btn" onClick={() => start({ partner: deck })}>나도 같은 음식으로 답하기</button>
      </div>
      <p>{others.length > 0 ? `친구가 끌린 다른 음식은 ${yeyo(others.join(', '))}.` : '친구가 끌린 음식은 이것뿐이에요.'} 같은 음식에 답하면 둘 다 끌리는 음식을 찾아 드려요.</p>
      <button className="btn plain" onClick={home}>나 혼자 처음부터 고르기</button>
    </>
  );
}
