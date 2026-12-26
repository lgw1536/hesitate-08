// 한 번 더 묻는 것이 정말 오판을 줄이는지 난수로 만든 사람에게 시험한다. 실행: node scripts/simulate.mjs
// 누르는 시간은 로그 정규 분포이고, 들쭉날쭉한 정도(sd)가 클수록 집중하지 못하는 사람이다. 실제 사람으로 잰 값은 아니다.
import { readSpeed, fastest, hesitation, judge, askAgain, SLOWEST } from '../lib/hesitation.js';

const PEOPLE = 20000, READ = 75; // READ: 세 글자 읽는 시간(ms)
const normal = () => { let u = 0; for (let k = 0; k < 12; k++) u += Math.random(); return u - 6; };

// warm: 손 푸는 카드 수(다시 온 사람은 0), pull: 별로라고 눌렀지만 끌리는 음식에서 더 걸리는 시간(없으면 0)
function trial({ sd, warm, pull }) {
  const press = ms => ms * Math.exp(sd * normal());
  const base = warm ? readSpeed(Array.from({ length: warm }, () => ({ n: 3, t: press(650) + READ }))) : SLOWEST;
  const raw = Array.from({ length: 8 }, (_, k) => ({ n: '음식' + k, like: k > 0 && Math.random() < .5, t: press(650) + READ + (k ? 0 : pull) }));
  const now = fastest(raw, base), fix = x => ({ ...x, t: hesitation(x.t, 3, now) });
  const first = raw.map(fix), again = askAgain(first);
  const second = first.map(x => (again.includes(x.n) ? { ...x, again: fix({ like: x.like, t: press(550) + READ + (x.n === '음식0' ? pull * .8 : 0) }) } : x));
  return { once: first.some(x => !x.like && again.includes(x.n)), found: judge(second).regret?.n };
}

const rate = (o, ok) => { let n = 0; for (let k = 0; k < PEOPLE; k++) n += ok(trial(o)); return (100 * n / PEOPLE).toFixed(0) + '%'; };
console.log('손 풀기 | 들쭉날쭉 | 한 번만 물으면 오판 | 두 번 물으면 오판 | 0.9초 끌린 음식을 찾음');
for (const warm of [2, 1, 0]) for (const sd of [.25, .35, .45])
  console.log([warm + '장', sd, rate({ sd, warm, pull: 0 }, r => r.once), rate({ sd, warm, pull: 0 }, r => !!r.found), rate({ sd, warm, pull: 900 }, r => r.found === '음식0')].join(' | '));
