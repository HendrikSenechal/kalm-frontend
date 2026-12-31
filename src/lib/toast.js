// Tiny cards in the bottom right that go away by themselves: what was saved,
// what went wrong, and notifications while the app is open. Shown by
// components/toasts.jsx, from anywhere: showDone('Saved').

// Longer for what takes more reading
const SECONDS = { done: 3, warning: 6, error: 8, notice: 10 };
const MOST = 4;

let toasts = [];
let nextId = 1;
const listeners = new Set();
const change = (next) => {
  toasts = next;
  listeners.forEach((listener) => listener());
};

/** For useSyncExternalStore: the ones on screen, oldest first. */
export const subscribeToToasts = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const getToasts = () => toasts;

export const closeToast = (id) => change(toasts.filter((toast) => toast.id !== id));

function show(toast) {
  // The same again starts over, instead of a pile of them
  const others = toasts.filter(({ kind, title, text }) => kind !== toast.kind || title !== toast.title || text !== toast.text);
  change([...others, { ...toast, id: nextId++, ms: SECONDS[toast.kind] * 1000 }].slice(-MOST));
}

/** Something worked: "Saved". */
export const showDone = (title) => show({ kind: 'done', title });

/** Something to fill in or change first. */
export const showWarning = (title) => show({ kind: 'warning', title });

/** Something went wrong. */
export const showError = (error) => show({ kind: 'error', title: errorText(error) });

/** A notification; a click opens `path`. */
export const showNotice = ({ title, text, path }) => show({ kind: 'notice', title, text, path });

/** What went wrong, in words. */
export function errorText(error) {
  if (typeof error === 'string') return error;
  if (!error.response && error.request) return 'No connection. Nothing was saved, try again in a moment.';
  const details = Object.values(error.response?.data?.details?.body ?? {}).flat();
  return [error.response?.data?.message ?? error.message, ...details].join('. ');
}
