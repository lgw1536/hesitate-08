// 친구에게 보낼 결과 그림을 기기 안에서 그린다. 서버로 보내지 않는다. 화면의 기록지(components/Trace.jsx)와 같은 모양이다.
const INK = '#1d0f08', BG = '#ff8038', SOFT = '#ffa36d', POP = '#fff', W = 1080, H = 1350;

export async function drawCard({ title, rows, heads }) {
  const big = getComputedStyle(document.querySelector('h1')).fontFamily, text = getComputedStyle(document.body).fontFamily;
  const words = title + rows.map(r => r.n + (r.meText || []).join('') + (r.aiText || []).join('')).join('') + heads.flat().join('') + '망설임 0.8초';
  await Promise.all([document.fonts.load(`90px ${big}`, words), document.fonts.load(`600 30px ${text}`, words), document.fonts.load(`30px ${text}`, words)]).catch(() => {});
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = W; c.height = H;
  const say = (s, x, y, font, align = 'left') => { g.font = font; g.textAlign = align; g.fillText(s, x, y); };
  g.fillStyle = BG; g.fillRect(0, 0, W, H);
  g.fillStyle = INK;
  let size = 124;
  const lines = title.split('\n');
  do { g.font = `${size}px ${big}`; size -= 4; } while (size > 50 && lines.some(l => g.measureText(l).width > 920));
  lines.forEach((l, k) => say(l, 80, 176 + k * (size + 26), g.font));

  // 종이와 구멍
  const top = 176 + lines.length * (size + 26) - 62, row = Math.min(82, (1190 - top - 130) / rows.length), low = top + 130 + row * rows.length + 24;
  g.fillStyle = SOFT; g.fillRect(0, top, W, low - top);
  g.fillStyle = BG;
  for (const x of [30, W - 30]) for (let y = top + 28; y < low; y += 54) { g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); }
  g.fillStyle = INK;
  heads.forEach(([who, what], k) => { const x = k ? W - 80 : 80, side = k ? 'right' : 'left'; say(who, x, top + 66, `58px ${big}`, side); say(what, x, top + 104, `28px ${text}`, side); });

  // 두 바늘이 위에서 아래까지 한 번에 그은 선
  let name = 46;
  do { g.font = `${name}px ${big}`; name -= 2; } while (name > 24 && rows.some(r => g.measureText(r.n).width > 300));
  const half = Math.max(...rows.map(r => g.measureText(r.n).width)) / 2 + 28, reach = (W / 2 - 80 - half) * .62, from = top + 130, tall = row * .16;
  const middle = k => from + (k + .5) * row, hit = rows.findIndex(r => r.hit);
  g.lineWidth = 7; g.lineJoin = 'round'; g.strokeStyle = INK;
  if (hit >= 0) {
    const x = W / 2 - half;
    g.fillStyle = POP; g.fillRect(x, from + hit * row, half * 2, row);
    g.beginPath(); g.moveTo(x, middle(hit) - tall); g.lineTo(x - reach * rows[hit].me, middle(hit)); g.lineTo(x, middle(hit) + tall); g.fill();
  }
  g.fillStyle = INK;
  for (const [side, v, label] of [[-1, 'me', 'meText'], [1, 'ai', 'aiText']]) {
    const x = W / 2 + side * half;
    g.beginPath(); g.moveTo(x, from);
    rows.forEach((r, k) => {
      const mid = middle(k), tip = x + side * reach * r[v], words = r[label];
      g.lineTo(x, mid - tall); g.lineTo(tip, mid); g.lineTo(x, mid + tall);
      words?.forEach((s, n) => say(s, tip + side * 20, mid + (words[1] ? n * 34 - 3 : 11), `${n ? '28px' : '600 30px'} ${text}`, side < 0 ? 'right' : 'left'));
    });
    g.lineTo(x, from + rows.length * row); g.stroke();
  }
  rows.forEach((r, k) => say(r.n, W / 2, middle(k) + name * .36, `${name}px ${big}`, 'center'));
  say('망설임 0.8초', 80, 1284, `52px ${big}`); say(location.host, W - 80, 1281, `600 30px ${text}`, 'right');
  return new Promise((ok, no) => c.toBlob(b => (b ? ok(b) : no(new Error('그림을 만들지 못함'))), 'image/png'));
}
