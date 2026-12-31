import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

// Speaking instead of typing, with the browser's own speech recognition (the
// browser's maker turns the sound into text; it doesn't go through the app).
const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;

export const speechSupported = Boolean(Recognition);

// It listens for one language at a time and can't tell them apart itself
const LANGUAGES = {
  en: { short: 'EN', name: 'English', code: 'en-GB' },
  nl: { short: 'NL', name: 'Dutch', code: 'nl-BE' },
};
const KEY = 'kalmSpeech';

// One choice for every microphone on the screen, kept on this device
let chosen = localStorage.getItem(KEY) ?? (navigator.language.startsWith('nl') ? 'nl' : 'en');
if (!LANGUAGES[chosen]) chosen = 'en';
const watchers = new Set();
const watch = (watcher) => {
  watchers.add(watcher);
  return () => watchers.delete(watcher);
};

/** `onText` gets each finished sentence. */
export function useSpeech(onText) {
  const [listening, setListening] = useState(false);
  const [error, setError] = useState(null);
  const language = useSyncExternalStore(watch, () => chosen);
  const recognition = useRef(null);
  const callback = useRef(onText);

  useEffect(() => {
    callback.current = onText;
  }, [onText]);

  useEffect(() => () => {
    // Not to start again in another language
    if (recognition.current) recognition.current.onend = null;
    recognition.current?.abort();
  }, []);

  const listen = () => {
    const session = new Recognition();
    const spoken = chosen;
    session.lang = LANGUAGES[spoken].code;
    session.continuous = true;
    session.onresult = (event) => {
      for (let n = event.resultIndex; n < event.results.length; n++) {
        if (event.results[n].isFinal) callback.current(event.results[n][0].transcript.trim());
      }
    };
    session.onerror = ({ error: reason }) => {
      if (reason === 'not-allowed') setError('The microphone is blocked in your browser settings.');
      else if (reason === 'language-not-supported') setError(`Your browser can't listen in ${LANGUAGES[spoken].name}.`);
      else if (!['aborted', 'no-speech'].includes(reason)) setError('Speech did not work just now.');
    };
    session.onend = () => {
      // Switched while listening: on in the other language
      if (session.switched) listen();
      else setListening(false);
    };
    recognition.current = session;
    setError(null);
    setListening(true);
    session.start();
  };

  const toggle = () => {
    if (!listening) {
      listen();
      return;
    }
    recognition.current.switched = false;
    recognition.current.stop();
  };

  const switchLanguage = () => {
    chosen = chosen === 'en' ? 'nl' : 'en';
    localStorage.setItem(KEY, chosen);
    watchers.forEach((watcher) => watcher());
    if (listening) {
      recognition.current.switched = true;
      recognition.current.stop();
    }
  };

  return { listening, error, toggle, language: LANGUAGES[language], switchLanguage };
}
