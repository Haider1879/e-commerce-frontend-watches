import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { authApi } from '@/api/auth';
import { normalizeError } from '@/api/client';
import { useToast } from '@/context/ToastContext';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { AddressesPanel } from './AddressesPanel';
import type { User } from '@/types';

type Tab = 'profile' | 'security' | 'addresses';

export function AccountPage() {
  const { fullUser, setFullUser } = useAuth();
  const { push } = useToast();
  const [tab, setTab] = useState<Tab>('profile');

  if (!fullUser) return null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-serif text-4xl">My Account</h1>

      <div className="mt-8 flex gap-6 border-b border-ink/10 text-sm">
        {(['profile', 'security', 'addresses'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`border-b-2 pb-3 capitalize ${tab === t ? 'border-ink text-ink' : 'border-transparent text-ink/40'}`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-8 max-w-lg">
        {tab === 'profile' && (
          <ProfileForm
            user={fullUser}
            onSaved={(u) => {
              setFullUser(u);
              push('Profile updated', 'success');
            }}
          />
        )}
        {tab === 'security' && <SecurityForm />}
        {tab === 'addresses' && <AddressesPanel />}
      </div>
    </div>
  );
}

function ProfileForm({ user, onSaved }: { user: User; onSaved: (u: User) => void }) {
  const { push } = useToast();
  const [form, setForm] = useState({
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone || '',
    country: user.country || '',
    dateOfBirth: user.dateOfBirth || '',
    newsletterOptedIn: user.newsletterOptedIn,
    marketingOptIn: user.marketingOptIn,
  });
  const [isLoading, setIsLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await authApi.updateProfile(form);
      onSaved(res.data);
    } catch (err) {
      push(normalizeError(err).message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Input label="First name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
        <Input label="Last name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
      </div>
      <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      <Input label="Country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
      <Input
        label="Date of birth"
        type="date"
        value={form.dateOfBirth || ''}
        onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
      />
      <label className="flex items-center gap-2 text-sm text-ink/60">
        <input
          type="checkbox"
          checked={form.newsletterOptedIn}
          onChange={(e) => setForm({ ...form, newsletterOptedIn: e.target.checked })}
        />
        Newsletter
      </label>
      <Button type="submit" isLoading={isLoading}>
        Save changes
      </Button>
    </form>
  );
}

function SecurityForm() {
  const { push } = useToast();
  const [email, setEmail] = useState({ currentPassword: '', newEmail: '' });
  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '' });
  const [emailLoading, setEmailLoading] = useState(false);
  const [pwdLoading, setPwdLoading] = useState(false);

  const submitEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailLoading(true);
    try {
      await authApi.updateEmail(email.currentPassword, email.newEmail);
      push('Email updated', 'success');
      setEmail({ currentPassword: '', newEmail: '' });
    } catch (err) {
      push(normalizeError(err).message, 'error');
    } finally {
      setEmailLoading(false);
    }
  };

  const submitPwd = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdLoading(true);
    try {
      await authApi.updatePassword(pwd.currentPassword, pwd.newPassword);
      push('Password updated', 'success');
      setPwd({ currentPassword: '', newPassword: '' });
    } catch (err) {
      push(normalizeError(err).message, 'error');
    } finally {
      setPwdLoading(false);
    }
  };

  return (
    <div className="space-y-10">
      <form onSubmit={submitEmail} className="space-y-3">
        <p className="font-serif text-lg">Change email</p>
        <Input
          label="Current password"
          type="password"
          value={email.currentPassword}
          onChange={(e) => setEmail({ ...email, currentPassword: e.target.value })}
        />
        <Input
          label="New email"
          type="email"
          value={email.newEmail}
          onChange={(e) => setEmail({ ...email, newEmail: e.target.value })}
        />
        <Button type="submit" isLoading={emailLoading}>
          Update email
        </Button>
      </form>

      <form onSubmit={submitPwd} className="space-y-3">
        <p className="font-serif text-lg">Change password</p>
        <Input
          label="Current password"
          type="password"
          value={pwd.currentPassword}
          onChange={(e) => setPwd({ ...pwd, currentPassword: e.target.value })}
        />
        <Input
          label="New password"
          type="password"
          minLength={8}
          value={pwd.newPassword}
          onChange={(e) => setPwd({ ...pwd, newPassword: e.target.value })}
        />
        <Button type="submit" isLoading={pwdLoading}>
          Update password
        </Button>
      </form>
    </div>
  );
}
