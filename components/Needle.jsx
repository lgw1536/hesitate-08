'use client';
import { useEffect, useRef } from 'react';

// 첫 화면의 두 칸 위를 지나는 거짓말 탐지기의 선. 별로 위를 빠르게 지나다 좋아 앞에서 딱 0.8초 멈췄다가 넘어간다. 멈춘 자리만 크게 튄다.
export default function Needle() {
  return <div className="needle" aria-hidden="true"><i /><svg viewBox="0 0 60 72" preserveAspectRatio="none"><path d="M0 72H7L12 59L18 78L27 4L36 86L42 55L48 72H60" /></svg><i /></div>;
}

const UP = 84, DOWN = 22, STEP = 9, FLAT = `M0 ${UP}H9999`; // 위아래로 튀는 끝(px), 꺾이는 사이(px), 곧은 선
const TEETH = [.9, .5, .4, .7, 1, .35, .55, .9, .3, .5, .75, .4]; // 고르지 않은 톱니. 짝수 번째는 위로, 홀수 번째는 아래로

// size(0~1)만큼 떨리는 선. 별로와 좋아의 경계에서 가장 높고 멀어질수록 낮다.
function tremor(width, size) {
  const reach = size * Math.min(width / 2, 320), most = Math.floor(reach / STEP), at = (k, y) => `L${(width / 2 + k * STEP).toFixed(1)} ${y.toFixed(1)}`;
  let d = `M0 ${UP}` + at(-most - 1, UP);
  for (let k = -most; k <= most; k++) {
    const high = size * (1 - Math.abs(k) / (most + 1)) ** .8 * TEETH[(k + 120) % TEETH.length] * (.7 + .3 * Math.random());
    d += at(k, UP + (k % 2 ? DOWN : 4 - UP) * high);
  }
  return d + at(most + 1, UP) + `L${width} ${UP}`;
}

// 바늘과 함께 휴대폰도 떤다. 12ms로 시작해 바늘이 커지는 만큼 34ms까지 세지고, 4초 뒤에는 멈춘다. 안드로이드의 크롬과 삼성 인터넷에서만 떨리고, 아이폰은 웹이 떨게 할 수 없어 바늘만 떨린다.
const BUZZ = Array.from({ length: 40 }, (_, k) => Math.round(12 + 22 * (1 - Math.exp(-k / 9)))).flatMap(ms => [ms, 100 - ms]);

// 고르는 동안의 바늘. 곧게 있다가 망설였다고 볼 만큼 지나면(lib/hesitation.js의 tremblesAt) 떨리기 시작해, 오래 멈출수록 높고 넓게 번진다.
// 누르면 바로 곧아져서 다음 음식이 나올 때는 가만히 있다. 움직임을 줄이도록 설정한 기기에서는 떨리지 않는다.
export function Live({ on }) {
  const line = useRef(null), size = useRef(0);
  useEffect(() => {
    if ((!on && !size.current) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (on) navigator.vibrate?.(BUZZ);
    const width = line.current.ownerSVGElement.clientWidth, start = performance.now(), from = size.current;
    let id, drawn = 0;
    const draw = now => {
      const s = (now - start) / 1000;
      size.current = on ? 1 - Math.exp(-s / .9) : from * Math.max(0, 1 - s / .16);
      if (!size.current) return line.current.setAttribute('d', FLAT);
      if (now - drawn > 50) { line.current.setAttribute('d', tremor(width, size.current)); drawn = now; } // 1초에 스무 번 꺾는다. 더 자주 바꾸면 떨림이 아니라 번짐으로 보인다
      id = requestAnimationFrame(draw);
    };
    id = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(id); if (on) navigator.vibrate?.(0); };
  }, [on]);
  return <svg className="tremor" aria-hidden="true"><path ref={line} d={FLAT} /></svg>;
}
