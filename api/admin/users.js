// ── /api/admin/users ──────────────────────────────────────────────────────
// Node.js serverless function (needs firebase-admin, so no `edge` runtime).
// GET  → list every Firebase Auth user (email, name, status, sign-in info)
// POST → { action: 'disable' | 'enable' | 'delete' | 'makeSubadmin' | 'removeSubadmin', uid }
//
// ROLES (admins/{email}.role): 'admin' = full admin, 'subadmin' = every admin
// function EXCEPT (a) disabling/deleting admin or sub-admin accounts and
// (b) creating/removing sub-admins. Both limits are enforced here, server-side.
//
// Every request must carry the calling admin's Firebase ID token as
// `Authorization: Bearer <token>` — verified server-side against the
// `admins` Firestore collection before anything else runs.
//
// CACHING: Firebase Auth listUsers() is subject to a hard quota (~1 req/s).
// We cache the result in the Vercel function's module-level memory for 60s
// so repeated page loads and refreshes don't burn through the quota.
// Cache is busted after any disable/enable/delete action so the list stays
// accurate after mutations.
// ──────────────────────────────────────────────────────────────────────────

// Module-level cache shared across warm function invocations in the same
// Vercel container. Cold starts get a fresh cache automatically.
let _cache = null;       // { users: [...], nextPageToken: null, ts: Date.now() }
const CACHE_TTL_MS = 60_000; // 60 seconds

function isCacheValid() {
  return _cache && (Date.now() - _cache.ts < CACHE_TTL_MS);
}
function bustCache() {
  _cache = null;
}

async function loadRoleMap() {
  const { adminDb } = await import('../_lib/firebaseAdmin.js');
  const snap = await adminDb().collection('admins').get();
  const map = {};
  snap.forEach(d => {
    const role = d.data()?.role;
    if (role === 'admin' || role === 'subadmin') map[d.id.toLowerCase()] = role;
  });
  return map;
}

export default async function handler(req, res) {
  // CORS pre-flight
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') { res.status(204).end(); return; }

  try {
    let firebaseAdmin;
    try {
      firebaseAdmin = await import('../_lib/firebaseAdmin.js');
    } catch (e) {
      res.status(500).json({ error: 'Failed to load the Admin SDK module: ' + (e?.message || String(e)) });
      return;
    }
    const { adminAuth, requireAdmin } = firebaseAdmin;

    let caller;
    try {
      caller = await requireAdmin(req);
    } catch (e) {
      res.status(e.status || 401).json({ error: e.message });
      return;
    }

    // ── GET: list users ────────────────────────────────────────────────────
    if (req.method === 'GET') {
      // Return cached result if still fresh
      // Roles are read fresh every time (cheap) so promotions show instantly;
      // only the expensive Auth user list is cached.
      const roleByEmail = await loadRoleMap();
      const withRoles = (list) => list.map(u => ({ ...u, adminRole: roleByEmail[(u.email || '').toLowerCase()] || null }));

      if (isCacheValid()) {
        res.setHeader('X-Cache', 'HIT');
        res.status(200).json({ users: withRoles(_cache.users), nextPageToken: _cache.nextPageToken, cached: true, callerRole: caller.role });
        return;
      }

      try {
        // Fetch up to 500 users (safer than 1000 for quota headroom)
        const result = await adminAuth().listUsers(500);
        const users = result.users.map(u => ({
          uid:           u.uid,
          email:         u.email || '',
          displayName:   u.displayName || '',
          disabled:      u.disabled,
          emailVerified: u.emailVerified,
          createdAt:     u.metadata.creationTime || null,
          lastSignInAt:  u.metadata.lastSignInTime || null,
          providers:     (u.providerData || []).map(p => p.providerId),
        }));

        // Store in module-level cache
        _cache = { users, nextPageToken: result.pageToken || null, ts: Date.now() };

        res.setHeader('X-Cache', 'MISS');
        res.status(200).json({ users: withRoles(users), nextPageToken: result.pageToken || null, callerRole: caller.role });
      } catch (e) {
        // Surface quota errors with a clear, actionable message instead of
        // the raw gRPC "8 RESOURCE_EXHAUSTED" string
        const msg = e?.message || '';
        const isQuota = msg.includes('RESOURCE_EXHAUSTED') || msg.includes('Quota exceeded') || e?.code === 8;
        if (isQuota) {
          res.status(429).json({
            error: 'Firebase Auth quota exceeded — the user list can only be fetched ~1 time per second. Please wait 60 seconds and try again.',
            retryAfterSeconds: 60,
          });
          return;
        }
        throw e; // re-throw non-quota errors to the outer catch
      }
      return;
    }

    // ── POST: mutate one user ──────────────────────────────────────────────
    if (req.method === 'POST') {
      const { action, uid } = req.body || {};
      if (!uid)    { res.status(400).json({ error: 'Missing uid.' }); return; }
      if (!action) { res.status(400).json({ error: 'Missing action.' }); return; }

      if (uid === caller.uid && (action === 'disable' || action === 'delete')) {
        res.status(400).json({ error: "You can't disable or delete your own admin account from here." });
        return;
      }

      const { adminDb } = firebaseAdmin;
      const isSuper = caller.role === 'admin';

      let target;
      try { target = await adminAuth().getUser(uid); }
      catch { res.status(404).json({ error: 'User not found.' }); return; }
      const targetEmail = target.email || '';
      const targetSnap = targetEmail ? await adminDb().collection('admins').doc(targetEmail).get() : null;
      const targetRole = targetSnap?.exists ? targetSnap.data()?.role : null;
      const targetIsStaff = targetRole === 'admin' || targetRole === 'subadmin';

      // Sub-admins can never disable/delete admin or sub-admin accounts.
      if (!isSuper && targetIsStaff && (action === 'disable' || action === 'delete')) {
        res.status(403).json({ error: "Sub-admins can't disable or delete admin accounts." });
        return;
      }
      // Nobody can disable/delete a full admin through this endpoint except another full admin
      // (own-account case is already blocked above).

      if (action === 'disable')      await adminAuth().updateUser(uid, { disabled: true });
      else if (action === 'enable')  await adminAuth().updateUser(uid, { disabled: false });
      else if (action === 'delete') {
        await adminAuth().deleteUser(uid);
        // Don't leave a dangling sub-admin record behind (full admin docs are left untouched).
        if (targetRole === 'subadmin') await adminDb().collection('admins').doc(targetEmail).delete();
      }
      else if (action === 'makeSubadmin' || action === 'removeSubadmin') {
        // Only full admins may create or remove sub-admins.
        if (!isSuper) { res.status(403).json({ error: "Sub-admins can't create or remove sub-admin accounts." }); return; }
        if (!targetEmail) { res.status(400).json({ error: 'This user has no email on file.' }); return; }
        if (targetRole === 'admin') { res.status(400).json({ error: 'This account is already a full admin.' }); return; }
        if (action === 'makeSubadmin') {
          if (target.disabled) { res.status(400).json({ error: 'Enable this account before making it a sub-admin.' }); return; }
          await adminDb().collection('admins').doc(targetEmail).set({
            email: targetEmail, role: 'subadmin', createdBy: caller.email, createdAt: new Date().toISOString(),
          });
        } else {
          if (targetRole !== 'subadmin') { res.status(400).json({ error: 'This account is not a sub-admin.' }); return; }
          await adminDb().collection('admins').doc(targetEmail).delete();
        }
      }
      else { res.status(400).json({ error: `Unknown action: ${action}` }); return; }

      // Bust the cache so the next GET reflects the mutation
      bustCache();

      res.status(200).json({ ok: true });
      return;
    }

    res.setHeader('Allow', 'GET, POST');
    res.status(405).json({ error: 'Method not allowed' });

  } catch (e) {
    res.status(500).json({
      error: e?.message || 'Unknown server error.',
      stack: e?.stack?.split('\n').slice(0, 3),
    });
  }
}
