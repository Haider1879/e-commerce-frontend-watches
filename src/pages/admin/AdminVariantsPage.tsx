import { useEffect, useState } from 'react';
import { adminCatalogApi, type VariantPayload } from '@/api/admin/catalog';
import { normalizeError } from '@/api/client';
import { useToast } from '@/context/ToastContext';
import type { Product, ProductVariant } from '@/types';
import { formatMoney } from '@/lib/format';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';

interface FormState {
  productId: string;
  sku: string;
  referenceNumber: string;
  price: string;
  stockQuantity: string;
  lowStockThreshold: string;
  caseSize: string;
  caseMaterial: string;
  dialColor: string;
  imageUrls: string; // comma-separated
  primaryImageUrl: string;
  isActive: boolean;
  movementSpecs: string; // JSON text
  caseSpecs: string;
  strapSpecs: string;
  dialSpecs: string;
}

const emptyForm: FormState = {
  productId: '',
  sku: '',
  referenceNumber: '',
  price: '',
  stockQuantity: '0',
  lowStockThreshold: '5',
  caseSize: '',
  caseMaterial: '',
  dialColor: '',
  imageUrls: '',
  primaryImageUrl: '',
  isActive: true,
  movementSpecs: '{}',
  caseSpecs: '{}',
  strapSpecs: '{}',
  dialSpecs: '{}',
};

const toForm = (v: ProductVariant): FormState => ({
  productId: String(v.productId),
  sku: v.sku,
  referenceNumber: v.referenceNumber || '',
  price: v.price,
  stockQuantity: String(v.stockQuantity),
  lowStockThreshold: String(v.lowStockThreshold),
  caseSize: v.caseSize || '',
  caseMaterial: v.caseMaterial || '',
  dialColor: v.dialColor || '',
  imageUrls: (v.imageUrls || []).join(', '),
  primaryImageUrl: v.primaryImageUrl || '',
  isActive: v.isActive,
  movementSpecs: JSON.stringify(v.movementSpecs || {}, null, 2),
  caseSpecs: JSON.stringify(v.caseSpecs || {}, null, 2),
  strapSpecs: JSON.stringify(v.strapSpecs || {}, null, 2),
  dialSpecs: JSON.stringify(v.dialSpecs || {}, null, 2),
});

function safeParseJson(text: string, push: (m: string, v?: 'error') => void, label: string) {
  try {
    return text.trim() ? JSON.parse(text) : {};
  } catch {
    push(`${label} must be valid JSON — ignoring`, 'error');
    return {};
  }
}

function readImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);
    image.onload = () => {
      const maxDimension = 1000;
      const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(objectUrl);

      let quality = 0.8;
      let result = canvas.toDataURL('image/jpeg', quality);
      while (result.length > 110_000 && quality > 0.35) {
        quality -= 0.1;
        result = canvas.toDataURL('image/jpeg', quality);
      }
      resolve(result);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Could not read ${file.name}`));
    };
    image.src = objectUrl;
  });
}

export function AdminVariantsPage() {
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProductVariant | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [isSaving, setIsSaving] = useState(false);
  const { push } = useToast();

  const load = () => {
    setIsLoading(true);
    Promise.all([adminCatalogApi.listVariants(), adminCatalogApi.listProducts()])
      .then(([v, p]) => {
        setVariants(v.data);
        setProducts(p.data);
      })
      .finally(() => setIsLoading(false));
  };

  useEffect(load, []);

  const openNew = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (v: ProductVariant) => {
    setEditing(v);
    setForm(toForm(v));
    setModalOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    const payload: VariantPayload = {
      productId: Number(form.productId),
      sku: form.sku,
      referenceNumber: form.referenceNumber || undefined,
      price: Number(form.price),
      stockQuantity: Number(form.stockQuantity),
      lowStockThreshold: Number(form.lowStockThreshold),
      caseSize: form.caseSize || undefined,
      caseMaterial: form.caseMaterial || undefined,
      dialColor: form.dialColor || undefined,
      imageUrls: form.imageUrls
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      primaryImageUrl: form.primaryImageUrl || undefined,
      isActive: form.isActive,
      movementSpecs: safeParseJson(form.movementSpecs, push, 'Movement specs'),
      caseSpecs: safeParseJson(form.caseSpecs, push, 'Case specs'),
      strapSpecs: safeParseJson(form.strapSpecs, push, 'Strap specs'),
      dialSpecs: safeParseJson(form.dialSpecs, push, 'Dial specs'),
    };
    try {
      if (editing) {
        await adminCatalogApi.updateVariant(editing.id, payload);
      } else {
        await adminCatalogApi.createVariant(payload);
      }
      setModalOpen(false);
      load();
      push('Variant saved', 'success');
    } catch (err) {
      push(normalizeError(err).message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const remove = async (id: number) => {
    if (!confirm('Delete this variant?')) return;
    try {
      await adminCatalogApi.deleteVariant(id);
      load();
      push('Deleted', 'info');
    } catch (err) {
      push(normalizeError(err).message, 'error');
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-serif text-3xl">Variants</h1>
        <Button onClick={openNew}>Add variant</Button>
      </div>

      <DataTable
        columns={[
          { header: 'SKU', accessor: (r) => r.sku },
          { header: 'Product', accessor: (r) => products.find((p) => p.id === r.productId)?.name || r.productId },
          { header: 'Price', accessor: (r) => formatMoney(r.price, r.currency) },
          { header: 'Stock', accessor: (r) => r.stockQuantity },
          { header: 'Dial', accessor: (r) => r.dialColor || '—' },
          { header: 'Status', accessor: (r) => <Badge value={r.isActive ? 'active' : 'inactive'} /> },
        ]}
        rows={variants}
        keyExtractor={(r) => r.id}
        isLoading={isLoading}
        actions={(row) => (
          <div className="flex justify-end gap-3 text-xs">
            <button onClick={() => openEdit(row)} className="text-ink/50 hover:text-ink">
              Edit
            </button>
            <button onClick={() => remove(row.id)} className="text-ink/50 hover:text-red-600">
              Delete
            </button>
          </div>
        )}
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit variant' : 'Add variant'}>
        <form onSubmit={submit} className="max-h-[70vh] space-y-3 overflow-y-auto pr-1">
          <Select
            label="Product"
            required
            value={form.productId}
            onChange={(e) => setForm({ ...form, productId: e.target.value })}
          >
            <option value="">Select…</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
          <div className="grid grid-cols-2 gap-3">
            <Input label="SKU" required value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
            <Input
              label="Reference number"
              value={form.referenceNumber}
              onChange={(e) => setForm({ ...form, referenceNumber: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Input
              label="Price"
              type="number"
              required
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
            <Input
              label="Stock qty"
              type="number"
              value={form.stockQuantity}
              onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })}
            />
            <Input
              label="Low stock at"
              type="number"
              value={form.lowStockThreshold}
              onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Input label="Case size" value={form.caseSize} onChange={(e) => setForm({ ...form, caseSize: e.target.value })} />
            <Input
              label="Case material"
              value={form.caseMaterial}
              onChange={(e) => setForm({ ...form, caseMaterial: e.target.value })}
            />
            <Input label="Dial color" value={form.dialColor} onChange={(e) => setForm({ ...form, dialColor: e.target.value })} />
          </div>
          <Input
            label="Primary image"
            type="file"
            accept="image/*"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              try {
                setForm({ ...form, primaryImageUrl: await readImageFile(file) });
              } catch (err) {
                push(err instanceof Error ? err.message : 'Could not read image', 'error');
              }
            }}
          />
          <Input
            label="Additional images"
            type="file"
            accept="image/*"
            multiple
            onChange={async (e) => {
              const files = Array.from(e.target.files || []);
              if (!files.length) return;
              try {
                const imageUrls = await Promise.all(files.map(readImageFile));
                setForm({ ...form, imageUrls: imageUrls.join(', ') });
              } catch (err) {
                push(err instanceof Error ? err.message : 'Could not read images', 'error');
              }
            }}
          />
          <label className="flex items-center gap-2 text-sm text-ink/60">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            Active (visible in storefront)
          </label>

          <p className="pt-2 text-xs uppercase tracking-wider text-ink/40">Specifications (JSON)</p>
          {(['movementSpecs', 'caseSpecs', 'strapSpecs', 'dialSpecs'] as const).map((key) => (
            <div key={key} className="flex flex-col gap-1.5">
              <label className="text-xs capitalize text-ink/60">{key.replace('Specs', ' specs')}</label>
              <textarea
                rows={3}
                className="rounded-sm border border-ink/15 px-3 py-2 font-mono text-xs outline-none focus:border-ink"
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              />
            </div>
          ))}

          <Button type="submit" className="w-full" isLoading={isSaving}>
            Save variant
          </Button>
        </form>
      </Modal>
    </div>
  );
}
