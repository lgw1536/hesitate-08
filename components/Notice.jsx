import { weekText } from '../lib/korean.js';
import Offline from './Offline.jsx';

const WHY = { slow: 'GenRank의 답이 늦어져서', limit: '오늘 GenRank에 물을 수 있는 횟수를 다 써서', empty: 'GenRank에서 빈 답이 와서', error: 'GenRank에서 새 자료를 받지 못해' };

// 새 자료를 받지 못했거나 인터넷이 끊겼을 때, 까닭과 할 수 있는 일을 화면 맨 위에서 알린다.
export default function Notice({ live, why, week }) {
  return <><Offline />{live ? null : <p className="notice" role="status">{WHY[why] || WHY.error}, 저장해 둔 {weekText(week)} 자료를 보여 드려요. 음식 고르기는 그대로 할 수 있어요.</p>}</>;
}
