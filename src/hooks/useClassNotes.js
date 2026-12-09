// One Firestore doc per drug class: app_config/class_note_<classId>, holding
// { notes: { class: {...sections}, <subclassId>: {...sections} } }.
// Uses app_config (public read, signed-in write) so no new rules are needed.
import { useEffect, useState } from 'react';
import { doc, onSnapshot, setDoc, updateDoc, serverTimestamp, FieldPath, deleteField } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { cleanCitationsDeep } from '../utils/parseAiDrugDetail';

const ref = classId => doc(db, 'app_config', `class_note_${classId}`);

export function useClassNotes(classId) {
  const [notes, setNotes] = useState({});
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!classId) return undefined;
    setLoading(true);
    return onSnapshot(ref(classId), snap => {
      setNotes(snap.exists() ? cleanCitationsDeep(snap.data().notes || {}) : {});
      setLoading(false);
    }, () => setLoading(false));
  }, [classId]);
  return { notes, loading };
}

async function requireSignedIn() {
  await auth.authStateReady();
  if (!auth.currentUser) throw new Error('Not signed in. Please sign in as admin and try again.');
}

export async function saveClassNote(classId, noteKey, sections) {
  await requireSignedIn();
  await setDoc(ref(classId), {
    notes: { [noteKey]: sections },
    updatedAt: serverTimestamp(),
  }, { merge: true });
}

export async function deleteClassNote(classId, noteKey) {
  await requireSignedIn();
  await updateDoc(ref(classId), new FieldPath('notes', noteKey), deleteField());
}
