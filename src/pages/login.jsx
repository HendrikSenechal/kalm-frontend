import { useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/auth.js';
import { useSave } from '../lib/save.js';
import { Button, Switch, TextField } from '../components/ui.jsx';

export default function Login() {
  const { token, login } = useAuth();
  const [params] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const { save, busy } = useSave();

  if (token) {
    // Only a screen of this app, never another site
    const to = params.get('to') ?? '/';
    return <Navigate replace to={/^\/(?![/\\])/.test(to) ? to : '/'} />;
  }

  return (
    <main className="flex min-h-dvh items-center justify-center p-6">
      <form
        className="flex w-full max-w-sm animate-rise flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          save(() => login(email, password, remember), { refresh: false });
        }}
      >
        <div className="flex flex-col items-center gap-3 text-center">
          <img src="/pwa/icon.svg" alt="" className="size-20 rounded-3xl border border-line" />
          <h1 className="text-2xl font-bold">Welcome back</h1>
        </div>
        <TextField label="Email" type="email" autoComplete="username" required value={email} onChange={setEmail} />
        <TextField label="Password" type="password" autoComplete="current-password" required value={password} onChange={setPassword} />
        <Switch label="Stay signed in" checked={remember} onChange={setRemember} />
        <Button type="submit" busy={busy}>Sign in</Button>
      </form>
    </main>
  );
}
