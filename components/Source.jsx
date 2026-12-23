// 숫자를 보여 주는 곳마다 그 숫자가 나온 GenRank 질문으로 가는 링크를 단다.
export default function Source({ href, children }) {
  return <a className="src" href={href} target="_blank" rel="noopener">{children || '출처: GenRank.com'}</a>;
}
