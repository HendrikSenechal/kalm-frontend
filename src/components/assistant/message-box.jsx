import { Paperclip, Send, X } from 'lucide-react';
import { IconButton, MicButton } from '../ui.jsx';

/** Where you write, talk or add a file. `ref`: the text field. */
export default function MessageBox({ ref, text, file, busy, canAddFile, onText, onFile, onSend }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSend(text);
      }}
      className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] rounded-3xl border border-line bg-card p-1.5 shadow-sm md:bottom-4"
    >
      {file && (
        <p className="flex items-center gap-1 pl-3 text-sm text-soft">
          <Paperclip className="size-4 shrink-0" />
          <span className="min-w-0 truncate">{file.name}</span>
          <IconButton label="Remove the file" icon={X} onClick={() => onFile(null)} />
        </p>
      )}
      <div className="flex items-end">
        {canAddFile && (
          <label title="Add a photo or file" className="flex size-11 shrink-0 items-center justify-center rounded-full text-soft focus-within:outline-2 focus-within:outline-accent-ink hover:bg-shade hover:text-ink">
            <Paperclip className="size-5" />
            <span className="sr-only">Add a photo or file</span>
            <input
              type="file"
              accept="image/*,application/pdf,text/plain,.md"
              className="sr-only"
              onChange={(e) => {
                onFile(e.target.files[0] ?? null);
                // So the same file can be chosen again
                e.target.value = '';
              }}
            />
          </label>
        )}
        <textarea
          ref={ref}
          aria-label="Your message"
          placeholder="How can I help?"
          rows={1}
          maxLength={10000}
          value={text}
          onChange={(e) => onText(e.target.value)}
          onKeyDown={(e) => {
            // On a phone, Enter is a new line and the button sends
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && window.matchMedia('(pointer: fine)').matches) {
              e.preventDefault();
              onSend(text);
            }
          }}
          className="field-sizing-content max-h-40 min-h-11 min-w-0 grow resize-none bg-transparent px-3 py-2.5 focus:outline-none"
        />
        <MicButton onText={(words) => onText((old) => `${old} ${words}`.trim())} />
        <button type="submit" aria-label="Send" disabled={busy || (!text.trim() && !file)} className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent transition disabled:opacity-40"><Send className="size-5" /></button>
      </div>
    </form>
  );
}
