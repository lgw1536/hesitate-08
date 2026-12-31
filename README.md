# 망설임 0.8초

**바로 써 보기: https://hesitate-08.vercel.app** (로그인 없음) / [시연 영상](https://youtube.com/shorts/E-PEleYgX8U) / [![휴대폰 다섯 크기 시험](https://github.com/lgw1536/hesitate-08/actions/workflows/phone.yml/badge.svg)](https://github.com/lgw1536/hesitate-08/actions/workflows/phone.yml)

**입맛 거짓말 탐지기입니다. 별로라고 눌러도 손이 멈추면 들킵니다.** 음식 여덟 개에 `별로`와 `좋아`로 답하는 동안 누르는 시간을 재서, 별로라고 한 음식 속에서 사실은 끌리는 메뉴를 찾아냅니다. **0.8초 넘게 망설이면 두 칸 사이의 바늘이 떨리고, 안드로이드에서는 손에 든 휴대폰도 같이 떨립니다. 누르기도 전에 들킵니다.**

저녁 6시, 기숙사에서 배달 앱만 10분째 넘기고 있는 대학생이 엽니다. 첫 화면이 곧 첫 물음이라서 설명을 읽지 않고 열자마자 누르고, 30초 뒤에 답을 받습니다. **"사실 라멘, 끌리죠? 별로라고 했지만 2.8초 망설였어요."**

친구가 "아무거나"라고 하면 [아무거나 금지](https://hesitate-08.vercel.app/ask) 링크를 보냅니다. 친구의 손가락이 대신 답해서 "아무거나 아니고 라멘. 별로라고 눌렀는데 2.8초 망설였어"가 돌아옵니다.

| 첫 화면 | 망설이는 동안 | 결과 | 걸린 것을 누른 뒤 |
|---|---|---|---|
| <img src="docs/home.png" width="200" alt="주황 바탕에 짙은 갈색 글자. 가운데에 민트초코, 아래쪽을 옅은 주황 별로 칸과 흰 좋아 칸이 반씩 쓴다"> | <img src="docs/shake.png" width="200" alt="라멘 앞에서 손이 멈추자 별로와 좋아 두 칸 사이의 곧은 선이 지진계처럼 떨린다"> | <img src="docs/result.png" width="200" alt="사실 라멘, 끌리죠? 화면 폭 전체의 흰 띠에 2.8초, 그 아래 흰 정하기 버튼"> | <img src="docs/why.png" width="200" alt="오늘은 라멘. 갈색으로 찬 배달비 칸 아래에 흰 근처 라멘 포장 찾기 버튼"> |

## 메뉴를 추천하는 앱과 답이 다릅니다

만든 사람이 직접 누른 기록에서 다섯 개입니다. 같은 사람이 똑같이 눌러도 두 앱의 답이 갈립니다.

| | 족발 | 라멘 | 파스타 | 돈가스 | 햄버거 |
|---|---|---|---|---|---|
| 누른 답 | 좋아 | **별로** | 별로 | 좋아 | 좋아 |
| 손이 멈춘 시간 | 2.9초 | **2.8초** | 0.9초 | 0.8초 | 0.3초 |

- 좋다고 한 것 중에서 골라 주는 앱의 답: 햄버거, 돈가스, 족발 가운데 하나
- 이 앱의 답: **라멘.** 별로라면서 멈췄고, 한 번 더 물으니 좋다고 했습니다.

마음이 반반일수록 고르는 데 오래 걸립니다([Konovalov와 Krajbich, 2019](https://dlab.sauder.ubc.ca/sjdm/journal/18/181101/jdm181101.html)). 그래서 오래 걸린 `별로`는 진짜 별로가 아닐 수 있습니다. 글로 묻는 설문이나 챗봇은 이 시간을 볼 수 없습니다.

## 새로 찾은 사실: AI는 배달비를 한 번도 말하지 않았습니다

사람이 메뉴 앞에서 멈추는 까닭을 AI도 말해 주는지, [GenRank.com](https://www.genrank.com)에서 받은 답 원문을 2주 치 모두 읽고 셌습니다([`lib/worry.js`](lib/worry.js), 읽은 질문 14개는 [첫 화면](https://hesitate-08.vercel.app/#worry)에 모두 링크). 순위표에는 나오지 않고 답 원문을 다 읽어야 알 수 있는 숫자입니다.

| AI의 답이 말한 것 | 2026년 12월 27일 주 | 2026년 12월 20일 주 |
|---|---|---|
| **배달비, 최소 주문 금액** | **84개 중 0개** | **84개 중 0개** |
| 칼로리 | 5개 (모두 [샐러드](https://www.genrank.com/ko-kr/q/restaurant-brands-best-general-8)) | 5개 (모두 샐러드) |
| 줄 서기 / 혼자 먹기 | 10개 / 13개 | 15개 / 13개 |
| 한 끼 값 | 14개 (치킨, 피자, 족발은 0개) | 14개 (치킨, 피자, 족발은 0개) |

- **배달 이야기를 꺼낸 답 19개도 배달비는 빼놓았습니다.** 묻지 않으면 먼저 알려 주지 않습니다.
- **사람은 바로 그 앞에서 멈춥니다.** 시킬 때마다 3,000원쯤 내야 하면 66.8%가 주문을 절반 이하로 줄이겠다고 했습니다(서울소비자공익네트워크, 2026년 12월, 1,000명, [세계일보](https://www.segye.com/newsView/20261221505492)).
- **그래서 이 앱이 대신 묻습니다.** 메뉴를 정하면 뭐가 걸렸는지 묻고, 걸린 것에 맞춰 할 일을 바꿉니다.

## 결과를 보고 바로 하는 일

1. `들켰네요. 라멘으로 정할래요`를 누르면 **뭐가 걸려서 별로라고 했는지** 묻습니다. `배달비`, `가격`, `혼자 먹기`, `줄 서기`, `칼로리` 가운데 하나를 누릅니다.
2. 걸린 것에 맞춰 지도 버튼이 바뀝니다. `배달비`는 `근처 라멘 포장 찾기`, `혼자 먹기`는 `근처 혼밥 라멘 찾기`입니다. 쓰던 AI에 붙여 넣을 말도 복사합니다.
3. **어디로 갈지는 GenRank 자료를 보고 정합니다.** 라멘은 AI에게 24번 물어도 가장 많이 나온 하쿠텐이 [7번](https://www.genrank.com/ko-kr/q/japanese-dining-ramen)뿐이라 근처 지도 버튼이 맨 앞에 나옵니다. 24번 모두 같은 가게가 나온 [치킨](https://www.genrank.com/ko-kr/q/restaurant-brands-best-general)은 가게 고르기 버튼이 맨 앞에 나오고, 고른 가게 이름을 복사해 배달 앱에 붙여 넣습니다.
4. 다음 날 다시 열면 "어제 고른 라멘, 잘 골랐나요?"라고 묻고, 그 음식은 다시 묻지 않습니다.

손이 멈춘 시간은 결과 아래에 거짓말 탐지기의 기록지로 남습니다. 옆에는 같은 음식을 AI가 몇 번 같은 답으로 말했는지 적고, 그 숫자를 누르면 GenRank의 질문이 열립니다.

## 휴대폰을 한 손에 들고 쓰는 화면

| 정한 것 | 값([`app/style.js`](app/style.js)) | 이 서비스에서 그렇게 정한 까닭 |
|---|---|---|
| 정보의 순서 | 고르는 동안 음식 이름 하나와 두 칸만 | 눈이 다른 데로 가면 그 시간까지 망설임으로 잰다 |
| 여백 | 고르는 동안 아래쪽 36%(280px까지)가 두 칸, 가장자리 20px, 이야기가 바뀌는 곳 56px | 한 손에 들고 엄지가 어디에 닿아도 눌린다 |
| 글꼴 | 음식 이름은 간판처럼 굵은 Black Han Sans, 문장은 IBM Plex Sans KR | 읽는 시간이 짧아야 망설인 시간이 정확하다 |
| 색 | 바탕 `#ff8038`, 글자 `#1d0f08`(밝기 차이 7.5:1), 별로 `#ffa36d`, 흰색 | 흰색은 눌러야 할 것과 들킨 것에만 쓴다 |
| 움직임 | 망설였다고 본 뒤에만 떨리는 바늘과 휴대폰([`components/Needle.jsx`](components/Needle.jsx)) | 바로 누를 음식을 늦추지 않고, 누르면 다음 음식 전에 멎는다 |

```css
h1 { font-family: var(--big); font-size: clamp(42px, 12.5vw, 76px); }
.first { display: flex; flex-direction: column; min-height: calc(100svh - 28px); } /* 제목, 한 줄, 첫 물음, 두 칸이 한 화면에 꼭 찬다 */
.play { position: fixed; inset: 0; height: 100dvh; } /* 주소창이 접혀도 꽉 찬다 */
.word { font-family: var(--big); font-size: clamp(44px, 15vw, 116px); line-height: 1.1; }
.ans { display: grid; grid-template-columns: 1fr 1fr; }
.ans button { min-height: min(36dvh, 280px); padding-bottom: env(safe-area-inset-bottom); touch-action: manipulation; }
.ans .yes { background: var(--pop); color: var(--popink); }
.tremor { height: 108px; margin: -86px 0 -22px; pointer-events: none; } /* 떨려도 이름과 두 칸은 움직이지 않는다 */
.held i { position: absolute; inset: 0; background: var(--pop); animation: fill var(--t) linear both; } /* 2.8초 멈췄으면 2.8초 동안 찬다 */
@media (max-height: 480px) { .first .word { font-size: 46px; } } /* 눕힌 휴대폰 */
@media (min-width: 800px) { .ans { max-width: 760px; gap: 12px; } } /* 컴퓨터: 두 칸을 가운데로 모은다 */
```

GitHub에 올릴 때마다 배포된 사이트를 휴대폰 다섯 크기로 열고 한 판을 끝까지 누릅니다([`scripts/phone.mjs`](scripts/phone.mjs), [시험 기록](https://github.com/lgw1536/hesitate-08/actions/workflows/phone.yml)). 넘치거나, 가려지거나, 2초 멈췄는데 바늘과 휴대폰이 떨리지 않으면 실패합니다.

| 휴대폰 화면 | 첫 화면의 별로, 좋아 | 결과의 정하기 버튼 |
|---|---|---|
| 360 x 640 | 422~640px | 300~352px |
| 390 x 844 | 594~844px | 304~356px |
| 430 x 932 | 682~932px | 284~336px |

위에서부터 잰 자리이고, 모두 스크롤 없이 보입니다. 가장 낮은 버튼이 48px, 가장 작은 글자가 13px이고, 글꼴이 0.7초 늦게 와도 화면이 밀리지 않습니다(CLS 0.00). 그라데이션, 그림자, 유리 상자, 한쪽에 색 띠를 두른 카드, 이모지를 넣으면 시험이 실패합니다(`test/design.test.mjs`).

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

한 번 불러서 음식 14가지 질문의 답을 모두 읽습니다([`lib/genrank.js`](lib/genrank.js)). 음식을 고르는 동안 사람이 넣는 것은 누른 답과 시간뿐입니다. **어떤 음식을 물을지, 정한 음식을 지도에서 찾을지 가게부터 고를지, 기록지에 적는 AI의 횟수가 몇 번인지는 모두 API 응답으로 계산합니다.** 코드에 적어 둔 가게나 횟수는 없고, API가 멈췄을 때만 전에 받은 응답(`data/snapshot.json`)을 씁니다.

| 응답 | 화면에서 하는 일 |
|---|---|
| `cells_4w` (AI마다 4주 동안 물은 수, 나온 수) | **물을 음식 여덟 개, 정한 뒤의 첫 버튼, 기록지에 적는 AI의 횟수**([`lib/deck.js`](lib/deck.js)), 빠르기가 같은 두 음식 중 위에 놓을 것, 물을 가게 |
| `responses.response_text` (답 원문) | 배달비, 가격, 줄 서기를 말한 답의 수, 지도에서 가게마다 붙인 지역, 되물은 답 |
| `responses.entities` (답마다 나온 가게와 순서) | 내가 고른 가게를 말한 AI와 맨 먼저 말한 AI |
| `question.text`, `week_start` | 음식별 페이지의 질문, 자료 옆에 적는 측정 주 |

- **링크:** 숫자가 곧 링크입니다. 기록지의 `7번만 같은 답`을 누르면 GenRank의 [라멘 질문](https://www.genrank.com/ko-kr/q/japanese-dining-ramen)이 열립니다([`components/Pen.jsx`](components/Pen.jsx)). 문장 속 숫자에는 바로 뒤에 질문 링크와 측정 주를 답니다.
- **갱신:** 6시간에 한 번 읽어 저장해 두고, 매주 새 자료가 나오면 숫자와 측정 주가 함께 바뀝니다. 6시간마다 모든 주소를 열어 지난주 자료가 남지 않게 합니다(`.github/workflows/visit.yml`).
- **키:** 서버에서만 읽습니다. 저장소와 브라우저에는 없습니다.
- **늦거나 틀렸을 때:** 12초 넘게 늦거나, 하루 횟수를 넘겼거나, 비었으면 화면 맨 위에 까닭을 적고 저장해 둔 자료를 씁니다. "GenRank의 답이 늦어져서, 저장해 둔 2026년 12월 20일 주 자료를 보여 드려요."

## 망설임을 재는 방법

1. 음식 이름이 그려진 순간부터 누를 때까지를 재고, 그 사람이 읽고 누르는 데 걸리는 시간을 뺍니다(`lib/hesitation.js`).
2. 자기 평소 시간의 1.5배를 넘고 0.3초 이상 길 때만 망설였다고 봅니다.
3. 별로라면서 오래 걸린 음식은 **한 번 더 묻습니다.** 답을 바꾸거나 또 망설여야 끌리는 음식으로 봅니다.
4. 바늘은 0.8초를 넘고 그때까지의 답으로 본 내 기준도 넘어야 떨립니다. 친구 한 명의 실제 기록에 대 보면 2.7초 멈춘 족발에서만 떨립니다(`test/person.test.mjs`).

재미로 보는 결과이고 심리 검사가 아닙니다. 누른 시간과 기록은 기기에만 남습니다.

## 더 보기

- 주소마다 제목, 설명, 공유 그림이 다릅니다([`lib/meta.js`](lib/meta.js)): [/](https://hesitate-08.vercel.app), [/ask](https://hesitate-08.vercel.app/ask), [/map](https://hesitate-08.vercel.app/map), [/foods](https://hesitate-08.vercel.app/foods), [/food/ramen](https://hesitate-08.vercel.app/food/ramen) 등 음식 14가지
- [AI 맛집 지도](https://hesitate-08.vercel.app/map): 지역을 말하지 않고 맛집을 물으면 가게 163곳 중 서울이 99곳, 일본이 11곳이고 울산과 세종은 2주째 0곳입니다.
- [docs/details.md](docs/details.md): 친구에게 시켜 보고 고친 것, 지도를 세는 방법
