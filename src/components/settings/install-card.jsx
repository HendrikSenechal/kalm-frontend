import { useSyncExternalStore } from 'react';
import { Download } from 'lucide-react';
import FoldCard from '../fold-card.jsx';
import { Button } from '../ui.jsx';
import { canInstall, install, isInstalled, isIos, subscribeToInstall } from '../../lib/pwa.js';

export default function InstallCard() {
  const offered = useSyncExternalStore(subscribeToInstall, canInstall);
  if (isInstalled() || (!offered && !isIos())) return null;
  return (
    <FoldCard title="Put it on your home screen">
      {offered ? <Button small onClick={install}><Download className="size-4" />Install</Button> : <p>In Safari: tap Share, then "Add to Home Screen".</p>}
    </FoldCard>
  );
}
