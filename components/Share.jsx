'use client';
import { useState } from 'react';
import { sec, rago } from '../lib/korean.js';
import { packDeck, packAnswer } from '../lib/hesitation.js';
import { record } from '../lib/deck.js';
import { drawCard } from '../lib/card.js';
import { send, copy, onPhone } from '../lib/share.js';
import { askWell } from '../lib/worry.js';

export function Send({ label, text, path, main }) {
  const [msg, setMsg] = useState('');
  return <><button className={'btn' + (main ? ' main' : '')} onClick={async () => setMsg(await send(text, location.origin + path))}>{label}</button>{msg && <p role="status">{msg}</p>}</>;
}

// 배달 앱은 검색 주소를 열어 주지 않아서, 가게 이름을 복사해 붙여 넣게 한다.
export function CopyName({ name }) {
  const [msg, setMsg] = useState('');
  return <><button className="btn" onClick={async () => setMsg(await copy(name, `${name}, 복사했어요. 배달 앱 검색창에 붙여 넣으세요.`))}>배달 앱에서 찾게 이름 복사하기</button>{msg && <p role="status">{msg}</p>}</>;
}

// 묻지 않으면 AI가 빼놓는 것(걸린 것, 내가 있는 곳)까지 묻는 말. 복사한 말을 그대로 보여 준다.
export function CopyAsk({ food, why }) {
  const [msg, setMsg] = useState(''), text = askWell(food, why);
  return <><button className="btn" onClick={async () => setMsg(await copy(text, '복사했어요. 쓰던 AI에 붙여 넣으세요.'))}>AI에게 제대로 물어볼 말 복사하기</button>{msg && <div role="status"><p>{msg}</p>{msg !== text && <blockquote>{text}</blockquote>}</div>}</>;
}

// '아무거나' 대신 보내는 답. 받은 친구는 내가 망설인 시간을 띠로 보고, 같은 음식에 답해 볼 수 있다.
export function Reply({ pick, res, names }) {
  const x = res.find(r => r.n === pick);
  const how = !x.like ? `별로라고 눌렀는데 ${sec(x.t)} 망설였어` : x.t < 50 ? '보자마자 좋다고 눌렀어' : `${sec(x.t)} 만에 좋다고 눌렀어`;
  return <>
    <Send main label={`친구에게 ${rago(pick)} 답하기`} text={`아무거나 아니고 ${pick}. ${how}`} path={`/#a=${packAnswer(res, n => names.indexOf(n), pick)}`} />
    <small>링크에는 {res.length}개의 답과 망설인 시간이 담겨요.</small>
  </>;
}

export default function Share({ pick, res, names, foods, food, friend, cards, slow, hit, reply }) {
  const [msg, setMsg] = useState('');
  const x = res.find(r => r.n === pick);
  const how = x.like ? (x.t < 50 ? '망설임 없이 좋다고 눌렀어.' : `${sec(x.t)} 만에 좋다고 눌렀어.`) : `별로라고 눌렀는데 ${sec(x.t)} 망설였어.`;
  const picture = async () => {
    try {
      const title = hit ? `별로라면서\n${sec(cards.find(q => q.n === hit).t)} 망설였다` : `오늘은\n${pick}`;
      const blob = await drawCard({ title, ...record(cards, { foods, food, friend, slow, hit }) });
      const file = new File([blob], '망설임.png', { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] }) && onPhone()) {
        try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; }
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      setMsg('그림을 저장했어요.');
    } catch { setMsg('이 브라우저에서는 그림을 만들지 못했어요. 화면을 캡처해 주세요.'); }
  };
  return <>
    {!reply && <Send label={food ? '친구에게 보내기' : '친구와 둘 다 끌리는 음식 찾기'} text={`오늘은 ${pick} 어때? ${how} 너도 ${food ? '해 봐' : '같은 음식에 답해 봐'}`} path={food ? `/?shop=${food.slug}` : `/#d=${packDeck(res, n => names.indexOf(n))}`} />}
    <button className="btn" onClick={picture}>결과 그림 저장하기</button>
    {msg && <p role="status">{msg}</p>}
  </>;
}
