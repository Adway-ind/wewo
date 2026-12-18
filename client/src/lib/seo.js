import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import SEO from '../seo.json';

/*
 * Search and share tags for each page. The server writes the same tags into the HTML it sends
 * (server/services/seo.js), so Google, WhatsApp and Facebook see them without running JavaScript;
 * this keeps them right while people move between pages in the browser.
 */

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (content == null) { el?.remove(); return; }
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
  el.setAttribute('content', content);
}

function setCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) { el = document.createElement('link'); el.rel = 'canonical'; document.head.appendChild(el); }
  el.href = href;
}

const absolute = (url) => (url ? new URL(url, window.location.origin).href : null);

/**
 * useSeo({ title, description, image, noindex })
 * title: full page title (or a short name, which gets " | WEWO Foods" added).
 * Missing values come from seo.json for the current path, then the site defaults.
 */
export function useSeo({ title, description, image, noindex } = {}) {
  const { pathname } = useLocation();
  useEffect(() => {
    const page = SEO.pages[pathname] || {};
    const hidden = noindex || SEO.noindex.some((p) => pathname === p || pathname.startsWith(`${p}/`));
    // Listed pages use their tuned title from seo.json; others (products, 404) use the name they pass.
    const fullTitle = page.title
      || (title ? (title.includes(SEO.siteName) ? title : `${title} | ${SEO.siteName}`) : SEO.defaultTitle);
    const desc = description || page.description || SEO.defaultDescription;
    const url = window.location.origin + pathname;

    document.title = fullTitle;
    setMeta('name', 'description', desc);
    setMeta('name', 'robots', hidden ? 'noindex, nofollow' : 'index, follow');
    setCanonical(url);
    setMeta('property', 'og:title', fullTitle);
    setMeta('property', 'og:description', desc);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:image', absolute(image || SEO.image));
    setMeta('name', 'twitter:title', fullTitle);
    setMeta('name', 'twitter:description', desc);
    setMeta('name', 'twitter:image', absolute(image || SEO.image));
  }, [pathname, title, description, image, noindex]);
}

/** Adds a JSON-LD block (Google structured data) while the page is shown. */
export function useJsonLd(id, data) {
  const json = data ? JSON.stringify(data) : null;
  useEffect(() => {
    if (!json) return undefined;
    let el = document.getElementById(`ld-${id}`);
    if (!el) { el = document.createElement('script'); el.type = 'application/ld+json'; el.id = `ld-${id}`; document.head.appendChild(el); }
    el.textContent = json;
    return () => el.remove();
  }, [id, json]);
}
