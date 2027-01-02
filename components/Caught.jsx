import Pen, { Holes } from './Pen.jsx';
import Source from './Source.jsx';
import { twoFaced, wobble } from '../lib/deck.js';
import { i as iga, un, weekText, yeyo } from '../lib/korean.js';

const times = (f, n) => `${f.trials}번 ${n === f.trials ? '모두' : `중 ${n}번`}`;

// 이 서비스에서만 볼 수 있는 자료: AI도 탐지기에 앉혀, 한 말(답 원문)과 여러 번 물은 답(횟수)이 맞는지 견준다(lib/deck.js의 twoFaced).
// 횟수는 모두 그 횟수가 나온 GenRank 질문으로 가는 링크다.
export default function Caught({ foods }) {
  const { caught, loose, rest } = twoFaced(foods), [f] = caught, top = f?.shops[0];
  const same = new Set(foods.map(x => x.trials)).size === 1, answers = loose.reduce((n, x) => n + x.ais.length, 0), told = loose.reduce((n, x) => n + x.says, 0);
  // 취향마다 다르다고 말한 AI 가운데, 그래 놓고 바로 그 가게를 맨 먼저 댄 AI의 말을 옮긴다. 여럿이면 가장 짧은 말
  const short = xs => xs.sort((a, b) => a.says.length - b.says.length)[0], said = f && f.ais.filter(a => a.says), quote = f && (short(said.filter(a => a.first === top.name)) || short(said));
  return (
    <>
      <h2>{f ? `‘취향마다 다르다’\u2060더니 ${times(f, top.count)} ${top.name}` : 'AI는 말한 만큼만 망설일까요?'}</h2>
      {f
        ? <p>AI도 탐지기에 앉혔어요. &ldquo;{f.question}&rdquo;라고 물으면 AI {f.ais.length}개 중 {f.says}개가 맛은 취향마다 다르다고 해요. {top.count === f.trials ? <>그런데 {f.trials}번 물어도 <b>{un(top.name)} 한 번도 빠지지 않았어요.</b></> : <>그런데 <b>{times(f, top.count)} {iga(top.name)}</b> 나왔어요.</>} <Source href={f.source}>GenRank {f.name} 질문, {weekText(f.week)}</Source></p>
        : <p>AI도 탐지기에 앉혔어요. 이번 주에는 답이 늘 비슷한 음식에서 맛이 취향마다 다르다고 말한 AI가 없었어요.</p>}
      {f && <blockquote>&ldquo;{quote.says}&rdquo;<br /><small>{quote.name}의 답.{quote.first === top.name && ` 이렇게 말하고 맨 먼저 댄 곳이 ${yeyo(top.name)}.`}</small></blockquote>}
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
      {loose.length > 0 && <p>거꾸로 답이 자꾸 바뀌는 음식 {loose.length}가지에서는{loose.every(x => /추천/.test(x.question)) && ' 추천해 달라고 물었을 때'} 그렇게 말해 준 답이 {answers}개 중 {told ? `${told}개뿐이에요.` : '하나도 없어요.'}</p>}
      <p><b>그래서 이 앱은 사람도 AI도 말만 듣지 않아요.</b> 사람은 멈춘 손을 보고, AI는 여러 번 물은 답을 봐요. 답이 자꾸 바뀌는 음식으로 정하면 AI가 댄 가게보다 근처 지도를 먼저 열어 드려요.</p>
      <p className="srcs">{rest.map((x, k) => <span key={x.slug}>{k > 0 && ', '}<a href={x.source} target="_blank" rel="noopener">{x.name} {times(x, x.shops[0].count)}</a></span>)}: 그런 말도 없었고 답도 덜 바뀌었어요.</p>
    </>
  );
}
