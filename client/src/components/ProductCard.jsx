import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ProductImage } from './ProductArt';

/** Short pack summary such as "500 g · 10 pcs" from the first pack that has details. */
export function packSummary(product) {
  const v = product.variants.find((x) => x.packSize || x.netWeight || x.piecesPerPack);
  if (!v) return null;
  return [v.packSize, v.netWeight, v.piecesPerPack && `${v.piecesPerPack} pcs`].filter(Boolean).join(' · ');
}

export default function ProductCard({ product, index }) {
  const summary = packSummary(product);
  const more = product.variants.length > 1;
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-line bg-white transition duration-500 hover:-translate-y-2 hover:border-gold/60 hover:shadow-[0_34px_60px_-34px_rgba(11,40,71,.55)]">
      <Link to={`/products/${product.slug}`} className="relative m-2.5 block aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-cream">
        <div className="h-full w-full" data-parallax="6"><ProductImage product={product} imgClassName="object-[center_72%] transition duration-1000 ease-out group-hover:scale-110" /></div>
        {index != null && (
          <span className="font-display absolute left-3.5 top-3.5 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-sm font-semibold italic text-navy shadow backdrop-blur">{String(index + 1).padStart(2, '0')}</span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-3 px-6 pb-6 pt-4">
        <h3 className="font-display text-[1.7rem] font-semibold leading-tight text-navy">
          <Link to={`/products/${product.slug}`} className="hover:underline decoration-gold decoration-2 underline-offset-4">{product.name}</Link>
        </h3>
        <p className="text-sm leading-relaxed text-muted">{product.shortDescription}</p>
        {summary && (
          <p className="text-xs font-semibold text-slate-navy">{summary}{more && <span className="text-muted"> · more packs</span>}</p>
        )}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-dashed border-line pt-4">
          <Link to={`/contact?product=${encodeURIComponent(product.slug)}`} className="text-sm font-bold text-gold-600 hover:text-navy">Enquire</Link>
          <Link to={`/products/${product.slug}`} className="btn-navy transition group-hover:bg-gold group-hover:text-navy">
            View details <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
