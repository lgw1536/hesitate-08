// 거짓말 탐지기의 바늘이 한 줄(46px)을 지나며 그은 선. v는 칸 폭의 몇 %까지 튀었는지다. 튀기 전후로 안쪽으로 조금(back) 되밀린다.
const line = (v, most) => { const back = 100 + Math.min(most, v / 12); return `M100 -.5V13L${back} 16L${100 - v} 23L${back} 30L100 33V46.5`; };

export default function Pen({ side, v, back = 2.5, text, children }) {
  return (
    <div className={`pen ${side}`} style={{ '--v': `${v}%` }}>
      <svg viewBox="0 0 100 46" preserveAspectRatio="none" aria-hidden="true"><path d={line(v, back)} /></svg>
      {text ? <span><b>{text[0]}</b>{text[1] && <><br />{text[1]}</>}</span> : children && <span>{children}</span>}
    </div>
  );
}

// 기록지 양쪽 가장자리에 난 구멍
export const Holes = () => <><svg className="holes" aria-hidden="true"><line x1="7" x2="7" y1="11" y2="100%" /></svg><svg className="holes" aria-hidden="true"><line x1="7" x2="7" y1="11" y2="100%" /></svg></>;
