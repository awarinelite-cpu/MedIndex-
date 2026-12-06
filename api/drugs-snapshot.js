// ── /api/drugs-snapshot ───────────────────────────────────────────────────
// A CDN-cached copy of the drugs collection, served in pages.
//
// Why: every new device (or cleared browser) used to download the WHOLE drugs
// collection straight from Firestore — one billed read per drug per device —
// which is what burned through the free daily read quota. Now a new device
// loads this cached copy instead (Vercel serves it from its CDN, so Firestore
// is read about once per cache window for everybody), then asks Firestore only
// for the drugs that changed since the copy was made (see deltaCollection.js).
//
// GET /api/drugs-snapshot?limit=100&after=<lastDocId>
//   -> { docs: [{ id, data }], next: <lastDocId|null>, generatedAt: <epoch s> }
// Pages stay under Vercel's 4.5 MB response limit.

import { adminDb } from './_lib/firebaseAdmin.js';

const MAX_BYTES = 3_500_000;

function ser(v) {
  if (v === null || v === undefined) return v;
  if (typeof v !== 'object') return v;
  if (v.constructor?.name === 'Timestamp' && typeof v.seconds === 'number') return { __t: [v.seconds, v.nanoseconds] };
  if (Array.isArray(v)) return v.map(ser);
  if (typeof v.toDate === 'function') return undefined;
  if (v.constructor?.name === 'DocumentReference' || v.constructor?.name === 'GeoPoint') return undefined;
  const out = {};
  for (const k of Object.keys(v)) { const x = ser(v[k]); if (x !== undefined) out[k] = x; }
  return out;
}

export default async function handler(req, res) {
  if (req.method !== 'GET') { res.status(405).json({ error: 'GET only' }); return; }
  try {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 100, 1), 200);
    const after = typeof req.query.after === 'string' ? req.query.after : '';
    const col = adminDb().collection('drugs');
    let q = col.orderBy('last_updated', 'desc');
    if (after) {
      const cursor = await col.doc(after).get();
      if (cursor.exists) q = q.startAfter(cursor);
    }
    const snap = await q.limit(limit).get();

    const docs = [];
    let bytes = 0;
    let cut = false;
    for (const d of snap.docs) {
      const item = { id: d.id, data: ser(d.data()) };
      const size = JSON.stringify(item).length;
      if (docs.length && bytes + size > MAX_BYTES) { cut = true; break; }
      docs.push(item);
      bytes += size;
    }
    const next = docs.length && (cut || snap.docs.length === limit) ? docs[docs.length - 1].id : null;

    res.setHeader('Cache-Control', 'public, s-maxage=21600, stale-while-revalidate=86400');
    res.status(200).json({ docs, next, generatedAt: Math.floor(Date.now() / 1000) });
  } catch (err) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(500).json({ error: String(err.message || err) });
  }
}
