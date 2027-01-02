// 잠깐 쓰는 주소: 새 주 답 원문을 내려받아 저장해 둔 자료를 새로 만들고 숫자를 확인한다. 열쇠를 아는 사람만 열 수 있고, 확인하면 지운다.
import { createHash } from 'node:crypto';

export const dynamic = 'force-dynamic';
const OPEN = /^\/(?:runs|questions\/results|questions\/[a-z0-9-]+\/results)\?[\w=&,-]+$/;

export async function GET(req) {
  const q = new URL(req.url).searchParams, path = q.get('path') || '';
  if (createHash('sha256').update(q.get('k') || '').digest('hex') !== 'ba85bf0494cc58064db142728fa89a0387d80a3505a34b63612de931fbd022ad' || !OPEN.test(path)) return new Response(null, { status: 404 });
  const res = await fetch('https://www.genrank.com/api/v2' + path, { headers: { Authorization: `Bearer ${process.env.GENRANK_API_KEY}` }, cache: 'no-store' });
  const left = ['X-Quota-Limit', 'X-Quota-Remaining', 'X-Quota-Month-Remaining', 'X-RateLimit-Limit'].map(k => `${k}=${res.headers.get(k)}`).join(' ');
  return new Response(await res.text(), { status: res.status, headers: { 'content-type': 'application/json', 'x-left': left } });
}
