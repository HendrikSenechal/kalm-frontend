import { useEffect, useState } from 'react';
import { currentTime } from './dates.js';

/** The time now, 'HH:MM', kept up to date. */
export function useNow() {
  const [time, setTime] = useState(currentTime);
  useEffect(() => {
    const timer = setInterval(() => setTime(currentTime()), 30_000);
    return () => clearInterval(timer);
  }, []);
  return time;
}
