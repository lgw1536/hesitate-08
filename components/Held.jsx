'use client';
import { useEffect, useRef } from 'react';
import { sec } from '../lib/korean.js';

// 망설인 순간을 화면 폭 전체로 다시 보여 준다. 띠가 다 차는 데 걸리는 시간이 실제로 망설인 시간이다.
export default function Held({ t }) {
  const out = useRef(null);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    let f; const from = performance.now();
    const tick = now => { const d = Math.min(t, now - from); if (out.current) out.current.textContent = sec(d); if (d < t) f = requestAnimationFrame(tick); };
    f = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(f);
  }, [t]);
  return <div className="held" style={{ '--t': `${t}ms` }} role="img" aria-label={`${sec(t)} 망설임`}><i /><b ref={out} aria-hidden="true">{sec(t)}</b></div>;
}
