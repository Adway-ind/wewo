import fs from 'node:fs/promises';
import path from 'node:path';
import { orgLd, websiteLd } from '../src/lib/seoLd.js';

/*
 * Vite plugin: search and share tags for the live site on Vercel.
 *
 * WhatsApp, Facebook and some search engines read a page's HTML without running JavaScript. After the build this writes
 * a copy of index.html for each page (dist/about/index.html, dist/products/poori/index.html ...) with that page's own
 * title, description, share image, canonical link and structured data, plus robots.txt and sitemap.xml.
 *
 * Products come from the live API at build time, so a new or renamed product gets its tags at the next publish.
 * Until then its page still works: addresses without their own file get app.html, which has no page tags (see vercel.json).
 * If the API can't be reached, the build still succeeds, without the product pages, and prints a warning.
 */

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ldScript = (id, data) => `<script type="application/ld+json" id="ld-${id}">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
const PRIORITY = { '/': '1.0', '/products': '0.9', '/where-to-buy': '0.9', '/contact': '0.8', '/about': '0.7', '/quality': '0.7', '/gallery': '0.5', '/careers': '0.5' };

async function getJson(url) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      if (attempt === 3) throw err;
      await new Promise((r) => setTimeout(r, 2000 * attempt));
    }
  }
}

/** True when the address really returns a picture, so a dead link is never used as a share image. */
async function isImage(url) {
  try {
    const res = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(10000) });
    return res.ok && (res.headers.get('content-type') || '').startsWith('image/');
  } catch { return false; }
}

function render(template, { seo, site, settings }, page) {
  const url = site + page.path;
  const image = page.image || site + seo.image;
  const { product } = page;
  const tags = [
    '<meta name="robots" content="index, follow" />',
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:type" content="${product ? 'product' : 'website'}" />`,
    `<meta property="og:site_name" content="${esc(seo.siteName)}" />`,
    '<meta property="og:locale" content="en_IN" />',
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    ...(page.image ? [] : ['<meta property="og:image:width" content="1200" />', '<meta property="og:image:height" content="630" />']),
    `<meta property="og:image:alt" content="${esc(page.image ? `WEWO ${product.name}` : 'WEWO Foods: Chapathi, Poori, Porotta and Bhatura')}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${esc(page.title)}" />`,
    `<meta name="twitter:description" content="${esc(page.description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
    ldScript('org', orgLd(settings.business, settings.ordering, site)),
    ldScript('website', websiteLd(site)),
  ];
  if (product) {
    tags.push(
      ldScript('product', {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: `WEWO ${product.name}`,
        description: product.shortDescription || undefined,
        image: page.image ? [page.image] : undefined,
        brand: { '@type': 'Brand', name: 'WEWO' },
        manufacturer: { '@id': `${site}/#business` },
        url,
      }),
      ldScript('breadcrumb', {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [['Home', '/'], ['Products', '/products'], [product.name, page.path]].map(([name, href], i) => ({ '@type': 'ListItem', position: i + 1, name, item: site + href })),
      }),
    );
  }
  // Replacement functions, so a "$" in a product's text is never treated as a pattern.
  return template
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(page.title)}</title>`)
    .replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${esc(page.description)}" />`)
    .replace('</head>', () => `    ${tags.join('\n    ')}\n  </head>`);
}

export default function seoPages() {
  let config;
  return {
    name: 'wewo-seo-pages',
    apply: 'build',
    configResolved(c) { config = c; },
    async closeBundle() {
      const site = (config.env.VITE_SITE_URL || '').trim().replace(/\/+$/, '');
      const api = (config.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
      if (!site) return;
      const out = path.resolve(config.root, config.build.outDir);
      const seo = JSON.parse(await fs.readFile(path.resolve(config.root, 'src/seo.json'), 'utf8'));
      const template = await fs.readFile(path.join(out, 'index.html'), 'utf8');

      let settings = {};
      let products = [];
      try {
        const [s, p] = await Promise.all([getJson(`${api}/api/settings`), getJson(`${api}/api/products`)]);
        settings = s.settings || {};
        products = (p.products || []).filter((x) => /^[a-z0-9-]+$/i.test(x.slug || ''));
      } catch (err) {
        config.logger.warn(`[seo] Could not reach ${api} (${err.message}). Product pages are left out of the share tags and sitemap in this build.`);
      }

      const pages = Object.entries(seo.pages).map(([p, t]) => ({ path: p, ...t }));
      for (const product of products) {
        const photo = product.images?.[0] && new URL(product.images[0], api).href;
        pages.push({
          path: `/products/${product.slug}`,
          title: `${product.name} from Kattappana | ${seo.siteName}`,
          description: [product.shortDescription, `WEWO ${product.name} is made in Kattappana, Idukki, Kerala. Find a shop near you or enquire for bulk supply.`].filter(Boolean).join(' '),
          image: photo && (await isImage(photo)) ? photo : null,
          product,
        });
      }

      await fs.writeFile(path.join(out, 'app.html'), template); // for addresses without their own file
      for (const page of pages) {
        const dir = path.join(out, page.path);
        await fs.mkdir(dir, { recursive: true });
        await fs.writeFile(path.join(dir, 'index.html'), render(template, { seo, site, settings }, page));
      }
      await fs.writeFile(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${site}/sitemap.xml\n`);
      await fs.writeFile(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${esc(site + p.path)}</loc><priority>${p.product ? '0.8' : PRIORITY[p.path] || '0.3'}</priority></url>`).join('\n')}
</urlset>
`);
      config.logger.info(`[seo] ${pages.length} pages written (${products.length} products), plus robots.txt and sitemap.xml`);
    },
  };
}
