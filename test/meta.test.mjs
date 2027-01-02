import test from 'node:test';
import assert from 'node:assert/strict';
import { foodMeta } from '../lib/meta.js';
import snapshot from '../data/snapshot.json' with { type: 'json' };

test('GenRank 질문마다 제목, 설명, 공유 그림, 대표 주소가 모두 다르다', () => {
  const all = snapshot.map(foodMeta);
  for (const pick of [m => m.title, m => m.description, m => m.openGraph.images[0].url, m => m.alternates.canonical]) assert.equal(new Set(all.map(pick)).size, 14);
  assert.ok(all.every(m => m.openGraph.title === m.title && m.openGraph.description === m.description));
});

test('먹어 본 적 없는 AI가 자기 입맛을 말한 음식은 그것을 제목과 설명에 적는다', () => {
  const burger = foodMeta(snapshot.find(f => f.slug === 'burger')); // 1월 3일 주
  assert.equal(burger.title, '햄버거 어디서 먹을까? 먹어 본 적 없는 AI가 자기 입맛이라는 버거킹');
  assert.match(burger.description, /^먹어 본 적 없는 AI 2개가 자기 입맛을 말했고, 6개 중 5개는 맛이 취향마다 다르다고 했어요\. 그런데 "햄버거 프랜차이즈 중에 어디가 제일 맛있어\?"라고 24번 물었더니 버거킹, 맘스터치, 맥도날드 순으로/);
});

test('제목에는 이번 주 AI의 답을 적고, 취향마다 다르다더니 늘 비슷하게 답한 음식은 그렇게 적는다', () => {
  const f = (name, count, says, shop = '버거킹') => foodMeta({ name, slug: 'x', says, trials: 24, question: '어디가 맛있어?', ais: Array(6).fill({}), shops: [{ name: shop, count }] });
  assert.equal(f('햄버거', 24, 4).title, '햄버거 어디서 먹을까? 취향마다 다르다던 AI가 24번 모두 말한 버거킹');
  assert.equal(f('피자', 22, 0, '파파존스').title, '피자 어디서 먹을까? AI가 24번 중 22번 말한 파파존스');
  assert.equal(f('마라탕', 19, 1, '탕화쿵푸마라탕').title, '마라탕 어디서 먹을까? AI가 24번 중 19번 말한 탕화쿵푸마라탕'); // 여섯 개 중 하나만 그랬으면 제목에는 적지 않는다
  assert.equal(f('라멘', 7, 1, '하쿠텐').title, '라멘 어디서 먹을까? AI도 24번 중 7번만 같은 답'); // 답이 정말 바뀌었으면 들킨 것이 아니다
  assert.match(f('햄버거', 24, 4).description, /^AI 6개 중 4개는 맛이 취향마다 다르다고 했어요\. 그런데 "어디가 맛있어\?"라고 24번 물었더니 버거킹 순으로/);
});
