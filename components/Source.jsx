// 숫자를 보여 주는 곳마다 그 숫자가 나온 GenRank 질문으로 가는 링크를 단다.
export default function Source({ href, children }) {
  return <a className="src" href={href} target="_blank" rel="noopener">{children || '출처: GenRank.com'}</a>;
}

// 여러 질문을 함께 센 숫자에는 센 질문을 한 줄로 모아서 단다.
export function Sources({ label, foods }) {
  return <p className="srcs">{label} {foods.map((f, k) => <span key={f.slug}>{k > 0 && ', '}<a href={f.source} target="_blank" rel="noopener">{f.name}</a></span>)}</p>;
}
