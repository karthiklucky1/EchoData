import { createClient } from '@supabase/supabase-js';
import Link from 'next/link';
import { useEffect } from 'react';

export default function InviteLanding({ code, handle, level }) {
  // Store the referral code in sessionStorage so signup.js can read it
  useEffect(() => {
    if (code) sessionStorage.setItem('echo_pending_ref', code);
  }, [code]);

  return (
    <div style={{ minHeight: '100vh', background: '#090d16', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', fontFamily: "'Outfit', 'Inter', sans-serif" }}>
      <style>{`
        @keyframes fadeUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
        @keyframes pulse2 { 0%,100%{box-shadow:0 0 0 0 rgba(16,185,129,0.4);} 60%{box-shadow:0 0 0 14px rgba(16,185,129,0);} }
        .invite-card { animation: fadeUp 0.6s ease both; }
        .cta-btn { animation: pulse2 2.5s infinite; }
      `}</style>

      {/* Noise-free background glow */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', background: 'radial-gradient(circle at 30% 30%, rgba(16,185,129,0.07) 0%, transparent 55%), radial-gradient(circle at 75% 70%, rgba(99,102,241,0.05) 0%, transparent 50%)' }} />

      <div className="invite-card" style={{ maxWidth: '480px', width: '100%', textAlign: 'center', position: 'relative' }}>

        {/* Logo */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', marginBottom: '2.5rem' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg, #10b981, #6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '1.1rem', color: '#fff' }}>E</div>
          <span style={{ fontWeight: '700', fontSize: '1.1rem', color: '#f8fafc' }}>EchoData</span>
        </div>

        {/* Invite badge */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '20px', padding: '0.35rem 1rem', marginBottom: '1.75rem' }}>
          <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
          <span style={{ fontSize: '0.82rem', color: '#10b981', fontWeight: '600' }}>Personal invitation</span>
        </div>

        {/* Inviter avatar */}
        <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1, #10b981)', margin: '0 auto 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', fontWeight: '800', color: '#fff', border: '3px solid rgba(255,255,255,0.08)' }}>
          {handle ? handle.slice(0, 2).toUpperCase() : 'EC'}
        </div>
        <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Invited by</div>
        <div style={{ fontSize: '1.4rem', fontWeight: '800', color: '#f8fafc', marginBottom: '0.3rem' }}>{handle || 'An EchoData contributor'}</div>
        <div style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.4)', marginBottom: '2.5rem' }}>Level {level} contributor</div>

        {/* Main card */}
        <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '20px', padding: '2rem', marginBottom: '1.5rem' }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#f8fafc', margin: '0 0 0.75rem', lineHeight: '1.2' }}>
            Get paid to train AI
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.95rem', lineHeight: '1.6', margin: '0 0 1.75rem' }}>
            Record your voice, complete text tasks, and earn real money. Your friend already earns with EchoData — now it's your turn.
          </p>

          {/* Perks */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1.75rem', textAlign: 'left' }}>
            {[
              { icon: '🎁', text: '+200 bonus XP when you sign up with this link' },
              { icon: '💰', text: 'Earn $5–$10/hr on voice, text & video tasks' },
              { icon: '🥚', text: 'Hatch your AI companion as you level up' },
              { icon: '🔒', text: 'Anonymous handle — your identity stays private' },
            ].map((p, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                <span style={{ fontSize: '1.1rem', lineHeight: '1.4' }}>{p.icon}</span>
                <span style={{ fontSize: '0.88rem', color: 'rgba(255,255,255,0.65)', lineHeight: '1.4' }}>{p.text}</span>
              </div>
            ))}
          </div>

          {/* Bonus code display */}
          <div style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: '12px', padding: '0.85rem', marginBottom: '1.5rem' }}>
            <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.3rem' }}>Your bonus code (auto-applied)</div>
            <div style={{ fontFamily: "'Courier New', monospace", fontSize: '1.6rem', fontWeight: '800', letterSpacing: '0.2em', color: '#10b981' }}>{code}</div>
          </div>

          <Link href={`/signup?ref=${code}`}>
            <button className="cta-btn" style={{ width: '100%', padding: '1rem', background: 'linear-gradient(135deg, #10b981, #059669)', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '1.05rem', fontWeight: '700', cursor: 'pointer', transition: 'transform 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'none'}
            >
              Claim +200 XP &amp; Sign Up Free →
            </button>
          </Link>
        </div>

        {/* Trust footer */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
          {['No fees', '18+ only', 'Biometric consent required'].map(t => (
            <span key={t} style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)' }}>✓ {t}</span>
          ))}
        </div>
        <div style={{ marginTop: '1rem', fontSize: '0.72rem', color: 'rgba(255,255,255,0.2)' }}>
          Already have an account? <Link href="/login" style={{ color: 'rgba(255,255,255,0.4)', textDecoration: 'underline' }}>Log in</Link>
        </div>
      </div>
    </div>
  );
}

export async function getServerSideProps({ params }) {
  const { code } = params;

  if (!code || typeof code !== 'string' || !/^[A-Z0-9]{6,12}$/i.test(code)) {
    return { notFound: true };
  }

  const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false } }
  );

  const { data: referrer } = await supabaseAdmin
    .from('users')
    .select('anonymous_handle, hatchling_level')
    .eq('referral_code', code.toUpperCase())
    .maybeSingle();

  if (!referrer) return { notFound: true };

  return {
    props: {
      code: code.toUpperCase(),
      handle: referrer.anonymous_handle ?? null,
      level: referrer.hatchling_level ?? 1,
    },
  };
}
