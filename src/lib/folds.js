/** What's folded open or closed on a screen, as you left it: an object under this name. */
export function readFolds(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? {};
  } catch {
    return {};
  }
}

export const saveFolds = (key, folds) => localStorage.setItem(key, JSON.stringify(folds));
