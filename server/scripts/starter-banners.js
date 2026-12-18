// The home page's starter slides: one per bread, each with its plate photo (client/public/images/plates).
// Edit them afterwards in Admin › Home banners.
const slide = (sortOrder, slug, name, title, highlight, subtitle, imageAlt) => ({
  sortOrder, theme: 'cream',
  eyebrow: 'WEWO · Made in Kattappana',
  title, highlight, subtitle,
  imageUrl: `/images/plates/${slug}.webp`, imageAlt,
  ctaLabel: `View ${name}`, ctaLink: `/products/${slug}`,
  cta2Label: 'Enquire now', cta2Link: `/contact?product=${slug}`,
});

export const STARTER_BANNERS = [
  slide(0, 'chapathi', 'Chapathi', 'Soft Wheat Chapathi', 'Good food. Made convenient.', 'Soft wheat chapathi for everyday meals at home, in canteens and at hotels.', 'A stack of soft chapathi on a white plate'),
  slide(1, 'poori', 'Poori', 'Golden Puffed Poori', 'Breakfast, sorted.', 'Golden wheat poori that puffs up light and soft, ready for breakfast or a quick meal.', 'Puffed poori with chole and salad on a blue plate'),
  slide(2, 'porotta', 'Porotta', 'Kerala-style Porotta', 'Flaky layers, soft inside.', 'Kerala-style layered porotta, flaky outside and soft inside.', 'Layered porotta with two small bowls of curry'),
  slide(3, 'bhatura', 'Bhatura', 'Big, Soft Bhatura', 'Made for chole.', 'Big, soft and puffy bhatura, made for chole and festive meals.', 'Bhatura with a bowl of chole, onion and green chilli'),
];
