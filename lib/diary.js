// 고른 기록으로 '어제 고른 것이 괜찮았는지' 묻고, 최근에 고른 음식은 오늘 묻지 않는다. 기록은 기기에만 있다.
const HOUR = 3600000;
const dayOf = at => new Date(at).toDateString();
export const daysAgo = (at, now = Date.now()) => Math.round((new Date(dayOf(now)) - new Date(dayOf(at))) / (24 * HOUR));

// 3시간이 지났고 일주일이 안 됐고 아직 답하지 않은 가장 최근 기록
export const toAsk = (log, now = Date.now()) => [...log].reverse().find(x => x.at && x.ok === undefined && now - x.at > 3 * HOUR && now - x.at < 7 * 24 * HOUR) || null;

// 음식과 가게를 이어서 골랐으면 한 끼다. 한 번 답하면 1시간 안에 고른 것에 모두 적어 두 번 묻지 않는다.
export const rate = (log, at, ok) => log.map(x => (x.at && x.ok === undefined && Math.abs(x.at - at) < HOUR ? { ...x, ok, ...(x.at === at ? {} : { same: true }) } : x));

// 오늘이나 어제 고른 음식(최근 4가지까지. 여러 번 해 봐도 물을 음식이 모자라지 않게). 이틀 연속 같은 것을 먹지 않게 묻지 않는다.
export const recent = (log, names, now = Date.now()) => [...new Set(log.filter(x => x.at && names.includes(x.n) && daysAgo(x.at, now) <= 1).map(x => x.n).reverse())].slice(0, 4);

// 메뉴 앞에서 두 번 이상 걸렸다고 누른 까닭 가운데 가장 잦은 것(lib/worry.js). 없으면 null
export const oftenWhy = log => {
  const count = {};
  for (const x of log) if (x.why) count[x.why] = (count[x.why] || 0) + 1;
  const [key, n] = Object.entries(count).sort((a, b) => b[1] - a[1])[0] || [];
  return n > 1 ? { key, n } : null;
};
