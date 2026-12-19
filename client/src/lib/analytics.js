import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/*
 * Google Tag Manager (which runs Google Analytics), for visitors on the live public site only.
 * - The container ID and the addresses it may run on are in client/.env.production, so it never runs in development.
 * - It must not run on admin pages: they show applicants' details and CVs. A script can't be unloaded, so moving from
 *   a public page to the admin area does a full page load (see the admin links in PublicLayout and the reload below).
 * If this changes what is collected, update the privacy policy in content/policies.js.
 */
const GTM_ID = (import.meta.env.VITE_GTM_ID || '').trim();
const HOSTS = (import.meta.env.VITE_GTM_HOSTS || '').split(',').map((h) => h.trim()).filter(Boolean);

let loaded = false;

const isPrivate = (pathname) => /^\/(admin|login)(\/|$)/i.test(pathname);

function load() {
  if (loaded || !GTM_ID || !HOSTS.includes(window.location.hostname)) return;
  loaded = true;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`;
  document.head.appendChild(script);
}

export function Analytics() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (!isPrivate(pathname)) load();
    else if (loaded) window.location.reload(); // e.g. the browser's Back button into the admin area
  }, [pathname]);
  return null;
}
