'use client';

import React, { useState, FormEvent } from 'react';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth } from '@/lib/firebaseClient';

export default function LoginForm({
  isAdminConfigured,
}: {
  isAdminConfigured: boolean;
}) {
  const [email,    setEmail]    = useState('aicpadmin01@gmail.com');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  async function exchangeTokenForSession(idToken: string) {
    const res = await fetch('/api/auth/session', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ idToken }),
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, data };
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      let idToken = await credential.user.getIdToken();

      let result = await exchangeTokenForSession(idToken);

      // First-time sign-in auto-grants custom claim and refreshes token once
      if (result.ok && result.data?.refreshTokenRequired) {
        idToken = await credential.user.getIdToken(true);
        result = await exchangeTokenForSession(idToken);
      }

      if (!result.ok) {
        await signOut(auth).catch(() => {});
        throw new Error(result.data?.error ?? 'Unable to verify admin session.');
      }

      window.location.assign('/admin');
    } catch (err: unknown) {
      const firebaseErr = err as { code?: string; message?: string };
      const code = firebaseErr?.code ?? '';

      if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        setError('Incorrect email or password.');
      } else if (code === 'auth/too-many-requests') {
        setError('Too many attempts. Please wait a few minutes and try again.');
      } else if (code === 'auth/operation-not-allowed') {
        setError('Email/Password sign-in is not enabled yet in Firebase Console → Authentication → Sign-in method.');
      } else {
        setError(firebaseErr?.message ?? 'Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <i className="fas fa-mosque login-icon" />
          <h1 className="login-title">Al Rahma</h1>
          <p className="login-subtitle">AICP Admin Portal</p>
        </div>

        {!isAdminConfigured && (
          <div className="dashboard-warn" role="status">
            <i className="fas fa-triangle-exclamation" />
            <span>
              Server setup incomplete: add <code>FIREBASE_ADMIN_CLIENT_EMAIL</code> and{' '}
              <code>FIREBASE_ADMIN_PRIVATE_KEY</code> to <code>.env.local</code> before signing in.
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form" noValidate>
          {error && (
            <div className="login-error" role="alert">
              <i className="fas fa-circle-exclamation" />
              <span>{error}</span>
            </div>
          )}

          <div className="login-field">
            <label htmlFor="email" className="login-label">Admin Email</label>
            <input
              id="email"
              type="email"
              className="login-input"
              placeholder="aicpadmin01@gmail.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className="login-field">
            <label htmlFor="password" className="login-label">Password</label>
            <input
              id="password"
              type="password"
              className="login-input"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              autoFocus
            />
          </div>

          <button
            type="submit"
            className="login-btn"
            disabled={loading || !email.trim() || !password || !isAdminConfigured}
          >
            {loading ? (
              <><i className="fas fa-spinner fa-spin" /> Signing in…</>
            ) : (
              <><i className="fas fa-lock-open" /> Sign In</>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
