// 휴대폰 다섯 크기로 모든 화면을 열고 한 판을 직접 눌러 보는 시험. 아래 규칙이 하나라도 깨지면 실패한다.
//  1. 어느 화면도 가로로 넘치지 않고, 어느 글자도 화면 밖으로 잘리지 않는다.
//  2. 첫 화면의 별로와 좋아는 화면 폭을 반씩 쓰고 스크롤 없이 보인다.
//  3. 세워서 쓰는 크기에서는 결과의 정하기 버튼도 스크롤 없이 보인다.
//  4. 버튼은 높이 44px 이상(글자 지도의 지역 이름과 밑줄 친 글은 빼고 잰다), 글자는 13px 이상이고, 글자와 바탕의 밝기 차이는 밝은 화면과 어두운 화면 모두 7:1 이상이다.
//  5. 글꼴이 0.7초 늦게 와도 첫 화면이 밀리지 않는다(CLS 0.1 아래. 구글이 좋다고 보는 기준).
//  6. 프로그램을 다 받기 전에 '좋아'를 눌러도 받아 두었다가 시작한다(lib/early.js).
//  7. 음식 앞에서 2초 멈추면 두 칸 위의 바늘과 휴대폰이 떨리고, 바로 누를 때와 다음 음식이 나올 때는 가만히 있다.
// 실행: npm install --no-save playwright && node scripts/phone.mjs https://hesitate-08.vercel.app
// GitHub에 올릴 때마다 .github/workflows/phone.yml이 돌린다. 뒤에 커밋을 적으면 그 커밋이 배포될 때까지 기다렸다가 잰다.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const site = process.argv[2] || 'http://localhost:3000', commit = process.argv[3], PAGES = ['/', '/ask', '/map', '/foods', '/food/gukbap'];
const PHONES = [[360, 640], [360, 780], [390, 844], [430, 932], [740, 360]], FONT = /\.woff2/;
const broken = [], must = (ok, text) => { if (!ok) broken.push(text); };

// 배포된 사이트의 첫 HTML에는 어느 커밋인지 적혀 있다(app/layout.jsx).
for (let tries = 40; commit && !(await (await fetch(site)).text()).includes(commit); tries--) {
  if (!tries) throw new Error(`10분을 기다려도 ${commit}가 배포되지 않음`);
  await new Promise(go => setTimeout(go, 15000));
}

// 화면 안에서 쓰는 도구: 색의 밝기, 글자 뒤의 바탕색, 글자와 바탕의 밝기 차이
const tools = () => {
  const light = c => { const [r, g, b] = c.match(/[\d.]+/g).map(v => v / 255).map(v => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); return .2126 * r + .7152 * g + .0722 * b; };
  const ground = e => { for (; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (!/, 0\)$|transparent/.test(c)) return c; } return 'rgb(255, 255, 255)'; };
  window.look = { ground, tone: (a, b) => { const [x, y] = [light(a), light(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); } };
};
// 화면에 지금 보이는 것을 모두 잰다.
const measure = page => page.evaluate(() => {
  const seen = e => e.checkVisibility({ visibilityProperty: true, opacityProperty: true });
  const texts = [...document.querySelectorAll('body *')].filter(e => seen(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && !e.closest('script, style, .held'));
  return {
    over: Math.max(0, document.documentElement.scrollWidth - innerWidth),
    cut: texts.filter(e => { const b = e.getBoundingClientRect(); return b.left < -1 || b.right > innerWidth + 1; }).map(e => e.innerText.slice(0, 20)),
    button: Math.min(...[...document.querySelectorAll('.btn, .ans button, .chips a, .chips button')].filter(e => seen(e) && !e.matches('.plain')).map(e => e.getBoundingClientRect().height)),
    text: Math.min(...texts.map(e => parseFloat(getComputedStyle(e).fontSize))),
    tone: Math.min(...texts.map(e => look.tone(getComputedStyle(e).color, look.ground(e)))),
  };
});
// 요소마다 자리, 여백, 글자 크기, 색을 잰 표의 줄(README의 '실제 화면에서 잰 여백과 색'). [이름, 자리를 잴 것, 글자를 잴 것, 바탕색을 읽을 것]
const FIRST = [['제목', '.first h1'], ['한 줄 설명', '.first .lead'], ['첫 물음', '.first .word'], ['`별로` 칸', '.first .ans button'], ['`좋아` 칸', '.first .ans .yes']];
const RESULT = [['망설인 시간 띠', '.held', '.held b', '.held i'], ['정하기 버튼', '.stack .btn.main'], ['기록지', '.paper', '.paper strong']];
const looks = (page, list) => page.evaluate(list => {
  const hex = c => '#' + c.match(/[\d.]+/g).slice(0, 3).map(v => Number(v).toString(16).padStart(2, '0')).join('');
  const shown = [...document.querySelectorAll('h1, h2, h3, p, .word, .btn, .chip, .held')].filter(e => e.checkVisibility()).map(e => e.getBoundingClientRect().bottom);
  return list.map(([name, box, text = box, back]) => {
    const e = document.querySelector(text), b = document.querySelector(box).getBoundingClientRect(), { color, fontSize } = getComputedStyle(e), ground = back ? getComputedStyle(document.querySelector(back)).backgroundColor : look.ground(e);
    const gap = b.top - Math.max(0, ...shown.filter(y => y <= b.top + 1)); // 바로 위에 보이는 글이나 버튼과의 사이
    return `| ${[name, `${Math.round(b.top)}~${Math.round(b.bottom)}`, Math.round(gap), Math.round(b.left), Math.round(parseFloat(fontSize)), `\`${hex(color)}\` / \`${hex(ground)}\``, `${look.tone(color, ground).toFixed(1)}:1`].join(' | ')} |`;
  });
}, list);
// 위 끝과 아래 끝(px)
const spans = (page, list) => page.evaluate(list => list.map(s => { const b = document.querySelector(s).getBoundingClientRect(); return [Math.round(b.top), Math.round(b.bottom), Math.round(b.width)]; }), list);
const open = async (page, path) => {
  await page.goto(site + path);
  await page.locator('.foot').waitFor(); // 답을 불러오는 중인 화면이 아니라 다 열린 화면을 잰다
  await page.evaluate(() => document.fonts.ready);
};

// 한 판: 넷째 음식에서 2초 멈췄다가 '별로', 다시 물으면 '좋아', 나머지는 0.4초쯤에 누른다. 늘 같은 음식 여덟 개가 나오게 난수를 고정한다.
async function play(page, size) {
  const bent = () => page.evaluate(() => document.querySelector('.tremor path').getAttribute('d').split('L').length - 1); // 바늘이 꺾인 곳의 수
  await page.evaluate(() => { Math.random = () => .999; navigator.vibrate = ms => { window.buzz = ms; return true; }; });
  await page.locator('.first .ans .yes').tap();
  const seen = [];
  while (await page.evaluate(() => document.body.dataset.view) !== 'result') {
    const card = page.locator('.play .word');
    if (!await card.waitFor({ timeout: 3000 }).then(() => true, () => false)) break;
    const name = await card.innerText().catch(() => null);
    if (!name) continue;
    const again = seen.includes(name), slow = seen.length === 4 && !again; // 처음 하나는 손 푸는 음식
    must(await bent() === 0, `${size}: ${name} 이름이 나왔는데 바늘이 떨리고 있음`);
    must(!await page.evaluate(() => window.buzz), `${size}: ${name} 이름이 나왔는데 휴대폰이 떨리고 있음`);
    await page.waitForTimeout(again ? 700 : slow ? 2000 : 400);
    if (slow) must(await bent() > 6 && await page.evaluate(() => window.buzz?.length > 6), `${size}: 2초를 멈췄는데 바늘과 휴대폰이 떨리지 않음`);
    await page.locator('.play .ans button').nth(again || seen.length === 3 || seen.length === 6 ? 1 : 0).tap();
    seen.push(name);
    await page.waitForFunction(n => document.querySelector('.play .word')?.innerText !== n, name, { timeout: 3000 }).catch(() => {});
  }
  await page.waitForTimeout(300);
}

const browser = await chromium.launch();
const phone = async ([width, height], more) => { const c = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, ...more }); await c.addInitScript(tools); return c; };
const rules = (m, where) => {
  must(m.over === 0, `${where}: 가로로 ${m.over}px 넘침`);
  must(!m.cut.length, `${where}: 화면 밖으로 잘린 글자 ${m.cut.join(', ')}`);
  must(m.button >= 44, `${where}: 버튼 높이 ${m.button}px`);
  must(m.text >= 13, `${where}: 글자 ${m.text}px`);
  must(m.tone >= 7, `${where}: 밝기 차이 ${m.tone.toFixed(1)}:1`);
  return m;
};

const rows = Promise.all(PHONES.map(async ([width, height]) => {
  const size = `${width} x ${height}${width > height ? ' (눕힘)' : ''}`, page = await (await phone([width, height])).newPage(), all = [];
  await page.addInitScript(() => { window.shift = 0; new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.shift += e.value; }).observe({ type: 'layout-shift', buffered: true }); });
  await page.route(FONT, async file => { await new Promise(go => setTimeout(go, 700)); await file.continue(); });
  await open(page, '/');
  await page.waitForTimeout(300);
  const shift = await page.evaluate(() => window.shift);
  must(shift < .1, `${size}: 글꼴이 오면서 첫 화면이 밀림(CLS ${shift.toFixed(3)})`);
  await page.unroute(FONT);
  for (const path of PAGES) {
    await open(page, path);
    all.push(rules(await measure(page), `${size} ${path}`));
  }
  await open(page, '/');
  await page.locator('body[data-view=home]').waitFor();
  const first = await spans(page, ['.first h1', '.first .lead', '.first .word', '.first .ans', '.first .ans .yes']), yes = first.pop(), ans = first[3], look = await looks(page, FIRST);
  must(ans[1] <= height, `${size}: 별로와 좋아의 아래 끝이 ${ans[1]}px`);
  must(Math.abs(yes[2] * 2 - width) <= 2, `${size}: 좋아 칸의 폭이 ${yes[2]}px`);
  await play(page, size);
  const title = await page.locator('h1').innerText();
  must(/^사실 .+, 끌리죠\?$/.test(title), `${size}: 결과 제목이 '${title}'`);
  const result = await spans(page, ['h1', '.held', '.stack .btn.main', '.paper']);
  if (height > width) must(result[2][1] <= height, `${size}: 정하기 버튼의 아래 끝이 ${result[2][1]}px`);
  look.push(...await looks(page, RESULT));
  all.push(rules(await measure(page), `${size} 결과`));
  await page.locator('.stack .btn.main').first().tap();
  await page.locator('.why .chips button').first().tap(); // 뭐가 걸렸는지 누른 화면
  all.push(rules(await measure(page), `${size} 정한 뒤`));
  const px = ([a, b]) => `${a}~${b}`, least = k => Math.min(...all.map(m => m[k]));
  return {
    title, look,
    first: `| ${[size, ...first.map(px)].join(' | ')} |`,
    result: `| ${[size, ...result.map(px)].join(' | ')} |`,
    fit: `| ${size} | ${Math.max(...all.map(m => m.over)) || '없음'} | ${Math.round(least('button'))}px | ${least('text')}px | ${least('tone').toFixed(1)}:1 | ${shift.toFixed(3)} |`,
  };
}));

const dark = (async () => {
  const page = await (await phone([390, 844], { colorScheme: 'dark' })).newPage();
  for (const path of PAGES) { await open(page, path); rules(await measure(page), `어두운 화면 ${path}`); }
})();

// 프로그램 파일을 붙잡아 두고 누른 다음, 파일을 보내 준다. 느린 인터넷에서 화면이 보이자마자 누른 것과 같다.
const early = (async () => {
  const page = await (await phone([390, 844])).newPage();
  let send; const held = new Promise(go => { send = go; });
  await page.route(/_next\/static\/.*\.js/, async file => { await held; await file.continue(); });
  page.goto(site).catch(() => {});
  await page.locator('.first .ans .yes').tap({ noWaitAfter: true });
  must(await page.evaluate(() => !document.body.dataset.view), '프로그램 파일을 붙잡지 못해서 재지 못함');
  send();
  must(await page.locator('body[data-view=play]').waitFor({ timeout: 10000 }).then(() => true, () => false), '프로그램을 받기 전에 누른 좋아를 놓침');
})();

const done = await rows;
await Promise.all([dark, early]);
await browser.close();
console.log(`${site}, 결과: ${done[0].title}\n`);
console.log('첫 화면(px)\n\n| 휴대폰 화면 | 제목 | 한 줄 설명 | 첫 물음 | 별로, 좋아 |\n|---|---|---|---|---|\n' + done.map(r => r.first).join('\n'));
console.log('\n결과 화면(px)\n\n| 휴대폰 화면 | 제목 | 망설인 시간 띠 | 정하기 버튼 | 기록지 |\n|---|---|---|---|---|\n' + done.map(r => r.result).join('\n'));
console.log('\n모든 화면\n\n| 휴대폰 화면 | 넘치거나 잘린 곳 | 가장 낮은 버튼 | 가장 작은 글자 | 가장 약한 밝기 차이 | 첫 화면 밀림(CLS) |\n|---|---|---|---|---|---|\n' + done.map(r => r.fit).join('\n'));
console.log('\n390 x 844에서 잰 여백과 색(px)\n\n| 요소 | 위에서 | 위 여백 | 옆 여백 | 글자 | 글자색 / 바탕색 | 밝기 차이 |\n|---|---|---|---|---|---|---|\n' + done[2].look.join('\n'));
console.log(broken.length ? `\n깨진 규칙 ${broken.length}개\n- ${broken.join('\n- ')}` : '\n규칙을 모두 지켰습니다.');
process.exitCode = broken.length ? 1 : 0;
