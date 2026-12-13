'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle } from 'lucide-react';

export default function AuthForm({ mode, next, children, className }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!mode) {
      router.push(next);
      return;
    }

    const formData = new FormData(e.currentTarget);

    if (mode === 'daftar') {
      const username = String(formData.get('nama') || '').trim();
      const email = String(formData.get('email') || '').trim();
      const password = String(formData.get('sandi') || '');
      const password2 = String(formData.get('sandi2') || '');
      const setuju = Boolean(formData.get('setuju'));

      if (password !== password2) {
        setError('Konfirmasi kata sandi belum sama.');
        return;
      }

      setLoading(true);
      try {
        const res = await fetch('/api/auth/daftar', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username,
            email,
            password,
            setuju_f7: setuju,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setError(data?.error || 'Pendaftaran belum berhasil. Coba lagi.');
          return;
        }
        router.push(next);
        router.refresh();
      } catch {
        setError('Koneksi terganggu. Silakan coba lagi.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (mode === 'masuk') {
      const email = String(formData.get('email') || '').trim();
      const password = String(formData.get('sandi') || '');

      setLoading(true);
      try {
        const res = await fetch('/api/auth/masuk', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setError(data?.error || 'Email atau kata sandi belum cocok.');
          return;
        }
        router.push(next);
        router.refresh();
      } catch {
        setError('Koneksi terganggu. Silakan coba lagi.');
      } finally {
        setLoading(false);
      }
    }
  }

  return (
    <form className={className} onSubmit={handleSubmit} aria-busy={loading}>
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-danger-foreground/25 bg-danger px-3.5 py-2.5 text-sm text-danger-foreground"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>{error}</span>
        </div>
      )}
      <fieldset disabled={loading} className="space-y-5">
        {children}
      </fieldset>
    </form>
  );
}
