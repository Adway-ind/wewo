import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MessageCircle, Phone, Send, X, ArrowRight } from 'lucide-react';
import { api } from '../services/api';
import { useSettings } from '../context/AppContext';

/*
 * WEWO chat assistant: a free, rule-based helper (no AI service, no running cost).
 * It answers only from what the website already knows: products and packs, contact details,
 * Where to buy shops, wholesale and distributor enquiries, and the promises on the Quality page.
 * Anything else (prices, details WEWO has not confirmed) is handed to the team by phone or the enquiry form.
 */

const STORE_KEY = 'wewo-chat';
const CHIPS = ['Our products', 'Where can I buy?', 'Wholesale / bulk', 'Become a distributor', 'Contact details'];

const has = (text, words) => words.some((w) => new RegExp(`\\b${w}`, 'i').test(text));
const tel = (p) => `tel:+91${String(p).replace(/\D/g, '').slice(-10)}`;
let uid = 0;
const msg = (from, parts) => ({ id: `${Date.now()}-${uid++}`, from, ...parts });

/** Works out a reply. Returns { text, links?, chips? }. */
async function answer(raw, ctx) {
  const q = raw.toLowerCase().trim();
  const { business: b, products = [] } = ctx;
  const phone = b?.phone;
  const callLink = phone && { label: `Call ${phone}`, href: tel(phone), icon: 'phone' };
  const enquiry = (topic) => ({ label: topic ? 'Send an enquiry' : 'Send us a message', to: topic ? `/contact?topic=${topic}` : '/contact' });
  const handOff = { links: [callLink, enquiry()].filter(Boolean) };
  const product = products.find((p) => q.includes(p.name.toLowerCase()) || q.includes(p.slug) || (p.slug === 'porotta' && has(q, ['parotta', 'parota', 'porota', 'barotta'])) || (p.slug === 'bhatura' && has(q, ['battura', 'bhature', 'batura'])) || (p.slug === 'chapathi' && has(q, ['chapati', 'chappathi', 'roti'])) || (p.slug === 'poori' && has(q, ['puri'])));

  if (has(q, ['hi', 'hello', 'hey', 'namaskaram', 'good morning', 'good evening']) && q.length < 25) {
    return { text: 'Hello! 👋 I can help you with WEWO products, where to buy them, and bulk or distributor enquiries. What would you like to know?', chips: CHIPS };
  }
  if (has(q, ['thank', 'thanks', 'ok', 'okay', 'bye', 'great', 'nandi']) && q.length < 20) {
    return { text: 'Happy to help! If you need anything else, just ask. 😊', chips: CHIPS };
  }
  if (product && has(q, ['ingredient', 'made of', 'contain', 'maida', 'atta', 'allerg', 'store', 'storage', 'fridge', 'shelf', 'expiry', 'last', 'prepare', 'cook', 'heat', 'fssai'])) {
    let d = null;
    try { d = (await api.get(`/products/${product.slug}`)).data.product; } catch { /* fall through */ }
    const facts = d && [['Ingredients', d.ingredients], ['Allergens', d.allergens], ['Storage', d.storageInstructions], ['How to prepare', d.preparation], ['Shelf life', d.shelfLife]].filter(([, v]) => v);
    if (facts?.length) return { text: `${product.name}:\n${facts.map(([k, v]) => `• ${k}: ${v}`).join('\n')}`, links: [{ label: `View ${product.name}`, to: `/products/${product.slug}` }] };
    return { text: `Detailed ${product.name} information (ingredients, storage and shelf life) is being added to the website. Our team can tell you right away.`, ...handOff };
  }
  if (has(q, ['price', 'cost', 'rate', 'how much', 'vila', 'mrp', 'rs', '₹'])) {
    return { text: 'Prices depend on the pack and quantity, so our team shares them directly. Call us or send a message and we\'ll get back to you quickly.', ...handOff };
  }
  if (has(q, ['order', 'deliver', 'delivery', 'home delivery', 'online', 'cart', 'buy online'])) {
    return { text: 'We don\'t take orders on the website. You can buy WEWO breads at shops near you, and businesses can order in bulk from us directly.', links: [{ label: 'Find a shop near me', to: '/where-to-buy' }, enquiry('wholesale')], chips: ['Wholesale / bulk'] };
  }
  if (has(q, ['where can i buy', 'where to buy', 'buy', 'shop', 'store', 'near', 'nearest', 'available', 'kada', 'supermarket'])) {
    let count = null;
    try { count = (await api.get('/shops')).data.shops.length; } catch { /* still point to the page */ }
    const text = count
      ? `WEWO is available at ${count} shop${count === 1 ? '' : 's'}. Open the Where to buy map and tap "Find the nearest shop to me".`
      : 'Our shop list is being added. Call us and we\'ll tell you the nearest shop that has WEWO.';
    return { text, links: [{ label: 'Where to buy', to: '/where-to-buy' }, !count && callLink].filter(Boolean) };
  }
  if (has(q, ['distribut', 'dealer', 'agency', 'agent', 'franchise', 'partner'])) {
    return { text: 'We\'re looking for distributors across Idukki. Tell us about your business and area, and our team will contact you.', links: [enquiry('distributor'), callLink].filter(Boolean) };
  }
  if (has(q, ['wholesale', 'bulk', 'hotel', 'canteen', 'restaurant', 'caterer', 'catering', 'hostel', 'event', 'regular supply', 'business'])) {
    return { text: 'Yes, we supply hotels, canteens, caterers, shops and other businesses. Share what you need and how often, and we\'ll get back to you with details.', links: [enquiry('wholesale'), callLink].filter(Boolean) };
  }
  if (has(q, ['colour', 'color', 'natural', 'chemical', 'preservative', 'quality', 'healthy', 'hygien', 'clean', 'fresh', 'maida', 'ingredient'])) {
    return { text: 'Our promise: no added colour and 100% natural. Our breads are made in our own kitchen in Kattappana. For ingredient details of a particular bread, ask our team.', links: [{ label: 'Our quality', to: '/quality' }, enquiry()] };
  }
  if (product) {
    const packs = product.variants.map((v) => [v.name, v.packSize, v.netWeight].filter(Boolean).join(' · ')).filter(Boolean);
    return {
      text: `${product.name}: ${product.shortDescription || ''}${packs.length ? `\nPacks: ${packs.join('; ')}.` : ''}`,
      links: [{ label: `View ${product.name}`, to: `/products/${product.slug}` }, { label: 'Where to buy', to: '/where-to-buy' }],
    };
  }
  if (has(q, ['product', 'bread', 'item', 'menu', 'what do you', 'sell', 'make', 'range'])) {
    return {
      text: products.length ? `We make ${products.length} wheat breads: ${products.map((p) => p.name).join(', ')}. Tap one to learn more.` : 'We make Chapathi, Poori, Porotta and Bhatura.',
      chips: products.map((p) => p.name),
      links: [{ label: 'All products', to: '/products' }],
    };
  }
  if (has(q, ['address', 'location', 'locat', 'where are you', 'situated', 'map', 'direction', 'factory', 'kitchen', 'visit'])) {
    return { text: `We're in Kattappana, Idukki.${b?.address ? `\n📍 ${b.address}` : ''}`, links: [{ label: 'Open the map', to: '/contact#find-us' }] };
  }
  if (has(q, ['job', 'career', 'vacanc', 'hiring', 'work with', 'join', 'joli'])) {
    return { text: 'We\'d love to hear from you! Send your details on our Careers page and our team will call you when a role that suits you opens.', links: [{ label: 'Careers at WEWO', to: '/careers' }] };
  }
  if (has(q, ['time', 'timing', 'hour', 'open', 'close', 'working'])) {
    return b?.hours ? { text: `Our working hours: ${b.hours}.`, links: [callLink].filter(Boolean) } : { text: 'Please call us to check our timings.', links: [callLink].filter(Boolean) };
  }
  if (has(q, ['contact', 'phone', 'number', 'call', 'mobile', 'email', 'mail', 'whatsapp', 'talk', 'human', 'person', 'team', 'support', 'complain'])) {
    return { text: ['You can reach WEWO here:', phone && `📞 ${phone}`, b?.email && `✉️ ${b.email}`].filter(Boolean).join('\n'), links: [callLink, b?.email && { label: 'Email us', href: `mailto:${b.email}` }, enquiry()].filter(Boolean) };
  }
  if (has(q, ['about', 'who are you', 'wewo', 'company', 'wheat wonder'])) {
    return { text: 'WEWO (Wheat Wonder Foods) is a food brand from Kattappana, Idukki. We make Chapathi, Poori, Porotta and Bhatura for homes, shops and businesses.', links: [{ label: 'About WEWO', to: '/about' }] };
  }
  return { text: 'Sorry, I didn\'t quite get that. I can help with these, or you can talk to our team:', chips: CHIPS, ...handOff };
}

export default function ChatBot() {
  const settings = useSettings();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const [products, setProducts] = useState(null);
  const [messages, setMessages] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem(STORE_KEY)) || []; } catch { return []; }
  });
  const [teaser, setTeaser] = useState(false);
  const hideTeaser = () => { setTeaser(false); sessionStorage.setItem('wewo-chat-teased', '1'); };
  useEffect(() => {
    if (sessionStorage.getItem('wewo-chat-teased')) return undefined;
    const show = setTimeout(() => setTeaser(true), 4000);
    const hide = setTimeout(() => setTeaser(false), 16000); // don't nag: it goes away by itself
    return () => { clearTimeout(show); clearTimeout(hide); };
  }, []);
  const list = useRef(null);
  const input = useRef(null);

  useEffect(() => { sessionStorage.setItem(STORE_KEY, JSON.stringify(messages.slice(-40))); }, [messages]);
  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' }); }, [messages, typing, open]);
  useEffect(() => {
    if (!open) return undefined;
    if (!products) api.get('/products').then(({ data }) => setProducts(data.products)).catch(() => setProducts([]));
    if (!messages.length) setMessages([msg('bot', { text: 'Hi! I\'m the WEWO assistant. 🌾 How can I help you today?', chips: CHIPS })]);
    setTimeout(() => input.current?.focus({ preventScroll: true }), 250);
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (window.matchMedia('(max-width: 639px)').matches) setOpen(false); }, [pathname]);

  async function ask(value) {
    const q = value.trim();
    if (!q || typing) return;
    setText('');
    setMessages((m) => [...m.map((x) => ({ ...x, chips: undefined })), msg('user', { text: q })]);
    setTyping(true);
    const [reply] = await Promise.all([
      answer(q, { business: settings?.business, products: products || [] }).catch(() => ({ text: 'Something went wrong. Please call us or send a message.' })),
      new Promise((r) => setTimeout(r, 450)), // a short pause feels more natural than an instant reply
    ]);
    setTyping(false);
    setMessages((m) => [...m, msg('bot', reply)]);
  }

  const restart = () => setMessages([msg('bot', { text: 'Starting fresh. How can I help?', chips: CHIPS })]);

  return (
    <>
      {/* Greeting bubble: pops up a few seconds after the first visit, once per browser session */}
      {/* Not on pages with forms: on phones the bubble would sit on top of the fields */}
      {teaser && !open && !['/careers', '/contact'].includes(pathname) && (
        <div className="chat-teaser fixed bottom-24 right-5 z-50 w-[min(290px,calc(100vw-2.5rem))] sm:bottom-[6.5rem] sm:right-6" role="status">
          <div className="relative rounded-2xl rounded-br-md border border-line bg-white p-4 pr-9 shadow-[0_24px_50px_-20px_rgba(11,40,71,.55)]">
            <button onClick={hideTeaser} className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full text-muted transition hover:bg-off hover:text-navy" aria-label="Dismiss"><X className="h-3.5 w-3.5" /></button>
            <button onClick={() => { hideTeaser(); setOpen(true); }} className="flex items-start gap-3 text-left">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold"><img src="/brand/wewo-mark.webp" alt="" className="h-[72%] w-[72%] object-contain" /></span>
              <span>
                <span className="block text-sm font-bold text-navy">Hi there! 👋</span>
                <span className="mt-0.5 block text-sm leading-snug text-muted">Need help finding WEWO near you, or a bulk order? Ask me.</span>
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Launcher: a labelled pill with a soft pulse, so visitors notice the chat */}
      <button
        onClick={() => { hideTeaser(); setOpen((o) => !o); }}
        aria-label={open ? 'Close chat' : 'Chat with WEWO'}
        aria-expanded={open}
        className={`group fixed bottom-5 right-5 z-50 flex h-14 items-center gap-2.5 rounded-full bg-navy text-white shadow-[0_18px_40px_-12px_rgba(11,40,71,.7)] ring-4 ring-white transition-all duration-300 hover:-translate-y-0.5 sm:bottom-6 sm:right-6 ${open ? 'w-14 justify-center max-sm:hidden' : 'pl-2 pr-5'}`}
      >
        {!open && <span className="chat-ping pointer-events-none absolute inset-0 rounded-full" aria-hidden="true" />}
        <span className={`relative grid shrink-0 place-items-center rounded-full ${open ? 'h-10 w-10' : 'h-10 w-10 bg-gold text-navy'}`}>
          {open ? <X className="h-6 w-6" /> : <MessageCircle className="chat-wiggle h-5 w-5" />}
          {!open && !messages.length && <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-400" aria-hidden="true" />}
        </span>
        {!open && <span className="relative text-sm font-bold">Chat with us</span>}
      </button>

      {/* Panel */}
      <section
        role="dialog"
        aria-label="WEWO chat assistant"
        aria-hidden={!open}
        inert={!open || undefined}
        className={`fixed z-50 flex flex-col overflow-hidden bg-white shadow-[0_30px_80px_-20px_rgba(11,40,71,.55)] transition duration-300 ease-out max-sm:inset-x-0 max-sm:bottom-0 max-sm:h-[85dvh] max-sm:rounded-t-[1.75rem] sm:bottom-24 sm:right-6 sm:h-[560px] sm:max-h-[calc(100vh-8rem)] sm:w-[380px] sm:rounded-[1.75rem] sm:border sm:border-line ${open ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0'}`}
      >
        <header className="grain grain-dark relative flex items-center gap-3 bg-navy px-5 py-4 text-white">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gold"><img src="/brand/wewo-mark.webp" alt="" className="h-[72%] w-[72%] object-contain" /></span>
          <span className="min-w-0 flex-1">
            <span className="block font-bold">WEWO Assistant</span>
            <span className="flex items-center gap-1.5 text-xs text-white/70"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Replies instantly</span>
          </span>
          {messages.length > 1 && <button onClick={restart} className="rounded-full px-2.5 py-1 text-xs font-semibold text-white/70 hover:bg-white/10 hover:text-white">Restart</button>}
          <button onClick={() => setOpen(false)} className="grid h-9 w-9 place-items-center rounded-full bg-white/10 transition hover:bg-white/20" aria-label="Close chat"><X className="h-4 w-4" /></button>
        </header>

        <div ref={list} className="flex-1 space-y-3 overflow-y-auto overscroll-contain bg-cream/50 px-4 py-5" data-lenis-prevent="" aria-live="polite">
          {messages.map((m) => (
            <div key={m.id} className={`flex flex-col ${m.from === 'user' ? 'items-end' : 'items-start'}`}>
              <p className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.from === 'user' ? 'rounded-br-md bg-navy text-white' : 'rounded-bl-md border border-line bg-white text-ink'}`}>{m.text}</p>
              {m.links?.length > 0 && (
                <div className="mt-2 flex max-w-[90%] flex-wrap gap-2">
                  {m.links.map((l) => (l.to
                    ? <Link key={l.label} to={l.to} onClick={() => window.matchMedia('(max-width: 639px)').matches && setOpen(false)} className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3.5 py-1.5 text-xs font-bold text-navy transition hover:bg-gold-600 hover:text-white">{l.label} <ArrowRight className="h-3 w-3" /></Link>
                    : <a key={l.label} href={l.href} className="inline-flex items-center gap-1.5 rounded-full bg-navy px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-navy-700">{l.icon === 'phone' && <Phone className="h-3 w-3" />}{l.label}</a>))}
                </div>
              )}
              {m.chips?.length > 0 && (
                <div className="mt-2 flex max-w-[95%] flex-wrap gap-2">
                  {m.chips.map((c) => <button key={c} onClick={() => ask(c)} className="rounded-full border border-gold/70 bg-white px-3 py-1.5 text-xs font-semibold text-navy transition hover:bg-gold-light">{c}</button>)}
                </div>
              )}
            </div>
          ))}
          {typing && (
            <div className="flex w-fit gap-1 rounded-2xl rounded-bl-md border border-line bg-white px-4 py-3" aria-label="Typing">
              {[0, 150, 300].map((d) => <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-gold-600" style={{ animationDelay: `${d}ms` }} />)}
            </div>
          )}
        </div>

        <form onSubmit={(e) => { e.preventDefault(); ask(text); }} className="flex items-center gap-2 border-t border-line bg-white p-3">
          <input ref={input} value={text} onChange={(e) => setText(e.target.value)} maxLength={300} placeholder="Type your question…" aria-label="Your message"
            className="min-w-0 flex-1 rounded-full border border-line bg-off px-4 py-2.5 text-sm outline-none transition focus:border-gold focus:bg-white" />
          <button disabled={!text.trim() || typing} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-navy text-white transition hover:bg-gold hover:text-navy disabled:opacity-40" aria-label="Send"><Send className="h-4 w-4" /></button>
        </form>
      </section>
    </>
  );
}
