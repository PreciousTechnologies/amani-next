'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center p-6">Loading...</div>}>
      <ResetPasswordInner />
    </Suspense>
  );
}

function ResetPasswordInner() {
  const search = useSearchParams();
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const token = search?.get('token') || '';

  const handleReset = async () => {
    setMsg('');
    if (!token) { setMsg('Missing token'); return; }
    if (!password || password.length < 6) { setMsg('Password must be at least 6 characters'); return; }
    if (password !== confirm) { setMsg('Passwords do not match'); return; }
    try {
      setLoading(true);
      const res = await fetch('/api/auth/reset-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, password }) });
      const data = await res.json();
      if (res.ok) {
        setMsg('Password updated. Redirecting to sign in...');
        setTimeout(()=> router.push('/auth/signin'), 1500);
      } else {
        setMsg(data.message || 'Failed to reset password');
      }
    } catch {
      setMsg('Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white shadow rounded-lg p-6 space-y-4">
        <h1 className="text-xl font-semibold">Reset Password</h1>
        <input type="password" placeholder="New password" className="w-full border rounded px-3 py-2" value={password} onChange={(e)=>setPassword(e.target.value)} />
        <input type="password" placeholder="Confirm password" className="w-full border rounded px-3 py-2" value={confirm} onChange={(e)=>setConfirm(e.target.value)} />
        <button onClick={handleReset} disabled={loading} className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 disabled:opacity-50">{loading ? 'Updating...' : 'Update Password'}</button>
        {msg && <p className="text-sm text-gray-600">{msg}</p>}
      </div>
    </div>
  );
}
