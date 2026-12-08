// Creates the first admin (from .env) and the starting catalogue: Chapathi, Poori, Porotta and Bhatura.
// Safe to run more than once: existing rows are left alone.
// Pack sizes are left empty: WEWO has not supplied them yet.
import bcrypt from 'bcryptjs';
import { connectDatabase } from '../config/database.js';
import { sequelize, User, Category, Product, ProductVariant, Banner } from '../models/index.js';

await connectDatabase();

const { ADMIN_NAME = 'WEWO Admin', ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (ADMIN_EMAIL && ADMIN_PASSWORD) {
  const existing = await User.findOne({ where: { email: ADMIN_EMAIL.toLowerCase() } });
  if (!existing) {
    await User.create({ name: ADMIN_NAME, email: ADMIN_EMAIL.toLowerCase(), role: 'admin', passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12) });
    console.log(`Admin created: ${ADMIN_EMAIL} (password is ADMIN_PASSWORD in server/.env)`);
  } else console.log('Admin already exists');
}

const [category] = await Category.findOrCreate({ where: { slug: 'wheat-breads' }, defaults: { name: 'Wheat Breads', sortOrder: 1 } });

const products = [
  {
    name: 'Chapathi', slug: 'chapathi', sku: 'WEWO-CHP', sortOrder: 1,
    shortDescription: 'Soft wheat chapathi for everyday meals at home, in canteens and at hotels.',
    description: 'WEWO Chapathi is made from wheat in Kattappana for homes and businesses across Idukki. Full product details (ingredients, pack sizes, storage and shelf life) will be added once confirmed by WEWO.',
  },
  {
    name: 'Porotta', slug: 'porotta', sku: 'WEWO-PRT', sortOrder: 2,
    shortDescription: 'Kerala-style layered porotta, flaky outside and soft inside.',
    description: 'WEWO Porotta brings the classic layered Kerala porotta to your table. Full product details will be added once confirmed by WEWO.',
  },
  {
    name: 'Poori', slug: 'poori', sku: 'WEWO-POR', sortOrder: 3,
    shortDescription: 'Golden wheat poori that puffs up light and soft, ready for breakfast or a quick meal.',
    description: 'WEWO Poori is made from wheat for a light, puffed poori. Full product details will be added once confirmed by WEWO.',
    images: ['https://wewofoods.com/wp-content/uploads/2026/05/Brown-and-Beige-Illustrated-Wheat-Flour-Resealable-Pouch.png'],
  },
  {
    name: 'Bhatura', slug: 'bhatura', sku: 'WEWO-BHT', sortOrder: 4,
    shortDescription: 'Big, soft and puffy bhatura, made for chole and festive meals.',
    description: 'WEWO Bhatura is a soft, puffed fried bread, best served hot with chole. Full product details will be added once confirmed by WEWO.',
  },
];

for (const p of products) {
  const [product, created] = await Product.findOrCreate({
    where: { slug: p.slug },
    defaults: { ...p, images: p.images || [], categoryId: category.id, isFeatured: true, storageType: 'unknown' },
  });
  if (created) {
    // One placeholder pack each. Staff fill in the real pack sizes in Admin → Products.
    await ProductVariant.create({ productId: product.id, name: 'Standard pack', sku: `${p.sku}-STD` });
    console.log(`Product created: ${p.name}`);
  }
}

// Starter home banners, only when there are none. Edit them in Admin → Home banners.
if ((await Banner.count()) === 0) {
  await Banner.bulkCreate([
    {
      sortOrder: 0, theme: 'cream',
      eyebrow: 'Wheat Wonder Foods · Kattappana', title: 'Good food.', highlight: 'Made convenient.',
      subtitle: 'Soft Chapathi, puffed Poori, flaky Porotta and Bhatura, made in Kattappana with good raw materials and clean processing.',
      imageUrl: 'https://wewofoods.com/wp-content/uploads/2026/05/Brown-and-Beige-Illustrated-Wheat-Flour-Resealable-Pouch.png',
      imageAlt: 'Fresh WEWO pooris on a wooden plate',
      ctaLabel: 'View Products', ctaLink: '/products', cta2Label: 'Wholesale Enquiry', cta2Link: '/wholesale',
    },
    {
      sortOrder: 1, theme: 'navy',
      eyebrow: 'Our breads', title: 'Chapathi, Poori,', highlight: 'Porotta & Bhatura.',
      subtitle: 'Four wheat breads from one Kattappana kitchen, made fresh for homes, shops and hotels across Idukki.',
      ctaLabel: 'See all products', ctaLink: '/products', cta2Label: 'Send an enquiry', cta2Link: '/contact',
    },
    {
      sortOrder: 2, theme: 'gold',
      eyebrow: 'For shops & distributors', title: 'Stock your shop', highlight: 'with WEWO.',
      subtitle: 'Regular supply for shops, hotels, bakeries and canteens across Idukki. Tell us what you need.',
      ctaLabel: 'Wholesale enquiry', ctaLink: '/wholesale', cta2Label: 'Become a distributor', cta2Link: '/become-a-distributor',
    },
  ]);
  console.log('Starter banners created');
}

await sequelize.close();
console.log('Seed finished.');
