import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { supabase } from '@/lib/supabaseClient';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    document.body.classList.add('premium-theme');
    return () => document.body.classList.remove('premium-theme');
  }, []);

  const onSubmit = async (ev) => {
    ev.preventDefault();
    setError(null);
    setBusy(true);

    try {
      const { data, error: authErr } = await supabase.auth.signInWithPassword({ email, password });
      if (authErr) throw authErr;

      const { data: profile } = await supabase
        .from('users')
        .select('id')
        .eq('id', data.user.id)
        .maybeSingle();

      if (!profile) {
        await supabase.from('users').insert({
          id: data.user.id,
          email: data.user.email,
          tier: 'Silver',
          current_streak: 0,
          longest_streak: 0,
          wallet_available: 0,
          wallet_pending: 0,
          lifetime_earnings: 0,
        });
      }

      router.replace('/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem'
    }}>
      <div style={{ width: '100%', maxWidth: '440px' }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <Link href="/" style={{ textDecoration: 'none' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '1.2rem' }}>E</div>
              <span style={{ fontWeight: '700', fontSize: '1.3rem', color: 'var(--text-primary)' }}>EchoData</span>
            </div>
          </Link>
        </div>

        <div className="premium-glass-panel" style={{ padding: '2.5rem' }}>
          <h1 className="premium-title" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Welcome back</h1>
          <p className="premium-subtitle" style={{ marginBottom: '2rem' }}>Log in to keep your streak going.</p>

          {error && (
            <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px', padding: '0.75rem 1rem', marginBottom: '1.5rem', color: 'var(--error)', fontSize: '0.9rem' }}>
              {error}
            </div>
          )}

          <form onSubmit={onSubmit}>
            <div className="premium-form-group">
              <label className="premium-label">Email Address</label>
              <input
                className="premium-input"
                type="email"
                autoComplete="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="premium-form-group">
              <label className="premium-label">Password</label>
              <input
                className="premium-input"
                type="password"
                autoComplete="current-password"
                required
                placeholder="Your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="premium-btn"
              disabled={busy}
              style={{ marginTop: '0.5rem' }}
            >
              {busy ? 'Signing in...' : 'Log In'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            New here?{' '}
            <Link href="/premium-flow" style={{ color: 'var(--accent-primary)', textDecoration: 'none', fontWeight: '600' }}>
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
