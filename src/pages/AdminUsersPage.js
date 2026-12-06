import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Users, Search, RefreshCw, ShieldOff, ShieldCheck, Trash2, KeyRound,
  ChevronDown, ChevronRight, ListChecks, History, AlertTriangle, UserPlus, UserMinus,
} from 'lucide-react';
import { sendPasswordResetEmail } from 'firebase/auth';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';
import { apiUrl } from '../config/apiBase';
import { auth, db } from '../firebase';
import { useAuth } from '../context/AuthContext';

// ── API helper — every call attaches the signed-in admin's ID token ───────
async function callUsersApi(method, body) {
  const token = await auth.currentUser.getIdToken();
  const res = await fetch(apiUrl('/api/admin/users'), {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const extra = Array.isArray(data.stack) ? '\n' + data.stack.join('\n') : '';
    throw new Error((data.error || `Request failed (${res.status})`) + extra);
  }
  return data;
}

function fmtDate(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: 'medium', timeStyle: 'short',
    });
  } catch { return iso; }
}


// Friendly initials + a stable colour per person, so the list feels like people, not rows.
function initialsOf(name) {
  const parts = String(name || '?').replace(/@.*/, '').trim().split(/[\s._-]+/).filter(Boolean);
  const a = parts[0]?.[0] || '?';
  const b = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (a + b).toUpperCase();
}
function avatarHue(name) {
  let h = 0;
  for (const ch of String(name || '')) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return h;
}

// ── Per-user activity: saved drug lists + recent searches ─────────────────
function UserActivityPanel({ uid }) {
  const [state, setState] = useState('loading'); // loading | done | error
  const [lists, setLists] = useState([]);
  const [searches, setSearches] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setState('loading');
      try {
        const [listsSnap, searchSnap] = await Promise.all([
          getDocs(query(collection(db, 'users', uid, 'lists'), orderBy('createdAt', 'desc'))),
          getDocs(query(collection(db, 'search_logs'), where('uid', '==', uid))),
        ]);
        if (cancelled) return;
        setLists(listsSnap.docs.map(d => ({ id: d.id, ...d.data() })));
        const searchRows = searchSnap.docs.map(d => ({ id: d.id, ...d.data() }));
        searchRows.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
        setSearches(searchRows.slice(0, 50));
        setState('done');
      } catch (e) {
        if (!cancelled) { setError(e.message || 'Failed to load activity.'); setState('error'); }
      }
    })();
    return () => { cancelled = true; };
  }, [uid]);

  if (state === 'loading') {
    return (
      <div className="p-4 text-sm text-drug-muted flex items-center gap-2">
        <RefreshCw className="w-4 h-4 animate-spin" /> Loading activity…
      </div>
    );
  }
  if (state === 'error') {
    return <div className="p-4 text-sm text-red-600">{error}</div>;
  }

  return (
    <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wide text-drug-muted mb-2 flex items-center gap-1.5">
          <ListChecks className="w-3.5 h-3.5" /> Saved Lists ({lists.length})
        </h4>
        {lists.length === 0 ? (
          <p className="text-sm text-drug-muted italic">No saved lists.</p>
        ) : (
          <ul className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
            {lists.map(l => (
              <li key={l.id} className="text-sm bg-gray-50 rounded-lg px-3 py-2">
                <div className="font-semibold text-drug-text">{l.title || 'Untitled list'}</div>
                <div className="text-xs text-drug-muted">
                  {(l.drugs || []).length} drug(s)
                  {(l.drugs || []).length > 0 && (
                    <> — {l.drugs.slice(0, 3).map(d => d.drugName).filter(Boolean).join(', ')}
                    {l.drugs.length > 3 ? ', …' : ''}</>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h4 className="text-xs font-bold uppercase tracking-wide text-drug-muted mb-2 flex items-center gap-1.5">
          <History className="w-3.5 h-3.5" /> Recent Searches ({searches.length})
        </h4>
        {searches.length === 0 ? (
          <p className="text-sm text-drug-muted italic">No search activity logged yet.</p>
        ) : (
          <ul className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
            {searches.map(s => (
              <li key={s.id} className="text-sm bg-gray-50 rounded-lg px-3 py-2 flex items-center justify-between gap-2">
                <span className="text-drug-text truncate">"{s.query}"</span>
                <span className="text-xs text-drug-muted flex-shrink-0">
                  {s.resultCount != null ? `${s.resultCount} results` : ''}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default function AdminUsersPage() {
  const { isSuperAdmin } = useAuth(); // only full admins can create/remove sub-admins or delete admin accounts
  const [users,      setUsers]      = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState('');
  const [retryAfter, setRetryAfter] = useState(0); // seconds countdown after quota error
  const [search,  setSearch]  = useState('');
  const [statusFilter, setStatusFilter] = useState(''); // '', 'active', 'disabled'
  const [expandedUid, setExpandedUid] = useState(null);
  const [rowBusy, setRowBusy] = useState(null);   // uid currently mid-action
  const [rowMsg,  setRowMsg]  = useState({});     // uid -> { type, text }
  const [confirmDelete, setConfirmDelete] = useState(null); // user object
  const [confirmRole, setConfirmRole] = useState(null);     // { user, make: boolean }

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    setRetryAfter(0);
    try {
      const token = await auth.currentUser.getIdToken();
      const res = await fetch(apiUrl('/api/admin/users'), {
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 429) {
        // Quota error — show countdown
        const secs = data.retryAfterSeconds || 60;
        setRetryAfter(secs);
        setError(data.error || 'Firebase quota exceeded. Please wait and try again.');
        setLoading(false);
        return;
      }
      if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
      setUsers(data.users || []);
    } catch (e) {
      setError(e.message || 'Failed to load users.');
    }
    setLoading(false);
  }, []);

  useEffect(() => { loadUsers(); }, [loadUsers]);

  // Countdown timer for quota retry — auto-reloads when it hits 0
  useEffect(() => {
    if (retryAfter <= 0) return;
    const t = setInterval(() => {
      setRetryAfter(s => {
        if (s <= 1) {
          clearInterval(t);
          // Auto-retry once the wait period is over
          loadUsers();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [retryAfter, loadUsers]);

  const stats = useMemo(() => ({
    total:    users.length,
    active:   users.filter(u => !u.disabled).length,
    disabled: users.filter(u => u.disabled).length,
  }), [users]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter(u => {
      const matchesQ = !q ||
        u.email?.toLowerCase().includes(q) ||
        u.displayName?.toLowerCase().includes(q);
      const matchesStatus =
        !statusFilter ||
        (statusFilter === 'active' && !u.disabled) ||
        (statusFilter === 'disabled' && u.disabled);
      return matchesQ && matchesStatus;
    });
  }, [users, search, statusFilter]);

  function setMsg(uid, type, text) {
    setRowMsg(prev => ({ ...prev, [uid]: { type, text } }));
    setTimeout(() => setRowMsg(prev => {
      const next = { ...prev };
      if (next[uid]?.text === text) delete next[uid];
      return next;
    }), 4500);
  }

  async function handleResetPassword(u) {
    setRowBusy(u.uid);
    try {
      await sendPasswordResetEmail(auth, u.email);
      setMsg(u.uid, 'success', `Reset link sent to ${u.email}`);
    } catch (e) {
      setMsg(u.uid, 'error', e.message || 'Failed to send reset email.');
    }
    setRowBusy(null);
  }

  async function handleToggleDisabled(u) {
    setRowBusy(u.uid);
    try {
      await callUsersApi('POST', { action: u.disabled ? 'enable' : 'disable', uid: u.uid });
      setUsers(prev => prev.map(x => x.uid === u.uid ? { ...x, disabled: !u.disabled } : x));
      setMsg(u.uid, 'success', u.disabled ? 'Account re-enabled.' : 'Account disabled.');
    } catch (e) {
      setMsg(u.uid, 'error', e.message || 'Action failed.');
    }
    setRowBusy(null);
  }

  async function handleSetSubadmin(u, make) {
    setRowBusy(u.uid);
    try {
      await callUsersApi('POST', { action: make ? 'makeSubadmin' : 'removeSubadmin', uid: u.uid });
      setUsers(prev => prev.map(x => x.uid === u.uid ? { ...x, adminRole: make ? 'subadmin' : null } : x));
      setMsg(u.uid, 'success', make ? 'Now a sub-admin.' : 'Sub-admin access removed.');
    } catch (e) {
      setMsg(u.uid, 'error', e.message || 'Action failed.');
    }
    setConfirmRole(null);
    setRowBusy(null);
  }

  async function handleDelete(u) {
    setRowBusy(u.uid);
    try {
      await callUsersApi('POST', { action: 'delete', uid: u.uid });
      setUsers(prev => prev.filter(x => x.uid !== u.uid));
      setConfirmDelete(null);
    } catch (e) {
      setMsg(u.uid, 'error', e.message || 'Delete failed.');
      setConfirmDelete(null);
    }
    setRowBusy(null);
  }

  return (
    <div className="au-root">
      {/* Header */}
      <header className="au-hero">
        <div className="au-hero-text">
          <span className="au-eyebrow"><Users size={15} strokeWidth={2.4} /> Community</span>
          <h1>Users</h1>
          <p>
            {loading
              ? 'Gathering your community…'
              : `${stats.total} ${stats.total === 1 ? 'person is' : 'people are'} learning with MedIndex. Look after their accounts, reset passwords and see how they use the app.`}
          </p>
        </div>
        <button type="button" onClick={loadUsers} disabled={loading} className="au-refresh">
          <RefreshCw size={17} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </header>

      {/* Stats */}
      <div className="au-stats">
        {[
          { label: 'Members',  value: stats.total,    tone: 'blue',  icon: <Users size={22} strokeWidth={2.2} />,       note: 'in total' },
          { label: 'Active',   value: stats.active,   tone: 'green', icon: <ShieldCheck size={22} strokeWidth={2.2} />, note: 'can sign in' },
          { label: 'Disabled', value: stats.disabled, tone: 'rose',  icon: <ShieldOff size={22} strokeWidth={2.2} />,   note: 'paused' },
        ].map(st => (
          <div key={st.label} className={`au-stat is-${st.tone}`}>
            <span className="au-stat-icon">{st.icon}</span>
            <div>
              <p className="au-stat-label">{st.label}</p>
              <p className="au-stat-value">{loading ? '—' : st.value}</p>
              <p className="au-stat-note">{st.note}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Error banner */}
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-red-700 flex-1">
            <p className="font-semibold mb-1">Couldn't load users</p>
            {retryAfter > 0 ? (
              <div>
                <p className="mb-2">Firebase Auth quota exceeded — too many requests in a short time.</p>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-2 bg-red-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-red-500 rounded-full transition-all duration-1000"
                      style={{ width: `${(retryAfter / 60) * 100}%` }}
                    />
                  </div>
                  <span className="font-bold text-red-600 text-xs w-16 text-right">
                    {retryAfter}s — auto-retry
                  </span>
                </div>
              </div>
            ) : (
              <p style={{ whiteSpace: 'pre-wrap' }}>{error}</p>
            )}
          </div>
        </div>
      )}

      {/* Search + filter */}
      <div className="au-tools">
        <div className="au-search">
          <Search size={18} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or email…"
          />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="au-select" aria-label="Filter by status">
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="disabled">Disabled</option>
        </select>
      </div>
      <p className="au-count">{loading ? '' : `Showing ${filtered.length} of ${stats.total}`}</p>

      {/* Table */}
      <div className="au-table-wrap">
        <table className="au-table">
          <thead>
            <tr>
              <th className="au-th-chev"></th>
              <th>User</th>
              <th>Status</th>
              <th className="au-col-created">Joined</th>
              <th>Last seen</th>
              <th className="au-th-actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={6} className="au-empty">
                <RefreshCw size={18} className="animate-spin inline-block mr-2" /> Loading users…
              </td></tr>
            )}
            {!loading && filtered.length === 0 && (
              <tr><td colSpan={6} className="au-empty">No one matches that search.</td></tr>
            )}
            {!loading && filtered.map(u => {
              const isOpen = expandedUid === u.uid;
              const busy = rowBusy === u.uid;
              const msg = rowMsg[u.uid];
              const nm = u.displayName || u.email || '?';
              return (
                <React.Fragment key={u.uid}>
                  <tr className={`au-row ${isOpen ? 'is-open' : ''}`}>
                    <td className="au-td-chev">
                      <button type="button" className="au-ib au-chev" onClick={() => setExpandedUid(isOpen ? null : u.uid)} aria-label={isOpen ? 'Hide activity' : 'Show activity'}>
                        {isOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                      </button>
                    </td>
                    <td>
                      <div className="au-person">
                        <span className="au-avatar" style={{ '--h': avatarHue(nm) }} aria-hidden="true">{initialsOf(nm)}</span>
                        <div className="au-person-text">
                          <div className="au-name">{u.displayName || '(no name)'}</div>
                          <div className="au-email">{u.email}</div>
                          {u.adminRole && (
                            <span className={`au-role ${u.adminRole === 'admin' ? 'is-admin' : 'is-sub'}`}>
                              {u.adminRole === 'admin' ? 'Admin' : 'Sub-admin'}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      {u.disabled ? (
                        <span className="au-pill is-off"><ShieldOff size={14} /> Disabled</span>
                      ) : (
                        <span className="au-pill is-on"><ShieldCheck size={14} /> Active</span>
                      )}
                    </td>
                    <td className="au-col-created au-date">{fmtDate(u.createdAt)}</td>
                    <td className="au-date">{fmtDate(u.lastSignInAt)}</td>
                    <td>
                      <div className="au-actions">
                        <button
                          type="button"
                          onClick={() => handleResetPassword(u)}
                          disabled={busy}
                          title="Send password reset email"
                          aria-label="Send password reset email"
                          className="au-ib is-blue"
                        >
                          <KeyRound size={18} /><span className="au-ib-lbl">Reset password</span>
                        </button>
                        {isSuperAdmin && u.adminRole !== 'admin' && (
                          <button
                            type="button"
                            onClick={() => setConfirmRole({ user: u, make: u.adminRole !== 'subadmin' })}
                            disabled={busy}
                            title={u.adminRole === 'subadmin' ? 'Remove sub-admin access' : 'Make sub-admin'}
                            aria-label={u.adminRole === 'subadmin' ? 'Remove sub-admin access' : 'Make sub-admin'}
                            className={`au-ib ${u.adminRole === 'subadmin' ? 'is-purple' : 'is-blue'}`}
                          >
                            {u.adminRole === 'subadmin' ? <UserMinus size={18} /> : <UserPlus size={18} />}
                            <span className="au-ib-lbl">{u.adminRole === 'subadmin' ? 'Remove sub-admin' : 'Make sub-admin'}</span>
                          </button>
                        )}
                        {(isSuperAdmin || !u.adminRole) && (<>
                        <button
                          type="button"
                          onClick={() => handleToggleDisabled(u)}
                          disabled={busy}
                          title={u.disabled ? 'Re-enable account' : 'Disable account'}
                          aria-label={u.disabled ? 'Re-enable account' : 'Disable account'}
                          className={`au-ib ${u.disabled ? 'is-green' : 'is-amber'}`}
                        >
                          {u.disabled ? <ShieldCheck size={18} /> : <ShieldOff size={18} />}
                          <span className="au-ib-lbl">{u.disabled ? 'Enable' : 'Disable'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(u)}
                          disabled={busy}
                          title="Delete account"
                          aria-label="Delete account"
                          className="au-ib is-red"
                        >
                          <Trash2 size={18} />
                          <span className="au-ib-lbl">Delete</span>
                        </button>
                        </>)}
                      </div>
                      {msg && (
                        <div className={`au-msg ${msg.type === 'error' ? 'is-err' : 'is-ok'}`}>
                          {msg.text}
                        </div>
                      )}
                    </td>
                  </tr>
                  {isOpen && (
                    <tr className="au-detail">
                      <td colSpan={6}><UserActivityPanel uid={u.uid} /></td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Sub-admin confirmation modal */}
      {confirmRole && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full">
            <h3 className="font-bold text-drug-text mb-2 flex items-center gap-2">
              {confirmRole.make ? <UserPlus className="w-5 h-5 text-primary-600" /> : <UserMinus className="w-5 h-5 text-purple-600" />}
              {confirmRole.make ? 'Make sub-admin?' : 'Remove sub-admin?'}
            </h3>
            <p className="text-sm text-drug-muted mb-5">
              {confirmRole.make ? (
                <><strong>{confirmRole.user.email}</strong> will get access to all admin functions, except deleting admin accounts and creating other sub-admins.</>
              ) : (
                <><strong>{confirmRole.user.email}</strong> will lose all admin access and become a regular user.</>
              )}
            </p>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setConfirmRole(null)} className="px-4 py-2 rounded-lg text-sm font-semibold text-drug-muted hover:bg-gray-100">
                Cancel
              </button>
              <button
                onClick={() => handleSetSubadmin(confirmRole.user, confirmRole.make)}
                className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-primary-600 hover:bg-primary-700"
              >
                {confirmRole.make ? 'Make sub-admin' : 'Remove'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full">
            <h3 className="font-bold text-drug-text mb-2 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-500" /> Delete this account?
            </h3>
            <p className="text-sm text-drug-muted mb-5">
              This permanently deletes <strong>{confirmDelete.email}</strong>'s login. This cannot be undone.
            </p>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 rounded-lg text-sm font-semibold text-drug-muted hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(confirmDelete)}
                className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-red-600 hover:bg-red-700 flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" /> Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
