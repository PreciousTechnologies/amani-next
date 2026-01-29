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
  const [step, setStep] = useState<'otp' | 'password'>('otp');
  const [email, setEmail] = useState(search?.get('email') || '');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleVerifyOTP = async () => {
    setMsg('');
    if (!email || !otp) { setMsg('Please enter both email and OTP'); return; }
    if (otp.length !== 6) { setMsg('OTP must be 6 digits'); return; }

    try {
      setLoading(true);
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp })
      });
      const data = await res.json();
      if (res.ok) {
        setMsg('OTP verified successfully. Please set your new password.');
        setStep('password');
      } else {
        setMsg(data.message || 'Invalid OTP');
      }
    } catch {
      setMsg('Failed to verify OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    setMsg('');
    if (!password || password.length < 6) { setMsg('Password must be at least 6 characters'); return; }
    if (password !== confirm) { setMsg('Passwords do not match'); return; }

    try {
      setLoading(true);
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, password })
      });
      const data = await res.json();
      if (res.ok) {
        setMsg('Password updated successfully. Redirecting to sign in...');
        setTimeout(() => router.push('/auth/signin'), 1500);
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
        <h1 className="text-xl font-semibold">
          {step === 'otp' ? 'Verify OTP' : 'Set New Password'}
        </h1>

        {step === 'otp' ? (
          <>
            <p className="text-sm text-gray-600">
              Enter the 6-digit code sent to your email and your email address.
            </p>
            <input
              type="email"
              placeholder="Your email address"
              className="w-full border rounded px-3 py-2"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              type="text"
              placeholder="6-digit OTP"
              className="w-full border rounded px-3 py-2 text-center text-2xl tracking-widest"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              maxLength={6}
            />
            <button
              onClick={handleVerifyOTP}
              disabled={loading}
              className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? 'Verifying...' : 'Verify OTP'}
            </button>
          </>
        ) : (
          <>
            <p className="text-sm text-gray-600">
              Enter your new password below.
            </p>
            <input
              type="password"
              placeholder="New password"
              className="w-full border rounded px-3 py-2"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <input
              type="password"
              placeholder="Confirm password"
              className="w-full border rounded px-3 py-2"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
            <button
              onClick={handleResetPassword}
              disabled={loading}
              className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </>
        )}

        {msg && (
          <p className={`text-sm ${msg.includes('success') || msg.includes('verified') ? 'text-green-600' : 'text-gray-600'}`}>
            {msg}
          </p>
        )}

        {step === 'otp' && (
          <p className="text-xs text-gray-500">
            Didn't receive the code? Check your spam folder or try requesting a new one from the sign-in page.
          </p>
        )}
      </div>
    </div>
  );
}
