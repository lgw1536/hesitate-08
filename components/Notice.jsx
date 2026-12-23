import Offline from './Offline.jsx';

// 새 자료를 받지 못했거나(lib/genrank.js의 WHY) 인터넷이 끊겼을 때, 까닭과 할 수 있는 일을 화면 맨 위에서 알린다.
export default function Notice({ text }) {
  return <><Offline />{text && <p className="notice" role="status">{text}</p>}</>;
}
