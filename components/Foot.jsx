import { weekText } from '../lib/korean.js';

export default function Foot({ week, live, source }) {
  return (
    <footer className="foot"><small>
      출처: <a href={source || 'https://www.genrank.com/ko-kr/c/places-dining'} rel="noopener" target="_blank">GenRank.com</a>, {weekText(week)}
      {live ? '' : ' (저장해 둔 자료)'}. 횟수는 AI의 답에 이름이 나온 수이고, 맛의 순위가 아니에요. 같은 가게가 다른 표기로 따로 세어질 수 있어요.
      <br />누른 시간과 기록은 이 기기에만 남아요. 친구에게 링크를 보낼 때만 결과가 링크에 담겨요.
    </small></footer>
  );
}
