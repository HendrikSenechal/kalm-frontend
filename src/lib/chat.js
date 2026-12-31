import { useState } from 'react';
import useSWR, { useSWRConfig } from 'swr';
import * as api from '../api/index.js';
import { useConfirm } from '../contexts/confirm.js';
import { prepareFile } from './image.js';
import { useSave } from './save.js';

/** The conversation with the assistant, and the message you're writing. */
export function useChat() {
  const confirm = useConfirm();
  const { mutate } = useSWRConfig();
  const { data, error } = useSWR('assistant/messages', { revalidateOnFocus: false });
  const { save, busy } = useSave();
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  // What you just sent, shown while the answer is on its way
  const [pending, setPending] = useState(null);

  const send = async (words) => {
    const content = words.trim();
    if (busy || (!content && !file)) return;
    setPending({ id: 'pending', role: 'user', content, data: file ? { attachment: file.name } : {} });
    setText('');
    const answer = await save(async () => api.upload('assistant/messages', { text: content, file: file && (await prepareFile(file)) }), { refresh: false });
    if (answer) {
      setFile(null);
      const actions = answer.items.flatMap(({ data }) => data.actions ?? []);
      // An undo also changes the card of an earlier message
      const revalidate = actions.some(({ state }) => state === 'undone');
      await mutate('assistant/messages', (old) => ({ items: [...(old?.items ?? []), ...answer.items] }), { revalidate });
      // It may have changed anything
      if (actions.length) mutate((key) => key !== 'assistant/messages');
    } else {
      setText(content);
    }
    setPending(null);
  };

  const clear = async () => {
    if (await confirm({ message: 'Delete the whole conversation? Your guide book stays.', confirmLabel: 'Delete' })) save(() => api.remove('assistant/messages'), { done: 'Deleted' });
  };

  return { data, error, pending, text, file, busy, setText, setFile, send, clear };
}
