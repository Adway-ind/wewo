import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Store, ArrowRight } from 'lucide-react';
import { api, errorMessage } from '../services/api';
import ProductCard from '../components/ProductCard';
import { ErrorNote, Loading, PageHero, usePageTitle } from '../components/ui';
import { Reveal } from '../components/Brand';

export default function Products() {
  usePageTitle('Our Products');
  const [products, setProducts] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api.get('/products').then(({ data }) => setProducts(data.products)).catch((e) => setError(errorMessage(e)));
  }, []);

  return (
    <>
      <PageHero
        kicker="Our Products"
        title={<>Fresh wheat breads <em className="font-normal text-gold-600 lg:block">from Kattappana</em></>}
        image={{ src: '/images/products-chapathi.webp', alt: 'A 10-piece pack of WEWO half cooked chapathi beside a plate of chapathi', width: 1120, height: 755 }}
      >
        Chapathi, Poori, Porotta and Bhatura, made with good raw materials and clean processing. Open any product for its details, or send us an enquiry.
      </PageHero>
      <section className="container-x py-16">
        <ErrorNote>{error}</ErrorNote>
        {!products && !error ? <Loading /> : (
          <div className="grid gap-7 sm:grid-cols-2 xl:grid-cols-4">
            {products?.map((p, i) => <Reveal key={p.id} delay={i * 100} className="h-full"><ProductCard product={p} index={i} /></Reveal>)}
          </div>
        )}
        <Reveal className="mt-14">
          <div className="grain grain-dark relative flex flex-col items-start gap-6 overflow-hidden rounded-[1.75rem] bg-navy p-8 text-white sm:flex-row sm:items-center sm:p-10">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-gold text-navy"><Store className="h-6 w-6" /></span>
            <div>
              <h2 className="font-display text-2xl font-semibold sm:text-3xl">Need regular or bulk <em className="font-normal text-gold">supply?</em></h2>
              <p className="mt-1 text-white/70">Shops, hotels, bakeries and canteens: tell us what you need.</p>
            </div>
            <Link to="/contact?topic=wholesale" className="btn-gold px-6 py-3 sm:ml-auto">Wholesale enquiry <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
