'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { readSpeed, fastest, hesitation, travel, askAgain, shuffle, tremblesAt, EARLY } from '../lib/hesitation.js';
import { Live } from './Needle.jsx';

// 음식 이름이 화면에 그려진 순간부터 누를 때까지를 잰다. 오래 멈추면 바늘이 떨리고, 마지막에 의심스러운 음식을 한 번 더 묻는다.
export default function Play({ run: { queue, warm, food }, speed, onDone, onQuit }) {
  const [extra, setExtra] = useState([]); // 한 번 더 묻는 음식
  const [step, setStep] = useState(0);
  const [word, setWord] = useState(null);
  const [shaky, setShaky] = useState(false); // 지금 망설이고 있는지
  const open = useRef(false), shownAt = useRef(0), cal = useRef([]), res = useRef([]), base = useRef(speed), mouse = useRef({ moves: [], crossed: null });
  const warming = step < warm.length, at = step - warm.length, second = at >= queue.length;
  const next = warming ? warm[step] : second ? extra[at - queue.length] : queue[at];

  useEffect(() => {
    setWord(null);
    const wait = setTimeout(() => setWord(next), warming ? 700 : at === 0 || at === queue.length ? 1900 : 520);
    return () => clearTimeout(wait);
  }, [step, next, warming, at, queue.length]);
  useEffect(() => {
    if (!word) return;
    const f = requestAnimationFrame(() => { shownAt.current = performance.now(); mouse.current = { moves: [], crossed: null }; open.current = true; });
    return () => cancelAnimationFrame(f);
  }, [word]);
  useEffect(() => {
    if (!word || warming) return;
    const caught = setTimeout(() => setShaky(true), tremblesAt(res.current, base.current, word.length));
    return () => { clearTimeout(caught); setShaky(false); };
  }, [word, warming]);

  const hit = useCallback((like, e) => {
    if (!open.current) return;
    const now = e?.timeStamp > shownAt.current ? e.timeStamp : performance.now(), wait = now - shownAt.current;
    if (wait < EARLY) return;
    const t = e?.pointerType === 'mouse' ? Math.max(EARLY, wait - travel(mouse.current.moves, mouse.current.crossed)) : wait;
    open.current = false;
    if (warming) {
      cal.current.push({ n: next.length, t });
      if (cal.current.length === warm.length) base.current = readSpeed(cal.current);
    } else {
      const answer = { like, t };
      if (second) res.current = res.current.map(x => (x.n === next ? { ...x, again: answer } : x));
      else res.current.push({ n: next, ...answer });
      const now = fastest(res.current, base.current), fix = (n, a) => ({ ...a, t: hesitation(a.t, n.length, now) });
      const done = () => res.current.map(x => ({ ...fix(x.n, x), ...(x.again ? { again: fix(x.n, x.again) } : {}) }));
      let left = queue.length + extra.length - at - 1;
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
  }, [warming, warm.length, second, next, step, at, extra, queue, onDone]);

  useEffect(() => {
    const key = e => { if (e.repeat) return; if (e.key === 'ArrowLeft') hit(false, e); if (e.key === 'ArrowRight') hit(true, e); if (e.key === 'Escape') onQuit(); };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [hit, onQuit]);

  const hint = warming ? `${warm.length > 1 ? `손 풀기 ${step + 1}/${warm.length}` : '손 풀기 하나 더'}. 보자마자 누르세요`
    : second ? `한 번 더 물을게요 ${at - queue.length + 1}/${extra.length}`
    : `${food ? food.name + ' ' : ''}${at + 1}/${queue.length} 생각하지 말고 누르세요`;
  const note = at === 0 ? <>{warm.length > 0 && <>손 풀기 끝<br /></>}{warm.length > 0 && '이제 '}{food ? `${food.name} 가게` : '음식'} {queue.length}{food ? '곳이에요' : '개예요'}</>
    : second && at === queue.length ? <>확인하려고 {extra.length}개만<br />한 번 더 물을게요</> : null;
  const answer = like => ({
    onPointerDown: e => { e.preventDefault(); hit(like, e.nativeEvent); },
    onClick: e => { if (!e.detail) hit(like, e.nativeEvent); }, // 화면 읽기 프로그램이나 키보드로 누른 것
    onPointerEnter: e => { mouse.current.crossed = e.timeStamp; },
  });
  return (
    <div className="play" onPointerMove={e => { if (e.pointerType === 'mouse') mouse.current.moves.push(e.timeStamp); }}>
      <p className="hint">{hint}</p>
      <button className="btn plain quit" onClick={onQuit}>그만하기</button>
      <div className="stage">{word ? <div className={'word' + (word.length > 6 ? ' long' : '')} aria-live="assertive">{word}</div> : note ? <p className="note">{note}</p> : <div className="dot" />}</div>
      <Live on={shaky} />
      <div className="ans"><button {...answer(false)}><kbd aria-hidden="true">←</kbd>별로</button><button className="yes" {...answer(true)}>좋아<kbd aria-hidden="true">→</kbd></button></div>
    </div>
  );
}
