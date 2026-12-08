import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ChevronRight, Phone, MessageSquareText, Package, Check } from 'lucide-react';
import { api, errorMessage } from '../services/api';
import { useSettings } from '../context/AppContext';
import { ProductImage } from '../components/ProductArt';
import ProductCard from '../components/ProductCard';
import EnquiryForm from '../components/EnquiryForm';
import { ErrorNote, Loading, usePageTitle } from '../components/ui';
import { scrollToTarget } from '../lib/smooth';
import { Reveal, WheatStalk } from '../components/Brand';

const STORAGE_LABEL = { ambient: 'Store at room temperature', chilled: 'Keep refrigerated', frozen: 'Keep frozen' };

const packLine = (v) => [v.packSize, v.netWeight, v.piecesPerPack && `${v.piecesPerPack} pcs`].filter(Boolean).join(' · ');

export default function ProductDetail() {
  const { slug } = useParams();
  const { hash } = useLocation();
  const business = useSettings()?.business;
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [imgIdx, setImgIdx] = useState(0);

  useEffect(() => {
    setData(null);
    setError('');
    setImgIdx(0);
    api.get(`/products/${slug}`).then(({ data: d }) => setData(d)).catch((e) => setError(errorMessage(e)));
  }, [slug]);

  const product = data?.product;
  usePageTitle(product?.name);

  // Links like /products/poori#enquire jump straight to the form.
  useEffect(() => {
    if (product && hash === '#enquire') setTimeout(() => scrollToTarget(document.getElementById('enquire')), 150);
  }, [product, hash]);

  if (error) return <div className="container-x py-16"><ErrorNote>{error}</ErrorNote></div>;
  if (!product) return <Loading />;

  const facts = [
    ['Ingredients', product.ingredients],
    ['Allergens', product.allergens],
    ['Storage', product.storageInstructions || STORAGE_LABEL[product.storageType]],
    ['How to prepare', product.preparation],
    ['Shelf life', product.shelfLife],
    ['FSSAI', product.fssaiInfo],
  ].filter(([, v]) => v);
  const packs = product.variants;
  const tel = business && `tel:+91${business.phone.replace(/\D/g, '').slice(-10)}`;
  const scrollToForm = () => scrollToTarget(document.getElementById('enquire'));

  return (
    <>
      <div className="border-b border-line bg-cream">
        <nav className="container-x flex items-center gap-1.5 py-3 text-xs text-muted" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-navy">Home</Link><ChevronRight className="h-3 w-3" />
          <Link to="/products" className="hover:text-navy">Products</Link><ChevronRight className="h-3 w-3" />
          <span className="font-semibold text-navy">{product.name}</span>
        </nav>
      </div>

      <section className="container-x grid gap-12 py-12 lg:grid-cols-2 lg:gap-16 lg:py-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Reveal img className="relative aspect-square overflow-hidden rounded-[2rem] bg-off shadow-[0_40px_80px_-50px_rgba(11,40,71,.6)]">
            <ProductImage product={{ ...product, images: product.images.slice(imgIdx) }} imgClassName="object-[center_70%]" />
          </Reveal>
          {product.images.length > 1 && (
            <div className="mt-4 flex gap-3">
              {product.images.map((src, i) => (
                <button key={src} onClick={() => setImgIdx(i)} className={`h-20 w-20 overflow-hidden rounded-xl border-2 transition ${i === imgIdx ? 'border-gold' : 'border-line hover:border-gold/60'}`} aria-label={`Photo ${i + 1}`}>
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          {product.category && <span className="kicker">{product.category.name}</span>}
          <h1 className="font-display mt-4 text-5xl font-semibold leading-none text-navy sm:text-6xl">{product.name}</h1>
          <p className="mt-5 text-lg leading-relaxed text-muted">{product.shortDescription}</p>

          <div className="mt-8">
            <p className="label">Available packs</p>
            <ul className="grid gap-3 sm:grid-cols-2">
              {packs.map((v) => (
                <li key={v.id} className="flex items-start gap-3 rounded-2xl border border-line bg-white p-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold-light text-navy"><Package className="h-5 w-5" /></span>
                  <span>
                    <span className="block font-bold text-navy">{v.name}</span>
                    <span className="mt-0.5 block text-xs text-muted">{packLine(v) || 'Pack details coming soon'}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grain relative mt-8 overflow-hidden rounded-3xl border border-line bg-cream p-6">
            <p className="font-display text-2xl font-semibold text-navy">Interested in {product.name}?</p>
            <p className="mt-1 text-sm text-muted">For homes, shops, hotels and distributors: tell us what you need and our team will get back to you.</p>
            <ul className="mt-4 space-y-1.5 text-sm text-ink">
              {['Bulk and regular supply', 'Pack sizes and availability in your area', 'Distributor and retail partnerships'].map((t) => (
                <li key={t} className="flex items-center gap-2"><Check className="h-4 w-4 text-gold-600" /> {t}</li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" className="btn-navy flex-1 py-3.5" onClick={scrollToForm}><MessageSquareText className="h-4 w-4" /> Enquire about {product.name}</button>
              {tel && <a href={tel} className="btn-gold flex-1 py-3.5"><Phone className="h-4 w-4" /> Call {business.phone}</a>}
            </div>
          </div>
        </div>
      </section>

      <section className="container-x grid gap-12 border-t border-line pb-6 pt-16 lg:grid-cols-[1.4fr_1fr]">
        <Reveal>
          <span className="kicker">The details</span>
          <h2 className="font-display mt-4 text-4xl font-semibold text-navy">About this product</h2>
          <p className="mt-4 whitespace-pre-line leading-relaxed text-muted">{product.description}</p>
          <WheatStalk className="mt-10 h-24 w-auto text-gold/40" strokeWidth={1.2} />
        </Reveal>
        <Reveal delay={100}>
          {facts.length ? (
            <dl className="divide-y divide-line rounded-[1.5rem] border border-line bg-white px-6">
              {facts.map(([label, value]) => (
                <div key={label} className="grid gap-1 py-4 sm:grid-cols-[150px_1fr]">
                  <dt className="text-sm font-bold text-navy">{label}</dt>
                  <dd className="text-sm leading-relaxed text-muted">{value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <div className="rounded-[1.5rem] border border-dashed border-gold/50 bg-cream p-6 text-sm text-muted">
              Ingredients, storage and shelf-life details for {product.name} will be added here soon. Ask us in the enquiry form below if you need them now.
            </div>
          )}
        </Reveal>
      </section>

      <section id="enquire" className="container-x scroll-mt-24 pt-20">
        <div className="grid gap-10 lg:grid-cols-[380px_1fr]">
          <Reveal className="grain grain-dark relative h-fit overflow-hidden rounded-[1.75rem] bg-navy p-8 text-white">
            <WheatStalk className="pointer-events-none absolute -bottom-6 -right-4 h-56 w-auto text-gold/15" strokeWidth={1.1} />
            <div className="relative h-36 overflow-hidden rounded-2xl"><ProductImage product={product} imgClassName="object-[center_70%]" /></div>
            <p className="kicker mt-6 text-gold">Product enquiry</p>
            <h2 className="font-display mt-3 text-3xl font-semibold">Ask about <em className="font-normal text-gold">{product.name}</em></h2>
            <p className="relative mt-3 text-sm leading-relaxed text-white/70">Tell us the pack and quantity you need, and where you are. We usually reply by phone.</p>
          </Reveal>
          <Reveal delay={120}>
            <EnquiryForm
              key={product.id}
              payload={{ type: 'product', productId: product.id }}
              submitLabel={`Send ${product.name} enquiry`}
              done={`Thanks for your interest in ${product.name}. Our team will contact you soon.`}
              initial={packs.length > 1 ? {} : { subject: packs[0] ? `Pack: ${packs[0].name}` : '' }}
              fields={[
                { k: 'name', label: 'Your name *', required: true },
                { k: 'phone', label: 'Phone', type: 'tel', max: 20 },
                { k: 'email', label: 'Email', type: 'email' },
                { k: 'businessName', label: 'Shop / business name', placeholder: 'If buying for a business' },
                ...(packs.length > 1 ? [{ k: 'subject', label: 'Pack', options: packs.map((v) => [`Pack: ${v.name}`, v.name]) }] : []),
                { k: 'quantity', label: 'Quantity needed', placeholder: 'e.g. 50 packs a week', max: 120 },
                { k: 'location', label: 'Your town / area', max: 160, wide: packs.length <= 1 },
                { k: 'message', label: 'Message *', required: true, textarea: true, wide: true, placeholder: `What would you like to know about ${product.name}?` },
              ]}
            />
          </Reveal>
        </div>
      </section>

      {data.related?.length > 0 && (
        <section className="container-x pt-20">
          <span className="kicker">More from WEWO</span>
          <h2 className="font-display mt-4 text-4xl font-semibold text-navy">You may also <em className="font-normal text-gold-600">like</em></h2>
          <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {data.related.map((p, i) => <Reveal key={p.id} delay={i * 100} className="h-full"><ProductCard product={p} /></Reveal>)}
          </div>
        </section>
      )}
    </>
  );
}
