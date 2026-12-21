import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  Package,
  Truck,
  BadgeIndianRupee,
  Store,
  Home as HomeIcon,
  Phone,
  Mail,
  MapPin,
  Wheat,
  Hand,
  CircleDot,
  PackageCheck,
} from "lucide-react";
import { api } from "../services/api";
import { useSettings } from "../context/AppContext";
import ProductCard from "../components/ProductCard";
import { Loading, usePageTitle } from "../components/ui";
import {
  Reveal,
  WheatStalk,
  SealBadge,
  Marquee,
  WheatDivider,
  GrainField,
} from "../components/Brand";
import BannerSlider from "../components/BannerSlider";

const HERO_IMG =
  "https://wewofoods.com/wp-content/uploads/2026/05/Brown-and-Beige-Illustrated-Wheat-Flour-Resealable-Pouch.png";

const WHY = [
  {
    icon: ShieldCheck,
    title: "Hygienic processing",
    text: "Fresh processing with strict hygienic measures to keep every batch pure and safe.",
  },
  {
    icon: Package,
    title: "Secure packaging",
    text: "Packed to protect freshness and quality until it reaches you.",
  },
  {
    icon: BadgeIndianRupee,
    title: "Fair prices",
    text: "Good quality at honest prices, for homes and for businesses buying in bulk.",
  },
  {
    icon: Truck,
    title: "Reliable supply",
    text: "A distribution network that keeps shops across Idukki stocked on time.",
  },
];

const PROCESS = [
  {
    icon: Wheat,
    title: "Good wheat",
    text: "It starts with good-quality raw materials.",
  },
  {
    icon: Hand,
    title: "Made fresh",
    text: "Dough prepared in small, fresh batches.",
  },
  {
    icon: CircleDot,
    title: "Rolled & shaped",
    text: "Each bread shaped for an even, consistent cook.",
  },
  {
    icon: PackageCheck,
    title: "Packed with care",
    text: "Clean, secure packing that protects freshness.",
  },
  {
    icon: Truck,
    title: "To your door",
    text: "Delivered to homes and shops across Idukki.",
  },
];

/* Shown when no banner slides are live. */
function StandardHero() {
  return (
    <section className="grain relative overflow-hidden bg-cream">
      <GrainField count={10} seed={3} className="left-[48%]! text-gold-600" />
      <WheatStalk
        className="pointer-events-none absolute -left-8 bottom-0 hidden h-80 w-auto text-gold/25 lg:block"
        strokeWidth={1}
      />
      <div className="container-x relative grid items-center gap-14 pb-20 pt-12 lg:grid-cols-[1.05fr_1fr] lg:pb-28 lg:pt-20">
        <div>
          <Reveal>
            <span className="kicker">Wheat Wonder Foods · Kattappana</span>
          </Reveal>
          <Reveal delay={100}>
            <h1 className="font-display mt-6 text-[3.4rem] font-semibold leading-[0.98] text-navy sm:text-7xl xl:text-[5.5rem]">
              Good food.
              <br />
              <em className="font-normal text-gold-600">Made convenient.</em>
            </h1>
          </Reveal>
          <Reveal delay={200}>
            <p className="mt-7 max-w-lg text-lg leading-relaxed text-muted">
              Soft Chapathi, puffed Poori, flaky Porotta and Bhatura, made in
              Kattappana with good raw materials and clean processing, for homes
              and businesses across Idukki.
            </p>
          </Reveal>
          <Reveal delay={300} className="mt-9 flex flex-wrap gap-3">
            <Link to="/products" className="btn-navy px-7 py-3.5 text-base">
              View Products <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/contact?topic=wholesale"
              className="btn-outline bg-transparent px-7 py-3.5 text-base"
            >
              Wholesale Enquiry
            </Link>
          </Reveal>
          <Reveal delay={400}>
            <dl className="mt-12 grid max-w-md grid-cols-3 divide-x divide-gold/30 border-t border-gold/30 pt-6">
              {[
                ["4", "Wheat breads"],
                ["Homes · Shops", "Hotels & bakeries"],
                ["Idukki", "Local supply"],
              ].map(([v, l]) => (
                <div key={l} className="px-4 first:pl-0">
                  <dd
                    className="font-display text-2xl font-semibold text-navy"
                    data-count={/^\d+$/.test(v) ? v : undefined}
                  >
                    {v}
                  </dd>
                  <dt className="mt-1 text-xs text-muted">{l}</dt>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        <div
          className="relative mx-auto hidden w-full max-w-lg lg:block lg:max-w-none"
          data-parallax="-5"
        >
          <Reveal
            img
            className="relative overflow-hidden rounded-[2rem] bg-navy shadow-[0_50px_100px_-45px_rgba(11,40,71,.7)]"
          >
            <img
              src={HERO_IMG}
              alt="Fresh WEWO pooris on a wooden plate"
              className="aspect-[4/5] w-full object-cover object-[center_70%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy/60 via-transparent to-transparent" />
            <p className="absolute bottom-6 left-6 right-6 font-display text-2xl italic leading-snug text-white sm:text-3xl">
              “From our kitchen in Kattappana.”
            </p>
          </Reveal>
          <div className="absolute -left-5 -top-6 rounded-full bg-cream p-2 shadow-lg sm:-left-10">
            <SealBadge className="h-24 w-24 sm:h-32 sm:w-32" />
          </div>
          <Reveal
            delay={500}
            className="absolute -bottom-6 -right-3 hidden rounded-2xl border border-line bg-white p-4 shadow-[0_24px_50px_-28px_rgba(11,40,71,.55)] sm:block lg:-right-6"
          >
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-600">
              Wholesale &amp; distributors
            </p>
            <p className="mt-1.5 text-sm font-semibold text-navy">
              Regular supply across Idukki
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  usePageTitle(null);
  const settings = useSettings();
  const [products, setProducts] = useState(null);
  useEffect(() => {
    api
      .get("/products", { params: { featured: 1 } })
      .then(({ data }) => setProducts(data.products))
      .catch(() => setProducts([]));
  }, []);
  const b = settings?.business;
  const [banners, setBanners] = useState(null);
  useEffect(() => {
    api
      .get("/banners")
      .then(({ data }) => setBanners(data.banners))
      .catch(() => setBanners([]));
  }, []);

  return (
    <>
      {/* Top banner: admin-managed slides, or the standard hero when none are live */}
      {banners == null ? (
        <div className="min-h-[620px] bg-cream" aria-busy="true" />
      ) : banners.length ? (
        <BannerSlider banners={banners} />
      ) : (
        <StandardHero />
      )}

      {/* Product name band */}
      <section
        className="border-y border-navy-700 bg-navy py-6 text-white"
        aria-label="Our breads"
      >
        <Marquee items={["Chapathi", "Poori", "Porotta", "Bhatura"]} />
      </section>

      {/* Brand line: WE create WOnder */}
      <section
        className="relative overflow-hidden border-b border-line bg-white py-20 sm:py-24"
        aria-label="We create wonder"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06] [mask-image:radial-gradient(ellipse_at_center,transparent_30%,#000_80%)]"
          style={{
            backgroundImage: "url(/brand/pattern-tile.svg)",
            backgroundSize: "68px 17px",
          }}
        />
        <Reveal className="container-x relative flex flex-col items-center text-center">
          <h2 className="sr-only">We create wonder</h2>
          <img
            src="/brand/we-create-wonder.webp"
            alt="WE create WOnder"
            width="1371"
            height="519"
            className="h-auto w-full max-w-[560px]"
          />
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-muted">
            Every chapathi, poori, porotta and bhatura from our Kattappana
            kitchen is made to bring a little wonder to your everyday meals.
          </p>
        </Reveal>
      </section>

      {/* Featured products */}
      <section className="relative overflow-hidden py-24">
        <GrainField count={10} seed={7} className="text-gold" />
        <div className="container-x relative">
          <div className="grid items-end gap-6 lg:grid-cols-[1fr_auto]">
            <Reveal>
              <span className="kicker">Our Products</span>
              <h2 className="h-section">
                Four wheat breads,{" "}
                <em className="font-normal text-gold-600">made fresh</em>
              </h2>
              <p className="mt-4 max-w-xl text-muted">
                Chapathi, Poori, Porotta and Bhatura from our Kattappana
                kitchen. Open a product to see its details, or send us an
                enquiry.
              </p>
            </Reveal>
            <Reveal delay={150}>
              <Link
                to="/products"
                className="group inline-flex items-center gap-2 border-b-2 border-gold pb-1 text-sm font-bold text-navy"
              >
                View all products{" "}
                <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </Reveal>
          </div>
          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4">
            {products == null ? (
              <div className="sm:col-span-2 xl:col-span-4">
                <Loading />
              </div>
            ) : (
              products.map((p, i) => (
                <Reveal key={p.id} delay={i * 110} className="h-full min-w-0">
                  <ProductCard product={p} index={i} />
                </Reveal>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="grain grain-dark relative overflow-hidden bg-navy py-24 text-white">
        <GrainField count={6} seed={11} ears={false} className="text-gold" />
        <div className="container-x relative">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="kicker justify-center text-gold">Our Process</span>
            <h2 className="font-display mt-4 text-4xl font-semibold leading-[1.05] sm:text-5xl">
              From wheat{" "}
              <em className="font-normal text-gold">to your plate</em>
            </h2>
            <p className="mt-4 text-white/70">
              Five simple steps, done with care, so every pack tastes the way it
              should.
            </p>
          </Reveal>
          <ol className="relative mt-16 grid gap-10 md:grid-cols-5 md:gap-6">
            <span
              data-line=""
              className="absolute left-[10%] right-[10%] top-8 hidden h-px bg-gradient-to-r from-gold/0 via-gold/60 to-gold/0 md:block"
              aria-hidden="true"
            />
            {PROCESS.map(({ icon: Icon, title, text }, i) => (
              <Reveal
                as="li"
                key={title}
                delay={i * 120}
                className="relative flex gap-5 md:flex-col md:items-center md:text-center"
              >
                <span className="relative grid h-16 w-16 shrink-0 place-items-center rounded-full border border-gold/50 bg-navy text-gold transition duration-500 hover:bg-gold hover:text-navy">
                  <Icon className="h-6 w-6" />
                  <span className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-gold text-[11px] font-extrabold text-navy">
                    {i + 1}
                  </span>
                </span>
                <div>
                  <h3 className="font-display text-xl font-semibold md:mt-5">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/65">
                    {text}
                  </p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Why WEWO */}
      <section className="py-24">
        <div className="container-x grid gap-14 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal className="lg:sticky lg:top-28 lg:self-start">
            <span className="kicker">Why WEWO</span>
            <h2 className="h-section">
              Quality you can trust,{" "}
              <em className="font-normal text-gold-600">every batch</em>
            </h2>
            <p className="mt-5 max-w-md leading-relaxed text-muted">
              WEWO brings together good raw materials, clean manufacturing and
              great taste, with care for freshness, consistency and customer
              satisfaction.
            </p>
            <Link to="/quality" className="btn-outline mt-8">
              Quality &amp; Production <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>
          <ul className="divide-y divide-line border-y border-line">
            {WHY.map(({ icon: Icon, title, text }, i) => (
              <Reveal
                as="li"
                key={title}
                delay={i * 90}
                className="group grid grid-cols-[auto_1fr_auto] items-start gap-6 py-8"
              >
                <span className="font-display text-4xl font-semibold text-gold/70 transition group-hover:text-gold-600">
                  0{i + 1}
                </span>
                <div>
                  <h3 className="font-display text-2xl font-semibold text-navy">
                    {title}
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
                    {text}
                  </p>
                </div>
                <span className="grid h-12 w-12 place-items-center rounded-full bg-gold-light text-navy transition duration-500 group-hover:rotate-[-8deg] group-hover:bg-navy group-hover:text-gold">
                  <Icon className="h-5 w-5" />
                </span>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Pathways: explore products, or enquire about supply */}
      <section className="pb-24">
        <div className="container-x grid gap-7 lg:grid-cols-2">
          <Reveal className="grain group relative flex flex-col overflow-hidden rounded-[2rem] border border-line bg-cream p-9 sm:p-12">
            <WheatStalk
              className="pointer-events-none absolute -bottom-8 right-6 h-56 w-auto text-gold/30 transition duration-700 group-hover:-rotate-6"
              strokeWidth={1.1}
            />
            <span className="grid h-14 w-14 place-items-center rounded-full bg-white text-navy shadow-sm">
              <HomeIcon className="h-6 w-6" />
            </span>
            <p className="mt-8 text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
              Our range
            </p>
            <h3 className="font-display mt-2 text-4xl font-semibold text-navy">
              For your home
            </h3>
            <p className="mt-4 max-w-sm text-muted">
              See our four wheat breads, their packs and details, and ask us
              where to find them near you.
            </p>
            <Link
              to="/products"
              className="btn-navy relative mt-10 self-start px-6 py-3"
            >
              View Products <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>
          <Reveal
            delay={120}
            className="grain grain-dark group relative flex flex-col overflow-hidden rounded-[2rem] bg-navy p-9 text-white sm:p-12"
          >
            <div
              className="absolute -right-20 -top-20 h-72 w-72 rounded-full border border-gold/25 transition duration-700 group-hover:scale-110"
              aria-hidden="true"
            />
            <div
              className="absolute -right-6 -top-6 h-44 w-44 rounded-full border border-gold/15 transition duration-700 group-hover:scale-125"
              aria-hidden="true"
            />
            <span className="relative grid h-14 w-14 place-items-center rounded-full bg-gold text-navy">
              <Store className="h-6 w-6" />
            </span>
            <p className="mt-8 text-xs font-bold uppercase tracking-[0.2em] text-gold">
              Wholesale
            </p>
            <h3 className="font-display mt-2 text-4xl font-semibold">
              For shops &amp; distributors
            </h3>
            <p className="mt-4 max-w-md text-white/70">
              Shops, hotels, bakeries and canteens can get regular supply across
              Idukki. Send an enquiry and our team will call you.
            </p>
            <div className="relative mt-10 flex flex-wrap gap-3">
              <Link
                to="/contact?topic=wholesale"
                className="btn-gold px-6 py-3"
              >
                Wholesale Enquiry
              </Link>
              <Link
                to="/contact?topic=distributor"
                className="btn border border-white/25 px-6 py-3 text-white hover:border-gold hover:text-gold"
              >
                Become a Distributor
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* About */}
      <section className="grain relative overflow-hidden bg-cream py-24">
        <GrainField count={10} seed={19} className="text-gold-600" />
        <div className="container-x relative grid items-center gap-14 lg:grid-cols-[auto_1fr]">
          <Reveal className="mx-auto hidden lg:block">
            <div data-parallax="-12">
              <SealBadge className="h-56 w-56" />
            </div>
          </Reveal>
          <Reveal delay={100}>
            <span className="kicker">About WEWO</span>
            <blockquote className="font-display mt-6 max-w-3xl text-3xl leading-snug text-navy sm:text-4xl">
              A Kattappana food brand, bringing together good raw materials,
              clean manufacturing and great taste,{" "}
              <em className="text-gold-600">made for Idukki.</em>
            </blockquote>
            <WheatDivider className="mt-10 max-w-md" />
            <div className="mt-10 flex flex-wrap gap-3">
              <Link to="/about" className="btn-navy px-6 py-3">
                Our story
              </Link>
              <Link
                to="/contact"
                className="btn-outline bg-transparent px-6 py-3"
              >
                Get in touch
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Distributor CTA */}
      <section className="py-24">
        <div className="container-x">
          <Reveal className="relative overflow-hidden rounded-[2rem] bg-gold px-8 py-14 text-navy sm:px-16 sm:py-16">
            <GrainField
              count={5}
              seed={23}
              ears={false}
              className="text-navy/60"
            />
            <div className="relative grid items-center gap-8 lg:grid-cols-[1.4fr_auto]">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-navy/70">
                  Partner with WEWO
                </p>
                <h2 className="font-display mt-3 text-4xl font-semibold leading-tight sm:text-5xl">
                  Become a WEWO <em className="font-normal">distributor</em>
                </h2>
                <p className="mt-4 max-w-xl text-navy/75">
                  Grow with a trusted local food brand. Tell us about your
                  business and area, and our team will get in touch.
                </p>
              </div>
              <Link
                to="/contact?topic=distributor"
                className="btn-navy px-8 py-4 text-base"
              >
                Apply now <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Contact strip */}
      {b && (
        <section>
          <div className="container-x grid gap-5 md:grid-cols-3 [&>*]:min-w-0">
            {[
              {
                href: `tel:+91${b.phone.replace(/\D/g, "").slice(-10)}`,
                icon: Phone,
                label: "Call us",
                value: b.phone,
              },
              {
                href: `mailto:${b.email}`,
                icon: Mail,
                label: "Email",
                value: b.email,
              },
              {
                to: "/contact",
                icon: MapPin,
                label: "Visit",
                value: "Kattappana, Idukki",
              },
            ].map(({ href, to, icon: Icon, label, value }, i) => {
              const inner = (
                <>
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gold-light text-navy transition group-hover:bg-navy group-hover:text-gold">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs text-muted">{label}</span>
                    <strong className="block truncate text-navy">
                      {value}
                    </strong>
                  </span>
                  <ArrowUpRight className="ml-auto h-4 w-4 shrink-0 text-muted transition group-hover:text-gold-600" />
                </>
              );
              const cls =
                "group card flex items-center gap-4 p-6 transition hover:border-gold hover:shadow-[0_18px_40px_-28px_rgba(11,40,71,.5)]";
              return (
                <Reveal key={label} delay={i * 90}>
                  {to ? (
                    <Link to={to} className={cls}>
                      {inner}
                    </Link>
                  ) : (
                    <a href={href} className={cls}>
                      {inner}
                    </a>
                  )}
                </Reveal>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}
