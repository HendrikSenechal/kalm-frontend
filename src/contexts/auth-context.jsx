import { useCallback, useEffect, useMemo, useState } from 'react';
import useSWR, { useSWRConfig } from 'swr';
import * as api from '../api/index.js';
import { disablePush } from '../lib/push.js';
import { applyMode } from '../lib/theme.js';
import { AuthContext, clearToken, isRemembered, readToken, storeToken } from './auth.js';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(readToken);
  const { mutate } = useSWRConfig();
  const { data: user, error } = useSWR(token ? 'users/me' : null);

  const forget = useCallback(() => {
    clearToken();
    setToken(null);
    // Nothing of the account stays in memory
    mutate(() => true, undefined, { revalidate: false });
  }, [mutate]);

  // Signing out also ends the push notifications on this device
  const logout = useCallback(async () => {
    await disablePush().catch(() => {});
    forget();
  }, [forget]);

  const login = useCallback(async (email, password, remember) => {
    const { token: newToken } = await api.post('sessions', { email, password, remember });
    storeToken(newToken, remember);
    setToken(newToken);
  }, []);

  // A new password gives this device a new token
  const renew = useCallback((newToken) => {
    storeToken(newToken, isRemembered());
    setToken(newToken);
  }, []);

  // A token the backend rejects means signed out
  useEffect(() => {
    if (error?.response?.status === 401) forget();
  }, [error, forget]);

  useEffect(() => {
    if (user) applyMode(user.colorMode);
  }, [user]);

  const value = useMemo(
    () => ({ token, user, error, login, logout, forget, renew }),
    [token, user, error, login, logout, forget, renew],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
