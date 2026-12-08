import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Store, Hotel, Croissant, Truck, ArrowRight } from 'lucide-react';
import { api } from '../services/api';
import EnquiryForm from '../components/EnquiryForm';
import { PageHero, usePageTitle } from '../components/ui';
import { Reveal, WheatStalk } from '../components/Brand';

const WHO = [
  { icon: Store, t: 'Shops & supermarkets', d: 'Keep WEWO breads on your shelves with regular supply.' },
  { icon: Hotel, t: 'Hotels & canteens', d: 'Consistent batches for busy kitchens, every day.' },
  { icon: Croissant, t: 'Bakeries & caterers', d: 'Ready breads to serve alongside your own range.' },
  { icon: Truck, t: 'Distributors', d: 'Supply WEWO to shops in your area.', to: '/become-a-distributor' },
];

const BUSINESS_TYPES = [
  ['Shop / grocery', 'Shop / grocery'], ['Supermarket', 'Supermarket'], ['Hotel / restaurant / canteen', 'Hotel / restaurant / canteen'],
  ['Bakery / caterer', 'Bakery / caterer'], ['Other', 'Other'],
];

export default function Wholesale() {
  usePageTitle('Wholesale Supply');
  const [products, setProducts] = useState([]);
  useEffect(() => { api.get('/products').then(({ data }) => setProducts(data.products)).catch(() => {}); }, []);

  return (
    <>
      <PageHero kicker="Wholesale" title={<>WEWO for shops, hotels <em className="font-normal text-gold-600">and businesses</em></>}>
        Regular supply of Chapathi, Poori, Porotta and Bhatura across Idukki. Tell us about your business and what you need, and our team will contact you with pack sizes, rates and delivery details.
      </PageHero>

      <section className="container-x py-20">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {WHO.map(({ icon: Icon, t, d, to }, i) => (
            <Reveal key={t} delay={i * 90} className="group rounded-[1.5rem] border border-line bg-white p-6 transition duration-500 hover:-translate-y-1 hover:border-gold hover:shadow-[0_24px_50px_-30px_rgba(11,40,71,.5)]">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-gold-light text-navy transition group-hover:bg-navy group-hover:text-gold"><Icon className="h-5 w-5" /></span>
              <h2 className="font-display mt-5 text-xl font-semibold text-navy">{t}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{d}</p>
              {to && <Link to={to} className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-gold-600 hover:text-navy">Distributor page <ArrowRight className="h-3.5 w-3.5" /></Link>}
            </Reveal>
          ))}
        </div>

        <div className="mt-16 grid gap-10 lg:grid-cols-[380px_1fr]">
          <Reveal className="grain grain-dark relative h-fit overflow-hidden rounded-[1.75rem] bg-navy p-8 text-white sm:p-10 lg:sticky lg:top-24">
            <WheatStalk className="pointer-events-none absolute -bottom-6 -right-4 h-60 w-auto text-gold/10" strokeWidth={1.1} />
            <span className="kicker text-gold">How it works</span>
            <h2 className="font-display mt-4 text-3xl font-semibold">Three simple <em className="font-normal text-gold">steps</em></h2>
            <ol className="relative mt-8 space-y-6 before:absolute before:bottom-5 before:left-5 before:top-5 before:w-px before:bg-gold/30 before:content-['']">
              {[
                ['Send an enquiry', 'Tell us your business, location and the breads you need.'],
                ['We call you', 'Our team confirms pack sizes, rates and delivery for your area.'],
                ['Regular supply', 'Get WEWO breads delivered on a schedule that suits you.'],
              ].map(([t, d], i) => (
                <li key={t} className="relative flex gap-5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold font-extrabold text-navy ring-4 ring-navy">{i + 1}</span>
                  <div><p className="font-display text-lg font-semibold">{t}</p><p className="mt-0.5 text-sm leading-relaxed text-white/70">{d}</p></div>
                </li>
              ))}
            </ol>
          </Reveal>
          <Reveal delay={120}>
            <span className="kicker">Wholesale enquiry</span>
            <h2 className="font-display mb-8 mt-4 text-3xl font-semibold text-navy">Tell us about your business</h2>
            <EnquiryForm
              payload={{ type: 'wholesale' }}
              submitLabel="Send wholesale enquiry"
              done="Our team will contact you to discuss supply for your business."
              fields={[
                { k: 'name', label: 'Your name *', required: true },
                { k: 'businessName', label: 'Business name *', required: true },
                { k: 'phone', label: 'Phone *', type: 'tel', required: true, max: 20 },
                { k: 'email', label: 'Email', type: 'email' },
                { k: 'subject', label: 'Type of business', options: BUSINESS_TYPES },
                { k: 'location', label: 'Town / area *', required: true },
                { k: 'quantity', label: 'Expected quantity', placeholder: 'e.g. 100 packs a week', max: 120, wide: true },
                {
                  k: 'message', label: 'Which products do you need? *', required: true, textarea: true, wide: true,
                  placeholder: products.length ? `e.g. ${products.map((p) => p.name).join(', ')}` : 'Products, pack sizes, delivery days…',
                },
              ]}
            />
          </Reveal>
        </div>
      </section>
    </>
  );
}
