// src/context/AuthContext.js
import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { isAnyAdminRole } from '../utils/adminRoles';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminRole, setAdminRole] = useState(null); // 'admin' | 'subadmin' | null
  const [loading, setLoading] = useState(true);
  const [, setProfileTick] = useState(0); // bumps after a profile edit so consumers re-read user.displayName / photoURL

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      // Resolve the loading screen the moment auth itself settles — don't
      // make the splash screen wait on a Firestore round-trip (admin lookup)
      // on top of that. Firestore's persistent multi-tab cache can take a
      // while (or occasionally hang) to acquire its lease on first load,
      // especially over a flaky mobile connection, and there's no reason
      // the whole app should sit on a spinner for that: nothing before the
      // admin-only UI needs isAdmin to be known yet.
      setUser(firebaseUser);
      setLoading(false);

      if (firebaseUser) {
        getDoc(doc(db, 'admins', firebaseUser.email))
          .then(snap => {
            const role = snap.exists() ? snap.data()?.role : null;
            setIsAdmin(isAnyAdminRole(role));
            setAdminRole(isAnyAdminRole(role) ? role : null);
          })
          .catch(() => { setIsAdmin(false); setAdminRole(null); });
      } else {
        setIsAdmin(false);
        setAdminRole(null);
      }
    });
    return unsub;
  }, []);

  const login    = (email, password) => signInWithEmailAndPassword(auth, email, password);
  const logout   = () => signOut(auth);
  // Updates the signed-in user's name and/or photo. Pass photoURL: null to remove the photo.
  const updateUserProfile = async (changes) => {
    if (!auth.currentUser) throw new Error('Not signed in.');
    await updateProfile(auth.currentUser, changes);
    setProfileTick(t => t + 1);
  };
  const register = async (email, password, displayName) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (displayName) await updateProfile(cred.user, { displayName });
    return cred.user;
  };

  return (
    <AuthContext.Provider value={{ user, isAdmin, isSuperAdmin: adminRole === 'admin', adminRole, loading, login, logout, register, updateUserProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
