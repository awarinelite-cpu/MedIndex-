// Pulls naira price lines out of text pasted from a Google search.
// Only amounts marked ₦ / NGN / N count, so strengths and pack counts are ignored.
const CUR = '(?:₦|\\bNGN|\\bN(?=\\s?\\d))';
const NUM = '(\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?)';
const PRICE = new RegExp(`${CUR}\\s*${NUM}(?:\\s*(?:-|–|—|to)\\s*(?:${CUR})?\\s*${NUM})?`, 'i');
const toNum = (s) => Number(String(s).replace(/,/g, ''));
const tidy = (s) => s.replace(/^[\s|:,\-–—•·(]+|[\s|:,\-–—•·(]+$/g, '').replace(/\s*\|\s*/g, ' ').replace(/\s+/g, ' ').trim();

export function parsePrices(text) {
  const out = [];
  let lastLabel = '';
  String(text || '').split(/\r?\n/).forEach((raw) => {
    const line = raw.replace(/\[\d+(?:,\s*\d+)*\]/g, '').replace(/[*_#`]/g, '').replace(/^\s*(?:[-•·]|\d+[.)])\s+/, '').trim();
    if (!line) return;
    const m = line.match(PRICE);
    if (!m) { lastLabel = tidy(line).slice(0, 60); return; }
    const amount = toNum(m[1]);
    if (!(amount > 0)) return;
    const max = m[2] ? toNum(m[2]) : 0;
    const before = tidy(line.slice(0, m.index).replace(/\b(price|approximately|approx\.?|about|around|from)\b\s*:?\s*$/i, ''));
    const label = (before || lastLabel).slice(0, 60);
    out.push(max > amount ? { label, amount, max } : { label, amount });
  });
  return out.slice(0, 8);
}

export function googlePriceUrl(name, brands = '') {
  const q = `Current price of ${name} in Nigerian pharmacies in naira (${new Date().getFullYear()})`
    + `${brands ? `, brands: ${brands.slice(0, 200)}` : ''}. `
    + 'Answer with one line per product only, in this format: Brand strength form pack size | ₦price';
  return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
}
