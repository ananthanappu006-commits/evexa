import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  subscribeToAuth, 
  loginWithGoogle, 
  loginWithEmail, 
  registerWithEmail, 
  logoutUser 
} from '../firebase';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToAuth((currentUser) => {
      setUser(currentUser);
      setInitialized(true);
      setLoading(false);
    });

    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, []);

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const u = await loginWithGoogle();
      return u;
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async (email, password) => {
    setLoading(true);
    try {
      const u = await loginWithEmail(email, password);
      return u;
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (email, password, displayName, role) => {
    setLoading(true);
    try {
      const u = await registerWithEmail(email, password, displayName, role);
      return u;
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      await logoutUser();
    } finally {
      setLoading(false);
    }
  };

  const value = {
    user,
    loading,
    loginWithGoogle: handleGoogleLogin,
    loginWithEmail: handleEmailLogin,
    signup: handleSignup,
    logout: handleLogout
  };

  return (
    <AuthContext.Provider value={value}>
      {initialized && children}
    </AuthContext.Provider>
  );
};
