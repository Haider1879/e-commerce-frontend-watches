import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { normalizeError } from '@/api/client';
import type { RegisterPayload } from '@/types';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState<RegisterPayload>({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    phone: '',
    country: '',
    newsletterOptedIn: false,
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const set = <K extends keyof RegisterPayload>(key: K, value: RegisterPayload[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await register({ ...form, cookiesAccepted: true });
      navigate('/');
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-12">
      <h1 className="font-serif text-3xl">Create an account</h1>
      <p className="mt-2 text-sm text-ink/50">Join Haider and co. for a faster checkout.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Input label="First name" required value={form.firstName} onChange={(e) => set('firstName', e.target.value)} />
          <Input label="Last name" required value={form.lastName} onChange={(e) => set('lastName', e.target.value)} />
        </div>
        <Input label="Email" type="email" required value={form.email} onChange={(e) => set('email', e.target.value)} />
        <Input label="Phone" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
        <Input label="Country" value={form.country} onChange={(e) => set('country', e.target.value)} />
        <Input
          label="Password"
          type="password"
          required
          minLength={8}
          value={form.password}
          onChange={(e) => set('password', e.target.value)}
        />
        <label className="flex items-center gap-2 text-sm text-ink/60">
          <input
            type="checkbox"
            checked={form.newsletterOptedIn}
            onChange={(e) => set('newsletterOptedIn', e.target.checked)}
          />
          Send me news and offers
        </label>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>
          Create account
        </Button>
      </form>

      <p className="mt-4 text-center text-sm text-ink/50">
        Already have an account?{' '}
        <Link to="/login" className="text-ink hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
