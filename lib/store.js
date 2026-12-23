// 기기에만 남기는 것. 저장이 막힌 브라우저(비공개 창 등)에서는 기록 없이 쓴다.
const KEY = 'hesitate-log';

export const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
export const write = (key, value) => { try { localStorage.setItem(key, value); } catch { /* 저장하지 못해도 고르기는 된다 */ } };

export const readLog = () => {
  try {
    const a = JSON.parse(read(KEY));
    return Array.isArray(a) ? a.filter(x => x && typeof x.n === 'string' && Number.isFinite(x.t)) : [];
  } catch { return []; }
};
export const writeLog = log => write(KEY, JSON.stringify(log.slice(-30)));
