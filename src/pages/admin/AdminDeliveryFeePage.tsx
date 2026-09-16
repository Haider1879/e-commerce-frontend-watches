import { useEffect, useState } from 'react';
import { adminSettingsApi, type DeliveryFeeRulePayload } from '@/api/admin/settings';
import { normalizeError } from '@/api/client';
import { useToast } from '@/context/ToastContext';
import type { DeliveryFeeRule } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Spinner';

export function AdminDeliveryFeePage() {
  const [rules, setRules] = useState<DeliveryFeeRulePayload[] | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const { push } = useToast();

  const load = () => {
    adminSettingsApi.getDeliveryFeeRules().then((res) =>
      setRules(
        res.data.map((r: DeliveryFeeRule) => ({
          minAmount: Number(r.minAmount),
          maxAmount: Number(r.maxAmount),
          fee: Number(r.fee),
        }))
      )
    );
  };

  useEffect(load, []);

  if (rules === null) return <Spinner className="min-h-[50vh]" />;

  const updateRule = (i: number, key: keyof DeliveryFeeRulePayload, value: number) => {
    setRules(rules.map((r, idx) => (idx === i ? { ...r, [key]: value } : r)));
  };

  const addRule = () => setRules([...rules, { minAmount: 0, maxAmount: 0, fee: 0 }]);
  const removeRule = (i: number) => setRules(rules.filter((_, idx) => idx !== i));

  const save = async () => {
    setIsSaving(true);
    try {
      await adminSettingsApi.saveDeliveryFeeRules(rules);
      push('Delivery fee rules saved', 'success');
      load();
    } catch (err) {
      push(normalizeError(err).message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="mb-2 font-serif text-3xl">Delivery Fee Rules</h1>
      <p className="mb-6 text-sm text-ink/50">
        Order subtotal ranges and the flat delivery fee charged within each range.
      </p>

      <div className="space-y-3">
        {rules.map((r, i) => (
          <div key={i} className="grid grid-cols-[1fr_1fr_1fr_auto] items-end gap-3 rounded-sm border border-ink/10 bg-white p-3">
            <Input label="Min amount" type="number" value={r.minAmount} onChange={(e) => updateRule(i, 'minAmount', Number(e.target.value))} />
            <Input label="Max amount" type="number" value={r.maxAmount} onChange={(e) => updateRule(i, 'maxAmount', Number(e.target.value))} />
            <Input label="Fee" type="number" value={r.fee} onChange={(e) => updateRule(i, 'fee', Number(e.target.value))} />
            <Button variant="ghost" size="sm" onClick={() => removeRule(i)}>
              Remove
            </Button>
          </div>
        ))}
      </div>

      <div className="mt-4 flex gap-3">
        <Button variant="ghost" onClick={addRule}>
          + Add rule
        </Button>
        <Button onClick={save} isLoading={isSaving}>
          Save all rules
        </Button>
      </div>
    </div>
  );
}
