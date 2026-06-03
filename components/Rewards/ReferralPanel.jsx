import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabaseClient';

const keyframes = `
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes slideUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
@keyframes toastPop { 0% { opacity: 0; transform: translateX(-50%) translateY(10px); } 100% { opacity: 1; transform: translateX(-50%) translateY(0); } }
@keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
`;

export default function ReferralPanel() {
  const [code, setCode] = useState(null);
  const [stats, setStats] = useState({ total: 0, rewarded: 0, pending: 0, xpEarned: 0 });
  const [loading, setLoading] = useState(true);
  const [friendCode, setFriendCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [redeeming, setRedeeming] = useState(false);
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [toast, setToast] = useState(null);

  const inviteLink = typeof window !== 'undefined' && code
    ? `${window.location.origin}/r/${code}`
    : null;

  const showToast = (msg, color = 'var(--success)') => {
    setToast({ msg, color });
    setTimeout(() => setToast(null), 3500);
  };

  // Fetch real referral code + stats from DB on mount
  useEffect(() => {
    async function fetchCode() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { setLoading(false); return; }

      const res = await fetch('/api/referral/generate', {
        method: 'POST',
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      if (!res.ok) { setLoading(false); return; }

      const data = await res.json();
      setCode(data.code);
      setStats({
        total: data.total_referrals,
        rewarded: data.rewarded_referrals,
        pending: data.pending_referrals,
        xpEarned: data.xp_earned,
      });
      setLoading(false);
    }
    fetchCode();
  }, []);

  const handleCopyCode = useCallback(async () => {
    if (!code) return;
    try { await navigator.clipboard.writeText(code); } catch { /* clipboard unavailable */ }
    setCopied(true);
    showToast('✓ Code copied!');
    setTimeout(() => setCopied(false), 2200);
  }, [code]);

  const handleCopyLink = useCallback(async () => {
    if (!inviteLink) return;
    try { await navigator.clipboard.writeText(inviteLink); } catch { /* clipboard unavailable */ }
    setLinkCopied(true);
    showToast('✓ Invite link copied!');
    setTimeout(() => setLinkCopied(false), 2200);
  }, [inviteLink]);

  const handleShareWhatsApp = useCallback(() => {
    if (!code || !inviteLink) return;
    const text = encodeURIComponent(
      `Hey! Join me on EchoData — get paid to train AI models with your voice. Use my invite link to get +200 bonus XP: ${inviteLink}`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
  }, [code, inviteLink]);

  const handleRedeem = useCallback(async () => {
    const trimmed = friendCode.trim().toUpperCase();
    if (trimmed.length < 6 || trimmed.length > 12) {
      setCodeError('Referral codes are 6–12 characters long.');
      return;
    }
    if (trimmed === code) {
      setCodeError("You can't use your own referral code.");
      return;
    }

    setRedeeming(true);
    setCodeError('');

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { setCodeError('Not authenticated.'); setRedeeming(false); return; }

    const res = await fetch('/api/referral/redeem', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
      body: JSON.stringify({ code: trimmed }),
    });
    const data = await res.json();
    setRedeeming(false);

    if (!res.ok) {
      setCodeError(data.error || 'Something went wrong.');
      return;
    }

    setFriendCode('');
    showToast(`🎉 ${data.message || '+200 XP credited!'}`, 'var(--accent-secondary)');
  }, [friendCode, code]);

  return (
    <>
      <style>{keyframes}</style>

      <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '20px', padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', animation: 'fadeIn 0.3s ease', position: 'relative' }}>

        {/* Header */}
        <div>
          <div style={{ fontSize: '1.25rem', fontWeight: 800, background: 'linear-gradient(135deg,#fff,var(--accent-primary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '0.25rem' }}>
            🤝 Refer &amp; Earn
          </div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            Real rewards, real referrals — tracked in our database
          </div>
        </div>

        {/* Earn banner */}
        <div style={{ background: 'linear-gradient(135deg,rgba(99,102,241,0.1),rgba(245,158,11,0.08))', border: '1px solid rgba(99,102,241,0.2)', borderRadius: '14px', padding: '1rem 1.25rem', display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
          {[
            { icon: '⚡', label: 'You earn',     value: '+200 XP', sub: 'when referral is approved' },
            { icon: '🎁', label: 'Friend earns', value: '+200 XP', sub: 'immediately on sign-up' },
          ].map((b, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1 }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: i === 0 ? 'rgba(99,102,241,0.15)' : 'rgba(245,158,11,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>{b.icon}</div>
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{b.label}</div>
                <div style={{ fontWeight: 700, color: i === 0 ? 'var(--accent-primary)' : 'var(--accent-secondary)', fontSize: '1rem' }}>{b.value}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{b.sub}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Your referral code */}
        <div>
          <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.6rem' }}>Your Referral Code</div>
          {loading ? (
            <div style={{ height: '64px', borderRadius: '12px', background: 'rgba(255,255,255,0.04)', animation: 'shimmer 1.5s infinite linear', backgroundSize: '200% 100%', backgroundImage: 'linear-gradient(90deg,rgba(255,255,255,0) 0%,rgba(255,255,255,0.04) 50%,rgba(255,255,255,0) 100%)' }} />
          ) : (
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'stretch' }}>
              <div style={{ flex: 1, background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.25)', borderRadius: '12px', padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg,rgba(255,255,255,0) 0%,rgba(255,255,255,0.03) 50%,rgba(255,255,255,0) 100%)', backgroundSize: '200% 100%', animation: 'shimmer 3s infinite linear', pointerEvents: 'none' }} />
                <span style={{ fontFamily: "'Courier New',monospace", fontSize: '1.75rem', fontWeight: 800, letterSpacing: '0.2em', color: 'var(--accent-primary)', userSelect: 'all' }}>
                  {code || '—'}
                </span>
              </div>
              <button onClick={handleCopyCode} aria-label="Copy code" style={{ padding: '0 1.25rem', background: copied ? 'rgba(16,185,129,0.15)' : 'rgba(99,102,241,0.12)', border: `1px solid ${copied ? 'rgba(16,185,129,0.3)' : 'rgba(99,102,241,0.25)'}`, borderRadius: '12px', color: copied ? 'var(--success)' : 'var(--accent-primary)', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.25s', whiteSpace: 'nowrap', minWidth: '80px' }}>
                {copied ? '✓ Copied!' : '📋 Copy'}
              </button>
            </div>
          )}
        </div>

        {/* Invite link + share */}
        {inviteLink && (
          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.6rem' }}>Shareable Invite Link</div>
            <div style={{ display: 'flex', gap: '0.6rem', marginBottom: '0.75rem' }}>
              <div style={{ flex: 1, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '10px', padding: '0.65rem 0.9rem', fontSize: '0.78rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {inviteLink}
              </div>
              <button onClick={handleCopyLink} style={{ padding: '0.65rem 1rem', background: linkCopied ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', color: linkCopied ? 'var(--success)' : 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap', transition: 'all 0.2s' }}>
                {linkCopied ? '✓ Copied' : 'Copy Link'}
              </button>
            </div>
            <button onClick={handleShareWhatsApp} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.625rem', padding: '0.875rem', background: 'linear-gradient(135deg,#25D366,#128C7E)', border: 'none', borderRadius: '12px', color: 'white', fontSize: '0.95rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.25s', width: '100%', boxShadow: '0 4px 16px rgba(37,211,102,0.2)' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(37,211,102,0.3)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(37,211,102,0.2)'; }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
              Share on WhatsApp
            </button>
          </div>
        )}

        {/* Divider */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.06)' }} />
          <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>or enter a friend's code</span>
          <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.06)' }} />
        </div>

        {/* Redeem */}
        <div>
          <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.6rem' }}>Redeem a Referral Code</div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <input
              type="text"
              placeholder="e.g. NEON1234"
              value={friendCode}
              maxLength={12}
              onChange={(e) => { setFriendCode(e.target.value.toUpperCase()); setCodeError(''); }}
              onKeyDown={(e) => { if (e.key === 'Enter') handleRedeem(); }}
              style={{ flex: 1, background: 'rgba(0,0,0,0.25)', border: `1px solid ${codeError ? 'var(--error)' : 'rgba(255,255,255,0.08)'}`, borderRadius: '10px', padding: '0.8rem 1rem', color: 'var(--text-primary)', fontSize: '1rem', fontFamily: "'Courier New',monospace", letterSpacing: '0.1em', outline: 'none', boxSizing: 'border-box', textTransform: 'uppercase', transition: 'border-color 0.2s' }}
            />
            <button
              onClick={handleRedeem}
              disabled={friendCode.length < 6 || redeeming}
              style={{ padding: '0.8rem 1.25rem', background: friendCode.length >= 6 && !redeeming ? 'linear-gradient(135deg,var(--accent-primary),#818cf8)' : 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', color: friendCode.length >= 6 && !redeeming ? 'white' : 'rgba(255,255,255,0.25)', fontSize: '0.875rem', fontWeight: 700, cursor: friendCode.length >= 6 && !redeeming ? 'pointer' : 'not-allowed', fontFamily: 'inherit', whiteSpace: 'nowrap', transition: 'all 0.25s', minWidth: '80px' }}
            >
              {redeeming ? '…' : 'Redeem'}
            </button>
          </div>
          {codeError && <div style={{ color: 'var(--error)', fontSize: '0.8rem', marginTop: '0.4rem', animation: 'slideUp 0.2s ease' }}>⚠ {codeError}</div>}
          <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.4rem' }}>+200 XP credited instantly. Your referrer earns once your first task is approved.</div>
        </div>

        {/* Real stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '0.6rem' }}>
          {[
            { label: 'Total invited', value: loading ? '—' : stats.total },
            { label: 'Approved',      value: loading ? '—' : stats.rewarded, color: 'var(--success)' },
            { label: 'XP earned',     value: loading ? '—' : `${stats.xpEarned}`, color: 'var(--accent-secondary)' },
          ].map((s, i) => (
            <div key={i} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '10px', padding: '0.75rem', textAlign: 'center' }}>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: s.color || 'var(--text-primary)' }}>{s.value}</div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {stats.pending > 0 && !loading && (
          <div style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.18)', borderRadius: '10px', padding: '0.75rem 1rem', fontSize: '0.82rem', color: 'rgba(255,255,255,0.5)' }}>
            ⏳ <strong style={{ color: '#fbbf24' }}>{stats.pending}</strong> referral{stats.pending !== 1 ? 's' : ''} pending — you'll earn +200 XP each once their first submission is approved.
          </div>
        )}
      </div>

      {toast && (
        <div style={{ position: 'fixed', bottom: '2rem', left: '50%', transform: 'translateX(-50%)', background: 'rgba(10,14,24,0.97)', border: `1px solid ${toast.color}`, borderRadius: '12px', padding: '0.75rem 1.5rem', color: toast.color, fontWeight: 700, fontSize: '0.9rem', boxShadow: '0 8px 32px rgba(0,0,0,0.5)', zIndex: 10000, whiteSpace: 'nowrap', animation: 'toastPop 0.3s ease' }}>
          {toast.msg}
        </div>
      )}
    </>
  );
}
