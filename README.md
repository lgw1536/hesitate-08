# 망설임 0.8초

**바로 써 보기: https://hesitate-08.vercel.app** (로그인 없음) / [시연 영상](https://youtube.com/shorts/mA9LqY4veQs) / [![휴대폰 다섯 크기 시험](https://github.com/lgw1536/hesitate-08/actions/workflows/phone.yml/badge.svg)](https://github.com/lgw1536/hesitate-08/actions/workflows/phone.yml)

**입맛 거짓말 탐지기입니다. 별로라고 눌러도 손이 멈추면 들킵니다.** 음식 여덟 개에 `별로`와 `좋아`로 답하는 동안 누르는 시간을 재서, 별로라고 한 음식 속에서 사실은 끌리는 메뉴를 찾아냅니다. 0.8초 넘게 망설이면 두 칸 사이의 바늘이 떨리고, 안드로이드에서는 손에 든 휴대폰도 같이 떨립니다.

저녁 6시, 기숙사에서 배달 앱만 10분째 넘기고 있는 대학생이 엽니다. 첫 화면이 곧 첫 물음이라서 설명을 읽지 않고 열자마자 누르고, 30초 뒤에 답을 받습니다.

> **사실 라멘, 끌리죠?**
>
> 나: 별로라고 했지만 **2.8초** 망설였어요. 다시 물으니 좋다고 했어요.
>
> AI: 라멘 가게를 24번 물었는데 가장 많이 나온 하쿠텐도 [**7번**](https://www.genrank.com/ko-kr/q/japanese-dining-ramen)이에요. 그래서 근처 지도를 먼저 열어 드려요. ([GenRank 라멘 질문](https://www.genrank.com/ko-kr/q/japanese-dining-ramen), 2026년 12월 27일 주)

## 메뉴를 추천하는 앱과 답이 갈립니다

만든 사람이 직접 누른 기록에서 다섯 개입니다.

| | 족발 | 라멘 | 파스타 | 돈가스 | 햄버거 |
|---|---|---|---|---|---|
| 누른 답 | 좋아 | **별로** | 별로 | 좋아 | 좋아 |
| 손이 멈춘 시간 | 2.9초 | **2.8초** | 0.9초 | 0.8초 | 0.3초 |

- 좋다고 한 것 중에서 골라 주는 앱의 답: 햄버거, 돈가스, 족발 가운데 하나
- 이 앱의 답: **라멘.** 별로라면서 멈췄고, 한 번 더 물으니 좋다고 했습니다. 글로 묻는 설문이나 챗봇은 이 시간을 볼 수 없습니다.

## 새로 찾은 사실: 사람은 손이 멈추면 답도 바뀌는데, AI는 말과 답이 따로 놉니다

**사람.** 네 시간 굶은 28명이 간식 둘 중 하나를 두 번씩 고른 [공개 실험 자료](https://github.com/BDMLab/Folke_De_Martino_NHB_2016_Github)(Folke 외, 2016)에 이 앱의 망설임 기준을 그대로 대고 새로 셌습니다([`scripts/reask.mjs`](scripts/reask.mjs)).

| 처음 고를 때 | 손이 멈춘 시간(가운뎃값) | 다시 물었을 때 바뀐 답 |
|---|---|---|
| **망설임** | 2.5초 | **1,048개 중 155개, 7번에 1번** |
| 바로 | 0.6초 | 2,243개 중 107개, 21번에 1번 |

망설인 답이 세 배 더 바뀌었고, 28명 중 27명이 망설인 답을 더 자주 바꿨습니다. **그래서 별로라면서 손이 멈춘 음식은 한 번 더 묻습니다.**

**AI.** AI의 말도 답이 바뀔 것을 알려 주는지, [GenRank.com](https://www.genrank.com)의 답 원문([`lib/excuse.js`](lib/excuse.js))과 AI 6개에게 4주 동안 물은 횟수를 겹쳐 봤습니다. 2026년 12월 27일 주입니다.

| 음식 | 맛은 취향마다 다르다고 말한 답 | 24번 물었을 때 가장 많이 나온 가게 |
|---|---|---|
| [햄버거](https://www.genrank.com/ko-kr/q/restaurant-brands-best-general-3) | 6개 중 **4개** | 버거킹, **24번 모두** |
| [피자](https://www.genrank.com/ko-kr/q/restaurant-brands-best-general-2) | 6개 중 **4개** | 파파존스, **22번** |
| 돈가스, 파스타, 스테이크, 국밥, [라멘](https://www.genrank.com/ko-kr/q/japanese-dining-ramen), 짜장면 | 36개 중 **0개** | 음식마다 **6~11번뿐** |

- **답이 자꾸 바뀌는 여섯 음식에서는 그렇게 말해 준 답이 하나도 없습니다.** 답이 거의 그대로인 햄버거와 피자에서만 말했습니다.
- 그렇게 말한 답은 두 주(12월 20일, 27일) 168개 중 18개인데, 모두 내 취향을 묻기 전에 가게부터 댔습니다. Claude Haiku 5.5는 "취향 차이가 커서 정답은 없지만"이라더니 맨 먼저 버거킹을 댔습니다.

**그래서 이 앱은 순서가 반대입니다.** 가게를 대기 전에 내 손이 어디서 멈추는지부터 봅니다. [첫 화면](https://hesitate-08.vercel.app/#how)에 사람의 기록지와 AI의 기록지가 이어서 나옵니다.

## 누른 것에 따라 결과와 할 일이 달라집니다

| 내가 누른 것 | 달라지는 것 |
|---|---|
| `별로`와 `좋아`, 멈춘 시간 | 끌리는 메뉴와 한 번 더 물을 음식 |
| `라멘으로 정할래요` | 24번 중 [7번](https://www.genrank.com/ko-kr/q/japanese-dining-ramen)만 같은 답이라 `근처 라멘 찾기`가 맨 앞 |
| `치킨으로 정할래요` | [24번 모두](https://www.genrank.com/ko-kr/q/restaurant-brands-best-general) 교촌치킨이 나와서 `치킨 가게도 골라 보기`가 맨 앞 |
| 걸린 것: `배달비`, `가격`, `혼자 먹기`, `줄 서기`, `칼로리` | 지도 버튼이 `근처 라멘 포장 찾기`, `근처 혼밥 라멘 찾기`로 바뀌고, 쓰던 AI에 붙여 넣을 말도 나옴 |
| 친구에게 보낸 [아무거나 금지](https://hesitate-08.vercel.app/ask) | "아무거나 아니고 라멘. 별로라고 눌렀는데 2.8초 망설였어"가 답으로 옴 |
| 다음 날 다시 열기 | "어제 고른 라멘, 잘 골랐나요?"라고 묻고 그 음식은 빼고 물음 |

## 한 손에 들고 쓰는 화면

| 첫 화면 | 망설이는 동안 | 결과 | 걸린 것을 누른 뒤 |
|---|---|---|---|
| <img src="docs/home.png" width="200" alt="주황 바탕에 짙은 갈색 글자. 가운데에 민트초코, 아래쪽을 옅은 주황 별로 칸과 흰 좋아 칸이 반씩 쓴다"> | <img src="docs/shake.png" width="200" alt="라멘 앞에서 손이 멈추자 두 칸 사이의 곧은 선이 지진계처럼 떨린다"> | <img src="docs/result.png" width="200" alt="사실 라멘, 끌리죠? 화면 폭 전체의 흰 띠에 2.8초, 그 아래 흰 정하기 버튼"> | <img src="docs/why.png" width="200" alt="오늘은 라멘. 갈색으로 찬 배달비 칸 아래에 흰 근처 라멘 포장 찾기 버튼"> |

| 정한 것 | 이 서비스에서 그렇게 정한 까닭 |
|---|---|
| 순서: 고르는 동안 음식 이름 하나와 두 칸만 | 눈이 다른 데로 가면 그 시간까지 망설임으로 잰다 |
| 여백: 아래쪽은 가장자리까지 두 칸, 이름 둘레는 비움 | 한 손에 들고 엄지가 어디에 닿아도 눌린다 |
| 글꼴: 음식 이름은 간판처럼 굵은 Black Han Sans | 읽는 시간이 짧아야 망설인 시간이 정확하다 |
| 색: 주황 바탕, 짙은 갈색 글자, 흰색 | 흰색은 눌러야 할 것과 들킨 것에만 쓴다 |

```css
:root { /* 색은 넷. 쉼표 뒤는 어두운 화면 */
  --bg: light-dark(#ff8038, #1d0f08); /* 바탕 */
  --ink: light-dark(#1d0f08, #ffe9dc); /* 글자. 바탕과 밝기 차이 7.5:1 */
  --soft: light-dark(#ffa36d, #3a2114); /* 별로 칸, 기록지 */
  --pop: light-dark(#fff, #ff8038); /* 좋아 칸, 정하기 버튼, 들킨 음식 */
}
h1 { font-family: var(--big); font-size: clamp(42px, 12.5vw, 76px); }
.first { min-height: calc(100svh - 28px); } /* 제목, 한 줄, 첫 물음, 두 칸이 한 화면에 꼭 찬다 */
.play { position: fixed; inset: 0; height: 100dvh; } /* 주소창이 접혀도 꽉 찬다 */
.word { font-size: clamp(44px, 15vw, 116px); }
.ans { display: grid; grid-template-columns: 1fr 1fr; } /* 엄지가 닿는 아래쪽을 반씩 */
.ans button { min-height: min(36dvh, 280px); border: 0; border-radius: 0; }
.tremor { height: 108px; margin: -86px 0 -22px; } /* 떨려도 이름과 두 칸은 움직이지 않는다 */
.held i { background: var(--pop); animation: fill var(--t) linear both; } /* 2.8초 멈췄으면 2.8초 동안 찬다 */
@media (max-height: 480px) { .first .word { font-size: 46px; } } /* 눕힌 휴대폰 */
@media (min-width: 800px) { .ans { max-width: 760px; gap: 12px; } } /* 컴퓨터 */
```

올릴 때마다 배포된 사이트를 휴대폰 다섯 크기로 열고 한 판을 끝까지 누르며 잽니다([`scripts/phone.mjs`](scripts/phone.mjs)). 위에서부터 잰 px입니다.

| 휴대폰 화면 | 첫 물음 | 별로, 좋아 | 망설인 시간 띠 | 정하기 버튼 |
|---|---|---|---|---|
| 360 x 640 | 253~328 | 422~640 | 98~182 | 300~352 |
| 360 x 780 | 301~376 | 530~780 | 98~182 | 300~352 |
| 390 x 844 | 331~413 | 594~844 | 102~186 | 304~356 |
| 430 x 932 | 377~467 | 682~932 | 107~191 | 284~336 |
| 740 x 360 (눕힘) | 139~190 | 238~360 | 116~200 | 293~345 |

가로로 넘친 곳은 없고, 세워 들면 모두 스크롤 없이 보입니다. 가장 낮은 버튼 48px, 가장 작은 글자 13px입니다. 그라데이션, 그림자, 유리 상자, 한쪽에 색 띠를 두른 카드, 이모지를 넣으면 시험이 실패합니다(`test/design.test.mjs`).

## 실행

Node.js 20 이상이 필요합니다. 키가 없어도 저장해 둔 자료로 열립니다.

```bash
npm install
cp .env.example .env.local   # GENRANK_API_KEY 입력
npm run dev                  # http://localhost:3000
npm test
```

## 쓴 GenRank.com API

```
GET https://www.genrank.com/api/v2/questions/results?language=ko&slugs=japanese-dining-ramen,...
```

한 번 불러서 음식 14가지 질문의 답을 모두 읽습니다([`lib/genrank.js`](lib/genrank.js)). 사람이 넣는 것은 누른 답과 시간뿐이고, **어떤 음식을 물을지, 정한 뒤 지도와 가게 중 무엇을 먼저 열지, AI의 말과 답은 모두 API 응답으로 계산합니다.** API가 멈췄을 때만 전에 받은 응답(`data/snapshot.json`)을 씁니다.

| 응답 | 화면에서 하는 일 |
|---|---|
| `cells_4w` (AI마다 4주 동안 물은 수, 나온 수) | 물을 음식 여덟 개, 정한 뒤의 첫 버튼, 물을 가게, AI의 횟수([`lib/deck.js`](lib/deck.js)) |
| `responses.response_text` (답 원문) | 취향마다 다르다고 한 말, 배달비를 말한 답의 수, 가게의 지역 |
| `responses.entities` (나온 가게와 순서) | 내가 고른 가게를 말한 AI, 맨 먼저 말한 AI |
| `question.text`, `week_start` | 음식별 페이지의 질문, 자료 옆에 적는 측정 주 |

- **링크:** 숫자를 보여 주는 곳마다 그 숫자가 나온 GenRank 질문이나 가게 페이지로 가는 링크가 있습니다([`components/Pen.jsx`](components/Pen.jsx), [`components/Source.jsx`](components/Source.jsx)). 첫 화면에만 스무 개가 넘고, 기록지의 `24번 모두 버거킹`은 이렇게 되어 있습니다(12월 27일 주).
  `<a href="https://www.genrank.com/ko-kr/q/restaurant-brands-best-general-3" target="_blank" rel="noopener" aria-label="24번 중 24번 버거킹, GenRank에서 보기"><b>24번 모두</b> <br/>버거킹</a>`
- **갱신:** 6시간에 한 번 읽어 저장해 두고, 매주 새 자료가 나오면 숫자와 측정 주가 함께 바뀝니다.
- **키:** 서버에서만 읽습니다. 저장소와 브라우저에는 없습니다.
- **늦거나 틀렸을 때:** 12초 넘게 늦거나, 하루 횟수를 넘겼거나, 비었으면 화면 맨 위에 까닭을 적고 저장해 둔 자료를 씁니다.

## GenRank 질문마다 주소가 하나씩 있습니다

음식 14가지 주소마다 제목, 설명, 공유 그림(og:image)이 다르고, 이번 주 AI의 답이 들어갑니다([`lib/meta.js`](lib/meta.js)).

- [/food/burger](https://hesitate-08.vercel.app/food/burger): 햄버거 어디서 먹을까? 취향마다 다르다던 AI가 24번 모두 말한 버거킹
- [/food/ramen](https://hesitate-08.vercel.app/food/ramen): 라멘 어디서 먹을까? AI도 24번 중 7번만 같은 답
- [/ask](https://hesitate-08.vercel.app/ask), [/foods](https://hesitate-08.vercel.app/foods), [/map](https://hesitate-08.vercel.app/map)도 저마다 다릅니다.

## 망설임을 재는 방법

음식 이름이 나온 순간부터 누를 때까지에서 읽고 누르는 시간을 뺍니다. 자기 평소의 1.5배를 넘고 0.3초 이상 길면 망설임이고, 별로라면서 망설인 음식은 한 번 더 물어 답을 바꾸거나 또 망설여야 끌리는 음식으로 봅니다([`lib/hesitation.js`](lib/hesitation.js)). 재미로 보는 결과이고 심리 검사가 아닙니다. 누른 시간과 기록은 기기에만 남습니다. 실험 자료를 센 방법과 한계는 [docs/details.md](docs/details.md)에 있습니다.
