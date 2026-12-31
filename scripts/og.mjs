// 카카오톡과 검색 결과에 보이는 공유 그림(public/og/*.png)과 아이콘을 만든다. 첫 화면을 그대로 옮긴 모양이다: 가운데에 음식, 아래에 별로와 좋아, 그 사이에서 크게 튄 선.
// 글꼴과 색은 열어 둔 사이트의 것을 쓰고, /foods의 그림은 그 화면의 바늘을 그대로 옮긴다. 지도 그림(map.png)은 여기서 만들지 않는다.
// 실행: npm install --no-save playwright && node scripts/og.mjs https://hesitate-08.vercel.app
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { FOODS } from '../lib/foods.js';
const { chromium } = createRequire(import.meta.url)('playwright');

const site = process.argv[2] || 'http://localhost:3000', to = path => new URL(`../${path}`, import.meta.url).pathname;
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: 'light' });

await page.goto(site + '/foods');
const ai = await page.locator('.alone .beat').evaluateAll(all => all.map(e => [e.querySelector('strong').innerText, parseFloat(e.querySelector('.pen').style.getPropertyValue('--v')) / 62]));
const week = (await page.locator('.foot').innerText()).match(/\d+년 \d+월 \d+일 주/)[0];

const css = `
  body { width: 1200px; height: 630px; overflow: hidden; }
  .og { position: relative; width: 1200px; height: 630px; background: var(--bg); color: var(--ink); font-family: var(--big); }
  .og > * { position: absolute; margin: 0; }
  .name { left: 60px; top: 44px; font-size: 44px; line-height: 1; }
  .words { left: 0; right: 0; bottom: 322px; text-align: center; line-height: 1.12; }
  .cell { top: 430px; width: 600px; height: 200px; display: grid; place-items: center; font-size: 92px; background: var(--soft); }
  .cell.yes { left: 600px; background: var(--pop); }
  .og svg { left: 0; top: 0; fill: none; stroke: var(--ink); stroke-width: 11; stroke-linejoin: round; }
  .title { left: 60px; top: 128px; font-size: 118px; line-height: 1.16; }
  .sheet { left: 620px; top: 0; width: 580px; height: 630px; background: var(--soft); }
  .small { left: 60px; bottom: 48px; font: 600 30px/1 var(--text); }
`;
const draw = async (file, html) => {
  await page.evaluate(([css, html]) => { document.body.innerHTML = `<style>${css}</style><div class="og">${html}</div>`; }, [css, html]);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  await page.screenshot({ path: to(`public/og/${file}.png`) });
};
// 첫 화면 모양: size는 가운데 글자 크기
const first = (file, words, size, name = '망설임 0.8초') => draw(file, `<p class="name">${name}</p><p class="words" style="font-size:${size}px">${words}</p><div class="cell">별로</div><div class="cell yes">좋아</div>
  <svg width="1200" height="630"><path d="M0 430H540L558 406L575 444L602 322L629 456L645 412L658 430H1200" /></svg>`);

await first('home', '별로라면서 손은 멈췄다', 112, '입맛 거짓말 탐지기, 망설임 0.8초');
await first('ask', '아무거나 금지', 160, '친구가 뭐 먹을지 물었어요');
for (const f of FOODS) await first(f.slug, f.name, 184);

// /foods: AI의 바늘을 위에서 아래까지 한 번에 긋는다
const pick = Array.from({ length: 7 }, (_, k) => ai[Math.round(k * (ai.length - 1) / 6)]), row = 630 / pick.length, axis = 200;
const trace = pick.map(([, v], k) => { const mid = (k + .5) * row; return `V${mid - 13}L${axis + 330 * v} ${mid}L${axis} ${mid + 13}`; }).join('');
await draw('foods', `<p class="name">망설임 0.8초</p><p class="title">AI가 가장<br>못 고르는<br>음식</p><p class="small">GenRank.com, ${week}</p><div class="sheet"></div>
  <svg width="1200" height="630"><g transform="translate(620 0)"><path d="M${axis} 0${trace}V630" /></g></svg>${pick.map(([n], k) => `<p style="right:${1200 - 620 - axis + 28}px;top:${(k + .5) * row - 26}px;font-size:46px;line-height:52px">${n}</p>`).join('')}`);

// 아이콘: app/icon.svg를 크기만 바꿔 찍는다. 휴대폰이 스스로 모서리를 깎으므로 둥근 모서리는 뺀다
const icon = readFileSync(to('app/icon.svg'), 'utf8').replace(' rx="7"', '');
for (const [file, size] of [['app/apple-icon.png', 180], ['public/icon-192.png', 192], ['public/icon-512.png', 512]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${icon}`);
  writeFileSync(to(file), await page.screenshot());
}
await browser.close();
