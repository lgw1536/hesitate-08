// 모든 주소를 한 번씩 열어 새 주 자료로 다시 그리게 하고, 주소마다 어느 주 자료인지 적는다.
// 페이지는 누가 열어야 새로 그려진다. 그래서 오래 아무도 열지 않은 음식 페이지는 처음 연 사람에게 지난주 자료를 보여 줬다.
// .github/workflows/visit.yml이 6시간마다 돌린다. 직접 돌리려면: node scripts/visit.mjs https://hesitate-08.vercel.app
const site = process.argv[2] || 'http://localhost:3000';
const open = async path => (await fetch(site + path, { signal: AbortSignal.timeout(30000) })).text();
const week = html => html.replaceAll('<!-- -->', '').match(/\d+년 \d+월 \d+일 주/)?.[0] || '주 없음';
const paths = [...(await open('/sitemap.xml')).matchAll(/<loc>https?:\/\/[^/<]+([^<]*)<\/loc>/g)].map(m => m[1] || '/');

const round = () => Promise.all(paths.map(async p => [p, week(await open(p))]));
await round(); // 열면 그 뒤에서 다시 그린다
await new Promise(done => setTimeout(done, 15000));
const seen = await round(), weeks = new Set(seen.map(([, w]) => w));
for (const [p, w] of seen) console.log(w, p);
console.log(weeks.size === 1 ? `주소 ${seen.length}개가 모두 같은 주예요.` : '주소마다 주가 달라요. 다음에 돌릴 때 맞춰져요.');
