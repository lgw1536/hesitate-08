import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

// 화면을 만들 때 스스로 정한 규칙을 코드가 지키는지 본다.
import css from '../app/style.js';
const files = dir => readdirSync(new URL(dir, import.meta.url), { recursive: true }).filter(f => /\.jsx?$/.test(f)).map(f => readFileSync(new URL(dir + f, import.meta.url), 'utf8'));
const screens = [...files('../app/'), ...files('../components/')].join('\n');

test('그라데이션, 그림자, 유리 상자, 한쪽 색 띠, 이모지를 쓰지 않는다', () => {
  assert.doesNotMatch(css + screens, /gradient|box-shadow|text-shadow|backdrop-filter|border-(left|right|inline)\b/);
  assert.doesNotMatch(screens, /\p{Emoji_Presentation}/u);
});

// 두 색의 밝기 차이(WCAG)
const light = hex => { const h = hex.length === 4 ? [...hex.slice(1)].map(c => c + c).join('') : hex.slice(1); const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => (c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4)); return .2126 * r + .7152 * g + .0722 * b; };
const ratio = (a, b) => { const [x, y] = [light(a), light(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };

test('색은 바탕, 글자, 흰색, 바탕보다 옅은 색뿐이고 글자는 모두 7:1 이상으로 읽힌다', () => {
  assert.deepEqual([...new Set(css.match(/#[0-9a-f]{3,6}\b/g))].sort(), ['#1d0f08', '#3a2114', '#ff8038', '#ffa36d', '#ffe9dc', '#fff']);
  for (const [ink, ground] of [['#1d0f08', '#ff8038'], ['#1d0f08', '#fff'], ['#1d0f08', '#ffa36d'], ['#ffe9dc', '#1d0f08'], ['#ffe9dc', '#3a2114']]) assert.ok(ratio(ink, ground) >= 7, `${ink} ${ground} ${ratio(ink, ground).toFixed(1)}`);
});

test('README에 옮긴 화면 코드는 app/style.js에 있는 그대로다', () => {
  // 고른 곳마다 적은 값을 모은다. 화면 크기 조건(@media)이 다르면 다른 곳으로 본다.
  const rules = text => {
    const out = new Map(); let media = '';
    for (const [, at, names, body] of text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').matchAll(/(@[^{}]+)\{|([^{}]+)\{([^{}]*)\}|\}/g)) {
      if (!names) { media = at?.trim() || ''; continue; }
      for (const name of names.split(',')) { const at = `${media} ${name.trim()}`; out.set(at, [...(out.get(at) || []), ...body.split(';').map(x => x.trim()).filter(Boolean)]); }
    }
    return out;
  };
  const real = rules(css), shown = rules(readFileSync(new URL('../README.md', import.meta.url), 'utf8').match(/```css\n([\s\S]*?)```/)[1]);
  assert.ok(shown.size >= 10);
  for (const [name, values] of shown) for (const value of values) assert.ok(real.get(name)?.includes(value), `${name} { ${value} }`);
});
