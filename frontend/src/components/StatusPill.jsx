import { useEffect, useState } from 'react';
import { CloudOff, CloudUpload, Wifi } from 'lucide-react';
import { currentSyncStatus, startBackgroundSync, subscribeSync } from '../utils/offlineSync';

export default function StatusPill() {
  const [status, setStatus] = useState({
    online: navigator.onLine,
    pending: 0,
    label: 'Online / Synced - ወደ Database ተልኳል',
  });

  useEffect(() => {
    startBackgroundSync();
    currentSyncStatus().then(setStatus);
    return subscribeSync(setStatus);
  }, []);

  const Icon = !status.online ? CloudOff : status.pending ? CloudUpload : Wifi;
  const color = !status.online
    ? 'bg-amber-100 text-amber-900 border-amber-300'
    : status.pending
      ? 'bg-sky-100 text-sky-900 border-sky-300'
      : 'bg-emerald-100 text-emerald-900 border-emerald-300';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${color}`}>
      <Icon size={14} />
      {status.label}
    </span>
  );
}
