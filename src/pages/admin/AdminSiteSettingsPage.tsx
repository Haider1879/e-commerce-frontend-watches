import { useEffect, useState } from 'react';
import { adminSettingsApi } from '@/api/admin/settings';
import { normalizeError } from '@/api/client';
import { useToast } from '@/context/ToastContext';
import type { SiteSettingsMap } from '@/types';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';

export function AdminSiteSettingsPage() {
  const [settings, setSettings] = useState<SiteSettingsMap | null>(null);
  const [isSaving, setIsSaving] = useState<string | null>(null);
  const { push } = useToast();

  const load = () => {
    adminSettingsApi.getAllSettings().then((res) => setSettings(res.data));
  };

  useEffect(load, []);

  if (settings === null) return <Spinner className="min-h-[50vh]" />;

  const save = async (key: string, value: Record<string, unknown>) => {
    setIsSaving(key);
    try {
      await adminSettingsApi.upsertSetting(key, value);
      push('Saved', 'success');
      load();
    } catch (err) {
      push(normalizeError(err).message, 'error');
    } finally {
      setIsSaving(null);
    }
  };

  const about = settings.about || { content: '' };
  const contact = settings.contact || { email: '', phone: '', address: '', copyrightNotice: '' };
  const social = settings.social_links || {};
  const visibility = settings.section_visibility || {};
  const receipt = settings.receipt || {};

  return (
    <div className="max-w-2xl space-y-10">
      <h1 className="font-serif text-3xl">Site Settings</h1>

      <section className="rounded-sm border border-ink/10 bg-white p-5">
        <p className="mb-4 font-serif text-lg">About</p>
        <AboutForm initial={about.content} onSave={(content) => save('about', { content })} isSaving={isSaving === 'about'} />
      </section>

      <section className="rounded-sm border border-ink/10 bg-white p-5">
        <p className="mb-4 font-serif text-lg">Contact</p>
        <ContactForm initial={contact} onSave={(v) => save('contact', v)} isSaving={isSaving === 'contact'} />
      </section>

      <section className="rounded-sm border border-ink/10 bg-white p-5">
        <p className="mb-4 font-serif text-lg">Social links</p>
        <SocialForm initial={social} onSave={(v) => save('social_links', v)} isSaving={isSaving === 'social_links'} />
      </section>

      <section className="rounded-sm border border-ink/10 bg-white p-5">
        <p className="mb-4 font-serif text-lg">Section visibility</p>
        <VisibilityForm
          initial={visibility}
          onSave={(v) => save('section_visibility', v)}
          isSaving={isSaving === 'section_visibility'}
        />
      </section>

      <section className="rounded-sm border border-ink/10 bg-white p-5">
        <p className="mb-4 font-serif text-lg">Receipt branding</p>
        <ReceiptForm initial={receipt} onSave={(v) => save('receipt', v)} isSaving={isSaving === 'receipt'} />
      </section>
    </div>
  );
}

function AboutForm({ initial, onSave, isSaving }: { initial: string; onSave: (v: string) => void; isSaving: boolean }) {
  const [value, setValue] = useState(initial);
  return (
    <div className="space-y-3">
      <Textarea rows={5} value={value} onChange={(e) => setValue(e.target.value)} />
      <Button size="sm" isLoading={isSaving} onClick={() => onSave(value)}>
        Save
      </Button>
    </div>
  );
}

function ContactForm({
  initial,
  onSave,
  isSaving,
}: {
  initial: { email: string; phone: string; address: string; copyrightNotice: string };
  onSave: (v: typeof initial) => void;
  isSaving: boolean;
}) {
  const [form, setForm] = useState(initial);
  return (
    <div className="space-y-3">
      <Input label="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      <Input label="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
      <Input
        label="Copyright notice"
        value={form.copyrightNotice}
        onChange={(e) => setForm({ ...form, copyrightNotice: e.target.value })}
      />
      <Button size="sm" isLoading={isSaving} onClick={() => onSave(form)}>
        Save
      </Button>
    </div>
  );
}

function SocialForm({
  initial,
  onSave,
  isSaving,
}: {
  initial: { instagram?: string; facebook?: string; tiktok?: string };
  onSave: (v: typeof initial) => void;
  isSaving: boolean;
}) {
  const [form, setForm] = useState(initial);
  return (
    <div className="space-y-3">
      <Input label="Instagram" value={form.instagram || ''} onChange={(e) => setForm({ ...form, instagram: e.target.value })} />
      <Input label="Facebook" value={form.facebook || ''} onChange={(e) => setForm({ ...form, facebook: e.target.value })} />
      <Input label="TikTok" value={form.tiktok || ''} onChange={(e) => setForm({ ...form, tiktok: e.target.value })} />
      <Button size="sm" isLoading={isSaving} onClick={() => onSave(form)}>
        Save
      </Button>
    </div>
  );
}

function VisibilityForm({
  initial,
  onSave,
  isSaving,
}: {
  initial: { aboutSection?: boolean; contactSection?: boolean };
  onSave: (v: typeof initial) => void;
  isSaving: boolean;
}) {
  const [form, setForm] = useState(initial);
  return (
    <div className="space-y-3">
      <label className="flex items-center gap-2 text-sm text-ink/60">
        <input
          type="checkbox"
          checked={!!form.aboutSection}
          onChange={(e) => setForm({ ...form, aboutSection: e.target.checked })}
        />
        Show About section
      </label>
      <label className="flex items-center gap-2 text-sm text-ink/60">
        <input
          type="checkbox"
          checked={!!form.contactSection}
          onChange={(e) => setForm({ ...form, contactSection: e.target.checked })}
        />
        Show Contact section
      </label>
      <Button size="sm" isLoading={isSaving} onClick={() => onSave(form)}>
        Save
      </Button>
    </div>
  );
}

function ReceiptForm({
  initial,
  onSave,
  isSaving,
}: {
  initial: { companyLogoUrl?: string; companyName?: string; companyAddress?: string; contactInfo?: string; footerText?: string };
  onSave: (v: typeof initial) => void;
  isSaving: boolean;
}) {
  const [form, setForm] = useState(initial);
  return (
    <div className="space-y-3">
      <Input label="Company name" value={form.companyName || ''} onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
      <Input label="Logo URL" value={form.companyLogoUrl || ''} onChange={(e) => setForm({ ...form, companyLogoUrl: e.target.value })} />
      <Input label="Company address" value={form.companyAddress || ''} onChange={(e) => setForm({ ...form, companyAddress: e.target.value })} />
      <Input label="Contact info" value={form.contactInfo || ''} onChange={(e) => setForm({ ...form, contactInfo: e.target.value })} />
      <Input label="Footer text" value={form.footerText || ''} onChange={(e) => setForm({ ...form, footerText: e.target.value })} />
      <Button size="sm" isLoading={isSaving} onClick={() => onSave(form)}>
        Save
      </Button>
    </div>
  );
}
