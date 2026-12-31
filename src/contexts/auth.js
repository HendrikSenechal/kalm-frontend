import { createContext, useContext } from 'react';
import { API_CACHE } from '../lib/pwa.js';

export const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

const KEY = 'kalmToken';

export const readToken = () => localStorage.getItem(KEY) ?? sessionStorage.getItem(KEY);

// The offline copy of the data belongs to whoever was signed in
const forgetData = () => window.caches?.delete(API_CACHE);

export function clearToken() {
  localStorage.removeItem(KEY);
  sessionStorage.removeItem(KEY);
  forgetData();
}

/** `remember`: kept after the browser closes. */
export function storeToken(token, remember) {
  clearToken();
  (remember ? localStorage : sessionStorage).setItem(KEY, token);
}

export const isRemembered = () => localStorage.getItem(KEY) !== null;
