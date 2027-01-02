// 맛을 물은 햄버거 질문에서 먹어 본 적 없는 AI가 자기 입맛을 말한 답을 여러 주에 걸쳐 센다.
// 이번 주는 API 응답(lib/genrank.js)에서 바로 세고, 지난 주들은 scripts/palate.mjs가 같은 API에서 한 주씩 읽어 data/palate.json에 적어 둔 것을 쓴다. 지난 주의 답은 다시 바뀌지 않는다.
import past from '../data/palate.json' with { type: 'json' };

// 한 주의 답에서 센 것. says: 맛은 취향마다 다르다고 한 답, asks: 가게를 대기 전에 내 취향을 물은 답, votes: 자기 입맛을 말한 답
export const tally = ({ week, ais }) => ({
  week, answers: ais.length, says: ais.filter(a => a.says).length, asks: ais.filter(a => a.asks).length,
  votes: ais.filter(a => a.own).map(a => ({ ai: a.name, own: a.own, pick: a.pick })),
});

export function palate(foods, weeks = past.weeks) {
  const food = foods.find(f => f.slug === past.slug), all = [...weeks.filter(w => w.week < food.week), tally(food)];
  const votes = all.flatMap(w => w.votes.map(v => ({ ...v, week: w.week }))), most = xs => [...xs.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map())].sort((a, b) => b[1] - a[1]);
  const [[shop, same] = []] = most(votes.map(v => v.pick)); // 자기 입맛이라고 가장 많이 말한 가게와 그 수
  // AI마다 가장 길게 말한 것을 옮긴다. times: 그 AI가 자기 입맛을 말한 주의 수
  const ais = most(votes.map(v => v.ai)).map(([ai, times]) => ({ ...votes.filter(v => v.ai === ai).sort((a, b) => b.own.length - a.own.length)[0], times }));
  return { food, weeks: all, answers: all.reduce((n, w) => n + w.answers, 0), votes, shop, same, ais };
}
