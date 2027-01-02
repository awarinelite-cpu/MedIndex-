// src/utils/applyClassMapping.js
// Applies approved "old class label → official class/subclass" mappings to the drugs.
// Each drug whose drug_class equals an old label gets the official class name, its
// class_id (DCxxx) and, when a subclass was chosen, that subclass. A drug's existing
// subclass is kept unless a new one was chosen (or it only repeated the old class name).
import { writeBatch, doc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../firebase';

/**
 * @param {{label:string, classId:string, className:string, subclass:string}[]} mappings
 * @param {Array} allDrugs
 */
export async function applyClassMappings(mappings, allDrugs) {
  await auth.authStateReady();
  if (!auth.currentUser) throw new Error('Not signed in. Please sign in as admin and try again.');
  const byLabel = new Map(mappings.map(m => [m.label, m]));
  const affected = (allDrugs || []).filter(d => byLabel.has((d.drug_class || '').trim()) || byLabel.has(d.drug_class));

  const CHUNK = 450;
  for (let i = 0; i < affected.length; i += CHUNK) {
    const batch = writeBatch(db);
    affected.slice(i, i + CHUNK).forEach(d => {
      const m = byLabel.get((d.drug_class || '').trim()) || byLabel.get(d.drug_class);
      const update = { drug_class: m.className, class_id: m.classId, last_updated: serverTimestamp() };
      const sub = (d.drug_subclass || '').trim();
      if (m.subclass) update.drug_subclass = m.subclass;
      else if (sub && (sub === (d.drug_class || '').trim() || sub === m.className)) update.drug_subclass = '';
      batch.update(doc(db, 'drugs', d.id), update);
    });
    await batch.commit();
  }
  return { drugsUpdated: affected.length, labelsMapped: mappings.length };
}
