import Link from 'next/link';
import Source from './Source.jsx';

// 네모 하나가 'AI 하나가 말한 가게 하나'. 채운 네모는 같은 AI가 물을 때마다 다시 말한 가게다.
export function Wall({ again }) {
  return <p className="cells wall" role="img" aria-label={`AI가 말한 가게 ${again.pairs}개 중 물을 때마다 나온 가게 ${again.every}개`}>{Array.from({ length: again.pairs }, (_, k) => <i key={k} className={k < again.every ? 'on' : ''} />)}</p>;
}

export default function Spread({ foods }) {
  return (
    <ul className="spread">{foods.map(f => (
      <li key={f.slug}>
        <div><Link prefetch={false} href={`/food/${f.slug}`}>{f.name}</Link><span>{f.again.pairs}개 중 {f.again.once}개는 한 번만</span></div>
        <p>{f.steady.slice(0, 4).map((s, k) => <span key={s.name}>{k > 0 && ', '}{s.url ? <a href={s.url} target="_blank" rel="noopener">{s.name}</a> : s.name}</span>)}{f.steady.length > 4 && ` 외 ${f.steady.length - 4}곳`}</p>
        <Source href={f.source}>GenRank 질문 보기: {f.question}</Source>
      </li>
    ))}</ul>
  );
}
