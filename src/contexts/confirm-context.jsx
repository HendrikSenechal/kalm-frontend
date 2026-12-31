import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '../components/ui.jsx';
import { ConfirmContext } from './confirm.js';

function ConfirmDialog({ message, confirmLabel, onAnswer }) {
  const ref = useRef(null);

  useEffect(() => {
    ref.current.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      role="alertdialog"
      aria-labelledby="confirm-message"
      onCancel={(e) => {
        e.preventDefault();
        onAnswer(false);
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-sm animate-rise rounded-card bg-card p-6 text-ink shadow-xl backdrop:bg-black/40"
    >
      <p id="confirm-message" className="mb-6 text-lg">{message}</p>
      <div className="flex justify-end gap-3">
        <Button variant="ghost" autoFocus onClick={() => onAnswer(false)}>Cancel</Button>
        <Button onClick={() => onAnswer(true)}>{confirmLabel}</Button>
      </div>
    </dialog>
  );
}

export function ConfirmProvider({ children }) {
  const [question, setQuestion] = useState(null);

  const confirm = useCallback(
    (asked) => new Promise((resolve) => setQuestion({ ...asked, resolve })),
    [],
  );

  const answer = (yes) => {
    question.resolve(yes);
    setQuestion(null);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {question && <ConfirmDialog message={question.message} confirmLabel={question.confirmLabel} onAnswer={answer} />}
    </ConfirmContext.Provider>
  );
}
