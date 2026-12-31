'use client';
import { useEffect, useRef, useState } from 'react';
import Pen, { Holes } from './Pen.jsx';

// 거짓말 탐지 기록지: 왼쪽 바늘은 나, 오른쪽 바늘은 AI(또는 친구). 종이가 내려오는 동안 내가 멈춘 만큼 두 바늘도 같이 멈춘다.
// rows와 heads는 lib/deck.js의 record가 만든다.
export default function Trace({ heads, rows }) {
  const [turn, setTurn] = useState(0); // 0: 다 그려진 모습(첫 HTML), 1: 화면에 들어와서 3초 안에 한 번, 2부터: 실제로 멈춘 시간 그대로
  const box = useRef(null);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setTurn(1); o.disconnect(); } }, { threshold: .4 });
    o.observe(box.current);
    return () => o.disconnect();
  }, []);
  const times = rows.map(r => Math.max(120, r.t)), total = times.reduce((a, b) => a + b, 0), fast = turn > 1 ? 1 : Math.max(1, total / 3000);
  const from = times.map((_, k) => times.slice(0, k).reduce((a, b) => a + b, 0));
  return (
    <>
      <div className="paper" ref={box}>
        <Holes />
        <div className={'trace' + (turn ? ' live' : '') + (rows.some(r => r.n.length > 6) ? ' long' : '')} key={turn} aria-hidden="true">
          <p className="who"><b>{heads[0][0]}</b><br />{heads[0][1]}</p><i /><p className="who ai"><b>{heads[1][0]}</b><br />{heads[1][1]}</p>
          {rows.map((r, k) => (
            <div className={'beat' + (r.hit ? ' hit' : '')} key={r.n} style={{ '--d': `${Math.round(from[k] / fast)}ms`, '--t': `${Math.round(times[k] / fast)}ms` }}>
              <Pen side="me" v={Math.round(62 * r.me)} text={r.meText} />
              <strong>{r.n}</strong>
              <Pen side="ai" v={Math.round(62 * r.ai)} text={r.aiText} />
            </div>
          ))}
        </div>
      </div>
      <ul className="sr">{rows.map(r => <li key={r.n}>{r.say}</li>)}</ul>
      <button className="btn plain" onClick={() => setTurn(Math.max(2, turn + 1))}>망설인 시간 그대로 다시 보기</button>
    </>
  );
}
