// src/utils/conditionGroupEdit.js
// Admin edits to how a condition's medication list is grouped. The grouping a
// condition page shows for a drug lives at drugs/{id}.condition_groups.{conditionId}
// = { heading, sub, order, hOrder } (the same field the "paste medications"
// tool writes). Changing only that field re-files a drug under another
// heading for THIS condition; the drug's real class and every other condition
// are left alone.
import { doc, writeBatch, FieldPath, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

const BATCH_SIZE = 400;

// items: [{ id, group }]  (group = the item's current condition_groups entry, if any)
// opts.heading  new heading for every item
// opts.hOrder   sort position of that heading among the saved headings
// opts.clearSub true when moving single drugs (their old sub-heading no longer applies)
export async function setConditionHeadings({ conditionId, items, heading, hOrder, clearSub = false }) {
  const name = String(heading || '').trim();
  if (!conditionId || !name) throw new Error('A category name is required.');
  const list = (items || []).filter(it => it && it.id);
  for (let i = 0; i < list.length; i += BATCH_SIZE) {
    const batch = writeBatch(db);
    list.slice(i, i + BATCH_SIZE).forEach(({ id, group }) => {
      const next = { heading: name, hOrder: hOrder || 0 };
      const sub = clearSub ? '' : (group?.sub || '');
      if (sub) next.sub = sub;
      // Moved drugs drop their old position so they sort alphabetically in the new
      // category; merged drugs keep theirs.
      if (!clearSub && Number.isFinite(group?.order)) next.order = group.order;
      batch.update(doc(db, 'drugs', id), new FieldPath('condition_groups', conditionId), next, 'last_updated', serverTimestamp());
    });
    await batch.commit();
  }
  return list.length;
}
