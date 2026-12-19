import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Router } from 'express';
import { Op } from 'sequelize';
import { env } from '../config/env.js';
import { Product } from '../models/index.js';
import { getPublicSettings } from './settings.js';
import { orgLd, websiteLd } from '../../client/src/lib/seoLd.js';

/*
 * Search engines and link previews (WhatsApp, Facebook, X) read the HTML the server sends, often without
 * running JavaScript. So for every page we write the right title, description, share image, canonical link
 * and structured data into index.html before sending it. Page texts live in client/src/seo.json, shared
 * with the browser (client/src/lib/seo.js), so both always agree.
 */
const here = path.dirname(fileURLToPath(import.meta.url));
const SEO = JSON.parse(fs.readFileSync(path.resolve(here, '../../client/src/seo.json'), 'utf8'));

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ldScript = (id, data) => `<script type="application/ld+json" id="ld-${id}">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

/** The public address of the site: SITE_URL in .env, or the address the request came in on. */
export const originOf = (req) => env.siteUrl || `${req.protocol}://${req.get('host')}`;

// Old pages that moved or were removed: permanent redirects keep search results and saved links working.
const REDIRECTS = {
  '/wholesale': '/contact?topic=wholesale',
  '/become-a-distributor': '/contact?topic=distributor',
  '/login': '/admin/login',
  '/register': '/products',
  '/cart': '/products',
  '/checkout': '/products',
  '/account': '/products',
  '/track': '/products',
};

/** Works out the tags for a path. Returns { status, title, description, image, noindex, ld[] } or { redirect }. */
async function pageFor(pathname) {
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  if (REDIRECTS[clean]) return { redirect: REDIRECTS[clean] };
  if (clean.startsWith('/track/')) return { redirect: '/products' };
  if (clean === '/admin' || clean.startsWith('/admin/')) return { status: 200, title: 'WEWO Admin', noindex: true };

  const page = SEO.pages[clean];
  if (page) return { status: 200, path: clean, ...page };

  const m = clean.match(/^\/products\/([a-z0-9-]+)$/i);
  if (m) {
    const p = await Product.findOne({ where: { slug: m[1], isActive: true }, attributes: ['name', 'slug', 'shortDescription', 'images'] });
    if (p) {
      return {
        status: 200,
        path: clean,
        title: `${p.name} from Kattappana | ${SEO.siteName}`,
        description: [p.shortDescription, `WEWO ${p.name} is made in Kattappana, Idukki, Kerala. Find a shop near you or enquire for bulk supply.`].filter(Boolean).join(' '),
        image: p.images?.[0],
        product: p,
      };
    }
  }
  return { status: 404, title: `Page not found | ${SEO.siteName}`, noindex: true };
}

/** index.html with the page's tags written in. */
async function render(template, req, page) {
  const origin = originOf(req);
  const url = origin + (page.path ?? req.path);
  const title = page.title || SEO.defaultTitle;
  const description = page.description || SEO.defaultDescription;
  const image = new URL(page.image || SEO.image, origin).href;

  const tags = [
    `<meta name="robots" content="${page.noindex ? 'noindex, nofollow' : 'index, follow'}" />`,
    !page.noindex && `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:type" content="${page.product ? 'product' : 'website'}" />`,
    `<meta property="og:site_name" content="${esc(SEO.siteName)}" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    !page.product && '<meta property="og:image:width" content="1200" />',
    !page.product && '<meta property="og:image:height" content="630" />',
    `<meta property="og:image:alt" content="${esc(page.product ? `WEWO ${page.product.name}` : 'WEWO Foods: Chapathi, Poori, Porotta and Bhatura')}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
  ];
  if (!page.noindex) {
    const settings = await getPublicSettings().catch(() => ({}));
    tags.push(ldScript('org', orgLd(settings.business, settings.ordering, origin)), ldScript('website', websiteLd(origin)));
    if (page.product) {
      const p = page.product;
      tags.push(ldScript('product', {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: `WEWO ${p.name}`,
        description: p.shortDescription || undefined,
        image: (p.images || []).map((src) => new URL(src, origin).href),
        brand: { '@type': 'Brand', name: 'WEWO' },
        manufacturer: { '@id': `${origin}/#business` },
        url,
      }));
      tags.push(ldScript('breadcrumb', {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [['Home', '/'], ['Products', '/products'], [p.name, `/products/${p.slug}`]].map(([name, href], i) => ({ '@type': 'ListItem', position: i + 1, name, item: origin + href })),
      }));
    }
  }

  return template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(description)}" />`)
    .replace('</head>', `    ${tags.filter(Boolean).join('\n    ')}\n  </head>`);
}

/** Serves the website's pages (production build) with per-page tags, plus robots.txt and sitemap.xml. */
export function seoRoutes(distDir) {
  const router = Router();
  // app.html is the page without tags; index.html already has the home page's tags written in (client/scripts/seoPages.js).
  const plain = path.join(distDir, 'app.html');
  const indexFile = fs.existsSync(plain) ? plain : path.join(distDir, 'index.html');
  let template = null;
  const getTemplate = () => (template ??= fs.readFileSync(indexFile, 'utf8'));

  router.get('/robots.txt', (req, res) => {
    res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${originOf(req)}/sitemap.xml\n`);
  });

  router.get('/sitemap.xml', async (req, res) => {
    const origin = originOf(req);
    const products = await Product.findAll({ where: { isActive: true, slug: { [Op.ne]: null } }, attributes: ['slug', 'updatedAt'], order: [['sortOrder', 'ASC'], ['id', 'ASC']] });
    const priority = { '/': '1.0', '/products': '0.9', '/where-to-buy': '0.9', '/contact': '0.8', '/about': '0.7', '/quality': '0.7', '/gallery': '0.5', '/careers': '0.5' };
    const urls = [
      ...Object.keys(SEO.pages).map((p) => ({ loc: origin + p, priority: priority[p] || '0.3' })),
      ...products.map((p) => ({ loc: `${origin}/products/${p.slug}`, lastmod: p.updatedAt?.toISOString().slice(0, 10), priority: '0.8' })),
    ];
    res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}<priority>${u.priority}</priority></url>`).join('\n')}
</urlset>
`);
  });

  // Every other page of the website (not files, the API or uploads).
  router.get(/^(?!\/api\/|\/uploads\/)[^.]*$/, async (req, res, next) => {
    try {
      const page = await pageFor(req.path);
      if (page.redirect) {
        const q = req.url.includes('?') && !page.redirect.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
        return res.redirect(301, page.redirect + q);
      }
      res.status(page.status).type('html').set('Cache-Control', 'no-cache').send(await render(getTemplate(), req, page));
    } catch (err) { next(err); }
  });

  return router;
}
