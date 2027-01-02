// 망설인 답이 정말 더 잘 바뀌는지, 사람이 음식을 두 번씩 고른 공개 실험 자료에 이 앱의 기준(lib/hesitation.js)을 그대로 대 본다.
// 자료: Folke, Jacobsen, Fleming, De Martino(2016), Explicit representation of confidence informs future value-based decisions의 실험 1.
//       네 시간 굶은 28명이 간식 둘 중 하나를 고르는 물음 120가지에 두 번씩 답했다. 자료는 저장소에 옮겨 담지 않고, 센 숫자만 data/reask.json에 적는다.
// 실행: node scripts/reask.mjs
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { fastest, hesitation, judge, median, SLOWEST } from '../lib/hesitation.js';

const DATA = 'https://raw.githubusercontent.com/BDMLab/Folke_De_Martino_NHB_2016_Github/4ee3bfcef6111bd443b1f2675d9302150aa9efb1/data/exp1_main_data.csv';
const group = (xs, key) => [...xs.reduce((m, x) => m.set(key(x), [...(m.get(key(x)) || []), x]), new Map()).values()];

export function count(csv) {
  const [head, ...lines] = csv.split(/\r\n|\r|\n/).filter(Boolean).map(l => l.split(','));
  const rows = lines.map(l => Object.fromEntries(head.map((k, i) => [k, l[i]]))), pick = r => (r.Chose_right === '1' ? r.Right_Item : r.Left_Item);
  const people = group(rows, r => r.Participant).map(mine => {
    const again = new Map(mine.filter(r => r.Presentation === '2').map(r => [r.Pair, pick(r)])); // 같은 짝을 다시 물었을 때의 답. 좌우는 바뀌어 나온다
    const raw = mine.filter(r => r.Presentation === '1').map(r => ({ n: '', like: true, t: r.RT * 1000, changed: again.get(r.Pair) !== pick(r) }));
    const now = fastest(raw, SLOWEST), { all, line } = judge(raw.map(x => ({ ...x, t: hesitation(x.t, 0, now) }))); // 가장 빨리 고른 것을 읽고 누르는 시간으로 보고 뺀다
    const ok = all.filter(x => !x.away);
    return { pairs: all.length, slow: ok.filter(x => x.t >= line), quick: ok.filter(x => x.t < line) };
  });
  const rate = xs => xs.filter(x => x.changed).length / (xs.length || 1);
  const sum = k => { const xs = people.flatMap(p => p[k]); return { n: xs.length, changed: xs.filter(x => x.changed).length, t: Math.round(median(xs.map(x => x.t))) }; }; // t: 손이 멈춘 시간의 가운뎃값(ms)
  const slow = sum('slow'), quick = sum('quick'), pairs = people.reduce((n, p) => n + p.pairs, 0);
  return { people: people.length, pairs, away: pairs - slow.n - quick.n, more: people.filter(p => rate(p.slow) > rate(p.quick)).length, slow, quick };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const res = await fetch(DATA);
  if (!res.ok) throw new Error(`실험 자료를 받지 못함: ${res.status}`);
  const r = count(await res.text());
  writeFileSync(new URL('../data/reask.json', import.meta.url), JSON.stringify(r) + '\n');
  const say = ({ n, changed }) => `${n}개 중 ${changed}개(${(100 * changed / n).toFixed(1)}%)`;
  console.log(`망설인 답 ${say(r.slow)}, 바로 고른 답 ${say(r.quick)}가 다시 물었을 때 바뀜. ${r.people}명 중 ${r.more}명은 망설인 답이 더 많이 바뀜.`);
}
