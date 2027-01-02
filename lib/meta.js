// 주소마다 그 내용에 맞는 제목, 설명, 공유 그림을 빠짐없이 단다. 검색 결과와 카카오톡에 보이는 것이다.
import { lied, times, unsure } from './deck.js';

export const NAME = '망설임 0.8초';

export const meta = ({ path, title, description, image, alt }) => {
  const picture = { url: `/og/${image}.png`, width: 1200, height: 630, alt };
  return {
    title: path === '/' ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', locale: 'ko_KR', siteName: NAME, url: path, title, description, images: [picture] },
    twitter: { card: 'summary_large_image', title, description, images: [picture] },
  };
};

// GenRank 질문마다 하나씩 있는 주소(/food/ramen). 제목에 이번 주 AI의 답을 적어서, 매주 자료가 바뀌면 검색 결과의 제목도 바뀐다.
// 취향마다 다르다고 말한 AI가 절반은 되어야 제목에 적는다. 그보다 적으면 설명에 몇 개였는지만 적는다.
// 횟수는 답에 그 가게가 나온 수라서, 맨 먼저 꼽았다는 말로 읽히지 않게 '말한'이라고 적는다.
export function foodMeta(f) {
  const said = lied(f) ? `AI ${f.ais.length}개 중 ${f.says}개는 맛이 취향마다 다르다고 했어요. 그런데 ` : '';
  return meta({
    path: `/food/${f.slug}`, image: f.slug, alt: `${f.name} 아래에 별로와 좋아 두 칸, 그 사이에서 크게 튄 선`,
    title: `${f.name} 어디서 먹을까? ${unsure(f) ? `AI도 ${times(f)}만 같은 답` : `${said && f.says * 2 >= f.ais.length ? '취향마다 다르다던 ' : ''}AI가 ${times(f)} 말한 ${f.shops[0].name}`}`,
    description: `${said}"${f.question}"라고 ${said ? '' : 'AI에게 '}${f.trials}번 물었더니 ${f.shops.slice(0, 3).map(s => s.name).join(', ')} 순으로 많이 나왔어요. 나는 ${f.name} 가게 앞에서 몇 초 망설이는지도 재 보세요.`,
  });
}
