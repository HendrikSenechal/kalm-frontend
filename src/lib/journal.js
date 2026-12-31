import { PenLine, Sunrise, Sunset } from 'lucide-react';

// When something was written: in one of the routines, or in between
export const JOURNAL_MOMENTS = {
  morning: { label: 'Morning routine', icon: Sunrise, question: 'What\'s on your mind this morning?' },
  evening: { label: 'Evening routine', icon: Sunset, question: 'What went well, and what was hard?' },
  other: { label: null, icon: PenLine, question: 'What\'s on your mind?' },
};
