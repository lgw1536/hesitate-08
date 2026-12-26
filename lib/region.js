// AI가 말한 가게가 어느 시도에 있는지, 그 AI의 답에 적힌 동네 이름을 읽어서 안다.
// 답에 동네가 없으면 '모름'으로 두고 셈에서 뺀다. 가게 이름만 보고 짐작하지 않는다.
import { NOT_SHOPS } from './foods.js';
import { brandKey, cleanName, mergeKeys } from './names.js';

export const SIDO = ['서울', '부산', '대구', '인천', '광주', '대전', '울산', '세종', '경기', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주'];
export const ABROAD = ['일본', '미국', '캐나다', '그 밖의 나라'];
// 견주어 보는 공식 자료: 행정안전부 주민등록 인구통계, 2025년 말. 수도권 26,081,644명, 전국 51,117,378명.
export const PEOPLE = { metro: 26081644, all: 51117378, text: '행정안전부 주민등록 인구, 2025년 말', url: 'https://www.newsis.com/view/NISX20260104_0003464167' };

// 답에 자주 나오는 동네. 뜻이 둘인 말은 넣지 않거나 '시, 군, 동'까지 적혔을 때만 센다(음성 메모의 음성, 완주했다의 완주, 술 이름 청주).
const TOWNS = {
  서울: '강남 서초 송파 강동 마포 용산 성동구 광진 종로 영등포 동작구 관악 구로 금천 양천구 강서구 은평 서대문 중랑구 노원 도봉 강북구 성북 동대문 합정 망원 연남 연희동 홍대 상수 서교동 성수 한남 이태원 압구정 신사동 논현 청담 도산공원 도산점 삼성동 삼성역 역삼 선릉 대치동 잠실 방이동 문정동 암사 천호 을지로 명동 충무로 광화문 안국 익선동 북촌 서촌 삼청 평창동 무교동 청계천 청량리 보문동 면목동 공덕 여의도 당산 문래 신촌 왕십리 건대 혜화 대학로 한성대 신당동 약수역 교대 방배 사당역 서래마을 신림 샤로수길 삼각지 해방촌 후암 서울숲 뚝섬 가산디지털 목동 마곡 화곡 연신내 상계 공릉 수유 성신여대 가로수길 양재 고속터미널 반포 남대문 회현 시청역 종각 신도림 노량진 코엑스 경동시장 남영',
  부산: '해운대 광안 서면 남포동 전포 수영구 연제구 거제동 부산진 금정구 동래구 기장 영도구 센텀 민락',
  대구: '동성로 수성구 수성못 남산동 달서구 범어동',
  인천: '송도 부평 구월동 월미도 영종',
  광주: '충장로 상무지구 동명동 봉선동',
  대전: '유성구 둔산 대흥동 은행동 봉명동 봉산동 소제동',
  울산: '울주',
  경기: '수원 성남 분당 판교 용인 수지구 고양시 일산 파주 부천 안양 평촌 안산시 광명시 하남시 미사 구리시 남양주 의정부 화성시 동탄 평택 안성 오산시 군포 의왕 과천 김포 양평 이천시 여주시 포천 가평 시흥 양주시 동두천 광교 행궁동 송탄',
  강원: '강릉 속초 춘천 원주 양양 평창 동해시 삼척 정선 홍천 초당동',
  충북: '청주시 충주 제천 오창 오송 단양 음성군 진천군 증평 보은군 옥천 영동군 괴산',
  충남: '천안 아산 공주시 서산 당진 논산 보령 홍성 예산군 태안 부여군',
  전북: '전주 군산 익산 정읍 남원 완주군 김제',
  전남: '여수 순천 목포 광양 나주 담양 해남 보성군',
  경북: '포항 경주 구미 안동시 경산시 김천 영주시 문경 영덕 울진',
  경남: '창원 진주 김해 통영 거제시 양산시 밀양 사천시 마산 진해 남해군 하동 거창 창녕',
  제주: '서귀포 애월 협재 함덕 성산읍 한림읍',
  일본: '도쿄 긴자 오사카 난바 교토 후쿠오카 하카타 오키나와 삿포로 신주쿠 시부야 아키하바라 나고야 고베',
  미국: '뉴욕 LA 로스앤젤레스 라스베가스 라스베이거스 하와이 시카고 샌프란시스코',
  캐나다: '캘거리 밴쿠버 토론토',
  '그 밖의 나라': '홍콩 대만 타이베이 방콕 싱가포르 해외',
};
const LONG = { 강원특별자치도: '강원', 경상남도: '경남', 경상북도: '경북', 전라남도: '전남', 전라북도: '전북', 충청남도: '충남', 충청북도: '충북' };
const WIDE = new Set([...SIDO, ...ABROAD, ...Object.keys(LONG)]);
const WORDS = [...[...SIDO, ...ABROAD].map(s => [s, s]), ...Object.entries(LONG), ...Object.entries(TOWNS).flatMap(([s, t]) => t.split(' ').map(w => [w, s]))];
// 동네가 아니라 음식이나 솜씨를 꾸미는 말: 부산식 돼지국밥, 일본 가정식, 제주 흑돼지, 뉴욕 스트립, 도쿄 출신
const STYLE = /^(식|풍|산 |갈비|[A-Za-z]|의 (맛|느낌|분위기)|\s*(스타일|가정식|정통|현지|본토|유학|요리|음식|셰프|느낌|분위기|전통|특유|흑돼지|스트립|3대|미슐랭|미쉐린|출신|돼지국밥))/;

// 글에 나온 동네를 앞에서부터 찾는다. 겹치면 먼저 시작한 긴 이름을 쓴다(해운대구를 대구로 읽지 않는다).
export function places(text) {
  const all = [], out = [];
  for (const [w, s] of WORDS) for (let i = text.indexOf(w); i >= 0; i = text.indexOf(w, i + 1)) if (!STYLE.test(text.slice(i + w.length)) && !(w === 'LA' && /[A-Za-z]/.test(text[i - 1] || ''))) all.push({ s, w, i, end: i + w.length });
  for (const p of all.sort((a, b) => a.i - b.i || b.w.length - a.w.length)) {
    const last = out.at(-1);
    if (last && p.i < last.end) continue;
    if (last && WIDE.has(last.w) && p.i - last.end <= 2) p.s = last.s; // '부산 강서구'의 강서구는 부산이다
    out.push(p);
  }
  return out;
}

const squash = s => s.replace(/[\s·&'"“”‘’*()-]/g, '').toLowerCase();
const find = (line, key) => {
  for (let a = 0; a < line.length; a++) for (let b = a + 1; b <= line.length; b++) {
    const s = squash(line.slice(a, b));
    if (s === key) return { i: a, end: b };
    if (!key.startsWith(s)) break;
  }
  return null;
};
const gap = (p, at) => (p.end <= at.i ? at.i - p.end : p.i - at.end);

// 다른 나라 이름은 '뉴욕 Peter Luger'처럼 가게 이름에 붙어 있거나 표의 칸일 때만 센다('일본 라멘 대회에서 상을 받은'을 일본 가게로 읽지 않는다).
// 한 답에서 가게 하나의 지역: 가게 이름이 있는 줄에서 가장 가까운 동네, 없으면 그 위 소제목, 없으면 이름에 붙은 지점, 없으면 '서울 기준으로' 같은 첫머리.
export function regionIn(text, name) {
  const lines = text.split('\n'), clean = cleanName(name), words = clean.split(/\s+/);
  // 이름을 통째로 찾고, 없으면 지점을 뺀 이름, 앞 낱말, 뒤 낱말 차례로 찾는다
  const keys = [...new Set([squash(clean), brandKey(name), squash(words[0]), squash(words.slice(1).join(' '))])].filter(k => k.length >= 2);
  for (const key of keys) {
    const rows = lines.map((line, n) => ({ line, n, at: find(line, key) })).filter(x => x.at);
    for (const { line, at } of rows) {
      const near = places(line).filter(p => (p.end <= at.i || p.i >= at.end) && (!ABROAD.includes(p.s) || /^\s*\|/.test(line) || gap(p, at) <= 4)).sort((a, b) => gap(a, at) - gap(b, at))[0];
      if (near) return near.s;
    }
    for (const { n } of rows) for (let k = n - 1; k >= 0; k--) {
      const title = /^\s*(#{1,4}\s|\*\*[^*]+\*\*\s*$)/.test(lines[k]);
      if (title && places(lines[k])[0]) return places(lines[k])[0].s;
      if (/^\s*#{1,3}\s/.test(lines[k])) break;
    }
  }
  const own = places(clean).filter(p => p.i > 0).at(-1); // 헤비스테이크 마곡점
  if (own) return own.s;
  return /서울[^.\n]{0,8}(기준|중심)/.test(lines.slice(0, 4).join(' ')) ? '서울' : null;
}

// 질문 하나의 이번 주 답에 나온 가게와 지역. 여러 AI가 말한 같은 가게는 한 번만 센다.
export function whereShops(result) {
  const ok = result.responses.filter(r => r.status === 'ok'), key = mergeKeys(ok.flatMap(r => r.entities).map(e => e.name).filter(n => !NOT_SHOPS.has(n))), shops = new Map();
  for (const m of result.models) for (const r of ok.filter(x => x.model_id === m.model_id)) for (const e of r.entities) {
    if (NOT_SHOPS.has(e.name)) continue;
    const k = key(e.name), shop = shops.get(k) || { name: cleanName(e.name), region: null, ais: [] };
    shop.region ??= regionIn(r.response_text || '', e.name); // 지점이 여러 곳이면 먼저 나온 곳
    if (!shop.ais.includes(m.name)) shop.ais.push(m.name);
    shops.set(k, shop);
  }
  return [...shops.values()].map(s => ({ ...s, region: s.region || '모름' }));
}

// 가게로 세지는 못했어도 답 어딘가에 이야기가 나온 시도. 이런 곳은 '한 곳도 없다'고 말하지 않는다.
export const talked = result => { const seen = new Set(result.responses.filter(r => r.status === 'ok').flatMap(r => places(r.response_text || '').map(p => p.s))); return SIDO.filter(r => seen.has(r)); };

// 동네 맛집 음식들의 가게를 지역별로 모은다.
export function mapOf(foods) {
  const local = foods.filter(f => f.local), shops = local.flatMap(f => (f.where || []).map(s => ({ ...s, food: f.name }))), known = shops.filter(s => s.region !== '모름');
  const count = Object.fromEntries([...SIDO, ...ABROAD].map(r => [r, known.filter(s => s.region === r).length]));
  const answers = local.flatMap(f => f.ais), home = SIDO.reduce((n, r) => n + count[r], 0), metro = count['서울'] + count['경기'] + count['인천'];
  return { shops: known, unknown: shops.length - known.length, total: known.length, count, zero: SIDO.filter(r => !count[r] && !local.some(f => f.talked?.includes(r))), abroad: known.length - home, home, metro, answers: answers.length, back: answers.filter(a => a.askedBack).length };
}
