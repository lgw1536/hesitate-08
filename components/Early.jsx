'use client';
import { useEffect } from 'react';
import { early, catchUp } from '../lib/early.js';

// 준비되기 전에 누른 버튼을 받아 둔다. 까닭은 lib/early.js에 적었다.
export default function Early() {
  useEffect(() => {
    const later = setTimeout(() => catchUp()); // 다른 화면 코드가 모두 준비된 다음에
    return () => clearTimeout(later);
  }, []);
  return <script dangerouslySetInnerHTML={{ __html: early }} />;
}
