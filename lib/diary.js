// 고른 기록으로 '어제 고른 것이 괜찮았는지' 묻고, 최근에 고른 음식을 오늘 카드에서 뺀다. 기록은 기기에만 있다.
const HOUR = 3600000;
const dayOf = at => new Date(at).toDateString();
export const daysAgo = (at, now = Date.now()) => Math.round((new Date(dayOf(now)) - new Date(dayOf(at))) / (24 * HOUR));

// 3시간이 지났고 일주일이 안 됐고 아직 답하지 않은 가장 최근 기록
export const toAsk = (log, now = Date.now()) => [...log].reverse().find(x => x.at && x.ok === undefined && now - x.at > 3 * HOUR && now - x.at < 7 * 24 * HOUR) || null;

// 오늘이나 어제 고른 음식. 이틀 연속 같은 것을 먹지 않게 카드에서 뺀다.
export const recent = (log, names, now = Date.now()) => [...new Set(log.filter(x => x.at && names.includes(x.n) && daysAgo(x.at, now) <= 1).map(x => x.n))];
