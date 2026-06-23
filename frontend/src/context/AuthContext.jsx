import { createContext, useContext, useEffect, useState } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import { googleLogin, fetchMe } from '../services/authService.js';

const AuthContext = createContext(null);

/** Hook for consuming auth state anywhere in the tree. */
export const useAuth = () => useContext(AuthContext);

/**
 * Provides authentication state and actions (login/logout) to the app.
 * On mount, if a token exists it validates the session via /auth/me.
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on first load.
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }
    fetchMe()
      .then(setUser)
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setLoading(false));
  }, []);

  /**
   * Google auth-code login. Requests offline access + the Gmail read scope so
   * the backend receives a refresh token in a single consent step.
   */
  const login = useGoogleLogin({
    flow: 'auth-code',
    scope: 'https://www.googleapis.com/auth/gmail.readonly',
    // Forces a refresh_token to be returned on each consent.
    onSuccess: async ({ code }) => {
      const { token, user: u } = await googleLogin(code);
      localStorage.setItem('token', token);
      setUser(u);
    },
    onError: (err) => console.error('Google login failed:', err),
  });

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const value = { user, setUser, loading, login, logout };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
