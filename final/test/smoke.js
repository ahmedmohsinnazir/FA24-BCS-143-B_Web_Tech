// End to end check against a running server: ADMIN_PW=yourpassword npm run smoke
// It adds and removes one test product, and leaves one test customer and order behind.
const assert = require('assert');
const base = process.env.BASE_URL || 'http://localhost:3000';
let cookie = '';

async function call(path, { form, json, token, anonymous } = {}) {
  const headers = {};
  if (cookie && !anonymous) headers.cookie = cookie;
  if (token) headers.authorization = 'Bearer ' + token;
  if (json) headers['content-type'] = 'application/json';
  const res = await fetch(base + path, {
    method: form || json ? 'POST' : 'GET',
    redirect: 'manual',
    headers,
    body: form ? new URLSearchParams(form) : json ? JSON.stringify(json) : undefined
  });
  const set = res.headers.getSetCookie()[0];
  if (set && !anonymous) cookie = set.split(';')[0];
  return { status: res.status, location: res.headers.get('location'), setCookie: set, body: await res.text() };
}

const cards = html => (html.match(/class="EQT-card"/g) || []).length;
const passed = name => console.log('PASS ' + name);

async function main() {
  assert.ok(process.env.ADMIN_PW, 'Set ADMIN_PW to your admin password');

  let res = await call('/');
  assert.strictEqual(res.status, 200);
  assert.ok(cards(res.body) > 0 && cards(res.body) <= 7);
  for (const q of ['(', '[', '*']) assert.strictEqual((await call('/?q=' + encodeURIComponent(q))).status, 200);
  assert.ok((await call('/?q=zzzz')).body.includes('No products match your search'));
  for (const page of ['0', '-1', 'abc', '999']) assert.strictEqual((await call('/?page=' + page)).status, 200);
  for (const path of ['/products/abc', '/products/' + '0'.repeat(24), '/nope']) {
    assert.strictEqual((await call(path)).status, 404);
  }
  passed('home, search, pagination fallback and 404 pages');

  res = await call('/admin/products', { anonymous: true });
  assert.strictEqual(res.location, '/admin/login');
  res = await call('/admin/products', { form: { name: 'x' }, anonymous: true });
  assert.strictEqual(res.location, '/admin/login');
  assert.strictEqual((await call('/admin/login', { form: { password: 'wrong-password' } })).status, 401);
  res = await call('/admin/login', { form: { password: process.env.ADMIN_PW } });
  assert.strictEqual(res.location, '/admin/products');
  assert.match(res.setCookie, /HttpOnly/i);
  assert.strictEqual((await call('/admin/products')).status, 200);
  assert.strictEqual((await call('/admin/products')).status, 200);
  passed('admin protection, login and session');

  res = await call('/admin/products', { form: { name: '', price: '-1', category: 'x', stock: '1.5', image: '' } });
  assert.strictEqual(res.status, 422);
  for (const message of ['Name is required', 'Price cannot be below 0', 'Stock must be a whole number']) {
    assert.ok(res.body.includes(message), message);
  }
  const name = 'Smoke <script>alert(1)</script> ' + Date.now();
  const product = { name, price: '12.5', category: 'Mens Tops', stock: '2', image: '/images/homekit.webp', description: 'test' };
  res = await call('/admin/products', { form: product });
  assert.strictEqual(res.location, '/admin/products');
  res = await call('/?q=' + encodeURIComponent(name));
  assert.strictEqual(cards(res.body), 1);
  assert.ok(res.body.includes('Low stock') && !res.body.includes('<script>alert'));
  const id = res.body.match(/href="\/products\/([a-f\d]{24})"/)[1];
  res = await call('/?q=Smoke&category=' + encodeURIComponent('Mens Shirts'));
  assert.ok(!res.body.includes(id));
  passed('validation, create, escaping, search with category');

  res = await call('/admin/products/' + id, { form: { ...product, price: '20', stock: '0' } });
  assert.strictEqual(res.location, '/admin/products');
  res = await call('/products/' + id);
  assert.ok(res.body.includes('£20.00') && res.body.includes('Out of stock'));
  passed('edit and stock update');

  const numericId = JSON.parse((await call('/api/products')).body).find(p => p.name === name).id;
  const email = `smoke${Date.now()}@example.com`;
  const password = 'smoke-test-123';
  assert.strictEqual((await call('/api/auth/register', { json: { name: 'Smoke Test', email, password } })).status, 201);
  const { token } = JSON.parse((await call('/api/auth/login', { json: { email, password } })).body);
  const order = { name: 'Smoke Test', email, phone: '03001234567', address: '1 Test Street, Lahore', items: [{ id: numericId, size: 'M', quantity: 1 }] };
  assert.strictEqual((await call('/api/orders', { json: order, token })).status, 201);
  passed('customer register, JWT login and order');

  await call(`/admin/products/${id}/delete`, { form: {} });
  assert.strictEqual((await call('/products/' + id)).status, 404);
  assert.strictEqual((await call(`/admin/products/${id}/edit`)).status, 404);
  assert.strictEqual((await call('/admin/products/abc/edit')).status, 404);
  await call('/admin/logout', { form: {} });
  assert.strictEqual((await call('/admin/products')).location, '/admin/login');
  passed('delete and logout');
}

main().catch(err => {
  console.error('FAIL ' + err.message);
  process.exit(1);
});
