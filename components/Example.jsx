import Bars from './Bars.jsx';
import { AiToo } from './Versus.jsx';

// 만든 사람이 2026년 12월 24일에 휴대폰으로 고른 실제 기록 가운데 다섯 장(시연 영상과 같다). 횟수는 GenRank 자료에서 읽는다.
const REAL = [['족발', 2900, true], ['라멘', 2800, false], ['파스타', 900, false], ['돈가스', 800, true], ['햄버거', 300, true]];

export default function Example({ foods }) {
  return (
    <div className="demo">
      <h2>별로라면서 2.8초 망설였다</h2>
      <p>만든 사람이 직접 고른 기록이에요. 라멘을 별로라고 눌렀지만, 한 번 더 물으니 좋다고 바꿨어요.</p>
      <Bars rows={REAL.map(([n, t, like]) => ({ n, t, like }))} hit="라멘" />
      <AiToo foods={foods} name="라멘" mine />
      <p>위는 내 손가락이 멈춘 시간, 아래 네모는 AI에게 같은 음식의 가게를 한 번씩 물은 기록이에요. 채운 네모가 적을수록 AI도 망설인 거예요.</p>
    </div>
  );
}
