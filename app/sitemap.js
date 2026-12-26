import { FOODS } from '../lib/foods.js';
import { getFoods } from '../lib/genrank.js';
import { SITE } from '../lib/site.js';

export const revalidate = 3600;
export default async function sitemap() {
  const lastModified = (await getFoods()).foods[0].week;
  return ['/', '/map', '/ask', '/foods', ...FOODS.map(f => `/food/${f.slug}`)].map(p => ({ url: SITE + p, lastModified, changeFrequency: 'weekly' }));
}
