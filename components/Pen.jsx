// 거짓말 탐지기의 바늘이 한 줄(46px)을 지나며 그은 선. v는 칸 폭의 몇 %까지 튀었는지다. 튀기 전후로 안쪽으로 조금(back) 되밀린다.
const line = (v, most) => { const back = 100 + Math.min(most, v / 12); return `M100 -.5V13L${back} 16L${100 - v} 23L${back} 30L100 33V46.5`; };

// text: 튄 자리 옆에 적을 말(한 줄이나 두 줄), href: 그 숫자가 나온 GenRank 페이지. 숫자 자체가 링크다. say: 글이 없는 줄과 링크를 화면 읽기 프로그램이 읽을 말
export default function Pen({ side, v, back = 2.5, text, href, say }) {
  const words = text && <><b>{text[0]}</b>{text[1] && <> <br />{text[1]}</>}</>;
  return (
    <div className={`pen ${side}`} style={{ '--v': `${v}%` }}>
      <svg viewBox="0 0 100 46" preserveAspectRatio="none" aria-hidden="true"><path d={line(v, back)} /></svg>
      {!text ? <span className="sr">{say}</span> : href ? <a href={href} target="_blank" rel="noopener" aria-label={`${say}, GenRank에서 보기`}>{words}</a> : <span>{words}</span>}
    </div>
  );
}

// 기록지 양쪽 가장자리에 난 구멍
export const Holes = () => <><svg className="holes" aria-hidden="true"><line x1="7" x2="7" y1="11" y2="100%" /></svg><svg className="holes" aria-hidden="true"><line x1="7" x2="7" y1="11" y2="100%" /></svg></>;
