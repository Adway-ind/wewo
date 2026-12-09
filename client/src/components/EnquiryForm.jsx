import { useState } from 'react';
import { Send } from 'lucide-react';
import { api, errorMessage } from '../services/api';
import { ErrorNote, Field } from './ui';
import { SealBadge } from './Brand';

/**
 * One enquiry form for the whole site. Every submission lands in Admin → Enquiries.
 * fields: [{ k, label, required, type, textarea, wide, options: [[value, label]], placeholder (text, or form => text), max }]
 * payload: extra values sent with the form (type, productId, ...).
 */
export default function EnquiryForm({ fields, payload, submitLabel = 'Send enquiry', done = 'We have your enquiry and will get back to you soon.', initial = {}, onSent }) {
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.post('/enquiries', { ...form, ...payload });
      setSent(true);
      onSent?.();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="grain relative overflow-hidden rounded-[1.75rem] border border-line bg-cream p-10 text-center" role="status">
        <SealBadge className="mx-auto h-28 w-28" />
        <p className="font-display mt-6 text-3xl font-semibold text-navy">Thank you!</p>
        <p className="mx-auto mt-2 max-w-sm text-muted">{done}</p>
        <button type="button" className="btn-outline mt-6" onClick={() => { setSent(false); setForm(initial); }}>Send another enquiry</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-4 rounded-[1.75rem] border border-line bg-white p-6 shadow-[0_30px_60px_-45px_rgba(11,40,71,.5)] sm:grid-cols-2 sm:p-8">
      {fields.map((f) => (
        <Field key={f.k} label={f.label} className={f.wide ? 'sm:col-span-2' : ''}>
          {f.options ? (
            <select className="input" required={f.required} value={form[f.k] ?? ''} onChange={set(f.k)}>
              {!f.required && <option value="">Choose…</option>}
              {f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          ) : f.textarea ? (
            <textarea className="input min-h-32" required={f.required} maxLength={f.max || 3000} placeholder={typeof f.placeholder === 'function' ? f.placeholder(form) : f.placeholder} value={form[f.k] || ''} onChange={set(f.k)} />
          ) : (
            <input className="input" type={f.type || 'text'} required={f.required} maxLength={f.max || 160} placeholder={f.placeholder} value={form[f.k] || ''} onChange={set(f.k)} />
          )}
        </Field>
      ))}
      <p className="text-xs text-muted sm:col-span-2">Give a phone number or email so we can reply. We use your details only to answer this enquiry.</p>
      <div className="sm:col-span-2"><ErrorNote>{error}</ErrorNote></div>
      <div className="sm:col-span-2"><button className="btn-navy px-7 py-3" disabled={busy}><Send className="h-4 w-4" /> {busy ? 'Sending…' : submitLabel}</button></div>
    </form>
  );
}
