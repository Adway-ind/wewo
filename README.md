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

Visitors send enquiries from four places; all of them land in **Admin › Enquiries** (newest first, filter by type and status):

| Form | Page | Type |
| --- | --- | --- |
| Product enquiry (pack, quantity, location) | each product page, `/products/<slug>#enquire` | Product |
| Wholesale supply | `/wholesale` | Wholesale |
| Distributor application | `/become-a-distributor` | Distributor |
| General message | `/contact` | Contact |

Each needs a phone number or email. Staff move enquiries from New → In progress → Closed and reply by phone or email.

Sign-in (`/login`) is for staff only. Staff manage enquiries, products, pack options and home banners;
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
