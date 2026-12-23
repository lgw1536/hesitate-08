import Link from 'next/link';
export const metadata = { title: '없는 페이지예요', robots: { index: false } };
export default () => <main className="wrap"><h1>여기엔 메뉴가 없어요</h1><p>주소가 바뀌었거나 잘못 들어왔어요.</p><div className="stack"><Link className="btn main" href="/">처음으로 가기</Link><Link className="btn" href="/foods">음식 목록 보기</Link></div></main>;
