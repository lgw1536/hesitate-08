import test from 'node:test';
import assert from 'node:assert/strict';
import { WORRIES, sayings, worries, askWell } from '../lib/worry.js';
import snapshot from '../data/snapshot.json' with { type: 'json' };

const said = (key, text) => WORRIES.find(w => w.key === key).said(text);

test('답이 메뉴 앞에서 멈추는 까닭을 말했는지 읽는다', () => {
  for (const t of ['배달비가 3,000원이에요', '배달 팁을 확인하세요', '무료 배달 되는 곳', '최소 주문 금액은 15,000원', '배송비 무료', '배달 수수료가 붙어요']) assert.ok(said('fee', t), t);
  for (const t of ['배달 앱 리뷰를 보세요', '배달 비중이 높은 브랜드', '배달떡볶이(배떡)', '빠른 배송 서비스로 인기']) assert.ok(!said('fee', t), t);
  for (const t of ['짜장면(7,000원)', '1만 4,000원으로 가격을 동결', '1~2만 원대', '트러플 알리오 올리오(1.5만 원)', '10,000~20,000원']) assert.ok(said('price', t), t);
  for (const t of ['평균 매출은 5억 2,972만 원', '가맹비는 약 1,000만원', '방문 포장 시 2,000원 할인', '가격이 저렴해요']) assert.ok(!said('price', t), t);
  for (const t of ['혼밥하기 좋아요', '1인 보쌈 정식', '혼자 먹을 거면']) assert.ok(said('solo', t), t);
  for (const t of ['1인 셰프가 만들어요', '1인 예산을 알려 주세요', '2~3인 세트']) assert.ok(!said('solo', t), t);
  for (const t of ['웨이팅이 잦아요', '줄을 서서 먹는 곳', '피크타임 대기 주의', '원격 줄서기']) assert.ok(said('wait', t), t);
  for (const t of ['새우젓과 다대기로', '일반 대기업과 달리', '느끼함을 줄이고']) assert.ok(!said('wait', t), t);
  assert.ok(said('kcal', '209kcal') && said('kcal', '칼로리를 줄이려면') && !said('kcal', '담백해요'));
});

test('답 하나는 여러 번 말해도 한 번만 세고, 받지 못한 답은 빼고, 음식마다 센 것을 더한다', () => {
  const r = { responses: [
    { status: 'ok', response_text: '웨이팅이 길고 줄을 서요. 국밥 9,000원, 특 11,000원' }, { status: 'ok', response_text: '어느 지역에서 찾으세요?' }, { status: 'failed', response_text: null },
  ] };
  assert.deepEqual(sayings(r), { fee: 0, kcal: 0, solo: 0, price: 1, wait: 1, delivery: 0 });
  const w = worries([{ name: '국밥', ais: [1, 2], said: sayings(r) }, { name: '샐러드', ais: [1, 2, 3], said: { fee: 0, kcal: 2, solo: 0, price: 1, wait: 0, delivery: 2 } }]);
  assert.equal(w.answers, 5);
  assert.equal(w.delivery, 2);
  assert.deepEqual(w.list.map(x => [x.key, x.count]), [['fee', 0], ['solo', 0], ['wait', 1], ['price', 2], ['kcal', 2]]); // 적게 말한 것부터
  assert.equal(w.list.find(x => x.key === 'kcal').only, '샐러드'); // 한 음식의 답에만 나왔으면 그 음식
  assert.equal(w.list.find(x => x.key === 'price').only, null);
});

test('배달 이야기를 꺼낸 답을 센다. 레일로 자리까지 배달하는 회전초밥과 가게 이름은 뺀다', () => {
  const n = text => sayings({ responses: [{ status: 'ok', response_text: text }] }).delivery;
  for (const t of ['배달 앱 리뷰를 함께 보세요', '배떡(배달떡볶이)은 배달이 빨라요', '배달 전문 샐러드']) assert.equal(n(t), 1, t);
  for (const t of ['전용 레일을 통해 초밥이 내 자리 바로 앞까지 배달되는 시스템', '배떡 (배달떡볶이)', '빠른 배송']) assert.equal(n(t), 0, t);
});

test('저장해 둔 자료: 12월 20일 주의 답 84개 가운데 배달비나 최소 주문을 말한 답은 없다', () => {
  const w = worries(snapshot), n = Object.fromEntries(w.list.map(x => [x.key, x.count]));
  assert.equal(w.answers, 84);
  assert.equal(w.delivery, 7); // 배달 이야기를 꺼낸 답도 배달비는 말하지 않았다
  assert.deepEqual(w.silent.map(f => f.name), ['치킨', '햄버거', '피자', '족발', '샐러드']); // 이 음식을 물은 답에는 값도 없었다
  assert.deepEqual(n, { fee: 0, kcal: 5, solo: 13, price: 14, wait: 15 });
  assert.equal(w.list.find(x => x.key === 'kcal').only, '샐러드');
});

test('AI에게 다시 물을 말에는 걸린 것과 지역을 먼저 물어보라는 말이 들어간다', () => {
  assert.equal(askWell('라멘', 'fee'), '라멘을 먹고 싶은데 배달비가 걸려. 내가 어디 있는지 먼저 물어보고, 배달비와 최소 주문 금액이 확인되는 곳으로 세 곳만 골라 줘. 확인하지 못한 건 못 했다고 말해 줘.');
  for (const w of WORRIES) assert.match(askWell('피자', w.key), /^피자를 먹고 싶은데 .+\. 내가 어디 있는지 먼저 물어보고, .+ 확인되는 곳으로/);
});
