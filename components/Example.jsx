import Bars from './Bars.jsx';
import Source from './Source.jsx';

// 만든 사람이 2026년 12월 24일에 휴대폰으로 고른 실제 기록 가운데 다섯 장(시연 영상과 같다). 횟수는 GenRank 자료에서 읽는다.
const REAL = [['족발', 2900, true], ['라멘', 2800, false], ['파스타', 900, false], ['돈가스', 800, true], ['햄버거', 300, true]];

export default function Example({ foods }) {
  const f = foods.find(x => x.slug === 'ramen');
  return (
    <div className="demo">
      <h2>별로라면서 2.8초 망설였다</h2>
      <p>만든 사람이 직접 고른 기록이에요. 라멘을 별로라고 눌렀지만, 한 번 더 물으니 좋다고 바꿨어요.</p>
      <Bars rows={REAL.map(([n, t, like]) => ({ n, t, like }))} hit="라멘" />
      {f && <p>AI도 라멘 앞에서 망설였어요. 가게를 {f.trials}번 물었는데 가장 많이 나온 {f.shops[0].name}도 {f.shops[0].count}번이에요. <Source href={f.source}>GenRank 질문 보기</Source></p>}
    </div>
  );
}
