# Arsenal Direct - Web Technologies Lab Final

- Name: Ahmed Mohsin Nazir
- Registration number: FA24-BCS-143
- Personal numbers: **N = 43, P = 11, S = 7, L = 3**

## Features (Tasks 1-6)

1. Express server with EJS views and shared header/footer.
2. Mongoose Product model and seed script (11 products).
3. Products and product pages from MongoDB, with 404 and 500 pages.
4. Search by name, category filter, sort, 7 per page, "Low stock" (below 3) and "Out of stock" labels.
5. Admin login with sessions stored in MongoDB, flash messages and protected routes.
6. Admin add, edit (including stock) and delete, with server-side validation and unique numeric ids.

## Setup on Fedora Linux (zsh)

Needs Node.js 18 or newer, npm, and MongoDB (already installed; do not reinstall).

Run all commands from the `final` folder:

```zsh
cd ~/"ahmedmohsinnazir/University/5th Semester/Web Technologies/Lab/FA24-BCS-143-B_Web_Tech/final"
node -v
systemctl status mongod
sudo systemctl enable --now mongod
mongosh --eval "db.runCommand({ ping: 1 })"
npm install
[[ -f .env ]] || cp .env.example .env
read -rs "ADMIN_PW?New admin password (8+ characters): "; echo
ADMIN_PW="$ADMIN_PW" npm run admin-setup
npm run seed
npm start
```

Open http://localhost:3000 (admin: http://localhost:3000/admin/login). If there is no `mongod` service, start MongoDB the way you installed it.

`npm run seed` deletes all products in the database, including ones added by the admin.

### Environment variables (.env)

| Name | Meaning |
|------|---------|
| PORT | Server port, default 3000 |
| MONGO_URI | For example mongodb://127.0.0.1:27017/arsenal_final |
| JWT_SECRET | Long random string for customer login (set it yourself) |
| ADMIN_PASSWORD | bcrypt **hash** of the admin password (written by admin-setup) |
| SESSION_SECRET | Signs the admin session cookie (written by admin-setup) |

To change the admin password, run the `read` and `admin-setup` lines again and restart the server.

### Dependencies

express, ejs, mongoose, dotenv, express-session, connect-flash, connect-mongo, bcryptjs, jsonwebtoken (installed by `npm install`).

## Tests

- `npm test` - search and pagination helpers, no database needed.
- With the server running, in a second terminal: `ADMIN_PW="$ADMIN_PW" npm run smoke`.

## Routes

| Method | URL | Description |
|--------|-----|-------------|
| GET | /?q=&category=&sort=&page= | Home page with search, filter, sort, pages |
| GET | /products/:id | One product, or a 404 page |
| GET, POST | /admin/login | Admin login form and check |
| POST | /admin/logout | Destroy the admin session |
| GET | /admin | Redirect to the product list |
| GET | /admin/products | Product table |
| GET | /admin/products/new | New product form |
| POST | /admin/products | Create a product |
| GET | /admin/products/:id/edit | Edit form |
| POST | /admin/products/:id | Save changes |
| POST | /admin/products/:id/delete | Delete a product |
| GET | /api/products, /api/products/:id | Product JSON used by the cart |
| POST | /api/auth/register, /api/auth/login | Customer account and JWT login |
| POST | /api/orders | Place an order (token needed) |
| GET | /cart.html, /login.html, /register.html | Customer pages |

## Files

**Created:** lib/shop.js, routes/admin.js, middleware/requireAdmin.js, models/Counter.js, views/admin/login.ejs, views/admin/products.ejs, views/admin/form.ejs, views/partials/messages.ejs, tools/admin-setup.js, test/unit.js, test/smoke.js, app.js, seed.js, routes/pages.js, views/index.ejs, views/product.ejs, views/404.ejs, views/500.ejs, views/partials/header.ejs, views/partials/footer.ejs, README.md, CLAUDE_HANDOFF.md

**Modified:** db.js, models/Product.js, package.json, .env.example, .gitignore, public/style.css, public/products.js, public/cart.js, public/cart-page.js, public/cart.html, public/login.html, public/register.html, public/auth.js, public/checkout.js

**Moved into views:** public/index.html, public/product.html

**Removed from the copy:** server.js (replaced by app.js), setup.js and products.json (replaced by seed.js)

**Copied unchanged:** routes/products.js, routes/auth.js, routes/orders.js, middleware/auth.js, models/User.js, models/Order.js, public/auth.css, public/images/*, package-lock.json (npm install updates it), Assignment4_Ahmed_Mohsin_Nazir_FA24-BCS-143-B.pdf

## AI tools used

Claude
