import { Black_Han_Sans, IBM_Plex_Sans_KR } from 'next/font/google';
import { SITE } from '../lib/site.js';
import Early from '../components/Early.jsx';
import css from './style.js';

const big = Black_Han_Sans({ weight: '400', preload: false, variable: '--f-big' });
const text = IBM_Plex_Sans_KR({ weight: ['400', '600'], preload: false, variable: '--f-text' });

const title = '망설임 0.8초: 뭐 먹을지 모를 때 진짜 끌리는 음식 찾기';
const description = '입맛 거짓말 탐지기예요. 별로라고 눌러도 손가락이 멈춘 시간을 재서 사실은 끌리는 메뉴와 가게를 찾아 드려요. AI는 같은 음식 앞에서 얼마나 망설였는지도 보여 드려요.';

export const metadata = {
  metadataBase: new URL(SITE),
  title: { default: title, template: '%s | 망설임 0.8초' },
  description,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', locale: 'ko_KR', siteName: '망설임 0.8초', title, description, images: ['/og/home.png'] },
  twitter: { card: 'summary_large_image' },
};
export const viewport = { viewportFit: 'cover', themeColor: [{ media: '(prefers-color-scheme: light)', color: '#ff8038' }, { media: '(prefers-color-scheme: dark)', color: '#1d0f08' }] };

export default function Layout({ children }) {
  return <html lang="ko" className={`${big.variable} ${text.variable}`} suppressHydrationWarning><head><style dangerouslySetInnerHTML={{ __html: css }} /></head><body><Early />{children}</body></html>;
}
