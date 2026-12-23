'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { readSpeed, fastest, hesitation, travel, EARLY, judge, askAgain, shuffle, packDeck, unpackDeck, together } from '../lib/hesitation.js';
import { byHesitation, changed, topRate } from '../lib/summarize.js';
import { ro, un, eul, i as iga, yeyo, sec } from '../lib/korean.js';
import { drawCard } from '../lib/card.js';
import Bars from './Bars.jsx';
import Source from './Source.jsx';
import Held from './Held.jsx';
import Diary from './Diary.jsx';
import { recent, rate } from '../lib/diary.js';

const PRACTICE = ['주말', '과제', '용돈', '월요일 아침'];
const DECK = 8;
const KEY = 'hesitate-log', WEEK = 'hesitate-week';
const map = q => `https://map.naver.com/p/search/${encodeURIComponent(q)}`;

const readLog = () => { try { const a = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(a) ? a.filter(x => x && typeof x.n === 'string' && Number.isFinite(x.t)) : []; } catch { return []; } };
const writeLog = a => { try { localStorage.setItem(KEY, JSON.stringify(a.slice(-30))); } catch { /* 저장이 막힌 브라우저에서는 기록 없이 쓴다 */ } };

export default function Game({ foods }) {
  const names = useMemo(() => foods.map(f => f.name), [foods]);
  const [view, setView] = useState('home');      // home, play, result
  const [shopFood, setShopFood] = useState(null); // 가게를 고르는 중이면 그 음식
  const [friend, setFriend] = useState(null);     // 친구가 보낸 결과
  const [run, setRun] = useState(null);           // { queue, practice, food }
  const [res, setRes] = useState([]);
  const [pick, setPick] = useState(null);
  const [log, setLog] = useState([]);
  const [week, setWeek] = useState(null); // 지난번에 본 뒤로 새 주 자료가 나왔으면 이번 주에 가장 못 고른 음식
  const base = useRef(null);
  const top = useRef(null);

  const readUrl = useCallback(() => {
    const slug = new URLSearchParams(location.search).get('shop');
    setShopFood(foods.find(f => f.slug === slug) || null);
    setFriend(unpackDeck(location.hash.replace(/^#d=/, ''), names));
  }, [foods, names]);
  useEffect(() => {
    try {
      const now = foods[0].week, seen = localStorage.getItem(WEEK);
      if (seen && seen < now) setWeek(byHesitation(foods)[0]);
      localStorage.setItem(WEEK, now);
    } catch { /* 저장이 막힌 브라우저에서는 알리지 않는다 */ }
  }, [foods]);
  useEffect(() => { readUrl(); setLog(readLog()); addEventListener('hashchange', readUrl); return () => removeEventListener('hashchange', readUrl); }, [readUrl]);
  useEffect(() => { const back = () => setView('home'); addEventListener('popstate', back); return () => removeEventListener('popstate', back); }, []);
  useEffect(() => { if (view !== 'play') { scrollTo(0, 0); if (view === 'result') top.current?.focus({ preventScroll: true }); } }, [view, pick]);

  useEffect(() => { document.body.dataset.view = view; }, [view]);

  const start = food => {
    const queue = food ? shuffle(food.shops.map(s => s.name)) : friend ? shuffle(friend.map(x => x.n)) : shuffle(names.filter(n => !recent(readLog(), names).includes(n))).slice(0, DECK);
    setPick(null);
    if (view === 'home') history.pushState(null, '', location.href); // 뒤로 가기를 누르면 사이트를 나가지 않고 첫 화면으로 온다
    setRun({ queue, food, practice: base.current === null, id: Date.now() });
    setView('play');
  };
  const finish = (list, speed) => { base.current = speed; setRes(list); setView('result'); };
  const home = () => { history.replaceState(null, '', '/'); setShopFood(null); setFriend(null); setView('home'); };
  const choose = n => {
    const x = res.find(r => r.n === n), d = new Date();
    const next = [...readLog(), { n, like: x.like, t: x.t, at: d.getTime(), d: `${d.getMonth() + 1}월 ${d.getDate()}일` }];
    writeLog(next); setLog(next); setPick(n);
  };

  if (view === 'play') return <Play key={run.id} run={run} speed={base.current} onDone={finish} onQuit={home} />;
  if (view === 'result') return (
    <Result {...{ foods, res, pick, choose, names }} topRef={top} food={run.food} friend={run.food ? null : friend} again={() => start(run.food ? null : undefined)} home={home} shop={start} />
  );
  const diary = <Diary {...{ log, names, week }} rate={(at, ok) => { const next = rate(readLog(), at, ok); writeLog(next); setLog(next); }} wipe={() => { try { localStorage.removeItem(KEY); } catch { /* 이미 비어 있음 */ } setLog([]); }} />;
  return (
    <>
      <h1>망설임 0.8초</h1>
      {friend ? <>
        <p>친구가 음식 {friend.length}장을 먼저 골랐어요. 같은 카드를 고르면 <b>둘 다 끌리는 음식</b>을 찾아 드려요. 생각하지 말고 누르세요.</p>
        <div className="stack"><button className="btn main go" onClick={() => start()}>나도 고르기</button></div>
      </> : shopFood ? <>
        <p>AI가 많이 말한 {shopFood.name} 가게 {shopFood.shops.length}곳이 한 장씩 나와요. 생각하지 말고 누르면, 진짜 끌리는 가게를 알려 드려요.</p>
        <div className="stack"><button className="btn main go" onClick={() => start(shopFood)}>{shopFood.name} 가게 고르기</button><button className="btn plain" onClick={home}>음식부터 고를래요</button></div>
      </> : <>
        <p className="lead">기숙사 저녁 6시, 배달 앱만 10분째 넘기고 있나요?</p>
        <p>음식 8장을 보고 생각하지 말고 누르세요. 30초면 손가락이 망설인 시간으로 진짜 끌리는 메뉴를 찾아 드려요.</p>
        <div className="stack"><button className="btn main go" onClick={() => start()}>오늘 뭐 먹지? 시작하기</button></div>
        {log.length > 0 || week ? diary : <Example foods={foods} />}
      </>}
    </>
  );
}

// 만든 사람이 2026년 12월 23일에 휴대폰으로 고른 실제 기록(시연 영상과 같다). 횟수는 GenRank 자료에서 읽는다.
const REAL = [['BBQ', 2100, false], ['처갓집양념치킨', 1000, false], ['굽네치킨', 300, false], ['bhc', 0, true], ['교촌치킨', 0, true]];

function Example({ foods }) {
  const food = foods.find(f => f.slug === 'chicken'), shop = food?.shops.find(x => x.name === 'BBQ');
  return (
    <div className="demo">
      <h2>별로라면서 2.1초 망설였다</h2>
      <p>만든 사람이 저녁에 치킨 가게를 고른 실제 기록이에요. BBQ를 별로라고 했지만, 한 번 더 물으니 좋다고 바꿨어요.</p>
      <Bars rows={REAL.map(([n, t, like]) => ({ n, t, like }))} hit="BBQ" />
      {shop && <p>AI는 치킨 가게를 {food.trials}번 물었을 때 BBQ를 {shop.count}번 말했어요. <Source href={food.source}>GenRank 질문 보기</Source></p>}
    </div>
  );
}

// 카드가 화면에 그려진 순간부터 누를 때까지를 잰다. 첫 네 장은 읽는 속도를 재는 연습이고, 마지막에 의심스러운 카드를 한 번 더 묻는다.
function Play({ run, speed, onDone, onQuit }) {
  const [extra, setExtra] = useState([]); // 한 번 더 묻는 카드
  const [step, setStep] = useState(0);
  const [word, setWord] = useState(null);
  const open = useRef(false), shownAt = useRef(0), cal = useRef([]), res = useRef([]), base = useRef(speed), mouse = useRef({ moves: [], crossed: null });
  const practice = run.practice && step < PRACTICE.length;
  const at = practice ? step : step - (run.practice ? PRACTICE.length : 0);
  const second = !practice && at >= run.queue.length;
  const next = practice ? PRACTICE[at] : second ? extra[at - run.queue.length] : run.queue[at];

  useEffect(() => {
    setWord(null);
    const wait = setTimeout(() => setWord(next), practice ? 700 : at === run.queue.length || at === 0 ? 1900 : 520);
    return () => clearTimeout(wait);
  }, [step, next, practice, at, run.queue.length]);
  useEffect(() => {
    if (!word) return;
    const f = requestAnimationFrame(() => { shownAt.current = performance.now(); mouse.current = { moves: [], crossed: null }; open.current = true; });
    return () => cancelAnimationFrame(f);
  }, [word]);

  const hit = useCallback((like, e) => {
    if (!open.current) return;
    const now = e?.timeStamp > shownAt.current ? e.timeStamp : performance.now(), wait = now - shownAt.current;
    if (wait < EARLY) return;
    const t = e?.pointerType === 'mouse' ? Math.max(EARLY, wait - travel(mouse.current.moves, mouse.current.crossed)) : wait;
    open.current = false;
    if (practice) {
      cal.current.push({ n: next.length, t });
      if (cal.current.length === PRACTICE.length) base.current = readSpeed(cal.current);
    } else {
      const answer = { like, t };
      if (second) res.current = res.current.map(x => (x.n === next ? { ...x, again: answer } : x));
      else res.current.push({ n: next, ...answer });
      const now = fastest(res.current, base.current), fix = (n, a) => ({ ...a, t: hesitation(a.t, n.length, now) });
      const done = () => res.current.map(x => ({ ...fix(x.n, x), ...(x.again ? { again: fix(x.n, x.again) } : {}) }));
      let left = run.queue.length + extra.length - at - 1;
      if (!second && left === 0) {
        const more = shuffle(askAgain(done()));
        setExtra(more);
        left = more.length;
      }
      if (left === 0) {
        const end = () => onDone(done(), now);
        if (e?.type !== 'pointerdown') return end();
        // 손가락을 떼기 전에 결과로 바꾸면, 같은 터치가 결과 화면의 버튼까지 누른다. 떼고 나서 잠깐 뒤에 바꾼다.
        let once = false;
        const up = () => { if (once) return; once = true; removeEventListener('pointerup', up); removeEventListener('pointercancel', up); setTimeout(end, 120); };
        addEventListener('pointerup', up); addEventListener('pointercancel', up); setTimeout(up, 2000);
        setWord(null);
        return;
      }
    }
    setStep(step + 1);
  }, [practice, second, next, step, at, extra, run.queue, onDone]);

  useEffect(() => {
    const key = e => { if (e.repeat) return; if (e.key === 'ArrowLeft') hit(false, e); if (e.key === 'ArrowRight') hit(true, e); if (e.key === 'Escape') onQuit(); };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [hit, onQuit]);

  const answer = like => ({ onPointerDown: e => { e.preventDefault(); hit(like, e.nativeEvent); }, onClick: e => { if (!e.detail) hit(like, e.nativeEvent); }, onPointerEnter: e => { mouse.current.crossed = e.timeStamp; } });
  return (
    <div className="play" onPointerMove={e => { if (e.pointerType === 'mouse') mouse.current.moves.push(e.timeStamp); }}>
      <p className="hint">{practice ? `연습 ${at + 1}/${PRACTICE.length}. 보자마자 누르세요` : second ? `한 번 더 물을게요 ${at - run.queue.length + 1}/${extra.length}` : `${run.food ? run.food.name + ' ' : ''}${at + 1}/${run.queue.length} 생각하지 말고 누르세요`}</p>
      <button className="btn plain quit" onClick={onQuit}>그만하기</button>
      <div className="stage">{word ? <div className={'word' + (word.length > 6 ? ' long' : '')} aria-live="assertive">{word}</div> : second && at === run.queue.length ? <p className="note">확인하려고 {extra.length}장만<br />한 번 더 물을게요</p> : !practice && at === 0 ? <p className="note">{run.practice ? <>연습 끝<br /></> : ''}이제 {run.food ? `${run.food.name} 가게` : '음식'} {run.queue.length}장이에요</p> : <div className="dot" />}</div>
      <div className="ans"><button {...answer(false)}><kbd aria-hidden="true">←</kbd>별로</button><button className="yes" {...answer(true)}>좋아<kbd aria-hidden="true">→</kbd></button></div>
    </div>
  );
}

function Result({ foods, res, pick, choose, names, topRef, food, friend, again, home, shop }) {
  const r = useMemo(() => judge(res), [res]);
  const both = useMemo(() => friend && together(res, friend), [res, friend]);
  const chosen = !food && foods.find(f => f.name === pick);
  const B = ({ n, main, children }) => <button className={'btn' + (main ? ' main' : '')} onClick={() => choose(n)}>{children}</button>;
  const { regret: x, sure: y, second: z } = r;
  const rest = r.likes.filter(q => ![both?.n, x?.n, y?.n, both || x ? null : z?.n].includes(q.n)).sort((a, b) => (b === r.unsure) - (a === r.unsure)); // 멈칫한 것을 맨 앞에
  const took = t => (t < 50 ? '망설임 없이 눌렀어요.' : `${sec(t)} 걸렸어요.`);

  let head;
  if (pick) head = <>
    <h1 ref={topRef} tabIndex={-1}>오늘은 {pick}</h1>
    <div className="stack">
      {chosen && !chosen.local && <button className="btn main" onClick={() => shop(chosen)}>{chosen.name} 가게도 골라 보기</button>}
      <a className={'btn' + (chosen && !chosen.local ? '' : ' main')} href={map(pick)} target="_blank" rel="noopener">{food ? `${pick} 지도에서 찾기` : `근처 ${pick} 찾기`}</a>
      {chosen?.local && <button className="btn" onClick={() => shop(chosen)}>AI가 말한 {chosen.name} 가게로 골라 보기</button>}
      <Share {...{ pick, res, names, food, all: r.all, hit: x?.n }} />
    </div>
  </>;
  else if (both) head = <>
    <h1 ref={topRef} tabIndex={-1}>둘 다 {both.n}</h1>
    <p>{both.both ? <>둘 다 좋다고 했어요. 친구는 {sec(both.friend.t)}, 나는 {sec(both.mine.t)} 망설였어요.</> : <>{both.mine.like ? '친구' : '나'}는 별로라고 했지만 <b>{sec((both.mine.like ? both.friend : both.mine).t)}</b> 망설였어요. 사실 싫지 않은 거예요.</>}</p>
    <div className="stack"><B n={both.n} main>같이 {ro(both.n)} 갈래요</B>{y && y.n !== both.n && <B n={y.n}>나는 {iga(y.n)} 더 끌려요</B>}</div>
  </>;
  else if (x) head = <>
    <h1 ref={topRef} tabIndex={-1}>사실 {x.n}, 끌리죠?</h1>
    <Held t={x.t} />
    <p>별로라고 했지만 <b>{sec(x.t)}</b> 망설였어요. {x.again.like ? '다시 물으니 좋다고 했어요.' : `다시 물어도 ${sec(x.again.t)} 망설였어요.`}{y && ` 가장 빨리 좋다고 한 건 ${yeyo(y.n)}. ${took(y.t)}`}</p>
    <div className="stack"><B n={x.n} main>들켰네요. {ro(x.n)} 정할래요</B>{y && <B n={y.n}>아니에요. {ro(y.n)} 정할래요</B>}</div>
  </>;
  else if (y) head = <>
    <h1 ref={topRef} tabIndex={-1}>{r.close ? `${y.n} 아니면 ${z.n}` : z ? `${y.n}, 가장 빨랐어요` : `오늘은 ${y.n}뿐이네요`}</h1>
    <p>{r.close ? '둘 다 거의 같은 빠르기로 좋다고 했어요. 어느 쪽이 더 끌리는지는 직접 골라 주세요.' : !z ? `좋다고 누른 ${food ? '가게가' : '음식이'} 하나예요.` : <>가장 빨리 좋다고 누른 {food ? '가게예요' : '음식이에요'}.{z && <> 다음은 {yeyo(z.n)}. <b>{sec(z.t - y.t)}</b> 더 걸렸어요.</>}</>}</p>
    <div className="stack"><B n={y.n} main>{ro(y.n)} 정할래요</B>{z && <B n={z.n}>{ro(z.n)} 정할래요</B>}</div>
  </>;
  else if (r.all.every(q => q.away)) head = <><h1 ref={topRef} tabIndex={-1}>잠깐 자리를 비웠나요?</h1><p>8초를 넘긴 카드는 빼는데, 이번에는 모두 넘겨서 결과를 내지 못했어요. 다시 해 보세요.</p></>;
  else head = <><h1 ref={topRef} tabIndex={-1}>지금은 다 별로네요</h1><p>망설인 것도 없었어요. 다시 하면 다른 {food ? '음식이' : '카드가'} 나와요.</p></>;

  return (
    <>
      {head}
      {!pick && friend && !both && <p>친구와 겹치는 음식은 없었어요. 이번에는 각자 먹는 게 좋겠어요.</p>}
      {!pick && r.cleared && <p><b>{un(r.cleared.n)}</b> 처음에 {sec(r.cleared.t)} 걸렸지만, 다시 물으니 바로 별로라고 했어요. 끌린 게 아니었네요.</p>}
      {!pick && !x && !both && r.unsure && <><h2 className="stop">{r.unsure.n} 앞에서 멈칫했어요</h2><Held t={r.unsure.t} /></>}
      {!pick && r.unsure && <p><b>{un(r.unsure.n)}</b> 좋다고 하면서도 {sec(r.unsure.t)} 멈췄어요. 가격이나 배달이 걸렸다면, 진짜 먹고 싶은 건 이쪽일 수도 있어요.</p>}
      {!pick && rest.length > 0 && <div><h3>좋다고 한 다른 {food ? '가게' : '음식'}</h3><div className="chips">{rest.map(q => <button className="chip" key={q.n} onClick={() => choose(q.n)}>{q.n}</button>)}</div></div>}
      <h3>내가 망설인 시간</h3>
      <Bars rows={r.all} hit={x?.n} />
      {food ? <ShopVsAi food={food} name={pick || (both || x || y || r.all[0]).n} /> : <FoodVsAi foods={foods} all={r.all} />}
      <div className="stack"><button className="btn" onClick={again}>{food ? '음식부터 다시 하기' : friend ? '같은 카드로 다시 하기' : '다른 음식으로 다시 하기'}</button><button className="btn" onClick={home}>처음으로</button></div>
      <p><small>재미로 보는 결과예요. 읽고 누르는 데 걸리는 시간은 연습 카드와 가장 빨리 누른 카드로 재서 뺐고, 별로라면서 오래 걸린 카드는 한 번 더 물었어요.</small></p>
    </>
  );
}

// 내가 가장 오래 멈춘 음식과, 같은 카드 중 AI의 답이 가장 갈린 음식을 나란히 놓는다.
function FoodVsAi({ foods, all }) {
  const seen = all.map(x => foods.find(f => f.name === x.n)).filter(Boolean);
  const me = all.find(x => !x.away);
  if (!me || !seen.length) return null;
  const ai = [...seen].sort((a, b) => topRate(a) - topRate(b))[0], mine = seen.find(f => f.name === me.n), back = f => f.ais.filter(a => a.askedBack).length;
  const line = (f, more = true) => <>{f.trials}번 물었는데 {f.shops[0].count === f.trials ? `${iga(f.shops[0].name)} 매번 나왔어요` : `가장 많이 나온 ${f.shops[0].name}도 ${f.shops[0].count}번이었어요`}.{more && back(f) > 0 && ` 이번 주에는 AI ${f.ais.length}개 중 ${back(f)}개가 고르지 않고 되물었어요.`}</>;
  return (
    <>
      <h3>AI는 어디서 망설였을까요?</h3>
      {ai.name === me.n
        ? <p>나와 AI 모두 <b>{ai.name}</b> 앞에서 가장 망설였어요. AI에게 {line(ai)}</p>
        : <><p>같은 카드 중에서 나는 <b>{me.n}</b>, AI는 <b>{ai.name}</b> 앞에서 가장 망설였어요. AI에게 {ai.name} 가게를 {line(ai)}</p><p>내가 망설인 {me.n} 가게는 AI에게 {line(mine, false)}</p></>}
      <p>같은 AI에게 {mine.again.asked}번까지 다시 물으면 {mine.name} 가게 <b>{changed(mine.again)}%</b>는 한 번만 나와요. {me.again && (me.again.like === me.like ? `나는 ${eul(me.n)} 다시 물어도 답이 그대로였어요.` : `나도 ${eul(me.n)} 다시 물으니 답이 바뀌었어요.`)}</p>
      <p><a href={`/food/${ai.slug}`}>AI가 {ai.name} 앞에서 뭐라고 했는지 보기</a></p>
      <p><Source href={ai.source}>출처: GenRank.com, {ai.name} 질문</Source>{ai.name !== me.n && <> <Source href={mine.source}>{me.n} 질문</Source></>}</p>
    </>
  );
}

function ShopVsAi({ food, name }) {
  const shop = food.shops.find(s => s.name === name), first = food.ais.filter(a => a.first === name).map(a => a.name), said = food.ais.filter(a => a.first).length;
  if (!shop) return null;
  const n = shop.by.length;
  return (
    <>
      <h3>AI는 {name}, 얼마나 말했을까요?</h3>
      <p>{food.trials}번 중 <b>{shop.count}번</b> 나왔어요.{shop.count === food.trials ? ' AI는 전혀 망설이지 않았어요.' : ''}</p>
      <div className="dots" style={{ '--n': food.trials }} role="img" aria-label={`${food.trials}번 중 ${shop.count}번`}>{Array.from({ length: food.trials }, (_, k) => <i key={k} className={k < shop.count ? 'on' : ''} />)}</div>
      <p>{n === 0 ? '이번 주에는 어느 AI도 말하지 않은 곳이에요.' : n === 1 ? `이번 주에는 ${shop.by[0]}만 말한 곳이에요. 다른 AI에게 물었다면 못 봤을 가게예요.` : n === said ? `이번 주에 가게를 말한 AI ${said}개가 모두 말한 곳이에요.` : `이번 주에는 AI ${said}개 중 ${n}개가 말한 곳이에요.`}{first.length > 0 && ` 맨 먼저 말한 건 ${first.join(', ')}.`}</p>
      {shop.best && <p>{shop.best.n === shop.best.of ? <><b>{shop.best.ai}</b>에게 {shop.best.of}번 물었더니 {shop.best.of}번 다 나왔어요. 다시 물어도 흔들리지 않은 가게예요.</> : <>같은 AI에게 다시 물으면 빠질 때가 있는 가게예요. 가장 자주 말한 {shop.best.ai}도 {shop.best.of}번 중 {shop.best.n}번이에요.</>}</p>}
      <p><a href={`/food/${food.slug}`}>AI들의 {food.name} 답 모두 보기</a></p>
      <p><Source href={food.source}>출처: GenRank.com, {food.name} 질문</Source>{shop.url && <> <Source href={shop.url}>{name} 자료</Source></>}</p>
    </>
  );
}

function Share({ pick, res, names, food, all, hit }) {
  const [msg, setMsg] = useState('');
  const x = res.find(r => r.n === pick);
  const send = async () => {
    const url = location.origin + (food ? `/?shop=${food.slug}` : `/#d=${packDeck(res, n => names.indexOf(n))}`);
    const text = `오늘은 ${pick} 어때? ${x.like ? (x.t < 50 ? '망설임 없이 좋다고 눌렀어.' : `${sec(x.t)} 만에 좋다고 눌렀어.`) : `별로라고 눌렀는데 ${sec(x.t)} 망설였어.`} 너도 ${food ? '해 봐' : '같은 카드로 골라 봐'}`;
    if (navigator.share && matchMedia('(pointer:coarse)').matches) {
      try { await navigator.share({ text, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(`${text}\n${url}`); setMsg('복사했어요. 친구에게 붙여 넣으세요.'); } catch { setMsg(`${text} ${url}`); }
  };
  const picture = async () => {
    try {
      const rows = all.filter(q => !q.away).map(q => ({ n: q.n, t: q.t, label: `${sec(q.t)} ${q.like ? '좋아' : '별로'}` }));
      const blob = await drawCard({ title: hit ? `별로라면서\n${sec(all.find(q => q.n === hit).t)} 망설였다` : `오늘은\n${pick}`, rows, hit });
      const file = new File([blob], '망설임.png', { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] }) && matchMedia('(pointer:coarse)').matches) {
        try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; }
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      setMsg('그림을 저장했어요.');
    } catch { setMsg('이 브라우저에서는 그림을 만들지 못했어요. 화면을 캡처해 주세요.'); }
  };
  return <><button className="btn" onClick={send}>{food ? '친구에게 보내기' : '친구와 둘 다 끌리는 음식 찾기'}</button><button className="btn" onClick={picture}>결과 그림 저장하기</button>{msg && <p role="status">{msg}</p>}</>;
}
