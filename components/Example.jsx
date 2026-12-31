import Source from './Source.jsx';
import { Record } from './Versus.jsx';
import { aiPick, alike } from '../lib/deck.js';
import { judge } from '../lib/hesitation.js';
import { i as iga, ro, sec, weekText } from '../lib/korean.js';
import { nearby } from '../lib/share.js';

// 만든 사람이 2026년 12월 24일에 휴대폰으로 답한 실제 기록 가운데 다섯 개(시연 영상과 같다). AI의 바늘과 횟수, 가게 이름은 모두 GenRank 자료에서 읽는다.
const REAL = [['족발', 2900, true], ['라멘', 2800, false], ['파스타', 900, false], ['돈가스', 800, true], ['햄버거', 300, true]];

export default function Example({ foods }) {
  const cards = REAL.map(([n, t, like]) => ({ n, t, like })), [alone] = alike(foods, cards).me; // AI는 바로 골랐는데 만든 사람만 망설인 음식
  const ramen = foods.find(f => f.name === '라멘'), sure = aiPick(foods, cards);
  return (
    <div className="demo">
      <h2>별로라면서 2.8초 망설였어요</h2>
      <p>만든 사람이 직접 답한 기록이에요. 라멘을 별로라고 눌렀지만, 한 번 더 물으니 좋다고 했어요.</p>
      <Record {...{ foods, cards }} hit="라멘" slow={judge(cards).line} />
      <p><b>오른쪽 바늘은 AI예요.</b> 라멘 가게를 {ramen.trials}번 물었는데 가장 많이 나온 {ramen.shops[0].name}도 {ramen.shops[0].count}번이라 크게 튀었어요.{alone && <> AI가 바로 고른 {alone.n} 앞에서는 만든 사람만 {sec(alone.t)} 멈췄어요.</>} <Source href={ramen.source}>GenRank 라멘 질문, {weekText(ramen.week)}</Source>{alone && <Source href={alone.food.source}>{alone.n} 질문</Source>}</p>
      <p><b>좋다고 한 것만 보는 앱이라면</b> 햄버거, 돈가스, 족발 중에서 골랐을 거예요. AI 말을 들으면 {sure.trials}번 {sure.shops[0].count === sure.trials ? '모두' : `중 ${sure.shops[0].count}번`} {iga(sure.shops[0].name)} 나온 {ro(sure.name)} 갔을 거고요. 이 앱은 별로라고 한 라멘을 찾아냈어요. <Source href={sure.source}>GenRank {sure.name} 질문</Source></p>
      <p>라멘으로 정하면 뭐가 걸렸는지 물어요. 배달비를 누르면 포장되는 곳을 찾아요.</p>
      <ul className="chips"><li><a href={nearby('라멘')} target="_blank" rel="noopener">근처 라멘 찾기</a></li><li><a href="/?shop=ramen">라멘 가게도 골라 보기</a></li></ul>
    </div>
  );
}
