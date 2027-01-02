// src/components/RecentItemSheet.js
// Bottom sheet that opens when a row in "Recently viewed" (or the admin
// Incomplete drugs list, with fromRecent={false}) is long-pressed.
// Drugs and conditions share Open / Favourite / Share / Remove / Clear all;
// drugs add Save to list, Interactions and Dosage; conditions add Treatment;
// admins also get Edit and Delete.
import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { addDoc, collection, doc, serverTimestamp, Timestamp, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { useFavourites, conditionFavKey } from '../hooks/useFavourites';
import { hideRecentItem, clearRecentItems } from '../hooks/useRecentlyViewed';
import { loadUserLists, invalidateUserLists } from '../utils/userListsCache';
import { deleteReviewedDrug } from '../utils/aiDrugSave';
import { removeCondition } from '../hooks/useCustomConditions';
import { getDisplayDrugClass } from '../utils/drugCategory';
import { shareDrugPdf } from '../utils/exportDrugPdf';
import { shareDrugDocx } from '../utils/exportDrugDocx';

export default function RecentItemSheet({ item, onClose, fromRecent = true }) {
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const { isFav, toggle } = useFavourites();
  const [view, setView] = useState('menu');      // menu | lists
  const [lists, setLists] = useState(null);
  const [added, setAdded] = useState({});
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const isDrug = item.kind === 'drug';
  const drug = item.drug;
  const name = isDrug ? drug.generic_name : item.label;
  const sub = isDrug ? getDisplayDrugClass(drug) : `Condition · ${item.systemName}`;
  const path = isDrug ? `/drug/${drug.id}` : `/condition/${item.systemId}/${item.id}`;
  const favType = isDrug ? 'drug' : 'condition';
  const favKey = isDrug ? drug.id : conditionFavKey(item.systemId, item.id);
  const fav = isFav(favType, favKey);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const go = (to) => { onClose(); navigate(to); };

  const doFavourite = async () => {
    await toggle(isDrug
      ? { type: 'drug', refId: drug.id, name, subtitle: sub }
      : { type: 'condition', refId: favKey, systemId: item.systemId, conditionId: item.id, name, subtitle: item.systemName });
    setMsg(fav ? 'Removed from favourites.' : 'Saved to favourites.');
  };

  // Share as a document: PDF or Word. Drugs are built right here; conditions open
  // their page, which already has every section loaded, and share from there.
  const shareAs = async (kind) => {
    if (!isDrug) { go(`${path}?share=${kind}`); return; }
    setBusy(true); setMsg(kind === 'pdf' ? 'Preparing PDF…' : 'Preparing Word file…');
    try {
      const r = await (kind === 'pdf' ? shareDrugPdf(drug) : shareDrugDocx(drug));
      if (r === 'cancelled') { setMsg(''); setBusy(false); return; }
      onClose();
    } catch (e) { setMsg(e?.message || "Couldn't create the file."); setBusy(false); }
  };

  const doRemove = () => { hideRecentItem(item.key, user?.uid); onClose(); };
  const doClear = () => { clearRecentItems(user?.uid); onClose(); };

  const openLists = async () => {
    setView('lists'); setMsg('');
    if (!user?.uid) { setLists([]); return; }
    try { setLists(await loadUserLists(user.uid)); } catch { setLists([]); setMsg("Couldn't load your lists."); }
  };

  const entry = () => ({
    drugId: drug.id, drugName: drug.generic_name, drugClass: drug.drug_class || '', notes: '', addedAt: Timestamp.now(),
  });
  const addToList = async (list) => {
    if (!user?.uid || (list.drugs || []).some(d => d.drugId === drug.id)) { setAdded(p => ({ ...p, [list.id]: true })); return; }
    try {
      invalidateUserLists(user.uid);
      await updateDoc(doc(db, 'users', user.uid, 'lists', list.id), {
        drugs: [...(list.drugs || []), entry()], last_updated: serverTimestamp(),
      });
      setAdded(p => ({ ...p, [list.id]: true }));
    } catch { setMsg("Couldn't add to that list. Check your connection."); }
  };
  const newList = async () => {
    if (!user?.uid) return;
    try {
      invalidateUserLists(user.uid);
      const ref = await addDoc(collection(db, 'users', user.uid, 'lists'), { title: 'New List', createdAt: serverTimestamp(), drugs: [entry()] });
      setAdded(p => ({ ...p, [ref.id]: true }));
      setLists(await loadUserLists(user.uid, { force: true }));
    } catch { setMsg("Couldn't create the list."); }
  };

  const doDelete = async () => {
    const what = isDrug ? `the drug "${name}" from the whole system` : `the condition "${name}"`;
    if (!window.confirm(`Delete ${what}? This cannot be undone.`)) return;
    setBusy(true);
    try {
      if (isDrug) await deleteReviewedDrug({ id: drug.id });
      else await removeCondition(item.systemId, item.id);
      hideRecentItem(item.key, user?.uid);
      onClose();
    } catch (e) { setMsg(e?.message || 'Delete failed.'); setBusy(false); }
  };

  // Plain text rows: no icons, no bubble buttons.
  const Row = ({ label, onClick, danger, active }) => (
    <button type="button" className={`mi-sheet-row mi-no-underline ${danger ? 'is-danger' : ''} ${active ? 'is-on' : ''}`} onClick={onClick} disabled={busy}>
      {label}
    </button>
  );

  return createPortal(
    <div className="mi-sheet-backdrop" onClick={onClose} role="presentation">
      <div className="mi-sheet" role="dialog" aria-modal="true" aria-label={`Options for ${name}`} onClick={e => e.stopPropagation()}>
        <div className="mi-sheet-grip" />
        <div className="mi-sheet-head">
          {view !== 'menu' && (
            <button type="button" className="mi-sheet-x mi-no-underline" onClick={() => setView('menu')} aria-label="Back">‹</button>
          )}
          <div className="mi-sheet-title">
            <b>{view === 'lists' ? 'Save to a list' : view === 'share' ? 'Share as' : name}</b>
            <span>{view === 'lists' ? name : sub}</span>
          </div>
          <button type="button" className="mi-sheet-x mi-no-underline" onClick={onClose} aria-label="Close">✕</button>
        </div>

        {view === 'share' ? (
          <div className="mi-sheet-list">
            <Row label="PDF document" onClick={() => shareAs('pdf')} />
            <Row label="Word document (.docx)" onClick={() => shareAs('word')} />
          </div>
        ) : view === 'menu' ? (
          <div className="mi-sheet-list">
            <Row label="Open" onClick={() => go(path)} />
            {isDrug && <Row label="Check interactions" onClick={() => go(`${path}?tab=interactions`)} />}
            {isDrug && <Row label="View dose" onClick={() => go(`${path}?tab=dosage`)} />}
            {!isDrug && <Row label="View treatment" onClick={() => go(`${path}?go=treatment`)} />}
            <Row label={fav ? 'Remove from favourites' : 'Add to favourites'} onClick={doFavourite} active={fav} />
            {isDrug && <Row label="Save to a list" onClick={openLists} />}
            <Row label="Share as PDF or Word" onClick={() => { setMsg(''); setView('share'); }} />
            {fromRecent && <Row label="Remove from Recently viewed" onClick={doRemove} />}
            {fromRecent && <Row label="Clear all Recently viewed" onClick={doClear} />}
            {isAdmin && (
              <>
                <div className="mi-sheet-sep">Admin</div>
                <Row label={isDrug ? 'Open to edit' : 'Edit condition'} onClick={() => go(isDrug ? path : `${path}?edit=1`)} />
                <Row label={isDrug ? 'Delete drug' : 'Delete condition'} onClick={doDelete} danger />
              </>
            )}
          </div>
        ) : (
          <div className="mi-sheet-list">
            {lists === null && <p className="mi-sheet-note">Loading…</p>}
            {lists && lists.length === 0 && <p className="mi-sheet-note">You have no lists yet.</p>}
            {lists && lists.map(l => {
              const has = added[l.id] || (l.drugs || []).some(d => d.drugId === drug.id);
              return (
                <button key={l.id} type="button" className="mi-sheet-row mi-no-underline" onClick={() => addToList(l)}>
                  {has ? '✓ ' : ''}{l.title}{has ? ' · added' : ''}
                </button>
              );
            })}
            <Row label="New list with this drug" onClick={newList} />
          </div>
        )}
        {msg && <p className="mi-sheet-msg" role="status">{msg}</p>}
      </div>
    </div>,
    document.body
  );
}
