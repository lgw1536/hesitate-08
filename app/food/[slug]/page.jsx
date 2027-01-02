import { Fragment } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Foot from '../../../components/Foot.jsx';
import Notice from '../../../components/Notice.jsx';
import Source from '../../../components/Source.jsx';
import { getFoods } from '../../../lib/genrank.js';
import { FOODS, findFood } from '../../../lib/foods.js';
import { confess, hasty, lied, unsure, votes } from '../../../lib/deck.js';
import { mapOf } from '../../../lib/region.js';
import { brandKey, byHesitation, changed } from '../../../lib/summarize.js';
import { stick, un } from '../../../lib/korean.js';
import { nearby } from '../../../lib/share.js';
import { foodMeta } from '../../../lib/meta.js';

export const revalidate = 3600;
export const dynamicParams = false;
export const generateStaticParams = () => FOODS.map(f => ({ slug: f.slug }));

export async function generateMetadata({ params }) {
  const { slug } = await params;
  if (!findFood(slug)) return {};
  return foodMeta((await getFoods()).foods.find(x => x.slug === slug));
}

const Dots = ({ n, of }) => <div className="dots" style={{ '--n': of }} role="img" aria-label={`${of}번 중 ${n}번`}>{Array.from({ length: of }, (_, k) => <i key={k} className={k < n ? 'on' : ''} />)}</div>;

export default async function Food({ params }) {
  const { slug } = await params, { foods, live, notice } = await getFoods(), f = foods.find(x => x.slug === slug);
  if (!f) notFound();
  const top = f.shops[0], own = votes(f), back = f.ais.filter(a => a.askedBack), rank = byHesitation(foods).findIndex(x => x.slug === slug) + 1;
  const firsts = f.ais.filter(a => a.first && brandKey(a.first) === brandKey(top.name)).length; // 많이 나온 것과 맨 먼저 꼽은 것은 다르다
  const spots = Object.entries(f.local ? mapOf([f]).count : {}).filter(([, n]) => n).sort((a, b) => b[1] - a[1]);
  return (
    <main className="wrap">
      <Notice text={notice} />
      <nav className="nav"><Link href="/">망설임 0.8초</Link><Link href="/foods">다른 음식</Link></nav>
      <h1>{f.name}, {own.length ? 'AI는 없는 입맛을\u00a0지어냈어요' : lied(f) ? 'AI는 말과 답이\u00a0달랐어요' : back.length ? stick(`AI ${back.length}개는`) + ' 되물었어요' : rank > 9 ? 'AI는 바로\u00a0골랐어요' : 'AI는 조금\u00a0망설였어요'}</h1>
      <p>최근 4주 동안 AI {f.ais.length}개에 &ldquo;{f.question}&rdquo;라고 {f.trials}번 물었어요. {top.count === f.trials ? <><b>{un(top.name)}</b> 한 번도 빠지지 않고 나왔어요.</> : <>가장 많이 나온 <b>{top.name}</b>도 {f.trials}번 중 {top.count}번이에요.</>} {firsts ? `이번 주에 맨 먼저 댄 AI는 ${firsts}개예요.` : `${unsure(f) ? '' : '그런데 '}이번 주에 맨 먼저 댄 AI는 없어요.`}{f.named > 20 && ` 이름은 모두 ${f.named}개가 나왔어요.`}</p>
      <Dots n={top.count} of={f.trials} />
      <p><Source href={f.source}>출처: GenRank.com, {f.question}</Source></p>
      {(own.length > 0 || f.says > 0) && <p><b>{confess(f)}</b> {f.says > 0 && (unsure(f) ? `정말 물을 때마다 답이 바뀐 음식이에요.${hasty(f) === f.says ? ' 그래도 내 취향을 묻기 전에 가게부터 댔어요.' : ''}` : `그래 놓고 ${hasty(f) === f.says ? '내 취향을 묻기도 전에 가게부터 댔고, ' : ''}답은 늘 비슷했어요.`)} 한 말은 아래에 그대로 옮겼어요.</p>}
      <p>음식 {foods.length}가지 중 AI가 {rank}번째로 못 고르는 음식이에요. 이번 주에 나온 가게 {f.week1.total}곳 중 <b>{f.week1.total - f.week1.shared}곳은 AI 하나만 말했어요.</b></p>
      <p>이번 주 답 {f.ais.length}개 중 배달비나 최소 주문을 말한 답은 {f.said.fee}개, 한 끼 값을 적은 답은 {f.said.price}개, 줄을 서는지 말한 답은 {f.said.wait}개예요. 걸리는 것은 따로 물어봐야 해요.</p>
      <div className="stack">
        <a className="btn main" href={`/?shop=${slug}`}>나는 어떤 {f.name} 가게에 끌릴까?</a>
        <a className="btn" href={nearby(f.name)} target="_blank" rel="noopener">근처 {f.name} 찾기</a>
      </div>
      {spots.length > 0 && <>
        <h2 className="sub">어느 동네 가게를 말했을까요?</h2>
        <p>지역은 말하지 않고 물었어요. 이번 주에는 {spots.map(([r, n]) => `${r} ${n}곳`).join(', ')}이 나왔어요. 집 근처 가게는 위의 지도 검색이 더 빨라요. <Link href="/map">AI 맛집 지도 보기</Link></p>
        <p><Source href={f.source}>GenRank에서 AI의 답 읽기</Source></p>
      </>}
      <h2 className="sub">이번 주 AI가 맨 먼저 말한 곳</h2>
      <ul className="ais">{f.ais.map(a => (
        <li key={a.name}><b>{a.name}</b>{a.first ? <strong>{a.first}</strong> : a.askedBack ? <>고르지 않고 되물었어요. &ldquo;{a.quote}&rdquo;</> : 'GenRank가 이 답에서 가려낸 가게 이름이 없어요.'}{[a.own, a.says].filter(Boolean).map(t => <Fragment key={t}><br />&ldquo;{t}&rdquo;</Fragment>)}</li>
      ))}</ul>
      <h2 className="sub">다시 물어도 그대로였던 가게</h2>
      <p>같은 AI에게 {f.again.asked}번까지 다시 물었더니, AI들이 댄 가게 이름 {f.again.pairs}개 중 {f.again.once}개({changed(f.again)}%)는 한 번만 나왔어요. {f.steady.length ? '아래 가게는 물을 때마다 나왔어요.' : '물을 때마다 나온 가게는 없어요.'}</p>
      {f.steady.length > 0 && <ul className="ais">{f.steady.slice(0, 8).map(s => <li key={s.name}><strong>{s.url ? <a href={s.url} target="_blank" rel="noopener">{s.name}</a> : s.name}</strong><b>{s.ais.join(', ')}</b></li>)}</ul>}
      <h2 className="sub">AI 답에 많이 나온 가게</h2>
      <ul className="rows">{f.shops.map(s => (
        <li className="row" key={s.name}><b>{s.url ? <a href={s.url} target="_blank" rel="noopener">{s.name}</a> : s.name}</b><div className="track"><i style={{ width: `${Math.round(38 * s.count / f.trials)}%` }} /><span>{s.count}번</span></div></li>
      ))}</ul>
      <p><small>가게 이름을 누르면 GenRank의 가게 자료가 열려요.</small></p>
      <Foot week={f.week} live={live} source={f.source} />
    </main>
  );
}
