# 망설임 0.8초

**바로 써 보기: https://hesitate-08.vercel.app** (로그인 없음) / [시연 영상](https://youtube.com/shorts/E-PEleYgX8U) / [![휴대폰 다섯 크기 시험](https://github.com/lgw1536/hesitate-08/actions/workflows/phone.yml/badge.svg)](https://github.com/lgw1536/hesitate-08/actions/workflows/phone.yml)

**입맛 거짓말 탐지기입니다. 별로라고 눌러도 손이 멈추면 들킵니다.** 이 기계에 나와 AI를 함께 앉힙니다. 음식 여덟 개에 `별로`와 `좋아`로 답하면 바늘 두 개가 종이에 선을 긋습니다. 왼쪽 바늘은 **내 손이 멈춘 시간**, 오른쪽 바늘은 GenRank에서 같은 질문을 여러 번 받은 **AI의 답이 흔들린 정도**입니다.

저녁 6시, 기숙사에서 배달 앱만 10분째 넘기고 있는 대학생이 엽니다. 첫 화면이 곧 첫 물음이라서 설명을 읽지 않고 열자마자 누르고, 30초 뒤에 이런 기록지를 받습니다.

| 왼쪽 바늘: 나 | 음식 | 오른쪽 바늘: 같은 질문을 24번 받은 AI |
|---|---|---|
| 2.9초 멈추고 좋아 | 족발 | 17번 같은 답 |
| **2.8초 멈추고 별로** | **라멘** | **가장 많이 나온 하쿠텐도 7번만** |
| 0.9초 멈추고 별로 | 파스타 | 11번만 같은 답 |
| 0.8초 멈추고 좋아 | 돈가스 | 11번만 같은 답 |
| 0.3초 멈추고 좋아 | 햄버거 | 24번 모두 버거킹 |

만든 사람이 직접 답한 기록에서 다섯 줄입니다. AI 쪽은 모두 GenRank API에서 읽은 2026년 12월 27일 주 자료입니다([라멘 질문](https://www.genrank.com/ko-kr/q/japanese-dining-ramen)).

## 같은 사람에게 세 가지 답이 나옵니다

- 좋다고 한 것 중에서 골라 주는 앱: 햄버거, 돈가스, 족발 가운데 하나
- AI 말을 들으면: **햄버거.** 24번 모두 버거킹이 나와서 AI가 가장 덜 흔들렸습니다.
- 이 앱: **"사실 라멘, 끌리죠?"** 별로라면서 2.8초 멈췄고, 한 번 더 물으니 좋다고 했습니다.

마음이 반반일수록 고르는 데 오래 걸립니다([Konovalov와 Krajbich, 2019](https://dlab.sauder.ubc.ca/sjdm/journal/18/181101/jdm181101.html)). 그래서 오래 걸린 `별로`는 진짜 별로가 아닐 수 있습니다. 글로 묻는 설문이나 챗봇은 이 시간을 볼 수 없습니다.

## 답을 다 읽고 새로 찾은 사실

**1. AI가 못 고르는 음식 여섯 가지는 모두 동네 맛집입니다.** AI 6개에게 4주 동안 24번 물었을 때 가장 많이 나온 가게가 짜장면은 6번, 국밥과 라멘은 7번, 돈가스, 파스타, 스테이크는 11번입니다. 치킨과 햄버거는 24번 모두 교촌치킨과 버거킹입니다. 순위표는 이것을 하나로 합쳐 보여 줍니다([음식 14가지의 바늘](https://hesitate-08.vercel.app/foods)).

**2. AI는 배달비를 한 번도 말하지 않았습니다.** 사람이 메뉴 앞에서 멈추는 까닭을 AI도 말해 주는지, 음식 14가지의 답 원문을 2주 치 모두 읽고 셌습니다([`lib/worry.js`](lib/worry.js), 읽은 질문은 [첫 화면](https://hesitate-08.vercel.app/#worry)에 모두 링크).

| AI의 답이 말한 것 | 2026년 12월 27일 주 | 2026년 12월 20일 주 |
|---|---|---|
| **배달비, 최소 주문 금액** | **84개 중 0개** | **84개 중 0개** |
| 칼로리 | 5개 (모두 샐러드) | 5개 (모두 샐러드) |
| 줄 서기 / 혼자 먹기 | 10개 / 13개 | 15개 / 13개 |
| 한 끼 값 | 14개 (치킨, 피자, 족발은 0개) | 14개 (치킨, 피자, 족발은 0개) |

사람은 바로 그 앞에서 멈춥니다. 시킬 때마다 3,000원쯤 내야 하면 66.8%가 주문을 절반 이하로 줄이겠다고 했습니다(서울소비자공익네트워크, 2026년 12월, 1,000명, [세계일보](https://www.segye.com/newsView/20261221505492)). 그래서 메뉴를 정하면 이 앱이 대신 묻습니다.

## 결과를 보고 바로 하는 일

1. `들켰네요. 라멘으로 정할래요`를 누르면 **뭐가 걸려서 별로라고 했는지** 묻습니다. `배달비`, `가격`, `혼자 먹기`, `줄 서기`, `칼로리` 가운데 하나를 누릅니다.
2. 걸린 것에 맞춰 지도 버튼이 바뀝니다. `배달비`는 `근처 라멘 포장 찾기`, `혼자 먹기`는 `근처 혼밥 라멘 찾기`입니다. 쓰던 AI에 붙여 넣을 말도 복사합니다. "라멘을 먹고 싶은데 배달비가 걸려. 내가 어디 있는지 먼저 물어보고, 배달비와 최소 주문 금액이 확인되는 곳으로 세 곳만 골라 줘."
3. 음식을 정하면 AI가 많이 말한 가게도 같은 방법으로 묻습니다. 이름을 복사해 배달 앱에 붙여 넣습니다.
4. 친구가 "아무거나"라고 하면 [아무거나 금지](https://hesitate-08.vercel.app/ask) 링크를 보냅니다. "아무거나 아니고 라멘. 별로라고 눌렀는데 2.8초 망설였어"가 답으로 옵니다. 같은 음식에 답하면 오른쪽 바늘이 친구가 됩니다.
5. 다음 날 다시 열면 "어제 고른 라멘, 잘 골랐나요?"라고 묻고, 그 음식은 다시 묻지 않습니다.

## 화면의 모든 모양이 거짓말 탐지기에서 나옵니다

| 첫 화면 | 내 결과 | 나와 AI의 기록지 | 뭐가 걸렸는지 누른 뒤 |
|---|---|---|---|
| <img src="docs/home.png" width="200" alt="주황 바탕에 짙은 갈색 글자. 가운데에 민트초코, 아래쪽을 옅은 주황 별로 칸과 흰 좋아 칸이 반씩 쓰고, 그 경계에서 선이 크게 튄다"> | <img src="docs/result.png" width="200" alt="사실 라멘, 끌리죠? 화면 폭 전체의 흰 띠에 2.8초, 그 아래 네모 24개 중 7개가 희고, 흰 정하기 버튼이 있다"> | <img src="docs/record.png" width="200" alt="양쪽 가장자리에 구멍이 난 기록지. 가운데에 음식 이름, 왼쪽에 내 바늘, 오른쪽에 AI의 바늘이 줄마다 다르게 튄다"> | <img src="docs/why.png" width="200" alt="오늘은 라멘. 갈색으로 찬 배달비 칸 아래에 흰 근처 라멘 포장 찾기 버튼이 있다"> |

첫 화면의 선은 별로 위를 지나다 좋아 앞에서 딱 0.8초 멈췄다가 넘어갑니다. 결과의 기록지는 내가 멈춘 만큼 두 바늘이 함께 멈추며 내려오고, `망설인 시간 그대로 다시 보기`를 누르면 실제 속도로 다시 긋습니다. 지도를 뺀 공유 그림과 아이콘에도 같은 선이 있습니다. 고르는 동안에는 음식 이름 하나와 두 칸만 보입니다. 눈이 다른 데로 가면 그 시간까지 망설임으로 재기 때문입니다. 값은 [`app/style.js`](app/style.js)에 있습니다.

```css
:root { /* 색은 넷. 쉼표 뒤는 어두운 화면 */
  --bg: light-dark(#ff8038, #1d0f08); /* 바탕 */
  --ink: light-dark(#1d0f08, #ffe9dc); /* 글자. 바탕과 밝기 차이 7.5:1 */
  --soft: light-dark(#ffa36d, #3a2114); /* 별로 칸과 기록지 */
  --pop: light-dark(#fff, #ff8038); /* 흰색은 눌러야 할 것과 들킨 것에만 */
}
h1 { font-family: var(--big); font-size: clamp(42px, 12.5vw, 76px); } /* 간판처럼 굵은 Black Han Sans */
.first { display: flex; flex-direction: column; min-height: calc(100svh - 28px); } /* 제목, 한 줄, 첫 물음, 두 칸이 한 화면에 꼭 찬다 */
.needle svg { animation: stall .8s .7s linear both; } /* 좋아 앞에서 0.8초 */
.play { position: fixed; inset: 0; height: 100dvh; } /* 주소창이 접혀도 꽉 찬다 */
.ans { display: grid; grid-template-columns: 1fr 1fr; } /* 엄지가 닿는 아래쪽을 반씩 */
.ans button { min-height: min(36dvh, 280px); padding-bottom: env(safe-area-inset-bottom); touch-action: manipulation; }
.trace { display: grid; grid-template-columns: minmax(0, 1fr) max-content minmax(0, 1fr); } /* 나, 음식, AI */
.live .pen svg { animation: print var(--t) var(--d) linear both; } /* 내가 멈춘 만큼 두 바늘도 멈춘다 */
@media (max-height: 480px) { .first .word { font-size: 46px; } } /* 눕힌 휴대폰 */
@media (min-width: 800px) { .ans { max-width: 760px; gap: 12px; } } /* 컴퓨터: 두 칸을 가운데로 모은다 */
```

GitHub에 올릴 때마다 배포된 사이트를 휴대폰 다섯 크기로 열고 한 판을 끝까지 누릅니다([`scripts/phone.mjs`](scripts/phone.mjs), [시험 기록](https://github.com/lgw1536/hesitate-08/actions/workflows/phone.yml)). 하나라도 넘치거나 가려지면 실패합니다.

| 휴대폰 화면 | 첫 화면의 별로, 좋아 | 결과의 정하기 버튼 |
|---|---|---|
| 360 x 640 | 422~640px | 438~490px |
| 390 x 844 | 594~844px | 416~468px |
| 430 x 932 | 682~932px | 396~448px |

위에서부터 잰 자리이고, 모두 스크롤 없이 보입니다. 가장 낮은 버튼이 48px(글자 지도의 지역 이름은 36px), 가장 작은 글자가 13px입니다. 그라데이션, 그림자, 유리 상자, 한쪽에 색 띠를 두른 카드, 이모지를 넣으면 시험이 실패합니다(`test/design.test.mjs`).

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

한 번 불러서 음식 14가지 질문의 답을 모두 읽습니다([`lib/genrank.js`](lib/genrank.js)). 핵심 결과인 기록지에서 사람이 넣는 것은 누른 답과 시간뿐입니다. **어떤 음식을 물을지, 오른쪽 바늘이 어디서 튀는지, AI 말을 들으면 무엇을 먹게 되는지는 모두 API 응답으로 계산합니다.** 코드에 적어 둔 가게나 횟수는 없고, API가 멈췄을 때만 전에 받은 응답(`data/snapshot.json`)을 씁니다.

| 응답 | 화면에서 하는 일 |
|---|---|
| `cells_4w` (AI마다 4주 동안 물은 수, 나온 수) | **오른쪽 바늘, 물을 음식 여덟 개, AI의 추천**([`lib/deck.js`](lib/deck.js)), 빠르기가 같은 두 음식 중 위에 놓을 것, 물을 가게 |
| `responses.response_text` (답 원문) | 배달비, 가격, 줄 서기를 말한 답의 수, 지도에서 가게마다 붙인 지역, 되물은 답 |
| `responses.entities` (답마다 나온 가게와 순서) | 내가 고른 가게를 말한 AI와 맨 먼저 말한 AI |
| `question.text`, `week_start` | 음식별 페이지의 질문, 자료 옆에 적는 측정 주 |

- **링크:** 숫자 바로 옆에 그 숫자가 나온 GenRank 질문이나 가게 페이지로 가는 링크가 있습니다.
- **갱신:** 6시간에 한 번 읽어 저장해 두고, 매주 새 자료가 나오면 숫자와 측정 주가 함께 바뀝니다. 6시간마다 모든 주소를 열어 지난주 자료가 남지 않게 합니다(`.github/workflows/visit.yml`).
- **키:** 서버에서만 읽습니다. 저장소와 브라우저에는 없습니다.
- **늦거나 틀렸을 때:** 12초 넘게 늦거나, 하루 횟수를 넘겼거나, 비었으면 화면 맨 위에 까닭을 적고 저장해 둔 자료를 씁니다. "GenRank의 답이 늦어져서, 저장해 둔 2026년 12월 20일 주 자료를 보여 드려요."

## 망설임을 재는 방법

1. 음식 이름이 그려진 순간부터 누를 때까지를 재고, 그 사람이 읽고 누르는 데 걸리는 시간을 뺍니다(`lib/hesitation.js`).
2. 자기 평소 시간의 1.5배를 넘고 0.3초 이상 길 때만 망설였다고 봅니다.
3. 별로라면서 오래 걸린 음식은 **한 번 더 묻습니다.** 답을 바꾸거나 또 망설여야 끌리는 음식으로 봅니다.

재미로 보는 결과이고 심리 검사가 아닙니다. 누른 시간과 기록은 기기에만 남습니다.

## 더 보기

- 주소마다 제목, 설명, 공유 그림이 다릅니다([`lib/meta.js`](lib/meta.js)): [/](https://hesitate-08.vercel.app), [/ask](https://hesitate-08.vercel.app/ask), [/map](https://hesitate-08.vercel.app/map), [/foods](https://hesitate-08.vercel.app/foods), [/food/ramen](https://hesitate-08.vercel.app/food/ramen) 등 음식 14가지
- [AI 맛집 지도](https://hesitate-08.vercel.app/map): 지역을 말하지 않고 맛집을 물으면 가게 163곳 중 서울이 99곳, 일본이 11곳이고 울산과 세종은 2주째 0곳입니다.
- [docs/details.md](docs/details.md): 친구에게 시켜 보고 고친 것, 지도를 세는 방법, 다시 물었을 때 바뀐 답, 오류 알림 목록

## 출처

- 자료: [GenRank.com](https://www.genrank.com). 견주어 본 자료는 위에 링크로 적었습니다.
- 글꼴: Black Han Sans, IBM Plex Sans KR (SIL Open Font License)
- AI 도구: Claude Code(Claude Opus 5.6)로 코드와 문구를 썼습니다. 주제와 방향은 만든 사람이 정하고 직접 써 보며 고쳤습니다.
