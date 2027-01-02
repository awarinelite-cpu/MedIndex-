// src/utils/applyCategoryMapping.js
// Writes therapeutic categories (many-to-many) onto drugs by their official class.
// mappings: [{classId, categories:[{id,name}]}]. Categories are ADDED to whatever a
// drug already has (nothing is removed), so earlier manual choices survive.
import { writeBatch, doc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../firebase';

export async function applyCategoryMappings(mappings, allDrugs) {
  await auth.authStateReady();
  if (!auth.currentUser) throw new Error('Not signed in. Please sign in as admin and try again.');
  const byClass = new Map(mappings.map(m => [m.classId, m.categories]));
  const jobs = [];
  (allDrugs || []).forEach(d => {
    const cats = byClass.get(d.class_id);
    if (!cats || !cats.length) return;
    const ids = new Set(d.therapeutic_category_ids || []);
    cats.forEach(c => ids.add(c.id));
    const have = d.therapeutic_category_ids || [];
    if (ids.size === have.length) return; // nothing new
    const all = new Map();
    (d.therapeutic_categories || []).forEach(n => all.set(n, true));
    cats.forEach(c => all.set(c.name, true));
    jobs.push({ id: d.id, therapeutic_category_ids: [...ids], therapeutic_categories: [...all.keys()] });
  });
  const CHUNK = 450;
  for (let i = 0; i < jobs.length; i += CHUNK) {
    const batch = writeBatch(db);
    jobs.slice(i, i + CHUNK).forEach(j => {
      const { id, ...f } = j;
      batch.update(doc(db, 'drugs', id), { ...f, last_updated: serverTimestamp() });
    });
    await batch.commit();
  }
  return { drugsUpdated: jobs.length, classesMapped: mappings.length };
}
