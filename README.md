# 망설임 0.8초

**바로 써 보기: https://hesitate-08.vercel.app** (로그인 없음) / [시연 영상](https://youtube.com/shorts/E-PEleYgX8U) / [![휴대폰 다섯 크기 시험](https://github.com/lgw1536/hesitate-08/actions/workflows/phone.yml/badge.svg)](https://github.com/lgw1536/hesitate-08/actions/workflows/phone.yml)

**입맛 거짓말 탐지기입니다. 별로라고 눌러도 손가락이 멈추면 들킵니다.** 음식 여덟 장에 `별로`와 `좋아`를 누르는 시간을 재서, 싫다고 한 음식 속에서 사실은 끌리는 메뉴를 찾아냅니다.

저녁 6시, 기숙사에서 배달 앱만 10분째 넘기고 있는 대학생이 엽니다. 첫 화면이 곧 첫 카드라서 설명을 읽지 않고 열자마자 누릅니다. 카드는 이번 주 GenRank 자료에서 **AI가 바로 고른 음식과 AI도 망설인 음식**을 섞어 뽑고, 30초 뒤에 나와 AI가 어디서 망설였는지 나란히 나옵니다.

> **사실 라멘, 끌리죠?**
>
> 나: 별로라고 했지만 **2.8초** 망설였어요. 다시 물으니 좋다고 했어요.
>
> AI: 라멘 가게를 **24번** 물었는데 가장 많이 나온 하쿠텐도 **7번**이에요. AI가 바로 고른 족발 앞에서는 나만 멈췄어요. ([GenRank 라멘 질문](https://www.genrank.com/ko-kr/q/japanese-dining-ramen), 2026년 12월 27일 주)

## 메뉴를 추천하는 앱과 답이 다릅니다

만든 사람이 직접 누른 기록에서 다섯 장입니다. 같은 사람이 똑같이 눌러도 두 앱의 답이 갈립니다.

| | 족발 | 라멘 | 파스타 | 돈가스 | 햄버거 |
|---|---|---|---|---|---|
| 누른 답 | 좋아 | **별로** | 별로 | 좋아 | 좋아 |
| 망설인 시간 | 2.9초 | **2.8초** | 0.9초 | 0.8초 | 0.3초 |

- 좋다고 한 것 중에서 골라 주는 앱의 답: 햄버거, 돈가스, 족발 가운데 하나
- 이 앱의 답: **라멘.** 별로라면서 멈췄고, 한 번 더 물으니 좋다고 했습니다.

마음이 반반일수록 고르는 데 오래 걸립니다([Konovalov와 Krajbich, 2019](https://dlab.sauder.ubc.ca/sjdm/journal/18/181101/jdm181101.html)). 그래서 오래 걸린 `별로`는 진짜 별로가 아닐 수 있습니다. 글로 묻는 설문이나 챗봇은 이 시간을 볼 수 없습니다.

## 새로 찾은 사실: AI는 배달비를 한 번도 말하지 않았습니다

사람이 메뉴 앞에서 멈추는 까닭을 AI도 말해 주는지, [GenRank.com](https://www.genrank.com)에서 받은 답 원문을 2주 치 모두 읽고 셌습니다([`lib/worry.js`](lib/worry.js)). 음식 14가지의 가게를 AI 6개에게 물은 답이고, 읽은 질문은 [첫 화면](https://hesitate-08.vercel.app/#worry)에 모두 링크로 달았습니다. 순위표에는 없고 답 원문을 다 읽어야 알 수 있는 숫자입니다.

| AI의 답이 말한 것 | 2026년 12월 27일 주 | 2026년 12월 20일 주 |
|---|---|---|
| **배달비, 최소 주문 금액** | **84개 중 0개** | **84개 중 0개** |
| 칼로리 | 5개 (모두 샐러드) | 5개 (모두 샐러드) |
| 줄 서기 | 10개 | 15개 |
| 혼자 먹기 | 13개 | 13개 |
| 한 끼 값 | 14개 (치킨, 피자, 족발은 0개) | 14개 (치킨, 피자, 족발은 0개) |

- **배달 이야기를 꺼낸 답 19개도 배달비는 빼놓았습니다.** 묻지 않으면 먼저 알려 주지 않습니다.
- **사람은 바로 그 앞에서 멈춥니다.** 무료 배달이 사라지고 시킬 때마다 3,000원쯤 내야 하면 66.8%가 주문을 절반 이하로 줄이겠다고 했습니다(서울소비자공익네트워크, 2026년 12월, 최근 3개월 안에 배달을 시킨 1,000명, [세계일보](https://www.segye.com/newsView/20261221505492)).
- **그래서 이 앱이 대신 묻습니다.** 메뉴를 정하면 뭐가 걸렸는지 묻고, 걸린 것에 맞춰 할 일을 바꿉니다.

## 결과를 보고 바로 하는 일

1. `들켰네요. 라멘으로 정할래요`를 누르면 이 앱이 묻습니다. **뭐가 걸려서 별로라고 했어요?** `배달비`, `가격`, `혼자 먹기`, `줄 서기`, `칼로리` 가운데 하나를 누릅니다.
2. 걸린 것에 맞춰 지도 버튼이 바뀝니다. `배달비`는 `근처 라멘 포장 찾기`, `가격`은 `근처 가성비 라멘 찾기`, `혼자 먹기`는 `근처 혼밥 라멘 찾기`입니다. 쓰던 AI에 붙여 넣을 말도 복사합니다. "라멘을 먹고 싶은데 배달비가 걸려. 내가 어디 있는지 먼저 물어보고, 배달비와 최소 주문 금액이 확인되는 곳으로 세 곳만 골라 줘."
3. 치킨처럼 어디서나 시키는 음식은 AI가 많이 말한 가게를 같은 방법으로 한 번 더 고르고, 이름을 복사해 배달 앱에 붙여 넣습니다.
4. 친구가 "아무거나"라고 하면 [아무거나 금지](https://hesitate-08.vercel.app/ask) 링크를 보냅니다. "아무거나 아니고 라멘. 별로라고 눌렀는데 2.8초 망설였어"가 답으로 옵니다.
5. 다음 날 다시 열면 "어제 고른 라멘, 잘 골랐나요?"라고 묻고 그 음식은 카드에서 뺍니다. 쓸수록 내가 메뉴 앞에서 가장 자주 걸리는 것이 쌓입니다.

## 한 손에 들고 엄지로 누르는 화면

| 첫 화면 | 내 결과 | 뭐가 걸렸는지 누른 뒤 | 다음 날 |
|---|---|---|---|
| <img src="docs/home.png" width="200" alt="주황 바탕에 짙은 갈색 글자. 위에 망설임 0.8초와 한 줄 설명, 가운데에 민트초코, 아래쪽을 옅은 주황 별로 칸과 흰 좋아 칸이 반씩 쓴다"> | <img src="docs/result.png" width="200" alt="사실 라멘, 끌리죠? 화면 폭 전체의 흰 띠에 2.8초, 그 아래 네모 24개 중 7개가 희고, 흰 정하기 버튼이 있다"> | <img src="docs/why.png" width="200" alt="오늘은 라멘. 갈색으로 찬 배달비 칸 아래에 흰 근처 라멘 포장 찾기 버튼이 있다"> | <img src="docs/return.png" width="200" alt="어제 고른 라멘, 잘 골랐나요라고 묻고 그 아래에 새 카드가 놓여 있다"> |

고르는 동안에는 음식 이름 하나와 두 칸만 보입니다. 눈이 다른 데로 가면 그 시간까지 망설임으로 재기 때문입니다. [`app/style.js`](app/style.js)에서 정한 값입니다.

```css
:root { /* 색은 넷. 쉼표 뒤는 어두운 화면 */
  --bg: light-dark(#ff8038, #1d0f08); /* 바탕 */
  --ink: light-dark(#1d0f08, #ffe9dc); /* 글자. 바탕과 밝기 차이 7.5:1 */
  --soft: light-dark(#ffa36d, #3a2114); /* 별로 칸 */
  --pop: light-dark(#fff, #ff8038); /* 흰색은 눌러야 할 것과 봐야 할 것에만 */
}
h1 { font-family: var(--big); font-size: clamp(42px, 12.5vw, 76px); } /* 간판처럼 굵은 Black Han Sans */
.wrap { max-width: 640px; padding: 28px 20px 40px; } /* 문장은 IBM Plex Sans KR 16px */
.first { display: flex; flex-direction: column; min-height: calc(100svh - 28px); } /* 제목, 한 줄, 첫 카드, 두 칸이 한 화면에 꼭 찬다 */
.play { position: fixed; inset: 0; height: 100dvh; } /* 주소창이 접혀도 꽉 찬다 */
.word { font-size: clamp(44px, 15vw, 116px); }
.ans { display: grid; grid-template-columns: 1fr 1fr; } /* 엄지가 닿는 아래쪽을 반씩 */
.ans button { min-height: min(36dvh, 280px); padding-bottom: env(safe-area-inset-bottom); touch-action: manipulation; }
.held i { background: var(--pop); animation: fill var(--t) linear both; } /* 2.8초 망설였으면 2.8초 동안 차오른다 */
@media (max-height: 480px) { .first .word { font-size: 46px; } } /* 눕힌 휴대폰 */
@media (min-width: 800px) { .ans { max-width: 760px; gap: 12px; } } /* 컴퓨터: 두 칸을 가운데로 모은다 */
```

GitHub에 올릴 때마다 배포된 사이트를 휴대폰 다섯 크기로 열고 한 판을 끝까지 누릅니다([`scripts/phone.mjs`](scripts/phone.mjs), [시험 기록](https://github.com/lgw1536/hesitate-08/actions/workflows/phone.yml)). 하나라도 넘치거나 가려지면 실패합니다.

| 휴대폰 화면 | 첫 화면의 별로, 좋아 | 결과의 정하기 버튼 |
|---|---|---|
| 360 x 640 | 422~640px | 438~490px |
| 360 x 780 | 530~780px | 438~490px |
| 390 x 844 | 594~844px | 416~468px |
| 430 x 932 | 682~932px | 396~448px |
| 740 x 360 (눕힘) | 238~360px | 405~457px |

화면 위에서부터 잰 자리입니다. 세워서 쓰면 두 칸과 정하기 버튼이 모두 스크롤 없이 보입니다. 가로로 넘친 곳은 없고, 가장 낮은 버튼이 48px(글자 지도의 지역 이름은 36px), 가장 작은 글자가 13px입니다. 그라데이션, 그림자, 유리 상자, 한쪽에 색 띠를 두른 카드, 이모지를 넣으면 시험이 실패합니다(`test/design.test.mjs`). 비슷한 카드와 숫자 상자를 늘어놓은 격자도 없습니다.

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

한 번 불러서 음식 14가지 질문의 답을 모두 읽습니다([`lib/genrank.js`](lib/genrank.js)). 사람이 넣는 것은 누른 답과 시간뿐입니다. 어떤 카드가 나오는지, AI가 그 앞에서 얼마나 망설였는지, 나와 AI가 어디서 엇갈렸는지는 모두 API 응답으로 정합니다. 코드에 적어 둔 가게나 횟수는 없고, API가 멈췄을 때만 전에 받은 응답(`data/snapshot.json`)을 씁니다.

| 응답 | 화면에서 하는 일 |
|---|---|
| `cells_4w` (AI마다 4주 동안 물은 수, 나온 수) | **카드 여덟 장 뽑기**([`lib/deck.js`](lib/deck.js)), AI의 망설임(`24번 중 7번`), 나와 AI가 함께 망설인 음식, 빠르기가 같은 두 음식 중 위에 놓을 것, 가게 카드 |
| `responses.response_text` (답 원문) | 배달비, 가격, 줄 서기를 말한 답의 수, 지도에서 가게마다 붙인 지역, 되물은 답 |
| `responses.entities` (답마다 나온 가게와 순서) | 내가 고른 가게를 말한 AI와 맨 먼저 말한 AI |
| `question.text`, `week_start` | 음식별 페이지의 질문, 자료 옆에 적는 측정 주 |

- **링크:** 숫자 바로 옆에 그 숫자가 나온 GenRank 질문이나 가게 페이지로 가는 링크가 있습니다. 여러 질문을 함께 센 숫자에는 센 질문을 모두 답니다.
- **갱신:** 6시간에 한 번 읽어 저장해 두고, 매주 새 자료가 나오면 숫자와 측정 주가 함께 바뀝니다. 6시간마다 모든 주소를 열어 지난주 자료가 남지 않게 합니다(`.github/workflows/visit.yml`).
- **키:** 서버에서만 읽습니다. 저장소와 브라우저에는 없습니다.
- **늦거나 틀렸을 때:** 12초 넘게 늦거나, 하루 횟수를 넘겼거나, 비었으면 화면 맨 위에 까닭을 적고 저장해 둔 자료를 씁니다. "GenRank의 답이 늦어져서, 저장해 둔 2026년 12월 20일 주 자료를 보여 드려요. 음식 고르기는 그대로 할 수 있어요."

## 망설임을 재는 방법

1. 카드가 그려진 순간부터 누를 때까지를 재고, 그 사람이 읽고 누르는 데 걸리는 시간을 뺍니다(`lib/hesitation.js`).
2. 자기 평소 시간의 1.5배를 넘고 0.3초 이상 길 때만 망설였다고 봅니다.
3. 별로라면서 오래 걸린 카드는 **한 번 더 묻습니다.** 답을 바꾸거나 또 망설여야 끌리는 음식으로 봅니다.

재미로 보는 결과이고 심리 검사가 아닙니다. 누른 시간과 기록은 기기에만 남습니다.

## 더 보기

- 주소마다 제목과 설명이 다릅니다: [/](https://hesitate-08.vercel.app), [/ask](https://hesitate-08.vercel.app/ask), [/map](https://hesitate-08.vercel.app/map), [/foods](https://hesitate-08.vercel.app/foods), [/food/ramen](https://hesitate-08.vercel.app/food/ramen) 등 음식 14가지
- [AI 맛집 지도](https://hesitate-08.vercel.app/map): 지역을 말하지 않고 맛집을 물으면 가게 163곳 중 서울이 99곳, 일본이 11곳이고 울산과 세종은 2주째 0곳입니다. 국내 가게는 열 중 여덟이 수도권인데, 수도권에 사는 사람은 절반입니다(행정안전부 인구와 견줌).
- [docs/details.md](docs/details.md): 친구에게 시켜 보고 고친 것, 지도를 세는 방법, AI에게 네 번 물었을 때 바뀐 답, 오류 알림 목록

## 출처

- 자료: [GenRank.com](https://www.genrank.com). 견주어 본 자료는 위에 링크로 적었습니다.
- 글꼴: Black Han Sans, IBM Plex Sans KR (SIL Open Font License)
- AI 도구: Claude Code(Claude Opus 5.6)로 코드와 문구를 썼습니다. 주제와 방향은 만든 사람이 정하고 직접 써 보며 고쳤습니다.
