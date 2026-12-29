'use client';
import { useEffect, useState } from 'react';
import Source from './Source.jsx';
import { Send } from './Share.jsx';
import { read, write } from '../lib/store.js';
import { un, eul } from '../lib/korean.js';

export const MINE = 'hesitate-place'; // 지도에서 누른 우리 동네. 결과 화면에서 다시 쓴다.

// 글자 지도: 시도 이름을 실제 자리쯤에 놓고, AI가 말한 가게 수만큼 글자를 키운다. [가로 %, 세로 %]
const AT = {
  서울: [40, 12], 강원: [89, 10], 인천: [8, 30], 경기: [38, 32], 충남: [10, 44], 세종: [35, 45], 충북: [61, 39], 경북: [88, 40],
  대전: [35, 56], 전북: [10, 58], 대구: [66, 53], 울산: [91, 54], 광주: [8, 71], 전남: [26, 77], 경남: [47, 68], 부산: [79, 67],
  제주: [11, 94], 일본: [66, 86], 미국: [91, 84], 캐나다: [90, 96], '그 밖의 나라': [38, 96],
};

const FAR = ['일본', '미국', '캐나다', '그 밖의 나라']; // 우리 동네로 기억하지 않는다
export const HOMES = Object.keys(AT).filter(r => !FAR.includes(r)); // 결과 화면에서 우리 동네를 고를 때도 쓴다

// first: 우리 동네를 아직 누르지 않은 사람에게 먼저 보여 줄 곳(제목에 나온, 한 곳도 없는 시도), as: 지도 제목 바로 아래 단계의 제목
export default function Where({ map, sources, first, as: Name }) {
  const [on, setOn] = useState(first || null);
  useEffect(() => { const mine = read(MINE); if (mine in AT) setOn(mine); }, []);
  const tap = r => { setOn(r); if (HOMES.includes(r)) write(MINE, r); };
  const n = on ? map.count[on] : 0, foods = on ? sources.map(s => ({ ...s, shops: map.shops.filter(x => x.region === on && x.food === s.name) })).filter(s => s.shops.length) : [];
  return (
    <>
      <div className="map">
        {Object.keys(AT).filter(r => map.count[r] || HOMES.includes(r)).map(r => (
          <button key={r} className={map.zero.includes(r) ? 'none' : ''} style={{ left: AT[r][0] + '%', top: AT[r][1] + '%', '--s': Math.sqrt(map.count[r]) }} aria-pressed={on === r} aria-label={`${r} ${map.count[r]}곳`} onClick={() => tap(r)}>{r}<sup>{map.count[r]}</sup></button>
        ))}
      </div>
      <div className="found" aria-live="polite">
        {!on && <p>누른 동네에서 AI가 말한 가게가 여기에 나와요.</p>}
        {on && n === 0 && !map.zero.includes(on) && <p>AI의 답에 {on} 이야기는 나왔지만, 가게로 셀 수 있는 이름은 없었어요.</p>}
        {map.zero.includes(on) && <>
          <Name className="sub">{on}, 한 곳도 없어요</Name>
          <p>AI의 답 {map.answers}개를 다 읽어도 {on} 가게는 없었어요. {eul(on)} 말하지 않으면 AI는 {on}에 맛집이 없는 것처럼 답해요.</p>
          <Send label="친구 동네는 몇 곳인지 물어보기" text={`AI한테 맛집 물어보면 ${un(on)} 0곳이래. 너희 동네는 몇 곳이야?`} path="/map" />
        </>}
        {n > 0 && <>
          <Name className="sub">{on} {n}곳</Name>
          {foods.map(f => <p key={f.name}><b>{f.name}</b> {f.shops.slice(0, 8).map(s => s.name).join(', ')}{f.shops.length > 8 && ` 외 ${f.shops.length - 8}곳`} <Source href={f.source}>GenRank 답 보기</Source></p>)}
          <Send label="친구 동네는 몇 곳인지 물어보기" text={`AI한테 맛집 물어보면 ${un(on)} ${n}곳이래. 너희 동네는 몇 곳이야?`} path="/map" />
        </>}
      </div>
    </>
  );
}
