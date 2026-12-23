import { weekText } from '../lib/korean.js';

export default function Foot({ week, live, source }) {
  return (
    <footer className="foot"><small>
      출처: <a href={source || 'https://www.genrank.com/ko-kr/c/places-dining'} rel="noopener" target="_blank">GenRank.com</a>, API로 받은 {weekText(week)} 자료{live ? '' : ' (저장해 둔 것)'}. 횟수는 AI의 답에 이름이 나온 수이고, 맛의 순위가 아니에요. 같은 가게가 다른 표기로 따로 세어질 수 있어요.
      <br />누른 시간과 기록은 이 기기에만 남아요. 친구에게 링크를 보낼 때만 결과가 링크에 담겨요.
      <br />만든 방법과 코드는 <a href="https://github.com/lgw1536/hesitate-08" rel="noopener" target="_blank">GitHub</a>에 모두 있어요. 재미있었다면 별을 눌러 주세요.
    </small></footer>
  );
}
