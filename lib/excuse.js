// AI의 말을 읽는다: 답이 "맛은 취향마다 다르다"고 했는지, 그러면 내 취향부터 물었는지. 그래 놓고 정말 다른 가게를 댔는지는 lib/deck.js의 twoFaced가 견준다.
import { cleanName } from './names.js';

const TASTE = '(?:취향|입맛)', SAYS = new RegExp(`${TASTE}.*(?:다르|다릅|달라|갈리|갈립|갈려|차이가|매우 다양)|에 따라.*달라.*${TASTE}`);
const LIST = /^\s*(?:[-•|#]|\*(?!\*)|\d+[.)])/; // 목록과 표의 한 줄은 그 가게 하나를 두고 한 말이라 읽지 않는다

// 그렇게 말한 첫 문장, 없으면 null. '취향별로 고르면'이나 '취향에 맞는 곳을 골라 보세요'는 고르는 방법을 알려 준 것이라 세지 않는다.
export const excuseOf = text => {
  const line = (text || '').split('\n').filter(l => !LIST.test(l)).flatMap(l => l.replace(/\*\*/g, '').split(/(?<=[.!?])\s+/)).find(s => SAYS.test(s));
  return line ? line.replace(/(?:\s*\[\d+\])+\s*$/, '').trim() : null;
};

// 가게를 대기 전에 내 취향부터 물었는지. "취향도 알려주시면", "좋아하는 종류가 있으면 말씀해 주세요"처럼 물은 문장이 첫 가게 이름보다 앞에 있어야 한다.
// 지역이나 예산만 물은 것은 취향을 물은 것이 아니다. names: 그 답에 나온 가게 이름
const ASKS = /(?:취향|입맛|스타일|선호|좋아|끌리)[^.!?\n]*(?:알려\s?(?:주|줘)|말씀해|[?？])/;
export const asksFirst = (text, names) => {
  const all = (text || '').replace(/\*\*/g, ''), at = names.map(n => all.indexOf(cleanName(n))).filter(i => i >= 0);
  return ASKS.test(all.slice(0, Math.min(...at, all.length)));
};
