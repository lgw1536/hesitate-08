import Source from './Source.jsx';
import { Record } from './Versus.jsx';
import { judge } from '../lib/hesitation.js';
import { weekText } from '../lib/korean.js';
import { nearby } from '../lib/share.js';

// 만든 사람이 2026년 12월 24일에 휴대폰으로 답한 실제 기록 가운데 다섯 개(시연 영상과 같다). AI의 바늘과 횟수, 가게 이름은 모두 GenRank 자료에서 읽는다.
const REAL = [['족발', 2900, true], ['라멘', 2800, false], ['파스타', 900, false], ['돈가스', 800, true], ['햄버거', 300, true]];

export default function Example({ foods }) {
  const cards = REAL.map(([n, t, like]) => ({ n, t, like })), ramen = foods.find(f => f.name === '라멘'), top = ramen.shops[0];
  return (
    <div className="demo">
      <h2>별로라면서 2.8초 망설였어요</h2>
      <p>만든 사람이 직접 답한 기록이에요. 라멘을 별로라고 눌렀지만, 한 번 더 물으니 좋다고 했어요.</p>
      <Record {...{ foods, cards }} hit="라멘" slow={judge(cards).line} />
      <p><b>좋다고 한 것만 보는 앱이라면</b> 햄버거, 돈가스, 족발 중에서 골랐을 거예요. 이 앱은 별로라고 한 라멘을 찾아냈어요.</p>
      <p><b>그다음은 AI의 답을 보고 정해요.</b> 라멘 가게를 AI에게 {ramen.trials}번 물었는데 가장 많이 나온 {top.name}도 {top.count}번이에요. AI도 못 고르는 음식이라서 근처 지도를 먼저 열고, 배달비가 걸렸다고 누르면 포장되는 곳을 찾아요. <Source href={ramen.source}>GenRank 라멘 질문, {weekText(ramen.week)}</Source></p>
      <ul className="chips"><li><a href={nearby('라멘')} target="_blank" rel="noopener">근처 라멘 찾기</a></li><li><a href="/?shop=ramen">라멘 가게도 골라 보기</a></li></ul>
    </div>
  );
}
