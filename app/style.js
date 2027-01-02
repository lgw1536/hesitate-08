// 화면의 색, 글자, 여백, 배치를 모두 여기서 정한다. 파일로 따로 받지 않고 HTML에 넣어 보내서(app/layout.jsx),
// 친구가 준 링크를 처음 여는 휴대폰에서도 첫 화면이 모양 없이 깜빡이지 않는다.
const css = `/*
  휴대폰을 기준으로 쓴다. 폭 360px에서 먼저 맞추고, 컴퓨터 배치는 맨 아래 @media (min-width: 800px)에서만 더한다.
  글자 크기는 clamp(가장 작게, 화면 폭의 몇 %, 가장 크게)로 정해서 360px과 430px 휴대폰에서 줄바꿈이 비슷하다.
*/

/* ---------- 색과 글꼴: 바탕 하나, 글자 하나, 눌러야 할 것과 봐야 할 것에만 쓰는 흰색 하나 ---------- */
:root {
  color-scheme: light dark;
  --bg: light-dark(#ff8038, #1d0f08);
  --ink: light-dark(#1d0f08, #ffe9dc); /* 바탕과 밝기 차이 7.5:1, 어두운 화면 16:1 */
  --pop: light-dark(#fff, #ff8038);
  --popink: #1d0f08;
  --soft: light-dark(#ffa36d, #3a2114);
  --big: var(--f-big), 'IBM Plex Sans KR', sans-serif;
  --text: var(--f-text), system-ui, sans-serif;
}

/* ---------- 바탕 ---------- */
* { box-sizing: border-box; min-width: 0; }
html, body { height: 100%; }
body {
  margin: 0;
  background: var(--bg);
  color: var(--ink);
  font: 16px/1.6 var(--text);
  overflow-x: clip;
  word-break: keep-all; /* 한국어를 낱말 가운데에서 끊지 않는다 */
  overflow-wrap: anywhere; /* 긴 가게 이름이 360px 화면 밖으로 나가지 않게 한다 */
  -webkit-tap-highlight-color: transparent; /* 누를 때 뜨는 파란 네모를 없앤다. 대신 아래 :active에서 누른 곳이 옅어진다 */
}
.wrap { max-width: 640px; margin: auto; padding: 28px 20px 40px; }
.wrap > section { margin-top: 56px; }

/* ---------- 글 ---------- */
h1, h2 {
  font-family: var(--big);
  font-weight: 400;
  line-height: 1.1;
  margin: 0;
  letter-spacing: -.01em;
  text-wrap: balance;
}
h1 { font-size: clamp(42px, 12.5vw, 76px); } /* 360px 휴대폰에서 45px */
h1:focus { outline: none; }
h2 { font-size: clamp(28px, 8vw, 42px); }
h3, .sub { font: bold 18px/1.6 var(--text); letter-spacing: 0; margin: 34px 0 8px; } /* 작은 제목. 화면마다 제목 단계가 건너뛰지 않게 h2에도 쓴다 */
p { margin: 10px 0; }
small { font-size: 13.5px; line-height: 1.55; }
a { color: inherit; text-underline-offset: 3px; }
.lead {
  font-family: var(--big);
  font-size: clamp(21px, 6vw, 28px);
  line-height: 1.3;
  margin: 16px 0 6px;
  text-wrap: balance;
}
.src { font-size: 13.5px; line-height: 1.5; display: inline-block; padding: 4px 0; margin-right: 10px; }
.srcs { font-size: 13.5px; line-height: 1.9; } /* 여러 질문을 함께 센 숫자의 출처. 한 줄로 모으고 손가락이 닿게 줄을 띄운다 */

/* ---------- 첫 화면: 설명 대신 첫 물음이 놓여 있다. 제목, 한 줄, 음식, 별로와 좋아가 휴대폰 한 화면에 꼭 찬다 ---------- */
.first { display: flex; flex-direction: column; min-height: calc(100svh - 28px); } /* 28px은 .wrap의 위 여백 */
[data-early] .ans { opacity: .55; } /* 준비되기 전에 누른 것도 받았다고 알린다(components/Early.jsx) */
[data-link] .first > :not(h1) { display: none; } /* 친구나 가게 링크로 왔으면 첫 물음을 보여 주지 않고 잠깐 기다린다 */
[data-link] .first::after { content: '잠깐만요, 여는 중이에요.'; margin-top: 18px; }
.notice + .first { min-height: calc(100svh - 126px); } /* 알림이 떠도 별로와 좋아가 첫 화면에 남는다 */
.notice + .first { --pen: 40px; }
.notice + .first .stage { padding: 6px 0 calc(var(--pen) + 6px); }
.notice + .first .ans button { min-height: min(28svh, 250px); }
.first .lead span { display: block; white-space: nowrap; } /* 글꼴이 늦게 와도 늘 두 줄이라 아래가 밀리지 않는다 */
.first .lead + p { margin: 4px 0 0; text-wrap: balance; }
.first { --pen: min(8.5svh, 72px); }
.first .stage { padding: 12px 0 calc(var(--pen) + 10px); }
.first .word { font-size: clamp(56px, 19vw, 116px); }
.first .ans { margin: 0 calc(50% - 50vw); }
.first .ans button { min-height: min(34svh, 250px); }
.first .ask { margin-top: 18px; }
.first .ask h2 { font-size: clamp(24px, 7vw, 32px); margin-bottom: 14px; }
.after { margin-top: 24px; font-size: 18px; }

/* ---------- 첫 화면의 선: 별로 위를 빠르게 지나다 좋아 앞에서 딱 0.8초 멈췄다가 넘어간다 ---------- */
.needle { position: relative; z-index: 1; display: flex; align-items: flex-end; height: 0; margin: 0 calc(50% - 50vw); pointer-events: none; }
.needle i { flex: 1; height: 4px; background: var(--ink); transform-origin: 0 50%; animation: fill .4s .3s linear both; }
.needle i:last-child { animation-delay: 1.5s; }
.needle svg { width: 60px; height: var(--pen); margin-bottom: 2px; overflow: visible; fill: none; stroke: var(--ink); stroke-width: 4; stroke-linejoin: round; animation: stall .8s .7s linear both; }
.needle path { vector-effect: non-scaling-stroke; }
@keyframes stall { from { clip-path: inset(-20px 100% -20px 0); } to { clip-path: inset(-20px 0 -20px 0); } }
@media (max-height: 480px) { /* 휴대폰을 눕혔을 때도 두 버튼이 첫 화면에 남는다 */
  .wrap { padding-top: 12px; }
  .first { min-height: calc(100svh - 12px); }
  .wrap > .notice { margin-bottom: 6px; padding: 5px 12px; font-size: 13px; }
  .notice + .first { min-height: calc(100svh - 70px); }
  .notice + .first h1 { font-size: 22px; }
  .notice + .first .lead + p { display: none; }
  .notice + .first .stage { padding: 0; }
  .notice + .first .word { font-size: 32px; }
  .first h1 { font-size: 28px; }
  .first .lead { font-size: 17px; margin: 4px 0 0; }
  .first .lead span { display: inline; }
  .first .lead + p { font-size: 14px; margin: 0; }
  .first .stage { padding: 8px 0; }
  .first .word { font-size: 46px; }
  .needle { display: none; }
}

/* ---------- 글자 지도: 상자도 색 단계도 없이 글자 크기로만 읽는다. 글자 넓이가 AI가 말한 가게 수다 ---------- */
.map { position: relative; aspect-ratio: 8 / 9; margin: 28px 0 20px; container-type: inline-size; }
.map button {
  position: absolute;
  translate: -50% -50%;
  min-width: 40px;
  min-height: 36px;
  padding: 4px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--ink);
  font: 400 max(18px, calc(var(--s) * 3.6cqw))/1 var(--big);
  white-space: nowrap;
  cursor: pointer;
  touch-action: manipulation;
}
.map sup { font: 600 max(13px, .28em)/1 var(--text); vertical-align: super; margin-left: .12em; }
.map .none { padding: 4px 9px; background: var(--pop); color: var(--popink); } /* 흰색: 한 번도 안 나온 곳 */
.map [aria-pressed='true'] { text-decoration: underline; text-decoration-thickness: .08em; text-underline-offset: .14em; }
.found { min-height: 150px; }
.found .sub { margin-top: 0; font-family: var(--big); font-weight: 400; font-size: 26px; line-height: 1.2; }

/* ---------- 버튼: 엄지로 누르기 좋게 높이 52px, 시작 버튼은 72px ---------- */
.btn {
  display: block;
  width: 100%;
  min-height: 52px;
  padding: 12px 18px;
  border: 2px solid var(--ink);
  border-radius: 10px;
  background: transparent;
  color: var(--ink);
  font: 600 17px/1.35 var(--text);
  text-align: left;
  text-decoration: none;
  cursor: pointer;
  touch-action: manipulation; /* 두 번 눌러도 화면이 확대되지 않는다 */
}
.btn.main { background: var(--pop); color: var(--popink); border-color: var(--pop); }
.btn.go { min-height: 72px; font-size: 21px; text-align: center; }
.btn.plain { border: 0; padding-left: 0; font-size: 15px; text-decoration: underline; width: auto; }
:focus-visible { outline: 3px solid var(--ink); outline-offset: 3px; }
a:active, button:active { opacity: .7; } /* 누르는 동안만 옅어져서 눌린 것을 안다 */
.stack { display: grid; gap: 10px; margin: 22px 0 6px; }
.stack + p { margin-top: 18px; }
.two { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.two .btn { text-align: center; }

/* ---------- 고르는 화면: 한 손으로 쓴다. 아래쪽 36%가 별로와 좋아 두 칸이고, 주소창이 접혀도 100dvh로 꽉 찬다 ---------- */
.play {
  position: fixed;
  inset: 0;
  z-index: 2;
  height: 100dvh;
  display: flex;
  flex-direction: column;
  background: var(--bg);
}
.hint { position: absolute; left: 16px; right: 96px; top: 14px; margin: 0; }
.quit { position: absolute; right: 16px; top: 6px; min-height: 44px; padding: 8px 0; }
.stage { flex: 1; display: grid; place-items: center; text-align: center; padding: 64px 20px 20px; }
.word { font-family: var(--big); font-size: clamp(44px, 15vw, 116px); line-height: 1.1; }
.word.long { font-size: clamp(34px, 10.5vw, 84px); } /* 일곱 글자가 넘는 가게 이름 */
.note { font-family: var(--big); font-size: clamp(24px, 7vw, 34px); line-height: 1.35; margin: 0; }
/* 두 칸 위의 곧은 선. 망설이면 떨리면서 높이 튄다(components/Needle.jsx의 Live). 자리를 차지하지 않아서 음식 이름과 두 칸은 움직이지 않는다 */
.tremor { position: relative; z-index: 1; flex: none; width: 100%; height: 108px; margin: -86px 0 -22px; pointer-events: none; fill: none; stroke: var(--ink); stroke-width: 4; stroke-linejoin: round; }
.dot { width: 12px; height: 12px; border-radius: 50%; background: var(--ink); }
.ans { display: grid; grid-template-columns: 1fr 1fr; }
.ans button {
  min-height: min(36dvh, 280px);
  padding-bottom: env(safe-area-inset-bottom); /* 아래 막대가 있는 휴대폰 */
  border: 0;
  border-radius: 0;
  background: var(--soft);
  color: var(--ink);
  font-family: var(--big);
  font-weight: 400;
  font-size: clamp(28px, 8vw, 44px);
  text-align: center;
  cursor: pointer;
  user-select: none;
  touch-action: manipulation;
}
.ans .yes { background: var(--pop); color: var(--popink); }
.ans kbd { font: 600 .6em var(--text); opacity: .7; margin: 0 .5em; }
@media not all and (hover: hover) and (pointer: fine) {
  .ans kbd { display: none; } /* 화살표 안내는 키보드가 있는 기기에만 */
}

/* ---------- 결과: 망설인 시간만큼 실제 속도로 차오르는 띠(화면 폭 전체)와 막대 ---------- */
.held {
  position: relative;
  height: 84px;
  margin: 20px calc(50% - 50vw);
  background: var(--soft);
  display: flex;
  align-items: center;
}
.held i { position: absolute; inset: 0; background: var(--pop); transform-origin: 0 50%; animation: fill var(--t) linear both; }
.held b {
  position: relative;
  width: 100%;
  max-width: 640px;
  margin: auto;
  padding: 0 20px;
  color: var(--popink);
  font-family: var(--big);
  font-weight: 400;
  font-size: 52px;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}
.stop { margin-top: 44px; }

/* ---------- 거짓말 탐지 기록지: 가운데에 음식, 왼쪽에 나, 오른쪽에 AI. 종이가 내려오는 동안 두 바늘이 함께 긋는다 ---------- */
.paper { position: relative; margin: 18px calc(50% - 50vw) 6px; padding: 18px 28px 20px; background: var(--soft); }
.paper > :not(.holes) { max-width: 600px; margin-left: auto; margin-right: auto; }
.holes { position: absolute; top: 0; left: 4px; width: 14px; height: 100%; stroke: var(--bg); stroke-width: 9; stroke-linecap: round; stroke-dasharray: 0 22; }
.holes + .holes { left: auto; right: 4px; }
.alone { display: grid; grid-template-columns: max-content minmax(0, 1fr); margin: 0; padding: 0; list-style: none; } /* AI 바늘 하나만 있는 기록지(/foods) */
.alone strong { text-align: right; }
.trace { display: grid; grid-template-columns: minmax(0, 1fr) max-content minmax(0, 1fr); }
.who { margin: 0 0 12px; font-size: 13.5px; line-height: 1.4; }
.who b { font: 400 26px/1.1 var(--big); }
.who.ai { text-align: right; }
.beat { display: contents; }
.beat strong { padding: 0 12px; font: 400 20px/46px var(--big); text-align: center; }
.pen { position: relative; height: 46px; }
.pen svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; fill: none; stroke: var(--ink); stroke-width: 3; stroke-linejoin: round; }
.pen path { vector-effect: non-scaling-stroke; }
.pen.ai svg { transform: scaleX(-1); }
.pen span, .pen a { position: absolute; top: 50%; right: calc(var(--v) + 8px); translate: 0 -50%; font-size: 13.5px; line-height: 1.3; text-align: right; white-space: nowrap; }
.pen a { padding: 6px 10px 6px 0; text-decoration: none; } /* 횟수를 누르면 그 숫자가 나온 GenRank 질문이 열린다 */
.pen a b { text-decoration: underline; text-underline-offset: 3px; }
.pen.me a { padding: 6px 0 6px 10px; }
.pen.ai span, .pen.ai a { right: auto; left: calc(var(--v) + 8px); text-align: left; }
.trace.long strong { font-size: 17px; padding: 0 9px; } /* 가게 이름처럼 긴 이름이 섞였을 때 */
.hit .me path { fill: var(--pop); }
.hit strong { margin: 0 -1px; padding: 0 13px; background: var(--pop); color: var(--popink); } /* 선 밑으로 1px 들어가서 틈이 보이지 않는다 */
.live .pen svg { animation: print var(--t) var(--d) linear both; }
.live .pen span, .live .pen a { animation: show .15s calc(var(--d) + var(--t)) both; }
@keyframes print { from { clip-path: inset(0 -20px 100% -20px); } to { clip-path: inset(-1px -20px); } }
.sr { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; list-style: none; }
.too { margin: 22px 0; } /* 내 띠 바로 아래에 놓는 AI의 망설임. 네모 하나가 AI에게 한 번 물은 것이다 */
.too p { margin: 10px 0 0; }
.too p + .dots { margin-top: 18px; }
.rows {
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr);
  gap: 14px 12px;
  align-items: center;
  margin: 16px 0;
  padding: 0;
  list-style: none;
}
.row { display: contents; }
.row b, .row b a { font-family: var(--big); font-weight: 400; font-size: 21px; line-height: 1.2; }
.row b { max-width: 44vw; }
.track { display: flex; align-items: center; gap: 8px; font-size: 14.5px; }
.track i { flex: none; height: 4px; min-width: 4px; border-radius: 2px; background: var(--ink); }
.track span { flex: none; max-width: 70%; }
.hit .track i { height: 12px; border-radius: 6px; background: var(--pop); }
.under { grid-column: 1 / -1; margin-top: -12px; }
@keyframes fill { from { transform: scaleX(0); } }
@keyframes show { from { opacity: 0; } }
body[data-view='result'] .about { display: none; }

/* ---------- 정한 뒤: 뭐가 걸렸는지 누르면 칸이 글자색으로 차고, 바로 아래의 흰 버튼이 그것에 맞춰 바뀐다 ---------- */
.why h2 { font-size: clamp(23px, 6.6vw, 30px); line-height: 1.2; margin-top: 18px; }
.why [aria-pressed='true'] { background: var(--ink); color: var(--bg); }
.mine h3 { margin-top: 30px; }
blockquote { margin: 0; padding: 14px 16px; background: var(--soft); border-radius: 10px; }
blockquote + blockquote { margin-top: 8px; }

/* ---------- 목록과 자료 ---------- */
.demo { margin: 48px 0 0; }
.chips { display: flex; flex-wrap: wrap; gap: 8px; margin: 14px 0; padding: 0; list-style: none; }
.chips a, .chips button { border: 2px solid var(--ink); border-radius: 10px; }
.chips a { display: block; padding: 10px 14px; text-decoration: none; font-weight: 600; }
.chips button {
  min-height: 48px;
  padding: 10px 16px;
  background: transparent;
  color: var(--ink);
  font: 600 17px/1.35 var(--text);
  cursor: pointer;
  touch-action: manipulation;
}
.dots { display: grid; grid-template-columns: repeat(var(--n), 1fr); gap: 3px; margin: 10px 0; max-width: 520px; }
.dots i { height: 26px; border: 1.5px solid var(--ink); border-radius: 2px; }
.dots i.on { background: var(--pop); border-color: var(--pop); }
.cells { display: flex; flex-wrap: wrap; gap: 4px; margin: 8px 0 4px; }
.cells i { width: 15px; height: 15px; border: 1.5px solid var(--ink); border-radius: 4px; }
.cells i.on { background: var(--pop); border-color: var(--pop); }
.wall { gap: 3px; }
.wall i { width: 11px; height: 11px; border-width: 1px; border-radius: 3px; }
.ais { margin: 14px 0; padding: 0; list-style: none; }
.ais li { padding: 12px 0; border-top: 1.5px solid color-mix(in srgb, var(--ink) 35%, transparent); }
.ais b { display: block; font-size: 14px; font-weight: 600; }
.ais strong { font-family: var(--big); font-weight: 400; font-size: 21px; }
.spread { display: grid; gap: 22px; margin: 18px 0 0; padding: 0; list-style: none; }
.spread li > div { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; font-size: 14.5px; }
.spread li > div a { font-family: var(--big); font-size: 23px; }
.spread p { margin: 4px 0; }

.steps { margin: 18px 0; padding: 0; list-style: none; counter-reset: step; }
.steps li { display: grid; grid-template-columns: 34px 1fr; align-items: center; padding: 10px 0; counter-increment: step; }
.steps li::before { content: counter(step); font-family: var(--big); font-size: 30px; line-height: 1; }

/* ---------- 알림, 기록, 위아래 ---------- */
.mine label { display: flex; align-items: center; gap: 14px; }
.mine select { min-height: 48px; padding: 0 14px; border: 2px solid var(--ink); border-radius: 10px; background: var(--bg); color: var(--ink); font: 600 17px/1.35 var(--text); }
.mine label b { font-family: var(--big); font-weight: 400; font-size: 26px; }
.notice { margin: 0 0 14px; padding: 9px 14px; border: 2px solid var(--ink); border-radius: 10px; font-size: 14px; line-height: 1.45; }
.diary { margin-top: 40px; }
.nav { display: flex; justify-content: space-between; gap: 12px; margin-bottom: 28px; font-size: 15px; }
.nav a { padding: 10px 0; }
.foot { margin-top: 56px; padding-top: 16px; border-top: 2px solid var(--ink); }

/* ---------- 움직임을 줄이도록 설정한 기기: 다 찬 모습으로 바로 보여 준다 ---------- */
@media (prefers-reduced-motion: reduce) {
  .live .pen svg, .live .pen span, .live .pen a, .held i, .needle i, .needle svg { animation: none; }
}

/* ---------- 컴퓨터: 두 버튼을 가운데로 모아 마우스가 움직이는 거리를 줄인다 ---------- */
@media (min-width: 800px) {
  .wrap { padding-top: 44px; }
  .first { min-height: 0; }
  .first .stage { min-height: 290px; }
  .first .ans { margin: 0; }
  .needle { margin-bottom: 10px; }
  .tremor { margin: -96px 0 -12px; }
  .ans { width: 100%; max-width: 760px; margin: 0 auto 32px; gap: 12px; }
  .ans button { min-height: 170px; border-radius: 14px; }
}
`;

// 설명과 줄바꿈은 빼고 보낸다.
export default css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/ ?([{};]) ?/g, '$1').trim();
