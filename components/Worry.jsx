import Source, { Sources } from './Source.jsx';
import { worries } from '../lib/worry.js';
import { eul, weekText } from '../lib/korean.js';

// 견주어 보는 조사: 서울소비자공익네트워크, 2026년 12월 14~18일, 최근 3개월 안에 배달을 시킨 만 19~59세 1,000명(엠브레인, 온라인)
const SURVEY = { cut: 66.8, text: '서울소비자공익네트워크 조사, 2026년 12월, 1,000명', url: 'https://www.segye.com/newsView/20261221505492' };

// 이 서비스에서만 볼 수 있는 자료: 사람은 배달비 앞에서 멈추는데, AI의 답은 그것을 몇 번이나 말했는지(lib/worry.js).
export default function Worry({ foods }) {
  const { answers, delivery, silent, list } = worries(foods), fee = list.find(w => w.key === 'fee');
  return (
    <>
      <h2>{fee.count ? `배달비를 말한 AI의\u00a0답, ${answers}개\u00a0중 ${fee.count}개` : 'AI는 배달비를 한\u00a0번도 말하지\u00a0않았어요'}</h2>
      <p>{weekText(foods[0].week)}에 음식 {foods.length}가지의 가게를 물은 AI의 답 {answers}개를 모두 읽었어요. 네모 하나가 답 하나이고, <b>배달비나 최소 주문을 말한 답만 채웠어요.</b>{fee.count === 0 && ' 모두 비어 있어요.'}</p>
      <p className="cells" role="img" aria-label={`AI의 답 ${answers}개 중 배달비나 최소 주문을 말한 답 ${fee.count}개`}>{Array.from({ length: answers }, (_, k) => <i key={k} className={k < fee.count ? 'on' : ''} />)}</p>
      {fee.count === 0 && delivery > 0 && <p>배달 이야기를 꺼낸 답 {delivery}개도 배달비는 빼놓았어요.{silent.length > 0 && <> {eul(silent.map(f => f.name).join(', '))} 물은 답 {silent.reduce((n, f) => n + f.ais.length, 0)}개에는 <b>값도 적혀 있지 않았어요.</b></>}</p>}
      <p>사람은 배달비 앞에서 멈춰요. 무료 배달이 사라지고 시킬 때마다 3,000원쯤 내야 하면 <b>{SURVEY.cut}%가 주문을 절반 이하로</b> 줄이겠다고 했어요. <Source href={SURVEY.url}>{SURVEY.text}</Source></p>
      <p>따로 묻지 않으면 AI는 먼저 알려 주지 않아요. 그래서 메뉴를 정하면 뭐가 걸렸는지 이 앱이 먼저 물어요. <b>배달비를 누르면 포장되는 곳을 찾고,</b> AI에게 제대로 물어볼 말도 만들어 드려요.</p>
      <h3>AI가 잘 말하지 않는 다른 것들</h3>
      <ul className="rows">{list.filter(w => w !== fee).map(w => (
        <li className="row" key={w.key}><b>{w.name}</b><div className="track"><i style={{ width: `${Math.round(100 * w.count / answers)}%` }} /><span>{answers}개 중 {w.count}개{w.only && <>, 모두 <a href={foods.find(f => f.name === w.only).source} target="_blank" rel="noopener">{w.only}</a></>}</span></div></li>
      ))}</ul>
      <Sources label="읽은 GenRank 질문:" foods={foods} />
    </>
  );
}
