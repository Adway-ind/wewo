import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { directionsUrl } from '../utils/geo';

/*
 * "Where to buy" map: one pin per shop that stocks WEWO, plus the visitor's own location when they share it.
 * Props: shops [{ id, name, address, lat, lng }], me { lat, lng } | null, selected id | null,
 *        onSelect(id), className. Loaded lazily, so Leaflet is only downloaded on this page.
 */
const STORE = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5 5.5 4h13L20 9.5"/><path d="M4 9.5c0 1.4 1.1 2.5 2.7 2.5S9.3 10.9 9.3 9.5c0 1.4 1.2 2.5 2.7 2.5s2.7-1.1 2.7-2.5c0 1.4 1.1 2.5 2.6 2.5S20 10.9 20 9.5"/><path d="M5.5 12v8h13v-8"/><path d="M10 20v-4.5h4V20"/></svg>';
const shopIcon = (on) => L.divIcon({ className: 'wewo-pin', html: `<span class="wewo-pin-store${on ? ' is-on' : ''}">${STORE}</span>`, iconSize: on ? [46, 46] : [38, 38], iconAnchor: on ? [23, 46] : [19, 38], popupAnchor: [0, on ? -44 : -36] });
const ME_ICON = L.divIcon({ className: 'wewo-pin', html: '<span class="wewo-pin-pulse"></span><span class="wewo-pin-me"></span>', iconSize: [30, 30], iconAnchor: [15, 15] });
const KATTAPPANA = [9.7489, 77.1165];

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const popup = (s) => `<div class="wewo-popup"><b>${esc(s.name)}</b><span>${esc(s.address)}</span><a href="${directionsUrl(s)}" target="_blank" rel="noopener">Get directions →</a></div>`;

export default function ShopMap({ shops, me, selected, onSelect, className = '' }) {
  const box = useRef(null);
  const map = useRef(null);
  const markers = useRef(new Map());
  const meMarker = useRef(null);
  const pick = useRef(onSelect);
  pick.current = onSelect;

  useEffect(() => {
    const m = L.map(box.current, { zoomControl: false, scrollWheelZoom: false, attributionControl: false }).setView(KATTAPPANA, 12);
    L.control.zoom({ position: 'bottomright' }).addTo(m);
    L.control.attribution({ position: 'bottomleft', prefix: false }).addTo(m);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
    }).addTo(m);
    // Wheel zoom only after a click, so the page still scrolls past the map.
    m.on('click', () => m.scrollWheelZoom.enable());
    m.on('mouseout', () => m.scrollWheelZoom.disable());
    map.current = m;
    const ro = new ResizeObserver(() => m.invalidateSize());
    ro.observe(box.current);
    return () => { ro.disconnect(); m.remove(); map.current = null; markers.current.clear(); meMarker.current = null; };
  }, []);

  // Shop pins, and a view that fits them all (and the visitor, when known).
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    markers.current.forEach((mk) => mk.remove());
    markers.current.clear();
    shops.forEach((s) => {
      const mk = L.marker([s.lat, s.lng], { icon: shopIcon(false), title: s.name, riseOnHover: true }).addTo(m).bindPopup(popup(s), { closeButton: false });
      mk.on('click', () => pick.current?.(s.id));
      markers.current.set(s.id, mk);
    });
    const pts = shops.map((s) => [s.lat, s.lng]);
    if (me) pts.push([me.lat, me.lng]);
    if (pts.length === 1) m.setView(pts[0], 15);
    else if (pts.length > 1) m.fitBounds(pts, { padding: [48, 48], maxZoom: 15 });
  }, [shops, me]);

  // The visitor's own location.
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    meMarker.current?.remove();
    meMarker.current = me ? L.marker([me.lat, me.lng], { icon: ME_ICON, title: 'You are here', zIndexOffset: -100 }).addTo(m).bindTooltip('You are here', { direction: 'top', offset: [0, -14] }) : null;
  }, [me]);

  // Highlight and fly to the chosen shop.
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    markers.current.forEach((mk, id) => { mk.setIcon(shopIcon(id === selected)); mk.setZIndexOffset(id === selected ? 1000 : 0); });
    const mk = markers.current.get(selected);
    if (mk) {
      m.flyTo(mk.getLatLng(), Math.max(m.getZoom(), 15), { duration: 0.8 });
      mk.openPopup();
    }
  }, [selected, shops]);

  return <div ref={box} className={`relative z-0 overflow-hidden rounded-3xl border border-line bg-off ${className}`} role="region" aria-label="Map of shops that sell WEWO products" />;
}
