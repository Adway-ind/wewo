/* Fades and lifts its children into view (or unmasks an image card) when scrolled on screen.
   The animation itself is done by GSAP in components/ScrollFx.jsx. */
export function Reveal({ as: Tag = 'div', delay = 0, img = false, className = '', children, ...rest }) {
  return (
    <Tag data-reveal={img ? 'img' : 'up'} data-delay={delay ? delay / 1000 : undefined} className={className} {...rest}>
      {children}
    </Tag>
  );
}

/* Line-art wheat ear, drawn in currentColor. */
export function WheatStalk({ className = 'h-40 w-auto', strokeWidth = 1.4 }) {
  const grains = [0, 1, 2, 3, 4, 5];
  return (
    <svg viewBox="0 0 60 200" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" className={className} aria-hidden="true" data-wheat="">
      <path d="M30 198 C30 150 31 110 30 46" />
      {grains.map((i) => {
        const y = 60 + i * 15;
        return (
          <g key={i}>
            <path d={`M30 ${y} C22 ${y - 4} 17 ${y - 13} 18 ${y - 22} C25 ${y - 18} 30 ${y - 10} 30 ${y}`} />
            <path d={`M30 ${y} C38 ${y - 4} 43 ${y - 13} 42 ${y - 22} C35 ${y - 18} 30 ${y - 10} 30 ${y}`} />
          </g>
        );
      })}
      <path d="M30 46 C26 36 27 24 30 14 C33 24 34 36 30 46" />
      <path d="M30 14 L30 2" />
      <path d="M30 150 C22 140 14 138 6 140" />
      <path d="M30 168 C40 156 50 153 57 154" />
    </svg>
  );
}

/* A thin gold rule with a small wheat mark in the middle. */
export function WheatDivider({ className = '' }) {
  return (
    <div className={`flex items-center gap-4 text-gold ${className}`} aria-hidden="true">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gold/60" />
      <WheatStalk className="h-8 w-auto rotate-90" strokeWidth={2.4} />
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold/60" />
    </div>
  );
}

/* Circular text badge that slowly turns. */
export function SealBadge({ text = 'WHEAT WONDER FOODS • KATTAPPANA • IDUKKI • ', className = 'h-32 w-32', tone = 'navy' }) {
  const fg = tone === 'navy' ? 'text-navy' : 'text-gold';
  return (
    <div className={`relative ${className} ${fg}`} aria-hidden="true">
      <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full animate-spin-slow">
        <defs><path id="seal-circle" d="M60 60 m-46 0 a46 46 0 1 1 92 0 a46 46 0 1 1 -92 0" /></defs>
        <text fill="currentColor" fontSize="9.6" fontWeight="700" letterSpacing="2.6" fontFamily="Poppins, sans-serif">
          <textPath href="#seal-circle">{text}</textPath>
        </text>
      </svg>
      <div className="absolute inset-[26%] grid place-items-center rounded-full bg-gold text-navy">
        <WheatStalk className="h-[70%] w-auto" strokeWidth={3} />
      </div>
    </div>
  );
}

/* Scrolling strip of product names. */
export function Marquee({ items, className = '' }) {
  const row = (hidden) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((t, i) => (
        <li key={i} className="flex items-center">
          <span className="px-8 font-display text-3xl italic sm:text-4xl">{t}</span>
          <span className="text-gold">✦</span>
        </li>
      ))}
    </ul>
  );
  return (
    <div className={`overflow-hidden ${className}`}>
      <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
        {row(false)}{row(true)}{row(true)}{row(true)}
      </div>
    </div>
  );
}

/* One wheat kernel: a plump oval with its centre crease. */
export function WheatGrain({ className = 'h-6 w-auto' }) {
  return (
    <svg viewBox="0 0 20 36" className={className} aria-hidden="true">
      <path d="M10 1.5C17 6.5 18.2 23.5 10 34.5 1.8 23.5 3 6.5 10 1.5Z" fill="currentColor" fillOpacity=".28" stroke="currentColor" strokeWidth="1.3" />
      <path d="M10 7c1.4 8 1.4 17 0 23" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}

/* Seeded so a section's grains stay in the same places on every visit. */
function seeded(seed) {
  let s = seed * 9301 + 49297;
  return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}

/*
 * Wheat grains floating behind a section. As you scroll they drift at different depths and turn slowly;
 * scroll fast and they lag behind and tumble, then settle (see components/ScrollFx.jsx).
 * Put it inside a `relative overflow-hidden` section.
 */
export function GrainField({ count = 12, seed = 1, className = 'text-gold' }) {
  const rand = seeded(seed);
  const grains = Array.from({ length: count }, () => {
    const depth = 0.35 + rand() * 1.1; // nearer grains are bigger, clearer and move more
    return {
      left: `${(rand() * 96 + 2).toFixed(1)}%`,
      top: `${(rand() * 92 + 4).toFixed(1)}%`,
      size: Math.round(12 + depth * 16),
      rotate: Math.round(rand() * 360),
      opacity: (0.18 + depth * 0.32).toFixed(2),
      depth: depth.toFixed(2),
      blur: depth < 0.6 ? 'blur-[1px]' : '',
    };
  });
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      {grains.map((g, i) => (
        <span key={i} data-grain={g.depth} className={`absolute block will-change-transform ${g.blur}`} style={{ left: g.left, top: g.top, opacity: g.opacity, rotate: `${g.rotate}deg` }}>
          <span data-grain-inner="" className="block will-change-transform" style={{ height: g.size }}><WheatGrain className="h-full w-auto" /></span>
        </span>
      ))}
    </div>
  );
}
