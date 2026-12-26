// 받침에 맞춰 조사를 붙인다. 한글로 끝나지 않으면 받침이 없는 것으로 본다.
const end = w => { const c = w.charCodeAt(w.length - 1) - 44032; return c < 0 || c > 11171 ? 0 : c % 28; };
export const ro = w => w + (end(w) && end(w) !== 8 ? '으로' : '로');
export const un = w => w + (end(w) ? '은' : '는');
export const i = w => w + (end(w) ? '이' : '가');
export const eul = w => w + (end(w) ? '을' : '를');
export const rago = w => w + (end(w) ? '이라고' : '라고');
export const yeyo = w => w + (end(w) ? '이에요' : '예요');
export const stick = text => text.replaceAll(' ', '\u00a0'); // 큰 제목에서 '10곳'처럼 붙여 읽는 말이 줄 끝에서 갈라지지 않게 한다
export const sec = ms => (ms / 1000).toFixed(1) + '초';
export const weekText = w => { const [y, m, d] = w.split('-').map(Number); return `${y}년 ${m}월 ${d}일 주`; };
