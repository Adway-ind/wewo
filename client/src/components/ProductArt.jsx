// Shown until WEWO supplies real product photos.
export const ART = {
  chapathi: (
    <svg viewBox="0 0 200 140" fill="none" aria-hidden="true">
      <ellipse cx="100" cy="112" rx="78" ry="12" fill="#081f38" />
      <ellipse cx="100" cy="92" rx="76" ry="26" fill="#E9CF8F" />
      <ellipse cx="100" cy="82" rx="76" ry="26" fill="#F2E6C9" />
      <ellipse cx="100" cy="72" rx="76" ry="26" fill="#EBD7A4" stroke="#D1A950" strokeWidth="2" />
      <g fill="#B98A3A" opacity=".55"><circle cx="72" cy="66" r="4" /><circle cx="112" cy="60" r="3" /><circle cx="130" cy="78" r="5" /><circle cx="90" cy="82" r="3" /><circle cx="150" cy="68" r="2.5" /><circle cx="58" cy="78" r="2.5" /></g>
    </svg>
  ),
  porotta: (
    <svg viewBox="0 0 200 140" fill="none" aria-hidden="true">
      <ellipse cx="100" cy="112" rx="72" ry="12" fill="#081f38" />
      <ellipse cx="100" cy="76" rx="72" ry="34" fill="#E9CF8F" stroke="#D1A950" strokeWidth="2" />
      <path d="M100 76c8 0 12-5 10-10s-12-7-18-2-6 16 4 20 26 0 30-12-6-26-26-26-38 12-36 28 22 28 42 26 40-12 40-26" stroke="#B98A3A" strokeWidth="2.4" strokeLinecap="round" opacity=".7" />
    </svg>
  ),
  poori: (
    <svg viewBox="0 0 200 140" fill="none" aria-hidden="true">
      <ellipse cx="100" cy="114" rx="74" ry="11" fill="#081f38" />
      <path d="M40 92c0-30 27-52 60-52s60 22 60 52c0 10-27 16-60 16s-60-6-60-16z" fill="#E7C27A" stroke="#D1A950" strokeWidth="2" />
      <path d="M62 70c10-12 24-18 40-18" stroke="#F7E3B5" strokeWidth="5" strokeLinecap="round" />
    </svg>
  ),
  bhatura: (
    <svg viewBox="0 0 200 140" fill="none" aria-hidden="true">
      <ellipse cx="100" cy="118" rx="84" ry="10" fill="#081f38" />
      <path d="M22 98c-2-40 34-70 78-70s82 30 78 70c-1 12-36 18-78 18s-77-6-78-18z" fill="#EBC680" stroke="#D1A950" strokeWidth="2" />
      <path d="M46 72c14-20 34-30 58-30" stroke="#F8E6BC" strokeWidth="6" strokeLinecap="round" />
      <g fill="#C9963F" opacity=".45"><circle cx="120" cy="64" r="4" /><circle cx="140" cy="82" r="3" /><circle cx="82" cy="88" r="3.5" /><circle cx="150" cy="60" r="2.5" /></g>
    </svg>
  ),
};

export default function ProductArt({ slug, className = '' }) {
  const key = Object.keys(ART).find((k) => slug?.includes(k)) || 'chapathi';
  return (
    <div className={`grid place-items-center bg-[radial-gradient(circle_at_70%_25%,#173a62_0,#0B2847_60%)] ${className}`}>
      <div className="w-3/5">{ART[key]}</div>
    </div>
  );
}

export function ProductImage({ product, className = '', imgClassName = '' }) {
  const src = product?.images?.[0];
  if (src) return <img src={src} alt={product.name} loading="lazy" className={`h-full w-full object-cover ${imgClassName}`} />;
  return (
    <div className={`relative h-full w-full ${className}`}>
      <ProductArt slug={product?.slug} className="h-full w-full" />
      <span className="absolute bottom-3 right-3 rounded-full bg-gold-light px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-navy">Photo coming soon</span>
    </div>
  );
}
