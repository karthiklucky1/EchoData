import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';
import { useAuthGuard } from '@/lib/useAuthGuard';

const TIER_COLORS = { Silver: '#e2e8f0', Gold: '#f59e0b', Purple: '#a855f7' };

function getInitials(fullName, email) {
  if (fullName && fullName.trim()) {
    const words = fullName.trim().split(/\s+/);
    return words
      .slice(0, 2)
      .map(w => w[0].toUpperCase())
      .join('');
  }
  if (email) return email[0].toUpperCase();
  return '?';
}

export default function Settings() {
  const ready = useAuthGuard();
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [resetError, setResetError] = useState('');

  useEffect(() => {
    document.body.classList.add('premium-theme');
    return () => {
      document.body.classList.remove('premium-theme', 'theme-silver', 'theme-gold', 'theme-purple');
    };
  }, []);

  useEffect(() => {
    if (!profile) return;
    const level = profile.hatchling_level || 1;
    document.body.classList.remove('theme-silver', 'theme-gold', 'theme-purple');
    if (level >= 1 && level <= 9) {
      document.body.classList.add('theme-silver');
    } else if (level >= 10 && level <= 19) {
      document.body.classList.add('theme-gold');
    } else if (level >= 20) {
      document.body.classList.add('theme-purple');
    }
  }, [profile?.hatchling_level]);

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.replace('/login'); return; }

      const { data } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      setProfile(data || { id: user.id, email: user.email });
      setLoading(false);
    }
    load();
  }, [router]);

  const handleChange = (e) => {
    setProfile(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSaved(false);

    const { error: err } = await supabase
      .from('users')
      .update({
        full_name: profile.full_name,
        phone: profile.phone,
        country: profile.country,
        native_language: profile.native_language,
        gender: profile.gender,
      })
      .eq('id', profile.id);

    setSaving(false);
    if (err) setError(err.message);
    else setSaved(true);
  };

  const handleChangePassword = async () => {
    setResetSent(false);
    setResetError('');
    const { error: err } = await supabase.auth.resetPasswordForEmail(profile.email);
    if (err) setResetError(err.message);
    else setResetSent(true);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.replace('/');
  };

  if (!ready) return null;

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Loading...</p>
      </div>
    );
  }

  const level = profile?.hatchling_level || 1;
  const tier = level >= 20 ? 'Purple' : level >= 10 ? 'Gold' : 'Silver';
  const tierColor = TIER_COLORS[tier] || TIER_COLORS.Silver;
  const initials = getInitials(profile?.full_name, profile?.email);

  return (
    <div style={{ minHeight: '100vh', padding: '2rem', maxWidth: '700px', margin: '0 auto' }}>

      {/* Back arrow */}
      <div style={{ marginBottom: '1.5rem' }}>
        <Link href="/dashboard" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.95rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
          <span style={{ fontSize: '1.1rem' }}>&#8592;</span> Back
        </Link>
      </div>

      {/* Avatar + identity block */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '2rem' }}>
        {/* Avatar circle */}
        <div style={{
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--accent-primary, #7c3aed), var(--accent-secondary, #06b6d4))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.4rem',
          fontWeight: '700',
          color: '#fff',
          marginBottom: '0.75rem',
          boxShadow: '0 4px 16px rgba(124,58,237,0.35)',
          flexShrink: 0,
        }}>
          {initials}
        </div>

        {/* Name */}
        <h1 className="premium-title" style={{ fontSize: '1.4rem', margin: '0 0 0.15rem 0', textAlign: 'center' }}>
          {profile?.full_name || 'Your Name'}
        </h1>

        {/* Email */}
        <p className="premium-subtitle" style={{ margin: '0 0 0.6rem 0', textAlign: 'center', fontSize: '0.9rem' }}>
          {profile?.email}
        </p>

        {/* Tier badge */}
        <span style={{
          display: 'inline-block',
          padding: '0.25rem 0.85rem',
          borderRadius: '999px',
          fontSize: '0.78rem',
          fontWeight: '700',
          letterSpacing: '0.07em',
          textTransform: 'uppercase',
          color: '#0a0f1e',
          background: tierColor,
          boxShadow: `0 2px 8px ${tierColor}55`,
        }}>
          {tier}
        </span>
      </div>

      {/* Stat row */}
      <div className="grid-3" style={{ marginBottom: '2rem' }}>
        {[
          { label: 'Tier', value: tier, color: tierColor },
          { label: 'Streak', value: `${profile?.current_streak || 0} days` },
          { label: 'Lifetime Earned', value: `$${parseFloat(profile?.lifetime_earnings || 0).toFixed(2)}` },
        ].map(item => (
          <div key={item.label} className="premium-glass-panel" style={{ padding: '1rem', textAlign: 'center', borderRadius: '12px' }}>
            <div className="premium-label" style={{ fontSize: '0.72rem', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {item.label}
            </div>
            <div style={{ fontWeight: '700', fontSize: '1.05rem', color: item.color || 'var(--text-primary)' }}>
              {item.value}
            </div>
          </div>
        ))}
      </div>

      {/* Edit Profile */}
      <div className="premium-glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '1.25rem', margin: '0 0 1.25rem 0', color: 'var(--text-primary)' }}>
          Edit Profile
        </h2>

        {saved && (
          <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '8px', padding: '0.75rem 1rem', marginBottom: '1rem', color: 'var(--success)', fontSize: '0.9rem' }}>
            Profile saved successfully
          </div>
        )}
        {error && (
          <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '8px', padding: '0.75rem 1rem', marginBottom: '1rem', color: 'var(--error)', fontSize: '0.9rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSave}>
          <div className="grid-2">
            <div className="premium-form-group">
              <label className="premium-label">Full Name</label>
              <input name="full_name" className="premium-input" value={profile?.full_name || ''} onChange={handleChange} placeholder="Your full name" />
            </div>
            <div className="premium-form-group">
              <label className="premium-label">Phone</label>
              <input name="phone" className="premium-input" value={profile?.phone || ''} onChange={handleChange} placeholder="+1 (555) 000-0000" />
            </div>
            <div className="premium-form-group">
              <label className="premium-label">Country</label>
              <select name="country" className="premium-input premium-select" value={profile?.country || ''} onChange={handleChange}>
                <option value="">Select country</option>
                {['United States', 'Canada', 'United Kingdom', 'India', 'Australia'].map(c => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="premium-form-group">
              <label className="premium-label">Gender</label>
              <select name="gender" className="premium-input premium-select" value={profile?.gender || ''} onChange={handleChange}>
                <option value="">Select gender</option>
                {['Male', 'Female', 'Non-binary', 'Prefer not to say'].map(g => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </div>
            <div className="premium-form-group" style={{ gridColumn: 'span 2' }}>
              <label className="premium-label">Native Language</label>
              <select name="native_language" className="premium-input premium-select" value={profile?.native_language || ''} onChange={handleChange}>
                <option value="">Select language</option>
                {['English', 'Spanish', 'French', 'Hindi', 'Mandarin'].map(l => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </div>
          </div>

          <button type="submit" className="premium-btn" style={{ marginTop: '1.5rem' }} disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>

      {/* Security */}
      <div className="premium-glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: '600', margin: '0 0 0.5rem 0', color: 'var(--text-primary)' }}>Security</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '0 0 1rem 0' }}>
          Send a password reset link to your email address.
        </p>

        {resetSent && (
          <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '8px', padding: '0.75rem 1rem', marginBottom: '1rem', color: 'var(--success)', fontSize: '0.9rem' }}>
            Reset link sent to your email
          </div>
        )}
        {resetError && (
          <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '8px', padding: '0.75rem 1rem', marginBottom: '1rem', color: 'var(--error)', fontSize: '0.9rem' }}>
            {resetError}
          </div>
        )}

        <button className="premium-btn premium-btn-secondary" style={{ width: 'auto' }} onClick={handleChangePassword}>
          Change Password
        </button>
      </div>

      {/* Sign Out */}
      <div className="premium-glass-panel" style={{ padding: '1.5rem' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: '600', margin: '0 0 0.5rem 0', color: 'var(--text-primary)' }}>Sign Out</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '0 0 1rem 0' }}>
          Sign out of your account on this device.
        </p>
        <button
          className="premium-btn premium-btn-secondary"
          onClick={handleSignOut}
          style={{ width: 'auto', borderColor: 'rgba(239,68,68,0.4)', color: 'var(--error)' }}
        >
          Sign Out
        </button>
      </div>

    </div>
  );
}
