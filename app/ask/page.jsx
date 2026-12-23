import Link from 'next/link';
import Game from '../../components/Game.jsx';
import How from '../../components/How.jsx';
import Foot from '../../components/Foot.jsx';
import Notice from '../../components/Notice.jsx';
import { getFoods } from '../../lib/genrank.js';
import { forGame } from '../../lib/summarize.js';

export const revalidate = 3600;

// 카카오톡 같은 곳에 링크를 보내면 이 제목과 그림이 함께 보인다.
const title = '아무거나 금지: 8장만 눌러서 답해 주세요';
const description = '친구가 뭐 먹을지 물었어요. 생각하지 말고 누르면, 손가락이 망설인 시간으로 진짜 먹고 싶은 메뉴를 찾아 대신 답해 줘요.';
export const metadata = { title, description, alternates: { canonical: '/ask' }, openGraph: { title, description, images: ['/og/ask.png'] } };

// '아무거나'라고 하는 친구에게 보내는 주소. 친구가 여덟 장을 누르면 진짜 메뉴가 답으로 돌아온다.
export default async function Ask() {
  const { foods, live, notice } = await getFoods();
  return (
    <main className="wrap">
      <Notice text={notice} />
      <Game foods={forGame(foods)} reply />
      <How />
      <section className="about"><p><Link href="/">나 혼자 고르러 가기</Link></p></section>
      <Foot week={foods[0].week} live={live} />
    </main>
  );
}
