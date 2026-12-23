'use client';
export default function Error({ reset }) {
  return <main className="wrap"><h1>잠깐 멈췄어요</h1><p>화면을 그리다가 문제가 생겼어요. 다시 누르면 대부분 바로 열려요.</p><div className="stack"><button className="btn main" onClick={reset}>다시 열기</button><a className="btn" href="/">처음으로 가기</a></div></main>;
}
