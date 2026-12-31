import { useRouteError } from 'react-router-dom';
import { Button } from './ui.jsx';

/** When a screen breaks, or its file is gone after an update. */
export default function RouteError() {
  const error = useRouteError();
  console.error(error);
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center gap-4 p-10 text-center">
      <p>This screen didn't open. Reloading usually helps.</p>
      <Button onClick={() => window.location.reload()}>Reload</Button>
    </div>
  );
}
