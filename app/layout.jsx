import { Black_Han_Sans, IBM_Plex_Sans_KR } from 'next/font/google';
import { SITE } from '../lib/site.js';
import { NAME } from '../lib/meta.js';
import Early from '../components/Early.jsx';
import css from './style.js';

const big = Black_Han_Sans({ weight: '400', preload: false, variable: '--f-big' });
const text = IBM_Plex_Sans_KR({ weight: ['400', '600'], preload: false, variable: '--f-text' });

export const metadata = {
  metadataBase: new URL(SITE),
  title: { default: NAME, template: `%s | ${NAME}` }, // 제목, 설명, 공유 그림은 주소마다 따로 단다(lib/meta.js)
  other: { commit: process.env.VERCEL_GIT_COMMIT_SHA || 'local' }, // 지금 열린 사이트가 어느 커밋인지. 휴대폰 시험(scripts/phone.mjs)이 이것을 보고 새 커밋이 배포되기를 기다린다
};
export const viewport = { viewportFit: 'cover', themeColor: [{ media: '(prefers-color-scheme: light)', color: '#ff8038' }, { media: '(prefers-color-scheme: dark)', color: '#1d0f08' }] };

export default function Layout({ children }) {
  return <html lang="ko" className={`${big.variable} ${text.variable}`} suppressHydrationWarning><head><style dangerouslySetInnerHTML={{ __html: css }} /></head><body><Early />{children}</body></html>;
}
