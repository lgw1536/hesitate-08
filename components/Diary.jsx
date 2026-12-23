'use client';
import { un, eul, yeyo, sec } from '../lib/korean.js';
import { daysAgo, toAsk, recent } from '../lib/diary.js';

const ago = at => { const d = daysAgo(at); return d <= 0 ? '아까' : d === 1 ? '어제' : `${d}일 전에`; };

export default function Diary({ log, names, week, rate, wipe }) {
  const ask = toAsk(log), skip = recent(log, names), done = log.filter(x => x.ok !== undefined && !x.same), good = done.filter(x => x.ok).length;
  const count = {};
  for (const x of log) if (!x.like) count[x.n] = (count[x.n] || 0) + 1;
  const [name, n] = Object.entries(count).sort((a, b) => b[1] - a[1])[0] || [];
  if (!log.length && !week) return null;
  return (
    <div className="diary">
      {ask && <div className="ask">
        <h3>{ago(ask.at)} 고른 {ask.n}, 잘 골랐나요?</h3>
        <div className="two"><button className="btn" onClick={() => rate(ask.at, true)}>잘 골랐어요</button><button className="btn" onClick={() => rate(ask.at, false)}>다른 걸 먹을걸</button></div>
      </div>}
      {!ask && done.length > 0 && <p>손가락 말을 듣고 <b>{done.length}번 중 {good}번</b> 잘 골랐어요.</p>}
      {skip.length > 0 && <p>{un(skip.join(', '))} 최근에 골라서 오늘 카드에서 뺐어요.</p>}
      {week && <p>지난번에 온 뒤로 AI의 답이 새로 나왔어요. 이번 주에 AI가 가장 못 고른 음식은 <a href={`/food/${week.slug}`}>{week.name}</a>{yeyo(week.name).slice(week.name.length)}.</p>}
      {log.length > 0 && <>
        <h3>내 망설임 기록</h3>
        {n > 1 && <p>별로라고 해 놓고 {eul(name)} {n}번 골랐어요.</p>}
        <div className="rows">{log.slice(-3).reverse().map((x, k) => <div className="row" key={k}><b>{x.n}</b><div className="track"><span>{x.d}, {sec(x.t)} 망설이고 {x.like ? '좋아' : '별로'}{x.ok === undefined ? '' : x.ok ? ', 잘 고름' : ', 아쉬움'}</span></div></div>)}</div>
        <button className="btn plain" onClick={wipe}>기록 지우기</button>
      </>}
    </div>
  );
}
