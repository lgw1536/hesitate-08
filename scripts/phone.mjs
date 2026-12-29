// 휴대폰 다섯 가지 크기로 화면을 열어 무엇이 어디에 놓이는지 잰다. 한 판을 직접 눌러 결과 화면도 잰다.
// 그다음 화면이 보이자마자 '좋아'를 눌러도 시작하는지 본다(lib/early.js).
// 실행: npm install --no-save playwright && node scripts/phone.mjs https://hesitate-08.vercel.app
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const site = process.argv[2] || 'http://localhost:3000', PAGES = ['/', '/ask', '/map', '/foods', '/food/gukbap'];
const PHONES = [[360, 640], [360, 780], [390, 844], [430, 932], [740, 360]];

// 위 끝과 아래 끝(px)
const spans = (page, list) => page.evaluate(list => list.map(s => { const b = document.querySelector(s).getBoundingClientRect(); return `${Math.round(b.top)}~${Math.round(b.bottom)}`; }), list);

// 한 판: 다섯째 카드(라멘)에서 2초 멈췄다가 '별로', 다시 물으면 '좋아', 나머지는 0.4초쯤에 누른다.
// 늘 같은 여덟 장이 나오게 난수를 고정한다.
async function play(page) {
  await page.evaluate(() => { let s = 42; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; });
  await page.locator('.first .ans .yes').tap();
  const seen = [];
  while (await page.evaluate(() => document.body.dataset.view) !== 'result') {
    const card = page.locator('.play .word');
    if (!await card.waitFor({ timeout: 3000 }).then(() => true, () => false)) break;
    const name = await card.innerText().catch(() => null);
    if (!name) continue;
    const again = seen.includes(name), slow = seen.length === 5 && !again;
    await page.waitForTimeout(again ? 700 : slow ? 2000 : 400);
    await page.locator('.play .ans button').nth(again || (seen.length > 1 && seen.length < 4) ? 1 : 0).tap();
    seen.push(name);
    await page.waitForFunction(n => document.querySelector('.play .word')?.innerText !== n, name, { timeout: 3000 }).catch(() => {});
  }
  await page.waitForTimeout(300);
}

const browser = await chromium.launch();
const rows = await Promise.all(PHONES.map(async ([width, height]) => {
  const tab = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true }), page = await tab.newPage();
  let over = 0, low = Infinity;
  const look = async () => {
    const m = await page.evaluate(() => ({
      over: Math.max(0, document.documentElement.scrollWidth - innerWidth),
      low: Math.min(...[...document.querySelectorAll('.btn, .ans button, .chips a, .chips button')].filter(e => e.offsetParent).map(e => e.getBoundingClientRect().height)),
    }));
    over = Math.max(over, m.over); low = Math.min(low, m.low);
  };
  for (const path of PAGES) {
    await page.goto(site + path);
    await page.locator('.foot').waitFor(); // 답을 불러오는 중인 화면이 아니라 다 열린 화면을 잰다
    await page.evaluate(() => document.fonts.ready);
    await look();
  }
  await page.goto(site);
  await page.evaluate(() => document.fonts.ready);
  await page.locator('body[data-view=home]').waitFor();
  const first = await spans(page, ['.first h1', '.first .lead', '.first .word', '.first .ans']);
  await play(page);
  const title = await page.locator('h1').innerText(), result = await spans(page, ['h1', '.held', '.too', '.stack .btn.main']);
  await look();
  const size = `${width} x ${height}${width > height ? ' (눕힘)' : ''}`;
  return {
    first: `| ${[size, ...first].join(' | ')} |`,
    result: `| ${[size, ...result].join(' | ')} |${title.startsWith('사실') ? '' : ` ${title}`}`,
    fit: `| ${size} | ${over ? over + 'px 넘침' : '없음'} | ${Math.round(low)}px |`,
  };
}));
console.log('첫 화면(px)\n| 휴대폰 화면 | 제목 | 한 줄 설명 | 첫 카드 | 별로, 좋아 |\n|---|---|---|---|---|\n' + rows.map(r => r.first).join('\n'));
console.log('\n결과 화면(px)\n| 휴대폰 화면 | 사실 라멘, 끌리죠? | 망설인 시간 띠 | AI의 망설임 | 정하기 버튼 |\n|---|---|---|---|---|\n' + rows.map(r => r.result).join('\n'));
console.log('\n모든 화면\n| 휴대폰 화면 | 가로로 넘친 곳 | 가장 낮은 버튼 |\n|---|---|---|\n' + rows.map(r => r.fit).join('\n'));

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
