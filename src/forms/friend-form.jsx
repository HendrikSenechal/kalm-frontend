import FormSheet from '../components/form-sheet.jsx';
import FriendFields from '../components/friend-fields.jsx';
import { useFriendForm } from '../lib/friend.js';
import { TONES } from '../lib/tones.js';

/** Adding a friend; changing one happens on their own page. */
export default function FriendForm({ onClose }) {
  const form = useFriendForm();
  return (
    <FormSheet tone={TONES.friends} title="Add a friend" onClose={onClose} onSubmit={async () => (await form.submit()) && onClose()} busy={form.busy}>
      <FriendFields form={form} />
    </FormSheet>
  );
}
