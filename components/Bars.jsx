'use client';
import { useEffect, useRef, useState } from 'react';
import { sec } from '../lib/korean.js';

// 모든 막대가 함께 출발해 망설인 시간만큼 실제 속도로 자란다. 다 멈춘 뒤에도 혼자 자라는 막대가 진짜 망설인 것이다.
export default function Bars({ rows, hit }) {
  const [turn, setTurn] = useState(0); // 0이면 움직이지 않은 완성된 모습(첫 HTML)
  const box = useRef(null);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setTurn(1); o.disconnect(); } }, { threshold: .4 });
    o.observe(box.current);
    return () => o.disconnect();
  }, []);
  const longest = Math.max(1000, ...rows.filter(q => !q.away).map(q => q.t));
  return (
    <div ref={box}>
      <div className={'rows' + (turn ? ' live' : '')} key={turn}>{rows.map(q => (
        <div className={'row' + (q.n === hit ? ' hit' : '')} key={q.n} style={{ '--t': `${q.away ? 0 : q.t}ms` }}><b>{q.n}</b><div className="track"><i style={{ width: `${q.away ? 2 : Math.max(2, Math.round(42 * q.t / longest))}%` }} /><span>{q.away ? '잠깐 쉬었어요' : `${q.t < 50 ? '바로' : `${sec(q.t)},`} ${q.like ? '좋아' : '별로'}`}</span></div></div>
      ))}</div>
      <button className="btn plain" onClick={() => setTurn(turn + 1)}>망설인 시간 그대로 다시 보기</button>
    </div>
  );
}
