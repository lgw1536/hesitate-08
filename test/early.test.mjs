import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { early, catchUp } from '../lib/early.js';

// HTML에 넣는 코드를 가짜 화면에서 그대로 돌린다.
const open = (hash = '', search = '') => {
  const d = {}, w = { location: { hash, search }, document: { documentElement: { dataset: d } } };
  let tap; w.window = w; w.addEventListener = (type, f) => { if (type === 'click') tap = f; };
  vm.runInNewContext(early, w);
  const button = () => { const b = { clicks: 0, isConnected: true, click() { this.clicks++; } }; return b; };
  return { d, w, button, tap: b => tap({ target: { closest: () => b } }) };
};

test('준비되기 전에 누른 버튼은 준비된 다음에 한 번만 눌린다', () => {
  const { d, w, button, tap } = open(), yes = button();
  tap(yes); tap(yes);
  assert.equal(d.early, '1');
  catchUp(w, d);
  assert.equal(yes.clicks, 1);
  assert.deepEqual(d, { ready: '1' });
});

test('준비된 뒤에 누른 것, 버튼이 아닌 곳, 없어진 버튼은 대신 누르지 않는다', () => {
  const a = open(), late = a.button(); catchUp(a.w, a.d); a.tap(late); assert.equal(a.w.early, undefined);
  const b = open(); b.tap(null); assert.equal(b.d.early, undefined); catchUp(b.w, b.d);
  const c = open(), gone = c.button(); c.tap(gone); gone.isConnected = false; catchUp(c.w, c.d); assert.equal(gone.clicks, 0);
});

test('친구 링크와 가게 링크에서만 첫 카드를 가린다', () => {
  for (const [hash, search, link] of [['', '', undefined], ['#a=0102', '', '1'], ['#d=0102', '', '1'], ['', '?shop=ramen', '1'], ['#map', '', undefined], ['', '?q=shop', undefined]]) {
    const { d, w } = open(hash, search);
    assert.equal(d.link, link, hash + search);
    catchUp(w, d); assert.equal(d.link, undefined);
  }
});
