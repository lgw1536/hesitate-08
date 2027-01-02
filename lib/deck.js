// 오늘 물을 음식 여덟 개를 GenRank 자료로 뽑고, 다 답한 뒤에 나와 AI가 어디서 망설였는지 한 기록지에 놓는다.
import { shuffle, judge } from './hesitation.js';
import { topRate } from './summarize.js';
import { sec } from './korean.js';

// 같은 질문을 여러 번 물었을 때 가장 많이 나온 가게가 열 번 중 일곱 번은 나와야 AI가 바로 고른 음식으로 본다.
export const SURE = .7;
export const unsure = f => topRate(f) < SURE;

// 가장 많이 나온 가게가 몇 번 나왔는지: '24번 모두' 또는 '24번 중 22번'
export const times = ({ trials, shops: [top] }) => `${trials}번 ${top.count === trials ? '모두' : `중 ${top.count}번`}`;

// 맛은 취향마다 다르다고 말해 놓고(lib/excuse.js의 says) 답은 늘 비슷했던 음식
export const lied = f => f.says > 0 && !unsure(f);

// 그렇게 말한 AI 가운데, 내 취향을 묻기도 전에 가게부터 댄 AI의 수(lib/excuse.js의 asksFirst)
export const hasty = f => f.ais.filter(a => a.says && a.first && !a.asks).length;

// 먹어 본 적 없는 AI가 자기 입맛을 말한 답(lib/excuse.js의 palateOf). 짧은 말이 앞에 온다.
export const votes = f => f.ais.filter(a => a.own).sort((a, b) => a.own.length - b.own.length);
// 음식 페이지와 검색 설명에 함께 쓰는 문장: AI 몇 개가 자기 입맛을 말했고, 몇 개가 맛은 취향마다 다르다고 했는지
export const confess = f => {
  const n = votes(f).length;
  return (n ? `먹어 본 적 없는 AI ${n}개가 자기 입맛을 말했${f.says ? '고, ' : '어요.'}` : '') + (f.says ? `${n ? '' : 'AI '}${f.ais.length}개 중 ${f.says}개는 맛이 취향마다 다르다고 했어요.` : '');
};

// AI가 바로 고른 음식과 AI도 망설인 음식을 반씩 뽑아 섞는다. 매주 새 자료가 나오면 어느 쪽인지도 다시 정해진다.
// skip: 최근에 고른 음식. 빼고 나서 한쪽이 모자라면 다른 쪽에서 채운다.
export function deal(foods, skip = [], size = 8, rnd = Math.random) {
  const left = shuffle(foods.filter(f => !skip.includes(f.name)), rnd), shaky = left.filter(unsure), sure = left.filter(f => !unsure(f));
  const half = Math.min(shaky.length, Math.max(size / 2, size - sure.length));
  return shuffle([...shaky.slice(0, half), ...sure.slice(0, size - half)], rnd).map(f => f.name);
}

// ai: AI가 망설인 음식, both: 그 가운데 나도 망설인 음식, me: AI는 바로 골랐는데 나는 망설인 음식
// 내가 망설였는지는 결과와 같은 기준(평소의 1.5배, 0.3초 이상)으로 본다.
export function alike(foods, all) {
  const cards = all.filter(x => !x.away).flatMap(x => { const food = foods.find(f => f.name === x.n); return food ? [{ ...x, food }] : []; });
  if (!cards.length) return { ai: [], both: [], me: [] };
  const { line } = judge(cards), slow = cards.filter(x => x.t >= line);
  return { ai: cards.filter(x => unsure(x.food)), both: slow.filter(x => unsure(x.food)), me: slow.filter(x => !unsure(x.food)) };
}

// AI의 말과 답을 견준다. 말은 맛이 취향마다 다르다고 한 답의 수(lib/excuse.js의 says)이고, 답은 같은 질문을 여러 번 물었을 때 정말 달랐는지다.
// caught: 다르다더니 늘 비슷하게 답한 음식(많이 말한 차례), loose: 물을 때마다 답이 바뀐 음식, rest: 그런 말도 없었고 답도 덜 바뀐 음식
export function twoFaced(foods) {
  const share = f => f.says / f.ais.length;
  return {
    caught: foods.filter(lied).sort((a, b) => share(b) - share(a) || topRate(b) - topRate(a)),
    loose: foods.filter(unsure).sort((a, b) => topRate(b) - topRate(a)),
    rest: foods.filter(f => !f.says && !unsure(f)),
  };
}

// AI의 바늘이 흔들린 정도(0~1): 같은 질문을 여러 번 물었을 때, 가장 많이 나온 가게도 빠진 비율. 24번 모두 같은 가게면 0, 24번 중 7번이면 17/24
export const wobble = f => 1 - topRate(f);

const answer = x => [sec(x.t), x.like ? '좋아' : '별로'];

// 거짓말 탐지 기록지(components/Trace.jsx)와 공유 그림(lib/card.js)에 그릴 것. 두 바늘이 줄마다 튀는 길이(me, ai)는 0~1이다.
// 왼쪽 바늘은 내가 멈춘 시간이다. 오른쪽 바늘은 GenRank에서 여러 번 물은 AI의 답이다: 음식이면 답이 흔들린 정도, 가게를 고를 때면 그 가게를 말한 횟수.
// 친구와 같은 음식에 답했으면 오른쪽은 친구가 멈춘 시간이다. slow: 망설였다고 보는 시간(lib/hesitation.js의 judge), 사람 쪽에는 그보다 길게 멈춘 줄에만 글을 붙인다.
// AI가 말한 횟수에는 줄마다 그 횟수가 나온 GenRank 질문(가게면 그 가게) 페이지를 href로 단다. meSay와 aiSay는 화면을 읽어 주는 프로그램이 읽을 말이다.
export function record(cards, { foods, food, friend, slow, hit }) {
  const longest = Math.max(1000, ...[...cards, ...(friend || [])].filter(x => !x.away).map(x => x.t)), most = food?.shops[0].count;
  const rows = cards.map(x => {
    const row = { n: x.n, t: x.away ? 0 : x.t, hit: x.n === hit, me: x.away ? 0 : x.t / longest, meText: !x.away && x.t >= slow ? answer(x) : null, meSay: x.away ? '자리를 비움' : answer(x).join(' 멈추고 ') };
    if (friend) {
      const y = friend.find(f => f.n === x.n);
      return { ...row, ai: y ? y.t / longest : 0, aiText: y && (y.t >= slow || y.tell) ? answer(y) : null, aiSay: y ? answer(y).join(' 멈추고 ') : '답하지 않음' };
    }
    const f = food || foods.find(f => f.name === x.n), shop = food ? food.shops.find(s => s.name === x.n) : f.shops[0], count = shop?.count || 0;
    return food
      ? { ...row, of: f.trials, ai: count / most, aiText: [`${count}번`], aiSay: `${f.trials}번 중 ${count}번 말함`, href: shop?.url || f.source }
      : { ...row, of: f.trials, ai: wobble(f), aiText: unsure(f) ? [`${count}번만`, '같은 답'] : [`${count}번${count === f.trials ? ' 모두' : ''}`], aiSay: `${f.trials}번 중 ${count}번 ${shop.name}`, href: f.source };
  });
  const asked = new Set(rows.map(r => r.of)), same = asked.size === 1; // 질문이 새로 생긴 주에는 음식마다 물은 횟수가 다르다
  if (!friend && !food && !same) rows.forEach((r, k) => { r.aiText[0] = `${foods.find(f => f.name === cards[k].n).shops[0].count}/${r.of}번`; });
  return { rows, heads: [['나', '손이 멈춘 시간'], friend ? ['친구', '손이 멈춘 시간'] : ['AI', food ? `${food.trials}번 중 말한 횟수` : `${same ? `${[...asked][0]}번` : '여러 번'} 물었을 때`]] };
}

// AI 말을 들으면 무엇을 먹게 되는지: 내가 본 음식 가운데 AI의 답이 가장 덜 흔들린 것. 같으면 AI들이 댄 가게가 적은 쪽이다.
export const aiPick = (foods, cards) => foods.filter(f => cards.some(x => x.n === f.name)).sort((a, b) => wobble(a) - wobble(b) || a.again.pairs - b.again.pairs)[0] || null;
