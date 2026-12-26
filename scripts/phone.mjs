// 휴대폰 다섯 가지 크기로 화면을 열어, 첫 화면에 두 칸이 다 보이는지, 가로로 넘치지 않는지, 버튼이 충분히 높은지 잰다.
// 그다음 화면이 보이자마자 '좋아'를 눌러도 시작하는지 본다(lib/early.js).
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

// 프로그램 파일을 붙잡아 두고 누른 다음, 파일을 보내 준다. 느린 인터넷에서 화면이 보이자마자 누른 것과 같다.
const tab = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), page = await tab.newPage();
let send; const held = new Promise(go => { send = go; });
await page.route(/_next\/static\/.*\.js/, async file => { await held; await file.continue(); });
page.goto(site).catch(() => {});
await page.locator('.first .ans .yes').tap({ noWaitAfter: true });
const early = await page.evaluate(() => !document.body.dataset.view); // 아직 프로그램이 돌지 않는다
send();
await page.locator('body[data-view=play]').waitFor({ timeout: 10000 });
console.log(early ? '\n프로그램 파일이 오기 전에 누른 좋아를 받아 두었다가 시작했습니다.' : '\n파일을 붙잡지 못해서 재지 못했습니다.');
await browser.close();
