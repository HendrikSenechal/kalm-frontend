import FoldCard from '../fold-card.jsx';
import { Button } from '../ui.jsx';
import { useSave } from '../../lib/save.js';

/** One part of the settings, with its own Save button. */
export default function Section({ id, title, onSave, children }) {
  const { save, busy } = useSave();
  return (
    <FoldCard id={id} title={title}>
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          save(onSave, { done: 'Saved' });
        }}
      >
        {children}
        <Button type="submit" small busy={busy} className="self-end">Save</Button>
      </form>
    </FoldCard>
  );
}
