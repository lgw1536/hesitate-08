// 망설임 계산. 화면과 떼어 두어 따로 시험한다.
export const median = a => {
  const s = [...a].sort((x, y) => x - y), m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

const PER_CHAR = 25; // 글자가 하나 늘 때 더 걸리는 읽는 시간(ms)
export const AWAY = 8000; // 8초를 넘으면 망설인 것이 아니라 자리를 비운 것으로 본다.

// 연습 카드로 이 사람이 읽고 누르는 데 걸리는 시간을 잰다.
export const readSpeed = cal => Math.min(1500, Math.max(250, median(cal.map(c => c.t - PER_CHAR * c.n))));

// 누를 때까지 걸린 시간에서 읽는 시간을 빼면 망설인 시간이 남는다.
export const hesitation = (t, len, base) => Math.max(0, Math.round(t - (base + PER_CHAR * len)));

export function judge(res) {
  const all = res.map(x => ({ ...x, away: x.t > AWAY })).sort((a, b) => b.t - a.t);
  const ok = all.filter(x => !x.away);
  const mid = ok.length ? median(ok.map(x => x.t)) : 0;
  const line = Math.max(mid * 1.5, mid + 300); // 본인 평소보다 뚜렷하게 길어야 망설임이다.
  const regret = ok.find(x => !x.like && x.t >= line) || null;
  const likes = ok.filter(x => x.like).sort((a, b) => a.t - b.t);
  const unsure = likes.slice(1).reverse().find(x => x.t >= line) || null;
  return { all, line, regret, unsure, sure: likes[0] || null, second: likes[1] || null };
}

export function shuffle(a, rnd = Math.random) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}

// 친구에게 보내는 결과. 주소의 # 뒤에 넣어 서버로 가지 않는다. 한 장이 네 글자: 번호(36진수) + 좋아(1/0) + 0.1초 단위 두 글자.
export const packDeck = (res, index) => res.map(x =>
  index(x.n).toString(36) + (x.like ? 1 : 0) + Math.min(99, Math.round(x.t / 100)).toString().padStart(2, '0')).join('');

export function unpackDeck(s, names) {
  if (!/^(?:[0-9a-z][01]\d\d){4,14}$/.test(s || '')) return null;
  const out = s.match(/.{4}/g).map(c => ({ n: names[parseInt(c[0], 36)], like: c[1] === '1', t: Number(c.slice(2)) * 100 }));
  return out.every(x => x.n) && new Set(out.map(x => x.n)).size === out.length ? out : null;
}

// 둘이 같은 카드를 골랐을 때 함께 먹을 것. 좋아는 2점, 별로라면서 망설인 것은 1점.
export function together(mine, friend) {
  const a = judge(mine), b = judge(friend);
  const point = (x, j) => (x.like ? 2 : j.regret && j.regret.n === x.n ? 1 : 0);
  const rows = mine.flatMap(x => {
    const y = friend.find(f => f.n === x.n);
    return y ? [{ n: x.n, mine: x, friend: y, p: point(x, a) + point(y, b), both: x.like && y.like }] : [];
  });
  rows.sort((p, q) => q.p - p.p || p.mine.t + p.friend.t - q.mine.t - q.friend.t);
  return rows[0] && rows[0].p >= 2 ? rows[0] : null;
}
