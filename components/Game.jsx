'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { shuffle, unpackDeck, unpackAnswer, SLOWEST } from '../lib/hesitation.js';
import { byHesitation } from '../lib/summarize.js';
import { deal } from '../lib/deck.js';
import { recent, rate } from '../lib/diary.js';
import { read, write, readLog, writeLog } from '../lib/store.js';
import Play from './Play.jsx';
import Result from './Result.jsx';
import Answer from './Answer.jsx';
import Diary from './Diary.jsx';
import Example from './Example.jsx';
import Needle from './Needle.jsx';
import { Send } from './Share.jsx';

const DECK = 8;
// 처음 온 사람만 두 개로 손을 푼다. 보자마자 답이 나오는 음식이라 읽고 누르는 속도를 재기 좋고, 결과에는 넣지 않는다.
// 첫 화면에서 민트초코를 눌러 시작했으면 그것이 첫 번째이고, 하나만 더 한다.
const WARM = ['민트초코', '고수', '오이', '가지', '건포도', '과메기'];
const WARMED = 'hesitate-warm', WEEK = 'hesitate-week';
const FIRST = '민트초코'; // 첫 화면에 놓인 첫 물음. 누르면 바로 시작한다. 읽는 속도를 잴 수 없는 자리라 결과에는 넣지 않는다.

// 제목 글꼴은 글자 조각으로 나뉘어 온다. 음식 이름이 나오는 순간 글자 모양이 바뀌지 않게 이번에 쓸 글자를 먼저 받아 둔다.
const FIXED = '별로좋아손풀기끝이제음식가게이에요보자마자누르세확인하려고만한번더물을사실끌리죠오늘은뿐이네빨랐면둘다앞에서멈칫했지금잠깐를비웠나내답친구의망설였말들으면탐기록바개예AI0123456789초.,?';
const loadGlyphs = words => document.fonts?.load(`40px ${getComputedStyle(document.querySelector('h1')).fontFamily}`, FIXED + words.join('')).catch(() => {});

// reply: 친구가 '아무거나' 대신 답하라고 보낸 링크(/ask)로 들어왔다.
export default function Game({ foods, reply = false }) {
  const names = useMemo(() => foods.map(f => f.name), [foods]);
  const [view, setView] = useState('home');       // home, play, result
  const [shopFood, setShopFood] = useState(null); // 가게부터 고르러 왔으면 그 음식
  const [friend, setFriend] = useState(null);     // 친구가 먼저 답한 것
  const [answer, setAnswer] = useState(null);     // 친구가 '아무거나' 대신 보낸 답
  const [run, setRun] = useState(null);           // { queue, warm, food, partner }
  const [res, setRes] = useState([]);
  const [pick, setPick] = useState(null);
  const [why, setWhy] = useState(null);           // 정한 음식 앞에서 걸렸다고 누른 것(lib/worry.js)
  const [log, setLog] = useState([]);
  const [week, setWeek] = useState(null);         // 지난번에 본 뒤로 새 주 자료가 나왔으면 이번 주에 AI가 가장 못 고른 음식
  const speed = useRef(null), top = useRef(null);

  // 친구의 결과는 주소의 # 뒤에 있어서 서버로 가지 않는다.
  const readUrl = useCallback(() => {
    const slug = new URLSearchParams(location.search).get('shop'), [, kind, data] = location.hash.match(/^#([ad])=(.+)/) || [];
    setShopFood(foods.find(f => f.slug === slug) || null);
    setFriend(kind === 'd' ? unpackDeck(data, names) : null);
    setAnswer(kind === 'a' ? unpackAnswer(data, names) : null);
  }, [foods, names]);
  useEffect(() => { readUrl(); setLog(readLog()); addEventListener('hashchange', readUrl); return () => removeEventListener('hashchange', readUrl); }, [readUrl]);
  useEffect(() => {
    const now = foods[0].week, seen = read(WEEK);
    if (seen && seen < now) setWeek(byHesitation(foods)[0]);
    write(WEEK, now);
  }, [foods]);
  useEffect(() => { const back = () => setView('home'); addEventListener('popstate', back); return () => removeEventListener('popstate', back); }, []);
  useEffect(() => { if (view !== 'play') { scrollTo(0, 0); if (view === 'result') top.current?.focus({ preventScroll: true }); } }, [view, pick]);
  useEffect(() => { document.body.dataset.view = view; }, [view]);
  const landing = view === 'home' && !reply && !answer && !friend && !shopFood, begin = useRef(null);
  useEffect(() => {
    if (!landing) return;
    const key = e => { if (!e.repeat && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); begin.current(); } };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [landing]);

  // food: 그 음식의 가게를 묻는다, partner: 친구와 같은 음식을 묻는다, 둘 다 없으면 GenRank 자료로 뽑은 오늘 음식 8개(lib/deck.js)를 묻는다.
  const start = ({ food, partner } = {}) => {
    const skip = recent(readLog(), names);
    const queue = food ? shuffle(food.shops.map(s => s.name)) : partner ? shuffle(partner.map(x => x.n)) : deal(foods, skip, DECK);
    const warm = speed.current || read(WARMED) ? [] : shuffle(WARM.filter(n => n !== FIRST)).slice(0, landing ? 1 : 2);
    loadGlyphs([...warm, ...queue]);
    if (view === 'home') history.pushState(null, '', location.href); // 뒤로 가기를 누르면 사이트를 나가지 않고 첫 화면으로 온다
    setPick(null); setWhy(null);
    setRun({ queue, warm, food, partner, id: Date.now() });
    setView('play');
  };
  begin.current = () => start();
  const finish = (list, now) => { speed.current = now; write(WARMED, '1'); setRes(list); setView('result'); };
  const home = () => {
    if (reply) return location.assign('/');
    history.replaceState(null, '', '/');
    setShopFood(null); setFriend(null); setAnswer(null); setView('home');
  };
  const choose = n => {
    const x = res.find(r => r.n === n), d = new Date();
    const next = [...readLog(), { n, like: x.like, t: x.t, at: d.getTime(), d: `${d.getMonth() + 1}월 ${d.getDate()}일` }];
    writeLog(next); setLog(next); setPick(n); setWhy(null);
  };
  const tell = key => { setWhy(key); keep(readLog().map((x, k, all) => (k === all.length - 1 ? { ...x, why: key } : x))); };
  const keep = next => { writeLog(next); setLog(next); };

  if (view === 'play') return <Play key={run.id} run={run} speed={speed.current ?? SLOWEST} onDone={finish} onQuit={reply ? () => setView('home') : home} />;
  if (view === 'result') return (
    <Result {...{ foods, names, res, pick, choose, why, tell, reply, home }} topRef={top} food={run.food} friend={run.partner}
      again={() => start({ partner: run.partner })} shop={food => start({ food })} />
  );
  if (reply) return (
    <>
      <h1>아무거나 금지</h1>
      <p className="lead">친구가 뭐 먹을지 물었어요.</p>
      <p>음식 {DECK}개를 하나씩 물을게요. 생각하지 말고 누르세요. 손가락이 망설인 시간으로 진짜 먹고 싶은 메뉴를 찾아서, 친구에게 보낼 답을 만들어 드려요.</p>
      <div className="stack"><button className="btn main go" onClick={() => start()}>손가락이 대신 답하기</button></div>
      <p><small>30초면 끝나요. 보내기를 누르기 전에는 친구에게 아무것도 가지 않아요.</small></p>
    </>
  );
  if (answer) return <Answer {...{ answer, foods, start, home }} />;
  if (friend) return (
    <>
      <h1>망설임 0.8초</h1>
      <p>친구가 음식 {friend.length}개에 먼저 답했어요. 같은 음식에 답하면 <b>둘 다 끌리는 음식</b>을 찾고, 두 사람의 기록지를 나란히 보여 드려요. 생각하지 말고 누르세요.</p>
      <div className="stack"><button className="btn main go" onClick={() => start({ partner: friend })}>나도 고르기</button></div>
    </>
  );
  if (shopFood) return (
    <>
      <h1>망설임 0.8초</h1>
      <p>AI가 많이 말한 {shopFood.name} 가게 {shopFood.shops.length}곳이 하나씩 나와요. 생각하지 말고 누르면, 진짜 끌리는 가게를 알려 드려요.</p>
      <div className="stack"><button className="btn main go" onClick={() => start({ food: shopFood })}>{shopFood.name} 가게 고르기</button><button className="btn plain" onClick={home}>음식부터 고를래요</button></div>
    </>
  );
  const old = log.length > 0 || week;
  return (
    <>
      <div className="first">
        <h1>망설임 0.8초</h1>
        {old
          ? <Diary part="ask" {...{ log, names, week }} rate={(at, ok) => keep(rate(readLog(), at, ok))} />
          : <><p className="lead"><span>별로라고 눌러도 손이 멈추면 들켜요.</span> <span>진짜 먹고 싶은 저녁을 찾아 드려요.</span></p><p>입맛 거짓말 탐지기예요. 기숙사 저녁&nbsp;6시, 배달&nbsp;앱만 10분째라면 생각하지 말고 누르세요.</p></>}
        <div className="stage"><div className="word">{FIRST}</div></div>
        <Needle />
        <div className="ans" role="group" aria-label={`${FIRST}, 누르면 바로 시작해요`}><button onClick={() => start()}><kbd aria-hidden="true">←</kbd>별로</button><button className="yes" onClick={() => start()}>좋아<kbd aria-hidden="true">→</kbd></button></div>
      </div>
      <p className="after"><b>누르면 바로 시작해요.</b> 음식 {DECK}개에 별로, 좋아로만 답하세요. 망설이면 두 칸 사이의 바늘이 떨려요. 누르기도 전에 들켜요.</p>
      <p>별로라면서 손이 멈춘 음식은 한 번 더 묻고, 30초 뒤에 사실은 끌리는 메뉴를 알려 드려요. 내일 저녁에 다시 오면 잘 골랐는지 물어볼게요.</p>
      <Send label="‘아무거나’라는 친구에게 보내기" text="아무거나 말고 이거 8개만 눌러 줘. 진짜 먹고 싶은 게 나와" path="/ask" />
      {old ? <Diary {...{ log, names, week }} wipe={() => keep([])} /> : <Example foods={foods} />}
    </>
  );
}
