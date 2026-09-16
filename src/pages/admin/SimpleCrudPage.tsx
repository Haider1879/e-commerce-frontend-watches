import { useEffect, useState } from 'react';
import { normalizeError } from '@/api/client';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { DataTable, type Column } from '@/components/ui/DataTable';

export interface FieldDef {
  name: string;
  label: string;
  type?: 'text' | 'number' | 'checkbox' | 'select' | 'textarea';
  options?: { value: string; label: string }[];
  required?: boolean;
  placeholder?: string;
}

interface SimpleCrudPageProps<T extends { id: number }> {
  title: string;
  columns: Column<T>[];
  fields: FieldDef[];
  emptyForm: Record<string, unknown>;
  toForm?: (row: T) => Record<string, unknown>;
  toPayload?: (form: Record<string, unknown>) => Record<string, unknown>;
  api: {
    list: () => Promise<{ data: T[] }>;
    create: (payload: any) => Promise<unknown>;
    update: (id: number, payload: any) => Promise<unknown>;
    remove?: (id: number) => Promise<unknown>;
  };
  extraActions?: (row: T, reload: () => void) => React.ReactNode;
  addLabel?: string;
}

export function SimpleCrudPage<T extends { id: number }>({
  title,
  columns,
  fields,
  emptyForm,
  toForm,
  toPayload,
  api,
  extraActions,
  addLabel = 'Add new',
}: SimpleCrudPageProps<T>) {
  const [rows, setRows] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<T | null>(null);
  const [form, setForm] = useState<Record<string, unknown>>(emptyForm);
  const [isSaving, setIsSaving] = useState(false);
  const { push } = useToast();

  const load = () => {
    setIsLoading(true);
    api
      .list()
      .then((res) => setRows(res.data))
      .finally(() => setIsLoading(false));
  };

  useEffect(load, []); // eslint-disable-line react-hooks/exhaustive-deps

  const openNew = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (row: T) => {
    setEditing(row);
    setForm(toForm ? toForm(row) : (row as unknown as Record<string, unknown>));
    setModalOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    const payload = toPayload ? toPayload(form) : form;
    try {
      if (editing) {
        await api.update(editing.id, payload);
      } else {
        await api.create(payload);
      }
      setModalOpen(false);
      load();
      push('Saved', 'success');
    } catch (err) {
      push(normalizeError(err).message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const remove = async (id: number) => {
    if (!api.remove) return;
    if (!confirm('Are you sure you want to delete this?')) return;
    try {
      await api.remove(id);
      load();
      push('Deleted', 'info');
    } catch (err) {
      push(normalizeError(err).message, 'error');
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-serif text-3xl">{title}</h1>
        <Button onClick={openNew}>{addLabel}</Button>
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        keyExtractor={(r) => r.id}
        isLoading={isLoading}
        actions={(row) => (
          <div className="flex justify-end gap-3 text-xs">
            {extraActions?.(row, load)}
            <button onClick={() => openEdit(row)} className="text-ink/50 hover:text-ink">
              Edit
            </button>
            {api.remove && (
              <button onClick={() => remove(row.id)} className="text-ink/50 hover:text-red-600">
                Delete
              </button>
            )}
          </div>
        )}
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit ${title.slice(0, -1)}` : addLabel}>
        <form onSubmit={submit} className="space-y-3">
          {fields.map((f) => {
            if (f.type === 'checkbox') {
              return (
                <label key={f.name} className="flex items-center gap-2 text-sm text-ink/60">
                  <input
                    type="checkbox"
                    checked={Boolean(form[f.name])}
                    onChange={(e) => setForm({ ...form, [f.name]: e.target.checked })}
                  />
                  {f.label}
                </label>
              );
            }
            if (f.type === 'select') {
              return (
                <Select
                  key={f.name}
                  label={f.label}
                  required={f.required}
                  value={String(form[f.name] ?? '')}
                  onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                >
                  <option value="">Select…</option>
                  {f.options?.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </Select>
              );
            }
            if (f.type === 'textarea') {
              return (
                <div key={f.name} className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium uppercase tracking-wider text-ink/70">{f.label}</label>
                  <textarea
                    required={f.required}
                    rows={4}
                    className="rounded-sm border border-ink/15 px-3.5 py-2.5 text-sm outline-none focus:border-ink"
                    value={String(form[f.name] ?? '')}
                    onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                  />
                </div>
              );
            }
            return (
              <Input
                key={f.name}
                label={f.label}
                type={f.type || 'text'}
                required={f.required}
                placeholder={f.placeholder}
                value={(form[f.name] as string | number | undefined) ?? ''}
                onChange={(e) =>
                  setForm({ ...form, [f.name]: f.type === 'number' ? e.target.value : e.target.value })
                }
              />
            );
          })}
          <Button type="submit" className="w-full" isLoading={isSaving}>
            Save
          </Button>
        </form>
      </Modal>
    </div>
  );
}
