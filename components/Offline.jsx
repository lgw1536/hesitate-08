'use client';
import { useEffect, useState } from 'react';

// 음식 고르기는 인터넷이 없어도 되지만 지도와 다른 페이지는 열리지 않는다.
export default function Offline() {
  const [off, setOff] = useState(false);
  useEffect(() => {
    const look = () => setOff(!navigator.onLine);
    look(); addEventListener('online', look); addEventListener('offline', look);
    return () => { removeEventListener('online', look); removeEventListener('offline', look); };
  }, []);
  return off ? <p className="notice" role="status">인터넷이 끊겼어요. 음식은 그대로 고를 수 있고, 지도와 AI의 답은 다시 연결되면 열려요.</p> : null;
}
