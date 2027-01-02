import Pen, { Holes } from './Pen.jsx';
import Source from './Source.jsx';
import { hasty, times, twoFaced, wobble } from '../lib/deck.js';
import { i as iga, un, weekText, yeyo } from '../lib/korean.js';
import { palate } from '../lib/palate.js';

// 사람은 먹고 싶은 것을 별로라고 숨기는데(components/How.jsx), AI는 먹어 본 적 없는 맛을 자기 입맛이라고 한다. 답 원문에서 그런 말을 찾아 세고 그대로 옮긴다(lib/palate.js).
// 그리고 맛은 취향마다 다르다는 말과, 같은 질문을 여러 번 물은 답을 견준다(lib/deck.js의 twoFaced, hasty). 횟수는 모두 그 횟수가 나온 GenRank 질문으로 가는 링크다.
export default function Caught({ foods }) {
  const { caught, loose, rest } = twoFaced(foods), [f] = caught, top = f?.shops[0], early = f ? hasty(f) : 0, asked = f ? f.ais.filter(a => a.asks).length : 0;
  const { food, weeks, answers, votes, shop, same: agreed, ais } = palate(foods), liar = votes.length > 0;
  const same = new Set(foods.map(x => x.trials)).size === 1, looseAnswers = loose.reduce((n, x) => n + x.ais.length, 0), told = loose.reduce((n, x) => n + x.says, 0);
  const few = told * 4 < looseAnswers, apart = f || (loose.length > 0 && few); // 답이 자꾸 바뀌는데도 그렇다고 말해 준 답이 넷 중 하나가 안 될 때
  return (
    <>
      <h2>{liar ? 'AI는 없는 입맛을 지어내요' : apart ? 'AI는 말과 답이 따로\u00a0놀아요' : 'AI는 말한 만큼만 망설일까요?'}</h2>
      {liar && <>
        <p>사람은 입맛을 숨기는데, AI는 거꾸로예요. &ldquo;{food.question}&rdquo;라고 {weeks.length}주 동안 물은 답 {answers}개 중 <b>{votes.length}개가 먹어 본 적도 없으면서 자기 입맛을 말했어요.</b> {agreed === votes.length ? '모두' : `그중 ${agreed}개는`} {yeyo(shop)}. <Source href={food.source}>GenRank {food.name} 질문, {weekText(weeks[0].week)}부터 {weeks.length}주</Source></p>
        {ais.slice(0, 2).map(a => <blockquote key={a.ai}>&ldquo;{a.own}&rdquo;<br /><small>{a.ai}, {weeks.length}주 중 {a.times}주</small></blockquote>)}
      </>}
      {f
        ? <p>{liar && food === f ? `맛은 취향마다 다르다고 말한 AI도 이번 주 ${f.ais.length}개 중 ${f.says}개예요.` : <>{!liar && '사람은 손이 멈추면 답도 바뀌는데, AI는 달랐어요. '}&ldquo;{f.question}&rdquo;라고 물으면 AI {f.ais.length}개 중 {f.says}개가 맛은 취향마다 다르다고 해요.</>} 그런데 {!asked ? <><b>가게를 대기 전에 내 취향을 물은 AI는 하나도 없어요.</b> </> : early > 0 && <><b>{early}개는 내 취향을 묻기도 전에 가게부터 댔어요.</b> </>}{top.count === f.trials ? `${f.trials}번 물어도 ${un(top.name)} 한 번도 빠지지 않았어요.` : `${times(f)} ${iga(top.name)} 나왔어요.`}{!(liar && food === f) && <> <Source href={f.source}>GenRank {f.name} 질문, {weekText(f.week)}</Source></>}</p>
        : <p>AI도 탐지기에 앉혀 봤어요. 이번 주에는 답이 늘 비슷한 음식에서 맛이 취향마다 다르다고 말한 AI가 없었어요.</p>}
      <div className="paper">
        <Holes />
        <div className="trace">
          <p className="who"><b>AI의 말</b><br />취향마다 다르다</p><i /><p className="who ai"><b>AI의 답</b><br />{same ? `${foods[0].trials}번` : '여러 번'} 물었을 때</p>
          {[...caught, ...loose].map(x => {
            const { name, count } = x.shops[0], firm = caught.includes(x);
            return (
              <div className={'beat' + (firm ? ' hit' : '')} key={x.slug}>
                <Pen side="me" v={Math.round(62 * x.says / x.ais.length)} text={x.says ? [`${x.ais.length}개 중 ${x.says}개`] : null} href={x.source} say={x.says ? `${x.name} 답 ${x.ais.length}개 중 ${x.says}개가 취향마다 다르다고 말함` : '그렇게 말한 답 없음'} />
                <strong>{x.name}</strong>
                <Pen side="ai" v={Math.round(62 * wobble(x))} text={firm ? [same ? `${count}번${count === x.trials ? ' 모두' : ''}` : `${count}/${x.trials}번`, name] : [same ? `${count}번만` : `${count}/${x.trials}번`, '같은 답']} href={x.source} say={`${x.trials}번 중 ${count}번 ${name}`} />
              </div>
            );
          })}
        </div>
      </div>
      {loose.length > 0 && <p>답이 자꾸 바뀌는 음식 {loose.length}가지에서는{loose.every(x => /추천/.test(x.question)) && ' 추천해 달라고 물었을 때'} 취향마다 다르다고 말해 준 답이 {looseAnswers}개 중 {told ? `${told}개${few ? '뿐이에요' : '예요'}.` : <b>하나도 없어요.</b>}</p>}
      <p><b>이 앱은 순서가 반대예요.</b> 가게를 대기 전에 내 손이 어디서 멈추는지부터 봐요. 답이 자꾸 바뀌는 음식으로 정하면 AI가 댄 가게보다 근처 지도를 먼저 열어 드려요.</p>
      <p className="srcs">{rest.map((x, k) => <span key={x.slug}>{k > 0 && ', '}<a href={x.source} target="_blank" rel="noopener">{x.name} {times(x)}</a></span>)}: 그런 말도 없었고 답도 덜 바뀌었어요.</p>
    </>
  );
}
