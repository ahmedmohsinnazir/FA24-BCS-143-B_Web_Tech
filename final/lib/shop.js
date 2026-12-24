// Small pure functions, kept apart so they can be tested without a database

const SORTS = {
  newest: { createdAt: -1, id: -1 },
  price_asc: { price: 1, id: 1 },
  price_desc: { price: -1, id: 1 }
};

// Query strings and form fields can arrive as arrays, so accept only strings
const text = value => (typeof value === 'string' ? value.trim() : '');

// Makes characters such as ( or * match literally inside a regular expression
const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function readSearch(query) {
  const sort = text(query.sort);
  return {
    q: text(query.q).slice(0, 100),
    category: text(query.category),
    sort: Object.hasOwn(SORTS, sort) ? sort : 'newest'
  };
}

function buildFilter({ q, category }) {
  const filter = {};
  if (q) filter.name = { $regex: escapeRegex(q), $options: 'i' };
  if (category) filter.category = category;
  return filter;
}

// Anything that is not a valid page number is moved to a valid one
function pickPage(value, totalPages) {
  const page = Number(value);
  if (!Number.isInteger(page) || page < 1) return 1;
  return Math.min(page, totalPages);
}

module.exports = { SORTS, text, escapeRegex, readSearch, buildFilter, pickPage };
