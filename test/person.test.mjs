// 2026년 12월 23일 친구 한 명이 노트북으로 써 본 기록. 시간은 영상을 한 장씩 넘기며 쟀다(오차 약 0.03초).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readSpeed, fastest, hesitation, judge, askAgain, tremblesAt } from '../lib/hesitation.js';

const base = readSpeed([[2, 1400], [2, 870], [2, 870], [6, 1030]].map(([n, t]) => ({ n, t })));
const fix = raw => { const b = fastest(raw, base); return raw.map(x => ({ ...x, t: hesitation(x.t, x.n.length, b) })); };

test('연습보다 빨라져도 가장 빨리 누른 가게가 맨 앞에 온다', () => {
  // 고른 뒤에 "맥도날드보다 롯데리아 먹고 싶은데"라고 말했다. 고치기 전에는 모두 0초가 되어 맨 처음 나온 맘스터치가 나왔다.
  const raw = [['맘스터치', 870], ['맥도날드', 900], ['롯데리아', 570], ['파이브가이즈', 1200], ['버거킹', 770]].map(([n, t]) => ({ n, t, like: true }));
  const r = judge(fix(raw));
  assert.equal(r.sure.n, '롯데리아');
  assert.equal(r.close, false);
  const old = judge(raw.map(x => ({ ...x, t: hesitation(x.t, x.n.length, base) })));
  assert.equal(old.sure.n, '맘스터치');
});

test('거의 같은 빠르기면 하나로 정했다고 말하지 않고, 멈칫한 피자도 고를 수 있게 남긴다', () => {
  const raw = [['족발', 2700, false], ['피자', 1330, true], ['마라탕', 1500, false], ['떡볶이', 830, true], ['스테이크', 830, true], ['햄버거', 770, true], ['돈가스', 930, true], ['샐러드', 830, true]].map(([n, t, like]) => ({ n, t, like }));
  const res = fix(raw), r = judge(res);
  assert.deepEqual(askAgain(res).slice(0, 2), ['족발', '마라탕']);
  assert.equal(r.close, true);
  assert.equal(r.unsure.n, '피자');
  assert.ok(r.likes.some(x => x.n === '피자'));
  // 고르는 동안의 바늘은 2.7초 멈춘 족발에서만 떨린다
  assert.deepEqual(raw.filter((x, k) => x.t > tremblesAt(raw.slice(0, k), base, x.n.length)).map(x => x.n), ['족발']);
});
