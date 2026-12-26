// 휴대폰 다섯 가지 크기로 화면을 열어, 첫 화면에 두 칸이 다 보이는지, 가로로 넘치지 않는지, 버튼이 충분히 높은지 잰다.
// 실행: npm install --no-save playwright && node scripts/phone.mjs https://hesitate-08.vercel.app
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const site = process.argv[2] || 'http://localhost:3000', PAGES = ['/', '/ask', '/map', '/foods', '/food/gukbap'];
const PHONES = [[360, 640], [360, 780], [390, 844], [430, 932], [740, 360]];

const browser = await chromium.launch();
const rows = await Promise.all(PHONES.map(async ([width, height]) => {
  const tab = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true }), page = await tab.newPage();
  let over = 0, low = Infinity, first;
  for (const path of PAGES) {
    await page.goto(site + path);
    await page.locator('.foot').waitFor(); // 답을 불러오는 중인 화면이 아니라 다 열린 화면을 잰다
    await page.evaluate(() => document.fonts.ready);
    const m = await page.evaluate(() => {
      const box = e => e.getBoundingClientRect(), two = [...document.querySelectorAll('.first .ans button')].map(box);
      return {
        over: Math.max(0, document.documentElement.scrollWidth - innerWidth),
        low: Math.min(...[...document.querySelectorAll('.btn, .ans button, .chips a, .chips button')].map(e => box(e).height)),
        first: two.length && `${Math.round(two[0].width)} x ${Math.round(two[0].height)}px, 아래 끝 ${Math.round(two[0].bottom)}px`,
      };
    });
    over = Math.max(over, m.over); low = Math.min(low, m.low); first ||= m.first;
  }
  return `| ${width} x ${height}${width > height ? ' (눕힘)' : ''} | ${first} | ${over ? over + 'px 넘침' : '없음'} | ${Math.round(low)}px |`;
}));
console.log('| 휴대폰 화면 | 첫 화면의 별로, 좋아 한 칸 | 가로로 넘친 곳 | 가장 낮은 버튼 |\n|---|---|---|---|\n' + rows.join('\n'));
await browser.close();
