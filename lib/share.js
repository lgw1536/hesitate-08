// 화면에 띄울 말을 돌려준다. 복사도 막힌 브라우저에서는 내용을 그대로 보여 줘서 직접 복사하게 한다.
export async function copy(text, done) {
  try { await navigator.clipboard.writeText(text); return done; } catch { return text; }
}

export const onPhone = () => matchMedia('(pointer: coarse)').matches;

// 휴대폰에서는 공유 창을 열고, 컴퓨터나 공유 창이 없는 브라우저에서는 복사한다.
export async function send(text, url) {
  if (navigator.share && onPhone()) {
    try { await navigator.share({ text, url }); return ''; } catch (e) { if (e.name === 'AbortError') return ''; }
  }
  return copy(`${text}\n${url}`, '복사했어요. 친구에게 붙여 넣으세요.');
}
