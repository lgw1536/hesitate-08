// 가게 이름을 견주는 함수. summarize.js와 region.js가 함께 쓴다.
const KOREAN = { Hadongkwan: '하동관' }; // GenRank에 로마자로만 올라 있는 가게
export const cleanName = name => KOREAN[name] || name.replace(/\s*\([^)]*\)/g, '').trim() || name;

// 같은 가게인지 견줄 때만 쓰는 이름. 괄호와 지점 이름, 띄어쓰기를 지운다.
// 일부러 넉넉하게 같다고 보아서, 'AI 하나만 말한 가게'를 부풀리지 않는다.
export const brandKey = name => cleanName(name).replace(/\s+\S*점$/, '').replace(/(본점|직영점)$/, '').replace(/[\s·&-]/g, '').toLowerCase();

// '멘츠루'와 '멘츠루 성수', '동해루'와 '중랑구 동해루'처럼 낱말 단위로 이어지는 이름은 같은 가게로 합친다.
// '라공방'과 '마라공방'처럼 낱말 중간에서 겹치는 이름은 다른 가게라서 합치지 않는다.
export function mergeKeys(names) {
  const words = n => cleanName(n).split(/\s+/);
  const list = [...new Set(names)].sort((a, b) => brandKey(a).length - brandKey(b).length);
  const root = new Map();
  for (const n of list) {
    const k = brandKey(n), w = words(n);
    if (root.has(k)) continue;
    const tails = w.map((_, i) => brandKey(w.slice(i).join(' ')));
    root.set(k, [...new Set(root.values())].find(r => r.length >= 3 && (k.startsWith(r) || tails.includes(r))) || k);
  }
  return name => root.get(brandKey(name)) ?? brandKey(name);
}
