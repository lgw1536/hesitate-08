'use client';
import { useMemo } from 'react';
import { judge, together } from '../lib/hesitation.js';
import { steadier } from '../lib/summarize.js';
import { ro, un, eul, i as iga, yeyo, sec } from '../lib/korean.js';
import Held from './Held.jsx';
import Share, { CopyAsk, CopyName, Reply } from './Share.jsx';
import Why from './Why.jsx';
import { AiPick, AiToo, TieBreak, Record, WithAi, ShopVsAi, FarFromMe } from './Versus.jsx';
import { nearby } from '../lib/share.js';
import { WORRIES } from '../lib/worry.js';

const took = t => (t < 50 ? '망설임 없이 눌렀어요.' : `${sec(t)} 걸렸어요.`);

// food: 가게를 고른 결과면 그 음식, friend: 같은 음식에 먼저 답한 친구, reply: 친구에게 답을 보내러 왔다.
// why: 정한 음식 앞에서 걸렸다고 누른 것(lib/worry.js), tell: 그것을 고르기
export default function Result({ foods, names, res, pick, choose, why, tell, topRef, food, friend, reply, again, home, shop }) {
  const r = useMemo(() => judge(res), [res]);
  const both = useMemo(() => friend && together(res, friend), [res, friend]);
  const answering = reply && !food, chosen = !food && foods.find(f => f.name === pick);
  const { regret: x, sure: y, second: z } = r;
  const more = r.caught.filter(q => q.n !== both?.n && (both || q !== x)); // 별로라고 했지만 끌린 것이 더 있으면 함께 고를 수 있게 한다
  const rest = [...more, ...r.likes.filter(q => ![both?.n, x?.n, y?.n, both || x ? null : z?.n].includes(q.n)).sort((a, b) => (b === r.unsure) - (a === r.unsure))]; // 멈칫한 것을 앞에
  const tie = !both && !x && r.close ? steadier([y.n, z.n], { foods, food }) : null; // 손가락으로 못 가리면 AI가 덜 흔들린 쪽
  const [first, next] = tie && tie === z.n ? [z, y] : [y, z];
  const go = answering ? '답할래요' : '정할래요';
  const cards = res.map(q => r.all.find(a => a.n === q.n)); // 누른 차례대로
  const title = text => <h1 ref={topRef} tabIndex={-1}>{text}</h1>;
  const ai = (n, mine) => <AiToo {...{ foods, food, mine }} name={n} />; // 내 망설임 바로 아래에 놓는 AI의 망설임
  const button = (n, text, main) => <button className={'btn' + (main ? ' main' : '')} onClick={() => choose(n)}>{text}</button>;

  let head;
  if (pick) {
    const plan = chosen && !answering, find = WORRIES.find(w => plan && w.key === why)?.find(pick) || pick; // 배달비가 걸렸으면 '라멘 포장'으로 찾는다
    const shops = chosen && !chosen.local, first = !answering && (!shops || !!why); // 걸린 것을 눌렀거나 동네에서 먹는 음식이면 지도를 맨 앞에 둔다
    const map = <a className={'btn' + (first ? ' main' : '')} href={nearby(find)} target="_blank" rel="noopener">{food ? `${pick} 지도에서 찾기` : `근처 ${find} 찾기`}</a>;
    head = <>
      {title(`${answering ? '내 답은' : '오늘은'} ${pick}`)}
      {plan && <Why {...{ foods, why, tell }} food={chosen} doubt={!res.find(q => q.n === pick).like} />}
      <div className="stack">
        {answering && <Reply {...{ pick, res, names }} />}
        {first && map}
        {plan && why && <CopyAsk key={why} food={pick} why={why} />}
        {shops && <button className={'btn' + (answering || first ? '' : ' main')} onClick={() => shop(chosen)}>{chosen.name} 가게도 골라 보기</button>}
        {!first && map}
        {food && <CopyName name={pick} />}
      </div>
      {plan && chosen.places && <FarFromMe food={chosen} go={() => shop(chosen)} />}
      <div className="stack"><Share {...{ pick, res, names, foods, food, friend, cards, slow: r.line, hit: x?.n, reply: answering }} /></div>
    </>;
  }
  else if (both) head = <>
    {title(`둘 다 ${both.n}`)}
    <p>{both.both ? both.friend.t + both.mine.t < 100 ? '둘 다 보자마자 좋다고 눌렀어요.' : `둘 다 좋다고 했어요. 친구는 ${both.friend.t < 50 ? '바로 눌렀고' : `${sec(both.friend.t)} 망설였고`}, 나는 ${both.mine.t < 50 ? '바로 눌렀어요' : `${sec(both.mine.t)} 망설였어요`}.` : <>{both.mine.like ? '친구' : '나'}는 별로라고 했지만 <b>{sec((both.mine.like ? both.friend : both.mine).t)}</b> 망설였어요. 사실 싫지 않은 거예요.</>}</p>
    {ai(both.n)}
    <div className="stack">{button(both.n, `같이 ${ro(both.n)} 갈래요`, true)}{y && y.n !== both.n && button(y.n, `나는 ${iga(y.n)} 더 끌려요`)}</div>
  </>;
  else if (x) head = <>
    {title(`사실 ${x.n}, 끌리죠?`)}
    <Held t={x.t} />
    <p>별로라고 했지만 <b>{sec(x.t)}</b> 망설였어요. {x.again.like ? '다시 물으니 좋다고 했어요.' : `다시 물어도 ${sec(x.again.t)} 망설였어요.`}{y && ` 가장 빨리 좋다고 한 건 ${yeyo(y.n)}. ${took(y.t)}`}</p>
    {ai(x.n, true)}
    <div className="stack">{button(x.n, `들켰네요. ${ro(x.n)} ${go}`, true)}{y && button(y.n, `아니에요. ${ro(y.n)} ${go}`)}</div>
  </>;
  else if (y) head = <>
    {title(r.close ? `${y.n} 아니면 ${z.n}` : z ? `${y.n}, 가장 빨랐어요` : `오늘은 ${y.n}뿐이네요`)}
    <p>{r.close ? <>둘 다 거의 같은 빠르기로 좋다고 했어요. {tie ? <>손가락으로는 못 가려서, AI가 {food ? '더 자주 말한' : '덜 망설인'} <b>{eul(tie)}</b> 위에 놓았어요.</> : '어느 쪽이 더 끌리는지는 직접 골라 주세요.'}</> : !z ? `좋다고 누른 ${food ? '가게가' : '음식이'} 하나예요.` : <>가장 빨리 좋다고 누른 {food ? '가게예요' : '음식이에요'}. 다음은 {yeyo(z.n)}. <b>{sec(z.t - y.t)}</b> 더 걸렸어요.</>}</p>
    {tie ? <TieBreak {...{ foods, food }} names={[first.n, next.n]} /> : !r.close && ai(y.n)}
    <div className="stack">{button(first.n, `${ro(first.n)} ${go}`, true)}{next && button(next.n, `${ro(next.n)} ${go}`)}</div>
  </>;
  else if (r.all.every(q => q.away)) head = <>{title('잠깐 자리를 비웠나요?')}<p>8초를 넘긴 답은 빼는데, 이번에는 모두 넘겨서 결과를 내지 못했어요. 다시 해 보세요.</p></>;
  else head = <>{title('지금은 다\u00a0별로네요')}<p>망설인 것도 없었어요. 다시 하면 다른 음식이 나와요.</p></>;

  return (
    <>
      {head}
      {!pick && friend && !both && <p>친구와 겹치는 음식은 없었어요. 이번에는 각자 먹는 게 좋겠어요.</p>}
      {!pick && r.cleared && <p><b>{un(r.cleared.n)}</b> 처음에 {sec(r.cleared.t)} 걸렸지만, 다시 물으니 바로 별로라고 했어요. 끌린 게 아니었네요.</p>}
      {!pick && !x && !both && r.unsure && <><h2 className="stop">{r.unsure.n} 앞에서 멈칫했어요</h2><Held t={r.unsure.t} /></>}
      {!pick && r.unsure && <p><b>{un(r.unsure.n)}</b> 좋다고 하면서도 {sec(r.unsure.t)} 멈췄어요. 가격이나 배달이 걸렸다면, 진짜 먹고 싶은 건 이쪽일 수도 있어요.</p>}
      {!pick && more.map(q => <p key={q.n}><b>{q.n}</b>도 별로라고 했지만 {sec(q.t)} 망설였어요. {q.again.like ? '다시 물으니 좋다고 했어요.' : '다시 물어도 망설였어요.'}</p>)}
      {!pick && rest.length > 0 && <div><h2 className="sub">끌린 다른 {food ? '가게' : '음식'}</h2><div className="chips">{rest.map(q => <button className="chip" key={q.n} onClick={() => choose(q.n)}>{q.n}</button>)}</div></div>}
      {!pick && (food
        ? <><h2 className="stop">{food.name} 가게 앞에서 나와 AI</h2><Record {...{ foods, food, cards }} hit={x?.n} slow={r.line} /></>
        : <><WithAi {...{ foods, friend, cards }} hit={(both || x)?.n} slow={r.line} /><AiPick {...{ foods, cards, go, choose }} hit={(x || y)?.n} /></>)}
      {food && <ShopVsAi food={food} name={pick || (x || first || r.all[0]).n} />}
      {pick && !answering && <p>내일 다시 오면 잘 골랐는지 물어볼게요.</p>}
      <div className="stack"><button className="btn" onClick={again}>{food ? '음식부터 다시 하기' : friend ? '같은 음식으로 다시 하기' : '다른 음식으로 다시 하기'}</button><button className="btn plain" onClick={home}>처음으로</button></div>
      {!pick && <p><small>재미로 보는 결과예요. 읽고 누르는 데 걸리는 시간은 가장 빨리 누른 것으로 재서 뺐고, 별로라면서 오래 걸린 것은 한 번 더 물었어요.</small></p>}
    </>
  );
}
