// 휴대폰 홈 화면에 추가하면 주소창 없이 앱처럼 열린다.
export default () => ({
  name: '망설임 0.8초', short_name: '망설임 0.8초', lang: 'ko', start_url: '/', display: 'standalone',
  description: '입맛 거짓말 탐지기예요. 별로라고 눌러도 손가락이 멈춘 시간으로 진짜 끌리는 메뉴를 찾아 드려요.',
  background_color: '#ff8038', theme_color: '#ff8038',
  icons: [192, 512].map(n => ({ src: `/icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png', purpose: n === 512 ? 'any maskable' : 'any' })),
});
