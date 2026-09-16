import { useEffect, useState } from 'react';
import { addressesApi, type AddressPayload } from '@/api/addresses';
import { normalizeError } from '@/api/client';
import { useToast } from '@/context/ToastContext';
import type { Address } from '@/types';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';

const emptyForm: AddressPayload = { label: '', street: '', city: '', country: '', postalCode: '', isDefault: false };

export function AddressesPanel({
  selectable,
  selectedId,
  onSelect,
}: {
  selectable?: boolean;
  selectedId?: number;
  onSelect?: (id: number) => void;
}) {
  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);
  const [form, setForm] = useState<AddressPayload>(emptyForm);
  const [isSaving, setIsSaving] = useState(false);
  const { push } = useToast();

  const load = () => {
    addressesApi.list().then((res) => {
      setAddresses(res.data);
      if (selectable && onSelect && res.data.length > 0 && !selectedId) {
        const def = res.data.find((a) => a.isDefault) || res.data[0];
        onSelect(def.id);
      }
    });
  };

  useEffect(load, []); // eslint-disable-line react-hooks/exhaustive-deps

  const openNew = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (addr: Address) => {
    setEditing(addr);
    setForm({
      label: addr.label || '',
      street: addr.street,
      city: addr.city,
      country: addr.country,
      postalCode: addr.postalCode || '',
      isDefault: addr.isDefault,
    });
    setModalOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (editing) {
        await addressesApi.update(editing.id, form);
      } else {
        await addressesApi.create(form);
      }
      setModalOpen(false);
      load();
      push('Address saved', 'success');
    } catch (err) {
      push(normalizeError(err).message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const remove = async (id: number) => {
    try {
      await addressesApi.remove(id);
      load();
      push('Address removed', 'info');
    } catch (err) {
      push(normalizeError(err).message, 'error');
    }
  };

  if (addresses === null) return <Spinner />;

  return (
    <div>
      <div className="space-y-3">
        {addresses.map((addr) => (
          <div
            key={addr.id}
            onClick={() => selectable && onSelect?.(addr.id)}
            className={`rounded-sm border p-4 text-sm ${
              selectable ? 'cursor-pointer' : ''
            } ${selectable && selectedId === addr.id ? 'border-ink bg-ink/[0.03]' : 'border-ink/10'}`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-medium">
                  {addr.label || 'Address'} {addr.isDefault && <span className="text-xs text-gold">(default)</span>}
                </p>
                <p className="text-ink/60">
                  {addr.street}, {addr.city}, {addr.country} {addr.postalCode}
                </p>
              </div>
              {!selectable && (
                <div className="flex gap-3 text-xs text-ink/40">
                  <button onClick={() => openEdit(addr)} className="hover:text-ink">
                    Edit
                  </button>
                  <button onClick={() => remove(addr.id)} className="hover:text-red-600">
                    Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
        {addresses.length === 0 && <p className="text-sm text-ink/50">No saved addresses yet.</p>}
      </div>

      <Button variant="ghost" size="sm" className="mt-4" onClick={openNew}>
        + Add address
      </Button>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit address' : 'New address'}>
        <form onSubmit={submit} className="space-y-3">
          <Input label="Label" placeholder="Home, Office" value={form.label || ''} onChange={(e) => setForm({ ...form, label: e.target.value })} />
          <Input label="Street" required value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="City" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            <Input label="Postal code" value={form.postalCode || ''} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} />
          </div>
          <Input label="Country" required value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
          <label className="flex items-center gap-2 text-sm text-ink/60">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
            />
            Set as default
          </label>
          <Button type="submit" className="w-full" isLoading={isSaving}>
            Save address
          </Button>
        </form>
      </Modal>
    </div>
  );
}
