import { useCallback, useState } from 'react';
import { useSWRConfig } from 'swr';
import { showDone, showError } from './toast.js';

/**
 * Saving something: `save(() => api.post(...))` runs it, refreshes every
 * screen's data (nearly everything shows up in several places) and gives the
 * answer back; undefined when it failed, which it says itself in a small card
 * (lib/toast.js). `done`: what to say there when it worked, like 'Saved'.
 */
export function useSave() {
  const { mutate } = useSWRConfig();
  const [busy, setBusy] = useState(false);

  const save = useCallback(
    async (run, { refresh = true, done } = {}) => {
      setBusy(true);
      try {
        const result = await run();
        if (done) showDone(done);
        if (refresh) await mutate(() => true);
        // An answer without content is '', and still a success
        return result || true;
      } catch (err) {
        showError(err);
        return undefined;
      } finally {
        setBusy(false);
      }
    },
    [mutate],
  );

  return { save, busy };
}

/** A form's values, and a setter per field: `set('name')(value)`. */
export function useForm(initial) {
  const [values, setValues] = useState(initial);
  const set = (field) => (value) => setValues((old) => ({ ...old, [field]: value }));
  return [values, set, setValues];
}

/** '' as null, '12' as 12. */
export const toNumber = (value) => (value === '' || value === null || value === undefined ? null : Number(String(value).replace(',', '.')));
