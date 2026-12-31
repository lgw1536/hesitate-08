// 음식 14가지. question 은 GenRank 질문 slug, local 은 프랜차이즈가 아니라 동네 식당을 묻는 질문이라는 뜻이다.
// 순서는 친구에게 보내는 링크의 번호로 쓰이므로 바꾸지 말고 뒤에만 더한다.
export const FOODS = [
  { slug: 'chicken', name: '치킨', question: 'restaurant-brands-best-general' },
  { slug: 'burger', name: '햄버거', question: 'restaurant-brands-best-general-3' },
  { slug: 'tteokbokki', name: '떡볶이', question: 'restaurant-brands-best-general-4' },
  { slug: 'pizza', name: '피자', question: 'restaurant-brands-best-general-2' },
  { slug: 'malatang', name: '마라탕', question: 'restaurant-brands-best-general-6' },
  { slug: 'jokbal', name: '족발', question: 'restaurant-brands-best-general-5' },
  { slug: 'salad', name: '샐러드', question: 'restaurant-brands-best-general-8' },
  { slug: 'sushi', name: '초밥', question: 'japanese-dining-conveyor-sushi' },
  { slug: 'gukbap', name: '국밥', question: 'korean-dining-gukbap', local: true },
  { slug: 'jjajangmyeon', name: '짜장면', question: 'chinese-dining-jjajangmyeon', local: true },
  { slug: 'tonkatsu', name: '돈가스', question: 'japanese-dining-tonkatsu', local: true },
  { slug: 'ramen', name: '라멘', question: 'japanese-dining-ramen', local: true },
  { slug: 'pasta', name: '파스타', question: 'western-dining-pasta', local: true },
  { slug: 'steak', name: '스테이크', question: 'western-dining-steak', local: true },
];

// AI 답에 이름이 나오지만 가게가 아닌 것(예약 앱과 줄 서기 앱). 가게를 물을 때만 뺀다.
export const NOT_SHOPS = new Set(['캐치테이블', '테이블링']);

export const findFood = slug => FOODS.find(f => f.slug === slug) || null;
