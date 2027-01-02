// AI의 말을 읽는다: 답이 "맛은 취향마다 다르다"고 했는지. 그래 놓고 정말 다른 가게를 댔는지는 lib/deck.js의 twoFaced가 견준다.
const TASTE = '(?:취향|입맛)', SAYS = new RegExp(`${TASTE}.*(?:다르|다릅|달라|갈리|갈립|갈려|차이가|매우 다양)|에 따라.*달라.*${TASTE}`);
const LIST = /^\s*(?:[-•|#]|\*(?!\*)|\d+[.)])/; // 목록과 표의 한 줄은 그 가게 하나를 두고 한 말이라 읽지 않는다

// 그렇게 말한 첫 문장, 없으면 null. '취향별로 고르면'이나 '취향에 맞는 곳을 골라 보세요'는 고르는 방법을 알려 준 것이라 세지 않는다.
export const excuseOf = text => {
  const line = (text || '').split('\n').filter(l => !LIST.test(l)).flatMap(l => l.replace(/\*\*/g, '').split(/(?<=[.!?])\s+/)).find(s => SAYS.test(s));
  return line ? line.replace(/(?:\s*\[\d+\])+\s*$/, '').trim() : null;
};
