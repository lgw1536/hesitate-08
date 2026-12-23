import { SITE } from '../lib/site.js';
export default () => ({ rules: { userAgent: '*', allow: '/' }, sitemap: `${SITE}/sitemap.xml` });
