# WEWO Foods website: security report

**Date:** 17 December 2026 · **Branch:** `amal-dev` · **Scope:** the Express API (`server/`), the React site and admin panel (`client/`), configuration, git history and dependencies.

**How it was checked:** I read every server route, the middleware and config, and the client code that renders user or admin content. I then ran live attack-style requests against the local API (port 4100) and audited the dependencies. No secret values appear in this report.

---

## Summary

| # | Finding | Severity | Status |
|---|---------|----------|--------|
| 1 | Real database password is in a public GitHub repository | **High** | Script fixed. **You must still change the MySQL password** |
| 2 | Rate limits can be bypassed by faking the visitor's IP address | **Medium** | ✅ Fixed and tested |
| 3 | Live-server settings not set yet (`NODE_ENV`, `SITE_URL`, `CLIENT_URL`) | **Medium** | Warnings added. Set them on the live server |
| 4 | Sign-in sessions can't be cancelled (7-day tokens) | **Medium** | ✅ Fixed and tested |
| 5 | Sign-in timing reveals which emails are staff accounts | Low | ✅ Fixed and tested |
| 6 | No two-step sign-in for admins | Low | Optional |
| 7 | Word CVs can carry macros | Low | Staff guidance |
| 8 | Deleting a product photo can delete another product's photo file | Low | ✅ Fixed |
| 9 | Banner button links accept `http://` as well as `https://` | Low | ✅ Fixed and tested |
| 10 | Admin seed password still stored in `server/.env` | Low | Warning added. Delete the line yourself |
| 11 | Old online-shop customer data still in the database | Low | Housekeeping |
| 12 | `uuid` advisory inside Sequelize | Low | Not exploitable here |
| 13 | Sign-ins and CV downloads aren't in the audit log | Low | ✅ Fixed and tested |

Everything else checked passed (see **What passed** below).

---

## Findings

### 1. Database password published on GitHub (High)

- **Where:** `server/scripts/create-db-user.sql`, line 4, committed in `c9ee11a` ("Initial commit") and pushed to `origin/main` and `origin/amal-dev`.
- **Exposure:** the repository `github.com/Adway-ind/wewo` is **public**; its API answers without signing in. The password in that file is the same as `DB_PASSWORD` in `server/.env`.
- **Risk:** the MySQL user is `'wewo'@'localhost'`, so it only works from the server machine itself. That limits the damage. But if the database port is ever exposed, a second account is created with the same password, or the password is reused anywhere else, anyone can read or change all data, including job applicants' phone numbers and CVs.
- **Fix:**
  1. Change the MySQL password: `ALTER USER 'wewo'@'localhost' IDENTIFIED BY '<new long random password>';` Then put the new password in `server/.env`.
  2. Replace the password in `create-db-user.sql` with a placeholder such as `CHANGE_ME` and commit.
  3. If this password is used anywhere else, change it there too.
  4. Optional: make the GitHub repository private. Rewriting history doesn't remove copies people already have, so **changing the password is the real fix**.

### 2. Rate limits trust a header anyone can fake (Medium)

- **Where:** `server/server.js:26` uses `app.set('trust proxy', 1)`, so Express takes the visitor's IP from the `X-Forwarded-For` header.
- **Tested:**
  - The sign-in limit (20 tries per 15 minutes) blocked the 21st attempt with **429**.
  - The next attempt with a different made-up `X-Forwarded-For` went straight through (**401**, not blocked).
  - The form limit (10 per 15 minutes) behaves the same way.
- **Risk:** if the API can be reached directly rather than only through a proxy like nginx that overwrites that header:
  - Attackers can guess staff passwords without limit.
  - Bots can flood Enquiries and Careers.
  - Each fake application can upload a 5 MB CV and fill the disk.
- **Fix:**
  - Match `trust proxy` to the real hosting setup. Use `1` only when exactly one proxy sits in front and it **replaces** `X-Forwarded-For`. Otherwise use `'loopback'` or `false`.
  - Add a per-account lock, for example 10 failed sign-ins locks that email for 15 minutes.
  - Consider a CAPTCHA, such as Cloudflare Turnstile, on public forms if spam appears.

### 3. Live-server settings (Medium, before going live)

The current `server/.env` is a development setup. On the live server:

- `NODE_ENV=production`
  - Without this, the sign-in cookie is sent without the `Secure` flag, so it could travel over plain http.
  - The API also won't serve the website.
- `SITE_URL=https://<your domain>`
  - While this is empty, canonical links, share links and the sitemap use whatever `Host` header the request sends.
  - An attacker can then make pages advertise a foreign domain ("Host header poisoning"), especially behind a cache or CDN.
- `CLIENT_URL=https://<your domain>`: CORS only allows this address.
- Serve the site over **https only**. The server already sends HSTS.

### 4. Sessions can't be cancelled (Medium)

- **Where:** `server/middleware/auth.js`. Sign-in issues a 7-day JWT in an http-only cookie.
- **Risk:**
  - "Sign out" only deletes the cookie in that browser. A copied token keeps working until it expires.
  - Changing your password doesn't sign out other devices.
  - Deactivating a staff member **does** cut them off at once, because the user is reloaded and checked on every request. That part works.
- **Fix:**
  - Add a `tokenVersion` number to users and put it in the token.
  - Increase it on password change and "sign out everywhere".
  - Reject tokens with an old version.
  - Consider shortening `JWT_EXPIRES_IN` to `1d` or `2d`.

### 5. Sign-in reveals staff emails by timing (Low)

- **Where:** `server/routes/auth.js:34-35`. For an unknown email the server answers in about 2 ms, because it skips the password check. For a real account it runs bcrypt, which takes about 200 ms.
- **Fix:** always run `bcrypt.compare` against a fixed dummy hash when the email isn't found.

### 6. No two-step sign-in (Low)

Admins can add staff, change settings and download CVs with just an email and password. Consider an authenticator-app code for admin accounts, or at least a strong unique password for each person.

### 7. Word CVs (Low)

- **What's already checked:** CVs must start like a real PDF or Word file (magic-byte check), are stored outside the public folders, and can only be downloaded by signed-in staff.
- **The gap:** `.doc` and `.docx` files can still contain macros, and the `.docx` check only proves the file is a zip.
- **Fix:** ask staff to open Word CVs in preview mode or Google Docs and never "Enable content". Alternatively, accept PDF only.

### 8. Product photo delete (Low, staff only)

- **Where:** `server/routes/adminManage.js:171-180`. The file is deleted whenever the URL starts with `/uploads/products/`, even if it belongs to a different product.
- **Fix:** only delete the file if the URL was actually in this product's `images`.

### 9. Banner links allow http (Low)

- **Where:** `server/routes/banners.js:17`. The check accepts `https?://`, but the error message says `https://`.
- **Fix:** require `https://` so visitors aren't sent to unencrypted pages. `javascript:` and similar links are already blocked.

### 10. Admin seed password in `.env` (Low)

`ADMIN_PASSWORD` is still in `server/.env`. It's only used once, by `npm run seed`. Make sure the admin has changed their password in the admin panel, then delete that line.

### 11. Old customer data (Low, privacy)

The database still holds tables from the old online shop, including customer orders, payments, addresses and quotations. Right now that's about 1 customer account, 1 order and 1 payment. If they're no longer needed, delete those rows (or drop the old tables) so the site doesn't keep personal data it doesn't use.

### 12. Dependency advisory (Low)

- **Client:** `npm audit` finds **0** vulnerabilities.
- **Server:** 2 moderate findings, both the same `uuid` advisory (GHSA-w5hq-g745-h8pq) inside Sequelize. It only affects code that passes a buffer to `uuid`, which Sequelize and this project don't do.
- **Don't** run `npm audit fix --force`: it would downgrade Sequelize to version 3 and break the site. Update Sequelize when a fixed release appears.

### 13. Audit log gaps (Low)

Staff actions on products, enquiries, careers, staff and settings are recorded. Sign-ins, failed sign-ins and CV downloads are not. Recording them would show who looked at applicants' CVs and when.

---

## What passed

All of these were checked in code, and the starred (★) ones were also tested live.

**Sign-in and permissions**
- ★ Every `/api/admin/*` endpoint returns **401** when signed out (dashboard, enquiries, staff, settings, audit, careers, CV download).
- ★ Forged sign-in tokens are rejected: an "alg: none" token and a token signed with the wrong key both get **401**.
- Passwords are hashed with bcrypt (cost 12). The hash is hidden from every query by default.
- The sign-in cookie is `HttpOnly` and `SameSite=Lax`, and `Secure` in production.
- Staff vs admin split: staff management, settings and the audit log are **admin only**. An admin can't demote or disable themselves.
- The JWT secret is 64 characters and has never been in git. `.env` files are git-ignored.

**Attacks from other websites**
- ★ CORS: requests from another site get no `Access-Control-Allow-Origin`, so they are blocked.
- CSRF: the cookie is `SameSite=Lax` and the API only takes JSON or file uploads, so other sites can't make a signed-in admin's browser change things.

**Security headers** (★ seen on live responses)
- A Content-Security-Policy that allows scripts only from the site itself.
- HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN` and `Referrer-Policy: no-referrer`.
- The `X-Powered-By` header is removed.

**Input handling**
- ★ Injection in product addresses: `/api/products/' OR 1=1--` returns **404**. All database access goes through Sequelize with parameters, with no raw SQL built from user input.
- ★ Broken JSON gets a plain "Invalid request". Request bodies over 200 KB get **413**. Server errors never show internal details.
- Every form field has a length limit and is validated (phone, email, pincode, coordinates, numbers).
- Enquiries and applications only save known fields, so extra fields like `status` are ignored.

**Files and uploads**
- ★ CVs are private: `/uploads/cvs/...` returns **404**. Path tricks like `../../.env` and old `payment-proofs` files return **404**.
- Uploads get random file names (no user-chosen names or paths). Only JPEG, PNG and WebP are accepted for photos, and PDF or Word for CVs. There are size limits, and a CV is only accepted with a job application.
- The CV download name is cleaned of characters that could break headers. Deleting an application also deletes its CV.

**Website output**
- No `dangerouslySetInnerHTML` anywhere. Structured data (JSON-LD) is written with `textContent` in the browser and with `<` escaped on the server.
- Page titles and descriptions in server-rendered HTML are escaped.
- Redirects go only to fixed internal pages, so there's no open redirect.
- Banner links can't use `javascript:`.
- YouTube videos load only when tapped, from `youtube-nocookie.com`, which is the only video site allowed to be embedded.

**Privacy and dependencies**
- Nothing sensitive is kept in the browser: the chat history uses sessionStorage, and only the language choice for cooking steps uses localStorage.
- ★ Dependencies: client clean. The server has one advisory that isn't exploitable here (#12).

---

## Fixes applied (17 December 2026)

Each fix was tested on a separate copy of the API with a temporary staff account. The account, the test application and their log entries were deleted afterwards.

**#1 SQL script** (`server/scripts/create-db-user.sql`)
- The password is now `CHANGE_ME`, with a note never to commit the real one.
- The old password is still in git history and on GitHub, so it **must be changed in MySQL**.

**#2 Rate limits** (`server/config/env.js`, `server/server.js`, `.env.example`)
- The IP address now comes from the connection itself, not the `X-Forwarded-For` header.
- New `TRUST_PROXY` setting: leave it empty unless the API sits behind nginx or a similar proxy, then set it to `1`.
- **Tested:** 19 attempts, each with a different faked IP, were blocked once the real IP reached its limit.
- New per-account lock: 10 wrong passwords for one email locks it for 15 minutes from any IP. **Tested:** the 11th attempt was refused with "Too many wrong passwords for this account". A different account was unaffected.

**#3 and #10 Live-server warnings**
- In production the server now prints a warning at start-up if `SITE_URL` or `CLIENT_URL` isn't https, or if `ADMIN_PASSWORD` is still set.

**#4 Sessions** (`server/middleware/auth.js`, `server/routes/auth.js`, `server/routes/adminManage.js`, new `users.token_version` column)
- Each sign-in cookie carries a version number.
- Signing out, changing your password, or an admin changing someone's access or role raises it, which cancels every older cookie on every device.
- The token algorithm is now pinned to HS256.
- **Tested:** signing out on one device signed out the other (401). After a password change the current browser stayed signed in and the other device was signed out.
- **Note:** "Sign out" now signs you out on all your devices.

**#5 Timing** (`server/routes/auth.js`)
- Unknown emails are checked against a dummy password hash.
- **Tested:** a real account and an unknown email both took 0.23 s.

**#8 Photo delete** (`server/routes/adminManage.js`)
- The file is only deleted if it was this product's photo and no other product uses it.

**#9 Banner links** (`server/routes/banners.js`)
- `http://` links are refused. **Tested:** the API answered with the "must start with https://" error.

**#13 Audit log**
- Now records sign-ins, failed sign-ins (with email and IP), account locks, sign-outs, password changes and CV downloads.
- Admin › Audit log labels failed sign-ins "Sign-in attempt".
- **Tested:** a CV download and the application delete both appeared.

**Also:** the upload-too-large error no longer claims "max 5 MB" for gallery photos, which allow 8 MB.

**Not changed (your decision or action needed):**
- #1: change the MySQL password.
- #3: set the production `.env` values.
- #6: two-step sign-in.
- #7: staff guidance on Word CVs.
- #10: delete the `ADMIN_PASSWORD` line.
- #11: delete the old shop data.
- #12: wait for a Sequelize update.

## Suggested order

1. **Today:** change the MySQL password and replace it in `create-db-user.sql` (#1).
2. **Before going live:**
   - Production `.env` values (#3).
   - The `trust proxy` setting that matches the hosting (#2).
   - Remove `ADMIN_PASSWORD` (#10).
3. **Soon:**
   - Session versioning (#4).
   - The constant-time sign-in check (#5).
   - The small fixes #8 and #9.
4. **When convenient:**
   - Clean out the old shop data (#11).
   - Expand the audit log (#13).
   - Two-step sign-in (#6).
