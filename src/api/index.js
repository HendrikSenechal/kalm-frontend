import axiosRoot from 'axios';
import { readToken } from '../contexts/auth.js';

export const axios = axiosRoot.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { 'Cache-Control': 'no-cache' },
});

// Every request carries the token of the signed-in user
axios.interceptors.request.use((config) => {
  const token = readToken();
  if (token) config.headers['Authorization'] = `Bearer ${token}`;
  return config;
});

const data = (request) => request.then((response) => response.data);

export const get = (url) => data(axios.get(url));
export const post = (url, body) => data(axios.post(url, body));
export const put = (url, body) => data(axios.put(url, body));
export const patch = (url, body) => data(axios.patch(url, body));
export const remove = (url) => data(axios.delete(url));

/** Puts a photo in the place of another. */
export const putPhoto = (url, file) => {
  const form = new FormData();
  form.append('file', file, file.name);
  return data(axios.put(url, form));
};

/** Sends text with a photo or file (either may be left out). */
export const upload = (url, { text, file }) => {
  const form = new FormData();
  form.append('text', text ?? '');
  if (file) form.append('file', file, file.name);
  return data(axios.post(url, form));
};
