// 친구에게 보낼 결과 그림을 기기 안에서 그린다. 서버로 보내지 않는다.
export async function drawCard({ title, rows, hit }) {
  const css = getComputedStyle(document.querySelector('h1')).fontFamily, text = getComputedStyle(document.body).fontFamily;
  const words = title + rows.map(r => r.n + r.label).join('') + '망설임 0.8초';
  await Promise.all([document.fonts.load(`90px ${css}`, words), document.fonts.load(`600 38px ${text}`, words)]).catch(() => {});
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = 1080; c.height = 1350;
  g.fillStyle = '#ff8038'; g.fillRect(0, 0, 1080, 1350);
  g.fillStyle = '#1d0f08'; g.textBaseline = 'alphabetic';
  let size = 124;
  const lines = title.split('\n');
  do { g.font = `${size}px ${css}`; size -= 4; } while (size > 50 && lines.some(l => g.measureText(l).width > 920));
  lines.forEach((l, k) => g.fillText(l, 80, 190 + k * (size + 24)));
  const longest = Math.max(1000, ...rows.map(r => r.t)), top = 190 + lines.length * (size + 24) + 30, gap = Math.min(92, (1190 - top) / rows.length);
  rows.forEach((r, k) => {
    const y = top + k * gap, on = r.n === hit;
    let s = 46;
    do { g.font = `${s}px ${css}`; s -= 2; } while (s > 22 && g.measureText(r.n).width > 300);
    g.fillStyle = '#1d0f08'; g.fillText(r.n, 80, y + 16);
    const h = on ? 34 : 10, w = Math.max(10, 380 * r.t / longest);
    g.fillStyle = on ? '#fff' : '#1d0f08';
    g.beginPath(); g.roundRect(410, y - h / 2, w, h, h / 2); g.fill();
    g.fillStyle = '#1d0f08'; g.font = `600 32px ${text}`; g.fillText(r.label, 430 + w, y + 12);
  });
  g.font = `52px ${css}`; g.fillText('망설임 0.8초', 80, 1275);
  g.font = `600 30px ${text}`; g.textAlign = 'right'; g.fillText(location.host, 1000, 1272);
  return new Promise((ok, no) => c.toBlob(b => (b ? ok(b) : no(new Error('그림을 만들지 못함'))), 'image/png'));
}
