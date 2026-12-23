import { weekText } from '../lib/korean.js';

// 새 자료를 받지 못했을 때 화면 맨 위에서 알린다.
export default function Notice({ live, week }) {
  return live ? null : <p className="notice" role="status">지금은 GenRank에서 새 자료를 받지 못해, 저장해 둔 {weekText(week)} 자료를 보여 드려요. 음식 고르기는 그대로 할 수 있어요.</p>;
}
