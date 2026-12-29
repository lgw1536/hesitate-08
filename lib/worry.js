// 먹고 싶은 음식 앞에서도 손이 멈추는 까닭 다섯 가지. AI의 답 원문이 그 까닭을 말했는지 세고, 걸린 것에 맞춰 찾을 말과 물어볼 말을 만든다.
import { eul } from './korean.js';

// 글에 한 끼 값(1천 원에서 10만 원 사이)이 적혀 있는지. 매출, 가맹비, 할인 금액은 한 끼 값이 아니다.
const number = s => Number((s || '0').replace(/,/g, ''));
const mealPrice = text => [...text.matchAll(/(\d[\d,]*(?:\.\d+)?)\s*(만|천)?\s*(?:(\d[\d,]*)\s*)?원(?!\s*할인)/g)].some(([, a, unit, b]) => {
  const won = unit ? number(a) * (unit === '만' ? 10000 : 1000) + number(b) : number(a);
  return won >= 1000 && won < 100000;
});

// said: 답이 그 까닭을 말했는지, told: 말한 답을 부르는 말, find: 지도에서 찾을 말
export const WORRIES = [
  { key: 'fee', name: '배달비', told: '배달비나 최소 주문을 말한 답', said: t => /(배달|배송)\s*(비(?!중|율|교)|료|팁|요금|수수료)|무료\s*(배달|배송)|최소\s*주문/.test(t), feel: '배달비가 걸려', ask: '배달비와 최소 주문 금액이', find: f => `${f} 포장`, tip: '걸어가서 포장해 오면 배달비가 없어요.' },
  { key: 'price', name: '가격', told: '한 끼 값을 적은 답', said: mealPrice, feel: '가격이 걸려', ask: '한 끼 값이', find: f => `가성비 ${f}` },
  { key: 'solo', name: '혼자 먹기', told: '혼자 먹기 좋은지 말한 답', said: t => /혼밥|혼자|(^|[^\d~])1인(?!\s*(셰프|예산))/.test(t), feel: '혼자 먹기가 애매해', ask: '혼자 먹기 좋은 것이', find: f => `혼밥 ${f}` },
  { key: 'wait', name: '줄 서기', told: '줄을 서는지 말한 답', said: t => /웨이팅|(^|[^다])대기(?!업)|줄\s*서|줄을 서|오픈런/.test(t), feel: '줄 서기가 싫어', ask: '줄을 오래 서지 않는 것이', find: f => `${f} 포장`, tip: '전화로 먼저 시켜 두고 찾아오면 줄을 서지 않아요.' },
  { key: 'kcal', name: '칼로리', told: '칼로리를 말한 답', said: t => /칼로리|kcal|열량/i.test(t), feel: '칼로리가 걸려', ask: '칼로리가', find: f => f },
];

// 배달 이야기를 꺼낸 답인지. 회전초밥집에서 레일로 자리까지 '배달'하는 이야기와 가게 이름 '배달떡볶이'는 뺀다.
const delivery = t => /배달/.test(t.replace(/(레일|자리)[^.\n]{0,20}배달|배달\s*떡볶이/g, ''));

// 질문 하나의 이번 주 답 가운데 까닭마다 몇 개가 말했는지. 한 답에 여러 번 나와도 한 번으로 센다.
export const sayings = result => {
  const texts = result.responses.filter(r => r.status === 'ok').map(r => r.response_text || '');
  return { ...Object.fromEntries(WORRIES.map(w => [w.key, texts.filter(w.said).length])), delivery: texts.filter(delivery).length };
};

// 모든 음식의 답을 더해 적게 말한 것부터 늘어놓는다. only: 한 음식의 답에만 나왔으면 그 음식 이름
// delivery: 배달 이야기를 꺼낸 답, silent: 어디서나 시키는 음식 가운데 값도 배달비도 말하지 않은 음식
export function worries(foods) {
  const list = WORRIES.map(w => {
    const from = foods.filter(f => f.said[w.key]);
    return { ...w, count: from.reduce((n, f) => n + f.said[w.key], 0), only: from.length === 1 ? from[0].name : null };
  });
  return { answers: foods.reduce((n, f) => n + f.ais.length, 0), delivery: foods.reduce((n, f) => n + f.said.delivery, 0), silent: foods.filter(f => !f.local && !f.said.fee && !f.said.price), list: list.sort((a, b) => a.count - b.count) };
}

// 쓰던 AI에 붙여 넣을 말. AI가 빼놓는 두 가지(걸린 것, 내가 있는 곳)를 먼저 묻게 한다.
export const askWell = (food, key) => {
  const w = WORRIES.find(x => x.key === key);
  return `${eul(food)} 먹고 싶은데 ${w.feel}. 내가 어디 있는지 먼저 물어보고, ${w.ask} 확인되는 곳으로 세 곳만 골라 줘. 확인하지 못한 건 못 했다고 말해 줘.`;
};
