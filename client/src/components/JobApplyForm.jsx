import { Link } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { Send, Phone, Check, FileText, Upload, X } from 'lucide-react';
import { api, errorMessage } from '../services/api';
import { useSettings } from '../context/AppContext';
import { SealBadge } from './Brand';
import { scrollToTarget } from '../lib/smooth';

/*
 * The Careers application form, kept as short as possible so anyone can apply:
 * name, phone number and work experience, plus an optional CV. The job is chosen before the form opens (Careers page);
 * an empty role means a general application.
 * Large text and tap-to-choose buttons. Sends a "career" enquiry that lands in Admin › Careers.
 */

const EXPERIENCE = ['No experience yet', 'Less than 1 year', '1 to 3 years', 'More than 3 years'];
const EMPTY = { name: '', phone: '', experience: '', cv: null };
// Must match the server (middleware/upload.js cvUpload): PDF or Word, up to 5 MB.
const CV_TYPES = /\.(pdf|docx?)$/i;
const CV_MAX_MB = 5;
const fileSize = (b) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);

const big = 'w-full rounded-2xl border-2 border-line bg-white px-4 py-3.5 text-base text-ink placeholder:text-muted/70 transition focus:border-navy focus:outline-none focus:ring-4 focus:ring-gold/30';

function Label({ children, htmlFor, id }) {
  return <label htmlFor={htmlFor} id={id} className="mb-2 block text-base font-bold text-navy">{children}</label>;
}

/** Big tap-to-choose buttons, one answer. */
function Choices({ options, value, onChange, labelledBy }) {
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="grid gap-2.5 sm:grid-cols-2">
      {options.map((o) => {
        const on = value === o;
        return (
          <button key={o} type="button" role="radio" aria-checked={on} onClick={() => onChange(o)}
            className={`flex min-h-14 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-base font-semibold transition ${on ? 'border-navy bg-navy text-white' : 'border-line bg-white text-navy hover:border-gold'}`}>
            <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 ${on ? 'border-gold bg-gold text-navy' : 'border-line'}`}>{on && <Check className="h-4 w-4" strokeWidth={3} />}</span>
            {o}
          </button>
        );
      })}
    </div>
  );
}

export default function JobApplyForm({ role = '', onSent, onClose }) {
  const business = useSettings()?.business;
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const doneRef = useRef(null);
  // The thank-you card is much shorter than the form: bring it into view (the pop-up handles its own scrolling).
  useEffect(() => {
    if (!sent) return;
    if (onSent) onSent();
    else if (doneRef.current) scrollToTarget(Math.max(0, doneRef.current.getBoundingClientRect().top + window.scrollY - 140));
  }, [sent, onSent]);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v?.target ? v.target.value : v }));
  const callHref = business?.phone && `tel:+91${business.phone.replace(/\D/g, '').slice(-10)}`;
  const cvInput = useRef(null);

  function pickCv(e) {
    const file = e.target.files?.[0];
    e.target.value = ''; // let the same file be picked again after removing it
    if (!file) return;
    if (!CV_TYPES.test(file.name)) { setError('Your CV must be a PDF or Word file (.pdf, .doc or .docx).'); return; }
    if (file.size > CV_MAX_MB * 1024 * 1024) { setError(`Your CV is too big. Please choose a file under ${CV_MAX_MB} MB.`); return; }
    setError('');
    setForm((f) => ({ ...f, cv: file }));
  }

  async function submit(e) {
    e.preventDefault();
    if (!form.name.trim()) { setError('Please write your name.'); return; }
    if (form.phone.replace(/\D/g, '').length < 10) { setError('Please write your 10-digit phone number so we can call you.'); return; }
    if (!form.experience) { setError('Please tap your work experience.'); return; }
    setBusy(true);
    setError('');
    try {
      const body = { type: 'career', name: form.name, phone: form.phone, subject: role, message: `Experience: ${form.experience}` };
      if (form.cv) {
        const fd = new FormData();
        Object.entries(body).forEach(([k, v]) => fd.append(k, v));
        fd.append('cv', form.cv);
        await api.post('/enquiries', fd);
      } else {
        await api.post('/enquiries', body);
      }
      setSent(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div ref={doneRef} className="grain relative overflow-hidden rounded-[1.75rem] border border-line bg-cream p-8 text-center sm:p-10" role="status">
        <SealBadge className="mx-auto h-28 w-28" />
        <p className="font-display mt-6 text-3xl font-semibold text-navy">Thank you, {form.name.trim().split(/\s+/)[0]}!</p>
        <p className="mx-auto mt-3 max-w-sm text-lg text-muted">We have your application. Our team will call you on <b className="text-navy">{form.phone}</b>.</p>
        {onClose
          ? <button type="button" className="btn-navy mt-7 px-8 py-3 text-base" onClick={onClose}>Close</button>
          : <button type="button" className="btn-outline mt-7 px-6 py-3 text-base" onClick={() => { setSent(false); setForm(EMPTY); }}>Send another application</button>}
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <div>
        <Label htmlFor="ja-name">Your name</Label>
        <input id="ja-name" className={big} autoComplete="name" maxLength={120} value={form.name} onChange={set('name')} />
      </div>
      <div>
        <Label htmlFor="ja-phone">Phone number</Label>
        <input id="ja-phone" className={big} type="tel" inputMode="tel" autoComplete="tel" maxLength={20} placeholder="e.g. 98765 43210" value={form.phone} onChange={set('phone')} />
      </div>
      <div>
        <Label id="ja-exp-label">Work experience</Label>
        <Choices labelledBy="ja-exp-label" options={EXPERIENCE} value={form.experience} onChange={set('experience')} />
      </div>
      <div>
        <Label htmlFor="ja-cv">Your CV <span className="font-semibold text-muted">(optional)</span></Label>
        <input ref={cvInput} id="ja-cv" type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="sr-only" onChange={pickCv} />
        {form.cv ? (
          <div className="flex items-center gap-3 rounded-2xl border-2 border-navy bg-cream p-3 pr-2">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-navy text-gold"><FileText className="h-6 w-6" /></span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-base font-bold text-navy">{form.cv.name}</span>
              <span className="block text-sm text-muted">{fileSize(form.cv.size)} · ready to send</span>
            </span>
            <button type="button" onClick={() => setForm((f) => ({ ...f, cv: null }))} className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted transition hover:bg-white hover:text-red-700" aria-label="Remove CV"><X className="h-5 w-5" /></button>
          </div>
        ) : (
          <button type="button" onClick={() => cvInput.current?.click()} className="flex w-full items-center gap-4 rounded-2xl border-2 border-dashed border-gold/70 bg-cream/60 p-4 text-left transition hover:border-gold hover:bg-gold-light/40">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gold-light text-navy"><Upload className="h-6 w-6" /></span>
            <span>
              <span className="block text-base font-bold text-navy">Tap to add your CV</span>
              <span className="block text-sm text-muted">PDF or Word, up to {CV_MAX_MB} MB. You can skip this.</span>
            </span>
          </button>
        )}
      </div>

      {error && <p role="alert" className="rounded-2xl border-2 border-red-200 bg-red-50 px-5 py-4 text-base font-semibold text-red-700">{error}</p>}
      <button className="btn-navy w-full py-4 text-lg" disabled={busy}><Send className="h-5 w-5" /> {busy ? 'Sending…' : 'Send my application'}</button>
      <p className="-mt-1 text-center text-xs leading-relaxed text-muted">We use your details only to reply to you. See our <Link to="/policies/privacy" target="_blank" className="font-semibold text-navy underline decoration-gold underline-offset-2">Privacy Policy</Link>.</p>
      {callHref && <a href={callHref} className="flex items-center justify-center gap-2 text-base font-bold text-navy underline underline-offset-4"><Phone className="h-4 w-4" /> Or call us: {business.phone}</a>}
    </form>
  );
}
