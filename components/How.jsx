import Pen, { Holes } from './Pen.jsx';
import Source from './Source.jsx';
import { sec } from '../lib/korean.js';
import reask from '../data/reask.json' with { type: 'json' };

// 한 번 더 묻는 까닭과 망설임을 재는 방법(lib/hesitation.js). 첫 화면과 친구가 여는 화면(/ask)에 함께 쓴다.
// 숫자는 사람이 간식을 두 번씩 고른 공개 실험 자료에 이 앱의 기준을 대서 센 것이다(scripts/reask.mjs가 data/reask.json에 적는다).
const DATA = 'https://github.com/BDMLab/Folke_De_Martino_NHB_2016_Github'; // Explicit representation of confidence informs future value-based decisions
const { people, more, slow, quick } = reask, share = x => x.changed / x.n;

export default function How() {
  return (
    <section className="about" id="how">
      <h2>손이 멈춘 답은 세 배 더&nbsp;바뀌어요</h2>
      <p>먹고 싶은데 배달비가 걸리면, 별로라고 누르면서도 손이 멈춰요. 네 시간 굶은 사람들이 간식을 두 번씩 고른 실험 자료를 이 앱의 기준으로 세어 보니, {people}명 중 {more}명이 손이 멈춘 답을 더 자주 바꿨어요. <Source href={DATA}>Folke 외, 2016년 실험 자료</Source></p>
      <div className="paper">
        <Holes />
        <div className="trace">
          <p className="who"><b>사람의 손</b><br />멈춘 시간</p><i /><p className="who ai"><b>사람의 답</b><br />다시 물었을 때</p>
          {[['망설임', slow], ['바로', quick]].map(([name, x]) => (
            <div className={'beat' + (x === slow ? ' hit' : '')} key={name}>
              <Pen side="me" v={Math.round(44 * x.t / slow.t)} text={[sec(x.t)]} />
              <strong>{name}</strong>
              <Pen side="ai" v={Math.round(44 * share(x) / share(slow))} text={[`${Math.round(1 / share(x))}번에 1번`, '바뀜']} />
            </div>
          ))}
        </div>
      </div>
      <ol className="steps">
        <li>글자를 읽고 누르는 데 걸린 시간은 빼요.</li>
        <li>평소보다 1.5배 넘게 걸렸으면 손이 멈춘 거예요.</li>
        <li>별로라면서 멈춘 음식은 한 번 더 물어요. 답을 바꾸거나 또 멈추면, 끌리는 음식이에요.</li>
      </ol>
      <h3>고르는 동안 글자 하나만 보이는 까닭</h3>
      <p>눈이 다른 데로 가면 그 시간까지 망설임으로 재게 돼요. 그래서 음식 이름 하나와 두 칸만 두고, 바늘은 이미 망설였다고 본 뒤에만 떨려요.</p>
    </section>
  );
}
