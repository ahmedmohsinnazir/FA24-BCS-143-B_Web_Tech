# Handoff - Web Tech Lab Final (CSC336)

## 1. Project
- FA24-BCS-143, Ahmed Mohsin Nazir. N=43, P=11 (seed count), S=7 (page size), L=3 (low stock).
- Base: `assignment-4/` (Arsenal Direct: Express + Mongoose API, static pages, JWT customer login, cart, orders). `final/` is a copy converted to EJS. Never edit anything outside `final/`. No Git operations; the student commits.
- The exam paper says to copy `assignment-2/`; the student instructed Assignment 4.
- Scope: Tasks 1-6.

## 2. Progress
Tasks 1-6 are code complete. None of it has run against real Express or MongoDB yet.

## 3. Architecture
- `app.js`: json, static, `/admin` (urlencoded, session, flash, routes/admin), pages, /api routers, /api 404, catch-all, error handler.
- `routes/pages.js`: home (search, paging; PAGE_SIZE=7, LOW_STOCK=3) and product page.
- `routes/admin.js`: login, then `requireAdmin`, then logout and CRUD.
- `lib/shop.js`: query parsing, regex escaping, page clamping.
- `models/`: Product, Counter (numeric ids), User, Order. `views/admin/`, `views/partials/`.
- `tools/admin-setup.js`, `test/unit.js`, `test/smoke.js`.

## 4. Decisions
- ADMIN_PASSWORD holds a bcrypt hash: the paper wants that variable name, the student wants no plaintext.
- Login and logout use `session.regenerate()`, which destroys the old session and still allows a flash message.
- CSRF protection relies on the SameSite=Lax cookie. Sessions exist only under /admin.
- Counter: `$max` to the highest existing id, then atomic `$inc`; unique index is the backstop.
- Forms are validated with `validateSync()`; updates also use runValidators.
- Default sort is newest (createdAt, then id, descending).
- Customer JWT code is untouched. Keep numeric `id` (cart and orders use it).
- Product images are paths typed by the admin; no upload.

## 5. Environment
See README.md (Fedora, zsh). Variables: PORT, MONGO_URI, JWT_SECRET, ADMIN_PASSWORD, SESSION_SECRET.

## 6. Testing
Passed: `node --check`, `npm test` helpers, template rendering with a stand-in renderer (not ejs) including script-tag escaping, Chromium screenshots without Bootstrap or web fonts.
Not run: npm install, server, database queries, sessions, CRUD, JWT, cart, checkout, `npm run smoke` (syntax checked only).

## 7. Next session
1. Follow README setup, run `npm run smoke`, fix failures.
2. Check by hand: add to cart, checkout, delete confirmation, pagination and slider in a browser, session after server restart, 500 page with MongoDB stopped.
3. Student still needs screenshots, the submission PDF and commits.

UI: keep the hidden `.add-eqt.sold-out` button (the title has a negative top margin); style reviews tabs by id. Layout checked at 1280, 900 and 390px with a Bootswatch 5.3 stylesheet standing in for Bootstrap.

Limitations: no login rate limit; checkout does not reduce or check stock.
