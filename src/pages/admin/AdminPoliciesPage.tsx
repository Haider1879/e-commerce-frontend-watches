import { useEffect, useState } from 'react';
import { adminSettingsApi } from '@/api/admin/settings';
import { normalizeError } from '@/api/client';
import { useToast } from '@/context/ToastContext';
import type { PoliciesMap, PolicyType } from '@/types';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';

const types: { key: PolicyType; label: string }[] = [
  { key: 'shipping', label: 'Shipping policy' },
  { key: 'faq', label: 'FAQ' },
  { key: 'terms', label: 'Terms of service' },
  { key: 'privacy', label: 'Privacy policy' },
];

export function AdminPoliciesPage() {
  const [policies, setPolicies] = useState<PoliciesMap | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const { push } = useToast();

  const load = () => {
    adminSettingsApi.getAllPolicies().then((res) => {
      setPolicies(res.data);
      setDrafts(res.data as unknown as Record<string, string>);
    });
  };

  useEffect(load, []);

  if (policies === null) return <Spinner className="min-h-[50vh]" />;

  const save = async (key: PolicyType) => {
    setSavingKey(key);
    try {
      await adminSettingsApi.upsertPolicy(key, drafts[key] || '');
      push('Policy saved', 'success');
    } catch (err) {
      push(normalizeError(err).message, 'error');
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <div className="max-w-2xl space-y-10">
      <h1 className="font-serif text-3xl">Policies</h1>
      {types.map((t) => (
        <section key={t.key} className="rounded-sm border border-ink/10 bg-white p-5">
          <p className="mb-4 font-serif text-lg">{t.label}</p>
          <Textarea
            rows={8}
            value={drafts[t.key] || ''}
            onChange={(e) => setDrafts({ ...drafts, [t.key]: e.target.value })}
          />
          <Button size="sm" className="mt-3" isLoading={savingKey === t.key} onClick={() => save(t.key)}>
            Save {t.label.toLowerCase()}
          </Button>
        </section>
      ))}
    </div>
  );
}
