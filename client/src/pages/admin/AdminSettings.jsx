import { Settings } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api, errorMessage } from '../../services/api';
import { useToast } from '../../context/AppContext';
import { ErrorNote, Field, Loading, usePageTitle } from '../../components/ui';
import { AdminTitle } from './AdminLayout';

function Section({ title, settingKey, initial, children, onSaved }) {
  const toast = useToast();
  const [value, setValue] = useState(initial);
  const [error, setError] = useState('');
  const set = (k, v) => setValue((x) => ({ ...x, [k]: v }));
  async function save(e) {
    e.preventDefault();
    setError('');
    try { const { data } = await api.put(`/admin/settings/${settingKey}`, { value }); onSaved(data.settings); toast(`${title} saved`); } catch (err) { setError(errorMessage(err)); }
  }
  return (
    <form onSubmit={save} className="card space-y-4 p-5">
      <h2 className="font-extrabold text-navy">{title}</h2>
      {children(value, set)}
      <ErrorNote>{error}</ErrorNote>
      <button className="btn-navy">Save</button>
    </form>
  );
}

const Check = ({ label, checked, onChange }) => (
  <label className="flex items-center gap-2 text-sm font-semibold text-navy"><input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} /> {label}</label>
);

export default function AdminSettings() {
  usePageTitle('Settings');
  const [s, setS] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/admin/settings').then(({ data }) => setS(data.settings)).catch((e) => setError(errorMessage(e))); }, []);
  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!s) return <Loading />;

  return (
    <>
      <AdminTitle kicker="Team & account" icon={Settings} title="Settings">Contact details, online orders, and the announcement bar at the top.</AdminTitle>
      <div className="grid gap-6 xl:grid-cols-2">
        <Section title="Business details" settingKey="business" initial={s.business} onSaved={setS}>
          {(v, set) => (<>
            <p className="text-xs text-muted">Shown in the header, footer, contact page and product enquiry panels.</p>
            <Field label="Business name"><input className="input" value={v.name || ''} onChange={(e) => set('name', e.target.value)} /></Field>
            <Field label="Phone"><input className="input" value={v.phone || ''} onChange={(e) => set('phone', e.target.value)} /></Field>
            <Field label="Email"><input className="input" value={v.email || ''} onChange={(e) => set('email', e.target.value)} /></Field>
            <Field label="Address"><textarea className="input" value={v.address || ''} onChange={(e) => set('address', e.target.value)} /></Field>
            <Field label="Working hours" hint="Optional, e.g. Mon–Sat, 9 am – 6 pm"><input className="input" value={v.hours || ''} onChange={(e) => set('hours', e.target.value)} /></Field>
          </>)}
        </Section>

        <Section title="WEWO location on the map" settingKey="ordering" initial={s.ordering} onSaved={setS}>
          {(v, set) => (<>
            <div>
              <p className="label">Map pin for WEWO</p>
              <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
                <input className="input" inputMode="decimal" placeholder="Latitude, e.g. 9.7489" value={v.shopLat || ''} onChange={(e) => set('shopLat', e.target.value.trim())} aria-label="Latitude" />
                <input className="input" inputMode="decimal" placeholder="Longitude, e.g. 77.1155" value={v.shopLng || ''} onChange={(e) => set('shopLng', e.target.value.trim())} aria-label="Longitude" />
                <button type="button" className="btn-ghost border border-line" onClick={() => navigator.geolocation?.getCurrentPosition(
                  (p) => { set('shopLat', p.coords.latitude.toFixed(6)); set('shopLng', p.coords.longitude.toFixed(6)); },
                  () => alert('Could not get your location. Allow location for this site, or type the numbers from Google Maps.'),
                  { enableHighAccuracy: true, timeout: 20000 },
                )}>Use my location</button>
              </div>
              <p className="mt-1 text-xs text-muted">Optional. Used for the map on the Contact page; until it is set, the map shows Kattappana town. Press "Use my location" while at WEWO, or copy the numbers from Google Maps.</p>
            </div>
          </>)}
        </Section>

        <Section title="Announcement bar" settingKey="announcement" initial={s.announcement} onSaved={setS}>
          {(v, set) => (<>
            <Check label="Show announcement" checked={v.enabled} onChange={(x) => set('enabled', x)} />
            <Field label="Text"><input className="input" value={v.text || ''} onChange={(e) => set('text', e.target.value)} /></Field>
          </>)}
        </Section>
      </div>
    </>
  );
}
