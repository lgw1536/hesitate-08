// 주소마다 그 내용에 맞는 제목, 설명, 공유 그림을 빠짐없이 단다. 검색 결과와 카카오톡에 보이는 것이다.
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
