// 망설임 계산. 화면과 떼어 두어 따로 시험한다.
export const median = a => {
  const s = [...a].sort((x, y) => x - y), m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

const PER_CHAR = 25; // 글자가 하나 늘 때 더 걸리는 읽는 시간(ms)
export const EARLY = 250; // 이보다 빠르면 글자를 읽고 고른 것이 아니라 박자로 누른 것이라 받지 않는다.
export const AWAY = 8000; // 8초를 넘으면 망설인 것이 아니라 자리를 비운 것으로 본다.

export const SLOWEST = 1500; // 읽고 누르는 데 이보다 오래 걸리지는 않는다고 본다.

// 처음 온 사람은 손 푸는 음식으로 읽고 누르는 데 걸리는 시간을 잰다.
export const readSpeed = cal => Math.min(SLOWEST, Math.max(250, median(cal.map(c => c.t - PER_CHAR * c.n))));

// 누를 때까지 걸린 시간에서 읽는 시간을 빼면 망설인 시간이 남는다.
export const hesitation = (t, len, base) => Math.max(0, Math.round(t - (base + PER_CHAR * len)));

// 손을 풀 때는 처음이라 느리다. 그것만 기준으로 삼으면 빨리 누른 것이 모두 0초가 되어 순서가 사라진다.
// 그래서 진짜 물음에서 더 빨리 누른 것이 있으면 그 속도를 기준으로 삼는다. raw 는 { n, t } 이고 t 는 재기만 한 시간이다.
// 다시 온 사람은 손을 풀지 않는다. base 에 SLOWEST 를 넣으면 이번에 가장 빨리 누른 것이 기준이 된다.
export const fastest = (raw, base) => Math.max(250, Math.min(base, ...raw.map(x => x.t - PER_CHAR * x.n.length)));

const CLOSE = 100; // 0.1초도 차이 나지 않으면 어느 쪽이 더 끌리는지 말하지 않는다.

// 마우스로 반대쪽 버튼까지 가는 시간은 망설임이 아니다. 누르기 직전에 쉬지 않고 움직인 시간을 재서 최대 0.5초까지 뺀다.
// moves 는 음식 이름이 나온 뒤 마우스가 움직인 때, crossed 는 그 움직임에서 버튼을 건너간 때이다.
export function travel(moves, crossed) {
  if (!moves.length || crossed == null) return 0;
  let k = moves.length - 1;
  while (k > 0 && moves[k] - moves[k - 1] <= 80) k--;
  return crossed >= moves[k] ? Math.min(500, moves.at(-1) - moves[k]) : 0;
}

const usual = res => { const ok = res.filter(x => x.t <= AWAY); return ok.length ? median(ok.map(x => x.t)) : 0; };
const limit = mid => Math.max(mid * 1.5, mid + 300); // 본인 평소보다 뚜렷하게 길어야 망설임이다.

// 고르는 동안 두 칸 사이의 바늘(components/Needle.jsx의 Live)이 떨리기 시작하는 때. 음식 이름이 나온 뒤 몇 ms인지다. raw 는 { n, t } 이고 t 는 재기만 한 시간이다.
// 읽는 시간을 빼고 0.8초를 넘긴 뒤다. 답이 세 개 모이면 그 답들로 본 그 사람의 망설임 기준도 넘겨야 한다. 이미 망설였다고 본 다음에만 움직이므로 바로 누를 음식을 늦추지 않는다.
export const STALL = 800;
export const tremblesAt = (raw, base, len) => {
  const now = fastest(raw, base), line = raw.length < 3 ? 0 : limit(usual(raw.map(x => ({ t: hesitation(x.t, x.n.length, now) }))));
  return now + PER_CHAR * len + Math.max(STALL, line);
};

// 우연히 한 번 느렸을 수도 있어서, 별로라면서 오래 걸린 음식(최대 2개)을 다시 묻는다.
// 어떤 음식을 의심하는지 티가 나지 않게 가장 빨리 좋다고 한 음식을 하나 섞는다.
export function askAgain(res) {
  const line = limit(usual(res)), byTime = [...res].filter(x => x.t <= AWAY).sort((a, b) => b.t - a.t);
  const doubt = byTime.filter(x => !x.like && x.t >= line).slice(0, 2);
  const sure = byTime.filter(x => x.like).at(-1);
  return doubt.length ? [...doubt, ...(sure ? [sure] : [])].map(x => x.n) : [];
}

// 다시 물었을 때 답을 바꾸거나 또 망설여야 진짜 끌리는 것으로 본다. 두 번째는 익숙해서 빨라지므로 기준을 조금 낮춘다.
const confirmed = (x, mid) => !!x.again && x.again.t <= AWAY && (x.again.like || x.again.t >= Math.max(mid * 1.25, mid + 200));

// again 은 다시 물은 답 { like, t } 이다.
export function judge(res) {
  const all = res.map(x => ({ ...x, away: x.t > AWAY })).sort((a, b) => b.t - a.t);
  const ok = all.filter(x => !x.away), mid = usual(res), line = limit(mid);
  const doubt = ok.filter(x => !x.like && x.t >= line);
  const caught = doubt.filter(x => confirmed(x, mid)), regret = caught[0] || null; // 별로라고 했지만 끌린 것. 둘이면 더 오래 멈춘 것을 앞에 두고 나머지도 고를 수 있게 남긴다
  const cleared = regret ? null : doubt.find(x => x.again) || null; // 처음엔 느렸지만 다시 물으니 바로 별로라고 한 것
  const likes = ok.filter(x => x.like).sort((a, b) => a.t - b.t);
  const unsure = likes.slice(1).reverse().find(x => x.t >= line) || null;
  const close = likes.length > 1 && likes[1].t - likes[0].t < CLOSE;
  return { all, line, regret, caught, cleared, unsure, likes, close, sure: likes[0] || null, second: likes[1] || null };
}

export function shuffle(a, rnd = Math.random) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}

// 친구에게 보내는 결과. 주소의 # 뒤에 넣어 서버로 가지 않는다.
// 음식 하나가 네 글자: 번호(36진수) + 답(0 별로, 1 좋아, 2 별로라고 했지만 끌림) + 0.1초 단위 두 글자.
export const packDeck = (res, index) => {
  const tell = new Set(judge(res).caught.map(x => x.n));
  return res.map(x => index(x.n).toString(36) + (x.like ? 1 : tell.has(x.n) ? 2 : 0) + Math.min(99, Math.round(x.t / 100)).toString().padStart(2, '0')).join('');
};

export function unpackDeck(s, names) {
  if (!/^(?:[0-9a-z][012]\d\d){4,14}$/.test(s || '')) return null;
  const out = s.match(/.{4}/g).map(c => ({ n: names[parseInt(c[0], 36)], like: c[1] === '1', tell: c[1] === '2', t: Number(c.slice(2)) * 100 }));
  return out.every(x => x.n) && new Set(out.map(x => x.n)).size === out.length ? out : null;
}

// '아무거나' 대신 보내는 답. 결과 뒤에 몇 번째 음식으로 정했는지를 한 글자(36진수)로 붙인다.
export const packAnswer = (res, index, pick) => packDeck(res, index) + res.findIndex(x => x.n === pick).toString(36);

export function unpackAnswer(s, names) {
  const deck = unpackDeck((s || '').slice(0, -1), names), pick = deck?.[parseInt(s.at(-1), 36)];
  return pick ? { deck, pick } : null;
}

// 둘이 같은 음식에 답했을 때 함께 먹을 것. 좋아는 2점, 별로라고 했지만 끌리는 것은 1점.
export function together(mine, friend) {
  const tell = new Set(judge(mine).caught.map(x => x.n)), point = (like, tell) => (like ? 2 : tell ? 1 : 0);
  const rows = mine.flatMap(x => {
    const y = friend.find(f => f.n === x.n);
    if (!y) return [];
    const a = point(x.like, tell.has(x.n)), b = point(y.like, y.tell);
    return [{ n: x.n, mine: x, friend: y, p: a && b ? a + b : 0, both: x.like && y.like }];
  });
  rows.sort((p, q) => q.p - p.p || p.mine.t + p.friend.t - q.mine.t - q.friend.t);
  return rows[0]?.p ? rows[0] : null;
}
