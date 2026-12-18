import { Link } from 'react-router-dom';
import { useState } from 'react';
import { Send, Paperclip, FileText, X } from 'lucide-react';
import { api, errorMessage } from '../services/api';
import { ErrorNote, Field } from './ui';
import { SealBadge } from './Brand';

/**
 * One enquiry form for the whole site. Every submission lands in Admin → Enquiries.
 * fields: [{ k, label, required, type, textarea, wide, options: [[value, label]], placeholder (text, or form => text), max }]
 *   or a file: { k, label, file: true, accept: '.pdf,.doc,.docx', maxMb, hint }. With a file chosen the form is sent as multipart.
 * payload: extra values sent with the form (type, productId, ...).
 */
export default function EnquiryForm({ fields, payload, submitLabel = 'Send enquiry', done = 'We have your enquiry and will get back to you soon.', initial = {}, onSent }) {
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [files, setFiles] = useState({});
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const pick = (f) => (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // so choosing the same file again still counts
    if (!file) return;
    const ext = `.${file.name.split('.').pop().toLowerCase()}`;
    if (f.accept && !f.accept.split(',').includes(ext)) { setError(`Choose a ${f.accept.split(',').join(', ')} file`); return; }
    if (f.maxMb && file.size > f.maxMb * 1024 * 1024) { setError(`That file is too large (max ${f.maxMb} MB)`); return; }
    setError('');
    setFiles((x) => ({ ...x, [f.k]: file }));
  };
  const unpick = (k) => (e) => { e.preventDefault(); setFiles(({ [k]: _gone, ...rest }) => rest); };

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const values = { ...form, ...payload };
      const chosen = Object.entries(files);
      if (chosen.length) {
        const body = new FormData();
        Object.entries(values).forEach(([k, v]) => v != null && body.append(k, v));
        chosen.forEach(([k, file]) => body.append(k, file));
        await api.post('/enquiries', body);
      } else {
        await api.post('/enquiries', values);
      }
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
        <button type="button" className="btn-outline mt-6" onClick={() => { setSent(false); setForm(initial); setFiles({}); }}>Send another enquiry</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-4 rounded-[1.75rem] border border-line bg-white p-6 shadow-[0_30px_60px_-45px_rgba(11,40,71,.5)] sm:grid-cols-2 sm:p-8">
      {fields.map((f) => (
        <Field key={f.k} label={f.label} hint={f.hint} className={f.wide ? 'sm:col-span-2' : ''}>
          {f.file ? (
            files[f.k] ? (
              <span className="flex items-center gap-3 rounded-2xl border border-gold/60 bg-cream px-4 py-3">
                <FileText className="h-5 w-5 shrink-0 text-gold-600" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-navy">{files[f.k].name}</span>
                  <span className="block text-xs text-muted">{files[f.k].size < 1024 * 1024 ? `${Math.max(1, Math.round(files[f.k].size / 1024))} KB` : `${(files[f.k].size / 1024 / 1024).toFixed(1)} MB`}</span>
                </span>
                <button type="button" onClick={unpick(f.k)} className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted transition hover:bg-white hover:text-navy" aria-label={`Remove ${files[f.k].name}`}><X className="h-4 w-4" /></button>
              </span>
            ) : (
              <span className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-line bg-off px-4 py-3 text-sm text-muted transition hover:border-gold hover:bg-white focus-within:border-gold">
                <Paperclip className="h-5 w-5 shrink-0 text-gold-600" />
                <span><span className="font-semibold text-navy">Choose a file</span> to attach</span>
                <input type="file" accept={f.accept} onChange={pick(f)} className="sr-only" />
              </span>
            )
          ) : f.options ? (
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
      <p className="text-xs text-muted sm:col-span-2">Give a phone number or email so we can reply. We use your details only to answer this enquiry (<Link to="/policies/privacy" target="_blank" className="font-semibold text-navy underline decoration-gold underline-offset-2">Privacy Policy</Link>).</p>
      <div className="sm:col-span-2"><ErrorNote>{error}</ErrorNote></div>
      <div className="sm:col-span-2"><button className="btn-navy px-7 py-3" disabled={busy}><Send className="h-4 w-4" /> {busy ? 'Sending…' : submitLabel}</button></div>
    </form>
  );
}
