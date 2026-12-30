import Bars from './Bars.jsx';
import Source from './Source.jsx';
import { AiToo } from './Versus.jsx';
import { alike } from '../lib/deck.js';
import { sec } from '../lib/korean.js';
import { nearby } from '../lib/share.js';

// 만든 사람이 2026년 12월 24일에 휴대폰으로 고른 실제 기록 가운데 다섯 장(시연 영상과 같다). 횟수는 GenRank 자료에서 읽는다.
const REAL = [['족발', 2900, true], ['라멘', 2800, false], ['파스타', 900, false], ['돈가스', 800, true], ['햄버거', 300, true]];

export default function Example({ foods }) {
  const rows = REAL.map(([n, t, like]) => ({ n, t, like })), [alone] = alike(foods, rows).me; // AI는 바로 골랐는데 만든 사람만 망설인 음식
  return (
    <div className="demo">
      <h2>별로라면서 2.8초 망설였어요</h2>
      <p>만든 사람이 직접 고른 기록이에요. 라멘을 별로라고 눌렀지만, 한 번 더 물으니 좋다고 했어요.</p>
      <Bars rows={rows} hit="라멘" />
      <p><b>좋다고 한 것만 보는 앱이라면</b> 햄버거, 돈가스, 족발 중에서 골랐을 거예요. 이 앱은 별로라고 한 라멘을 찾아냈어요.</p>
      <AiToo foods={foods} name="라멘" mine />
      <p>네모 하나가 AI에게 라멘 가게를 한 번 물은 거예요. 채운 네모가 적을수록 AI도 망설인 거예요.{alone && <> <b>AI가 바로 고른 {alone.n} 앞에서는 만든 사람만 {sec(alone.t)} 멈췄어요.</b> <Source href={alone.food.source}>GenRank {alone.n} 질문</Source></>}</p>
      <p>라멘으로 정하면 뭐가 걸렸는지 물어요. 배달비를 누르면 포장되는 곳을 찾아요.</p>
      <ul className="chips"><li><a href={nearby('라멘')} target="_blank" rel="noopener">근처 라멘 찾기</a></li><li><a href="/?shop=ramen">라멘 가게도 골라 보기</a></li></ul>
    </div>
  );
}
