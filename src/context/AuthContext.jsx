// src/context/AuthContext.jsx
/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';
import { auth } from '../config/firebase';

const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Sign up function
  const signup = async (email, password, displayName) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);

    // Update profile with display name
    await updateProfile(userCredential.user, {
      displayName: displayName
    });

    return userCredential.user;
  };

  // Login function
  const login = async (email, password) => {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  };

  // Logout function
  const logout = async () => {
    await signOut(auth);
  };

  // Reset password function
  const resetPassword = async (email) => {
    // Import this function only when needed to reduce initial bundle size
    const { sendPasswordResetEmail } = await import('firebase/auth');
    return sendPasswordResetEmail(auth, email);
  };

  // Update user profile
  const updateEmail = async (newEmail) => {
    // Import this function only when needed to reduce initial bundle size
    const { updateEmail: updateAuthEmail } = await import('firebase/auth');
    return updateAuthEmail(auth.currentUser, newEmail);
  };

  const updatePassword = async (newPassword) => {
    // Import this function only when needed to reduce initial bundle size
    const { updatePassword: updateAuthPassword } = await import('firebase/auth');
    return updateAuthPassword(auth.currentUser, newPassword);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    login,
    signup,
    logout,
    resetPassword,
    updateEmail,
    updatePassword
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};