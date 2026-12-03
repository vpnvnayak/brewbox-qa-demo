// BrewBox: a fictional coffee-subscription shop. DEMO ONLY, not client work.
// Set BREWBOX_BUG=coupon-on-shipping to ship the seeded defect.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 4173;
const BUG = process.env.BREWBOX_BUG || '';

const PRODUCTS = { house: { name: 'House Blend 1kg', price: 24.0 } };
const SHIPPING = 5.0;
const COUPONS = { SAVE10: 0.1 };

function quote({ sku, qty, coupon }) {
  const product = PRODUCTS[sku];
  if (!product || !Number.isInteger(qty) || qty < 1) return { error: 'Invalid order' };
  const subtotal = product.price * qty;
  const rate = COUPONS[(coupon || '').toUpperCase()] || 0;
  // Correct rule: the coupon applies to the subtotal only. Shipping is never discounted.
  let discount = subtotal * rate;
  if (BUG === 'coupon-on-shipping') discount = (subtotal + SHIPPING) * rate; // seeded defect
  const total = Math.round((subtotal + SHIPPING - discount) * 100) / 100;
  return { subtotal, shipping: SHIPPING, discount: Math.round(discount * 100) / 100, total };
}

const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/api/quote') {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      try {
        const out = quote(JSON.parse(body));
        res.writeHead(out.error ? 400 : 200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(out));
      } catch {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Bad request' }));
      }
    });
    return;
  }
  const file = req.url === '/' ? '/index.html' : req.url;
  const full = path.join(__dirname, 'public', path.normalize(file));
  if (!full.startsWith(path.join(__dirname, 'public'))) { res.writeHead(403); return res.end(); }
  fs.readFile(full, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(data);
  });
});

server.listen(PORT, () => console.log(`BrewBox demo on http://localhost:${PORT} (bug="${BUG}")`));
