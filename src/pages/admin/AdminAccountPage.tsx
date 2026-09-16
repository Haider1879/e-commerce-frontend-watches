import { useState } from 'react';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { adminSettingsApi } from '@/api/admin/settings';
import { normalizeError } from '@/api/client';
import { useToast } from '@/context/ToastContext';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export function AdminAccountPage() {
  const { admin } = useAdminAuth();
  const { push } = useToast();
  const [form, setForm] = useState({ currentPassword: '', newEmail: '', newPassword: '' });
  const [isLoading, setIsLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await adminSettingsApi.updateAccount({
        currentPassword: form.currentPassword,
        newEmail: form.newEmail || undefined,
        newPassword: form.newPassword || undefined,
      });
      push('Account updated', 'success');
      setForm({ currentPassword: '', newEmail: '', newPassword: '' });
    } catch (err) {
      push(normalizeError(err).message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md">
      <h1 className="font-serif text-3xl">My Account</h1>
      <p className="mt-2 text-sm text-ink/50">
        Signed in as {admin?.name} ({admin?.role})
      </p>

      <form onSubmit={submit} className="mt-8 space-y-4">
        <Input
          label="Current password"
          type="password"
          required
          value={form.currentPassword}
          onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
        />
        <Input
          label="New email (optional)"
          type="email"
          value={form.newEmail}
          onChange={(e) => setForm({ ...form, newEmail: e.target.value })}
        />
        <Input
          label="New password (optional)"
          type="password"
          value={form.newPassword}
          onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
        />
        <Button type="submit" isLoading={isLoading}>
          Save changes
        </Button>
      </form>
    </div>
  );
}
