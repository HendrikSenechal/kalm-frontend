import { useId } from 'react';
import { Trash2 } from 'lucide-react';
import { useConfirm } from '../contexts/confirm.js';
import { Button, IconButton, Sheet } from './ui.jsx';

/** A form in a sheet: Save, and Delete when `onDelete` is there. `summary`: between them. */
export default function FormSheet({ title, onClose, onSubmit, onDelete, deleteMessage, busy, saveLabel = 'Save', tone, summary, children }) {
  const id = useId();
  const confirm = useConfirm();

  return (
    <Sheet
      title={title}
      tone={tone}
      onClose={onClose}
      footer={(
        <div className="flex items-center justify-between gap-3">
          {onDelete ? (
            <IconButton
              label="Delete"
              icon={Trash2}
              disabled={busy}
              onClick={async () => {
                if (await confirm({ message: deleteMessage ?? 'Delete this?', confirmLabel: 'Delete' })) onDelete();
              }}
            />
          ) : (
            <Button variant="ghost" onClick={onClose}>Cancel</Button>
          )}
          {summary && <p className="min-w-0 text-center text-sm">{summary}</p>}
          <Button type="submit" form={id} busy={busy}>{saveLabel}</Button>
        </div>
      )}
    >
      <form
        id={id}
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="flex flex-col gap-5"
      >
        {children}
      </form>
    </Sheet>
  );
}
