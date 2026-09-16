import { useRef, useState } from 'react';
import { adminSettingsApi } from '@/api/admin/settings';
import { normalizeError } from '@/api/client';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/ui/Button';

export function AdminBackupPage() {
  const [isExporting, setIsExporting] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const { push } = useToast();

  const exportBackup = async () => {
    setIsExporting(true);
    try {
      const backup = await adminSettingsApi.exportBackup();
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chateautemps-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      push('Backup exported', 'success');
    } catch (err) {
      push(normalizeError(err).message, 'error');
    } finally {
      setIsExporting(false);
    }
  };

  const restoreBackup = async () => {
    const file = fileRef.current?.files?.[0];
    if (!file) {
      push('Choose a backup file first', 'error');
      return;
    }
    if (!confirm('Restoring will overwrite existing data with the contents of this backup. Continue?')) return;
    setIsRestoring(true);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      await adminSettingsApi.restoreBackup(parsed.data ?? parsed);
      push('Backup restored', 'success');
    } catch (err) {
      push(normalizeError(err).message, 'error');
    } finally {
      setIsRestoring(false);
    }
  };

  return (
    <div className="max-w-xl space-y-10">
      <div>
        <h1 className="font-serif text-3xl">Backup & Restore</h1>
        <p className="mt-2 text-sm text-ink/50">Available to super admins only.</p>
      </div>

      <section className="rounded-sm border border-ink/10 bg-white p-5">
        <p className="mb-2 font-serif text-lg">Export backup</p>
        <p className="mb-4 text-sm text-ink/60">Download a full JSON snapshot of the store's data.</p>
        <Button onClick={exportBackup} isLoading={isExporting}>
          Download backup
        </Button>
      </section>

      <section className="rounded-sm border border-red-200 bg-red-50 p-5">
        <p className="mb-2 font-serif text-lg text-red-800">Restore from backup</p>
        <p className="mb-4 text-sm text-red-700">
          This will overwrite current data. Only proceed if you know what you're doing.
        </p>
        <input ref={fileRef} type="file" accept="application/json" className="mb-4 block text-sm" />
        <Button variant="danger" onClick={restoreBackup} isLoading={isRestoring}>
          Restore backup
        </Button>
      </section>
    </div>
  );
}
