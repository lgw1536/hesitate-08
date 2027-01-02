import test from 'node:test';
import assert from 'node:assert/strict';
import { places, regionIn, whereShops, mapOf } from '../lib/region.js';
import snapshot from '../data/snapshot.json' with { type: 'json' };

const read = text => places(text).map(p => p.s);

test('겹친 이름은 긴 쪽으로, 앞에 시도가 있으면 그 시도로 읽는다', () => {
  assert.deepEqual(read('해운대구'), ['부산']);            // 대구가 아니다
  assert.deepEqual(read('부산 강서구'), ['부산', '부산']); // 서울 강서구가 아니다
  assert.deepEqual(read('서울 평창동'), ['서울', '서울']); // 강원 평창이 아니다
});

test('음식이나 솜씨를 꾸미는 지명은 세지 않는다', () => {
  assert.deepEqual(read('부산식 돼지국밥, 제주 흑돼지, 뉴욕 스트립, 일본 가정식, LA갈비, 한우 미경산'), []);
});

test('가게의 지역은 같은 줄에서 가장 가까운 동네, 없으면 소제목에서 읽는다', () => {
  const text = '서울 기준으로 골랐어요.\n- **가나식당 (부산 동구)**: 서울에도 지점이 있어요.\n\n## 대전\n- 다라면옥: 줄이 길어요.\n\n## 그 밖에\n- 마바반점: 양이 많아요.';
  assert.equal(regionIn(text, '가나식당'), '부산');
  assert.equal(regionIn(text, '다라면옥'), '대전');
  assert.equal(regionIn(text, '마바반점'), '서울'); // 첫머리에 서울 기준이라고 했다
  assert.equal(regionIn('- 마바반점: 양이 많아요.', '마바반점'), null); // 답에 동네가 없으면 짐작하지 않는다
});

test('다른 나라 이름은 가게 이름에 붙었거나 표의 칸일 때만 센다', () => {
  assert.equal(regionIn('- **라라멘**: 줄이 길고, 주인이 도쿄에서 배웠어요.', '라라멘'), null);
  assert.equal(regionIn('- **뉴욕 피터하우스**: 1887년부터 있어요.', '피터하우스'), '미국');
  assert.equal(regionIn('| 도쿄 긴자 | 바이린 | 담백하다 |', '바이린'), '일본');
});

test('가게로 세지 못했어도 답에 이야기가 나온 지역은 한 곳도 없다고 하지 않는다', () => {
  const food = { name: '국밥', local: true, ais: [], where: [{ name: '가나', region: '서울', ais: ['A'] }], talked: ['서울', '충북'] };
  assert.equal(mapOf([food]).zero.includes('충북'), false);
  assert.equal(mapOf([food]).zero.includes('울산'), true);
});

test('여러 AI가 말한 같은 가게는 한 번만 세고, 예약 앱은 뺀다', () => {
  const answer = (model_id, response_text, names) => ({ model_id, status: 'ok', response_text, entities: names.map((name, i) => ({ id: name, name, rank: i + 1 })) });
  const out = whereShops({ models: [{ model_id: 'a', name: 'A' }, { model_id: 'b', name: 'B' }], responses: [
    answer('a', '- 헤키 (망원역)\n- 캐치테이블로 예약하세요', ['헤키', '캐치테이블']), answer('b', '| 서울 마포구 | 헤키 |\n| 도쿄 긴자 | 바이린 |', ['헤키', '바이린']),
  ] });
  assert.deepEqual(out, [{ name: '헤키', region: '서울', ais: ['A', 'B'] }, { name: '바이린', region: '일본', ais: ['B'] }]);
});

test('저장해 둔 자료로 만든 지도의 합이 맞고, 화면에 쓴 숫자와 같다', () => {
  const map = mapOf(snapshot);
  assert.equal(Object.values(map.count).reduce((a, b) => a + b), map.total);
  assert.equal(map.shops.length, map.total);
  assert.deepEqual([map.total, map.count['서울'], map.count['일본'], map.count['충북'], map.unknown], [156, 113, 5, 1, 9]);
  assert.deepEqual(map.zero, ['광주', '울산', '세종', '충남']);
  assert.deepEqual([map.home, map.metro, map.abroad], [149, 120, 7]);
});
