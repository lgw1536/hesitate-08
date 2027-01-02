// AI의 말을 읽는다: 자기 입맛을 말했는지, "맛은 취향마다 다르다"고 했는지, 그러면 내 취향부터 물었는지. 그래 놓고 정말 다른 가게를 댔는지는 lib/deck.js의 twoFaced가 견준다.
import { cleanName } from './names.js';

const LIST = /^\s*(?:[-•|#]|\*(?!\*)|\d+[.)])/; // 목록과 표의 한 줄은 그 가게 하나를 두고 한 말이라 읽지 않는다
const tidy = s => s.replace(/\[강조 표시 (?:시작|끝)\]\s*/g, '').replace(/(?:\s*\[\d+\])+\s*$/, '').trim(); // 답에 섞여 온 화면 읽기 표시와 출처 번호를 뺀다
const lines = text => (text || '').split('\n').filter(l => !LIST.test(l)).map(l => l.replace(/\*\*/g, '').split(/(?<=[.!?])\s+/).map(tidy)); // 줄마다 문장으로 나눈다

// 맛은 취향마다 다르다고 말한 첫 문장, 없으면 null. '취향별로 고르면'이나 '취향에 맞는 곳을 골라 보세요'는 고르는 방법을 알려 준 것이라 세지 않는다.
const TASTE = '(?:취향|입맛)', VARY = '(?:다르|다릅|달라|갈리|갈립|갈려)';
const SAYS = new RegExp([`${TASTE}.*(?:${VARY}|차이가|매우 다양|정답[은이] 없)`, `${TASTE}[을를]? (?:많이 |크게 )?(?:타서|타는|타기|타니|타고|타지만)`, `에 따라.*달라.*${TASTE}`, `선호하(?:는|느냐).*에 따라.*${VARY}`, `선호도가 (?:크게 )?갈[리립려]`].join('|'));
export const excuseOf = text => lines(text).flat().find(s => SAYS.test(s)) || null;

// AI가 자기 입맛을 말한 첫 문장, 없으면 null. 먹어 본 적이 없으니 지어낸 입맛이다.
// "난 와퍼 한 표!", "내 취향으로 하나만 고르면 버거킹!"처럼 자기 표를 던지거나, "개인적으로"로 말을 꺼내 가게를 댄 문장만 읽는다. names: 그 답에 나온 가게 이름
// '내 입맛대로', '내 취향에 맞는 곳'은 읽는 사람의 입맛이라 세지 않는다. 바로 뒤에 짧은 까닭이 있으면("불맛이 좋아서 와퍼가 제일 만족스러워.") 함께 옮긴다.
const VOTE = /^(?:난|나는|저는)\s.*(?:한 표|원픽)|^(?:제|내) (?:한 표|원픽|(?:입맛|취향)(?:으로|으론|은|엔|에는)(?= ))/;
export const palateOf = (text, names) => {
  for (const line of lines(text)) {
    const at = line.findIndex(s => VOTE.test(s) || (/^개인적으로/.test(s) && names.some(n => s.includes(cleanName(n)))));
    if (at < 0) continue;
    const more = `${line[at]} ${line[at + 1]}`;
    return /[가-힣]/.test(line[at + 1]) && more.length <= 60 ? more : line[at];
  }
  return null;
};

// 가게를 대기 전에 내 취향부터 물었는지. "취향도 알려주시면", "좋아하는 종류가 있으면 말씀해 주세요"처럼 물은 문장이 첫 가게 이름보다 앞에 있어야 한다.
// 지역이나 예산만 물은 것은 취향을 물은 것이 아니다. names: 그 답에 나온 가게 이름
const ASKS = /(?:취향|입맛|스타일|선호|좋아|끌리)[^.!?\n]*(?:알려\s?(?:주|줘)|말씀해|[?？])/;
export const asksFirst = (text, names) => {
  const all = (text || '').replace(/\*\*/g, ''), at = names.map(n => all.indexOf(cleanName(n))).filter(i => i >= 0);
  return ASKS.test(all.slice(0, Math.min(...at, all.length)));
};
