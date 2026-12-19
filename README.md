# WEWO Foods – company website and admin panel

A product showcase website with enquiry forms (no online ordering, prices or customer accounts).
First built from `WEWO_Foods_Ecommerce_Redesign_Plan.md` as a shop; changed to a company website on 8 Dec 2026.
The shop version is kept in `D:\amal\WEB\wewo-shop-backup-2026-12-08.tgz`.

- `client/` – React 19 + Vite + Tailwind CSS v4 (navy #0B2847, gold #D1A950, white)
- `server/` – Node.js + Express 5 + Sequelize + MySQL 8

## First-time setup

1. **Database** – open `server/scripts/create-db-user.sql` in MySQL Workbench as root and run it once.
   It creates the `wewo_foods` database and a `wewo` login (password is in `server/.env`).
2. **Install** – `npm install` in `server/` and in `client/`.
3. **Create tables, first admin, the products and the starter home banners** – in `server/`: `npm run seed`
   Admin email and password are `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `server/.env`. Change the password after first sign-in.
4. **Run** – `npm run dev` in `server/` (API on http://localhost:4100) and in `client/` (website on http://localhost:5174).

Admin panel: http://localhost:5174/admin

## How enquiries work

All enquiries come from the **Contact page** (`/contact`) and land in **Admin › Enquiries** (newest first, filter by type and status).
A switch at the top of the page picks one of three forms:

- **General enquiry** (`/contact`): questions of any kind. "Enquire" buttons on products open it about that product (`/contact?product=<slug>`), saved as a Product enquiry.
- **Wholesale supply** (`/contact?topic=wholesale`): business name, type, town, quantity and breads needed.
- **Become a distributor** (`/contact?topic=distributor`): business name, area covered and details.

There are no separate Wholesale or Distributor pages; the old addresses `/wholesale` and `/become-a-distributor` redirect to these forms.

Each needs a phone number or email. Staff move enquiries from New → In progress → Closed and reply by phone or email.

Sign-in (`/login`) is for staff only. Staff manage enquiries, products, pack options, home banners and the photo gallery (`/gallery`, Admin › Gallery);
admins also manage staff, settings (business details, announcement bar) and the audit log.

When the API starts it upgrades older databases automatically (`server/config/upgrades.js`).
Tables left from the shop version (orders, quotations, payments, ...) stay in the database but are no longer used.

## Security notes

- Login uses an HTTP-only cookie and only staff and admin accounts can sign in; passwords are hashed with bcrypt.
- Sign-in and enquiry forms are rate-limited.
- Product, banner, staff, enquiry-status and settings changes are written to the audit log.

## Still needed from WEWO (plan section 20)

- Original logo file and product photos (Chapathi and Porotta show illustrations until photos are added).
- Pack sizes and weights (each product has one placeholder "Standard pack").
- Ingredients, allergens, storage, shelf life, FSSAI details.
- Working hours (Admin › Settings).
- Final privacy and terms texts (current ones are drafts) and the confirmed business email.

## Production

`npm run build` in `client/`, then run the server with `NODE_ENV=production`; it serves `client/dist` too.
Use HTTPS, a strong `JWT_SECRET`, and SSL to the database if it is not on the same machine.

## Where to buy (added 9 Dec 2026)

`/where-to-buy` shows the shops that sell WEWO on a map (OpenStreetMap via Leaflet). Visitors can share their location to find the nearest shop, search by town, shop or pincode, and open Google Maps directions. Staff manage the list in **Admin › Where to buy**: paste a Google Maps link (or press "Use my location" at the shop) to place the pin.

## Removed on 9 Dec 2026: online orders and customer accounts

The website no longer takes orders or has customer sign-in: no cart, checkout, prices, order tracking or delivery map, and no customer sign-up. Old links (`/cart`, `/track`, `/account`, …) go to Products; `/login` goes to the staff sign-in at **`/admin/login`** (staff only).

The old order tables (`customer_orders`, `customer_order_items`, `customer_order_events`) and any customer user rows are left in the database untouched. A copy of the source with ordering is at `D:\amal\WEB\wewo-with-ordering-backup-2026-12-09.tgz`.

## Search engines and share previews (SEO)
- Page titles and descriptions live in `client/src/seo.json` (one place for both the server and the browser).
- The live website is on Vercel. `npm run build` writes a page file for every address with its own title, description, canonical link, share image (WhatsApp/Facebook) and Google structured data, plus `robots.txt` and `sitemap.xml` (`client/scripts/seoPages.js`). The website's address is `VITE_SITE_URL` in `client/.env.production`.
- Products are read from the live API during the build. **After adding or renaming a product, redeploy on Vercel** so it gets its share preview and sitemap entry. Its page works straight away either way.
- `client/vercel.json` sends addresses without their own file (admin, new products) to `app.html`, and redirects old addresses.
- The API server can also serve the website itself and writes the same tags (`server/services/seo.js`). Set `SITE_URL=https://www.wewofoods.com` in `server/.env` so its copy points Google to the real website.
- Submit `https://www.wewofoods.com/sitemap.xml` in Google Search Console.
- Share image: `client/public/brand/og-image.jpg` (1200×630).
