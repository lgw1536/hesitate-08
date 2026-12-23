import Link from 'next/link';
import Source from './Source.jsx';

// 네모 하나가 가게 하나. 채운 네모는 AI 둘 이상이 함께 말한 가게다.
export default function Spread({ foods }) {
  return (
    <ul className="spread">{foods.map(f => (
      <li key={f.slug}>
        <div><Link prefetch={false} href={`/food/${f.slug}`}>{f.name}</Link><span>{f.week1.total}곳 중 {f.week1.shared}곳만 겹침</span></div>
        <p className="cells" role="img" aria-label={`${f.name} 가게 ${f.week1.total}곳 중 AI 둘 이상이 말한 곳 ${f.week1.shared}곳`}>{Array.from({ length: f.week1.total }, (_, k) => <i key={k} className={k < f.week1.shared ? 'on' : ''} />)}</p>
        <Source href={f.source}>GenRank 질문 보기: {f.question}</Source>
      </li>
    ))}</ul>
  );
}
