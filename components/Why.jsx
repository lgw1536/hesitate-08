import Source from './Source.jsx';
import { WORRIES, worries } from '../lib/worry.js';
import { un } from '../lib/korean.js';

// 정한 음식 앞에서 무엇이 걸렸는지 묻는다. 누르면 AI의 답 가운데 몇 개가 그것을 말했는지 보여 주고, 아래의 찾을 말과 물어볼 말이 바뀐다.
export default function Why({ foods, food, doubt, why, tell }) {
  const { answers, delivery, list } = worries(foods), w = list.find(x => x.key === why);
  return (
    <div className="why">
      <h2>{doubt ? '뭐가 걸려서 별로라고 했어요?' : '걸리는 게 하나 있다면요?'}</h2>
      <div className="chips">{WORRIES.map(x => <button key={x.key} aria-pressed={why === x.key} onClick={() => tell(x.key)}>{x.name}</button>)}</div>
      <div role="status">{w && <p>
        <b>이번 주 AI의 답 {answers}개 중 {w.told}은 {w.count ? `${w.count}개뿐이에요.` : '하나도 없어요.'}</b>
        {w.only ? ` 모두 ${w.only} 가게를 물었을 때예요.` : w.count > 0 && ` ${un(food.name)} ${food.ais.length}개 중 ${food.said[w.key]}개예요.`}
        {w.key === 'fee' && !w.count && delivery > 0 && ` 배달 이야기를 꺼낸 답 ${delivery}개도 배달비는 빼놓았어요.`}
        {w.tip && ` ${w.tip}`} <Source href={food.source}>GenRank {food.name} 질문</Source>
      </p>}</div>
    </div>
  );
}
