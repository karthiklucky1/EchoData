import Link from 'next/link';
import { useEffect } from 'react';

export default function Home() {
  useEffect(() => {
    document.body.classList.add('premium-theme');
    return () => document.body.classList.remove('premium-theme');
  }, []);

  const stats = [
    { value: '$5–$10', label: 'Per Hour Earned' },
    { value: '4 Types', label: 'Voice, Text, Video & More' },
    { value: '1.5x', label: 'Gold Tier Multiplier' },
    { value: '10min', label: 'Avg Task Duration' },
  ];

  const steps = [
    { icon: '🎭', title: 'Anonymous Sign Up', desc: 'Create a secure account with a system-generated handle. Keep your identity safe.' },
    { icon: '🥚', title: 'Hatch your Egg', desc: 'Get a digital Hatchling companion that grows, levels up, and unlocks rewards as you submit voice data.' },
    { icon: '🎙️', title: 'Social Clashes', desc: 'Match with players to play voice games like AI Taboo or 2-Minute debates to train AI dialogue.' },
    { icon: '⚔️', title: 'Stake & Earn', desc: 'Challenge peers with your points. One wins, one loses, and the companion evolves.' },
  ];

  return (
    <div style={{ minHeight: '100vh' }}>

      {/* Navbar */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        padding: '1rem 2rem',
        background: 'rgba(5, 11, 20, 0.8)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '1rem' }}>E</div>
          <span style={{ fontWeight: '700', fontSize: '1.1rem', color: 'var(--text-primary)' }}>EchoData</span>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <Link href="/login" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: '500', fontSize: '0.95rem' }}>Log in</Link>
          <Link href="/premium-flow">
            <button className="premium-btn" style={{ width: 'auto', padding: '0.5rem 1.25rem', fontSize: '0.9rem' }}>Get Started</button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '8rem 2rem 4rem', textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '20px', padding: '0.35rem 1rem', marginBottom: '2rem' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-primary)', display: 'inline-block', animation: 'pulse 2s infinite' }}></span>
          <span style={{ fontSize: '0.85rem', color: 'var(--accent-primary)', fontWeight: '600' }}>Now recruiting voice & text contributors</span>
        </div>

        <h1 className="premium-title" style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)', maxWidth: '900px', lineHeight: '1.1' }}>
          Get paid to help train the next generation of AI.
        </h1>

        <p className="premium-subtitle" style={{ fontSize: '1.2rem', maxWidth: '600px', margin: '1.5rem auto 2.5rem' }}>
          Hatch your AI companion, challenge other anonymous players in WebRTC voice clashes, and earn rewards by training next-gen conversational AI models.
        </p>

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <Link href="/premium-flow">
            <button className="premium-btn" style={{ width: 'auto', padding: '0.875rem 2rem', fontSize: '1.05rem' }}>
              Get started — it's free
            </button>
          </Link>
          <Link href="/dashboard">
            <button className="premium-btn premium-btn-secondary" style={{ width: 'auto', padding: '0.875rem 2rem', fontSize: '1.05rem' }}>
              See Dashboard Demo
            </button>
          </Link>
        </div>
        <p style={{ marginTop: '1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          You must be 18+ to participate. Biometric consent is collected separately.
        </p>

        {/* Floating stats bar */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1px', background: 'var(--border-subtle)', border: '1px solid var(--border-subtle)', borderRadius: '16px', overflow: 'hidden', marginTop: '5rem', width: '100%', maxWidth: '700px' }}>
          {stats.map((s, i) => (
            <div key={i} style={{ background: 'var(--bg-secondary)', padding: '1.5rem', textAlign: 'center' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: '800', background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{s.value}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section style={{ padding: '6rem 2rem', maxWidth: '1100px', margin: '0 auto' }}>
        <h2 style={{ fontSize: '2.5rem', fontWeight: '700', textAlign: 'center', marginBottom: '0.75rem', color: 'var(--text-primary)' }}>How it works</h2>
        <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '3rem', fontSize: '1.1rem' }}>Four simple steps from sign-up to payout.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
          {steps.map((step, i) => (
            <div key={i} className="premium-glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>{step.icon}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', fontWeight: '700', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Step {i + 1}</div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '0.75rem' }}>{step.title}</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: '1.6', margin: 0 }}>{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section style={{ padding: '6rem 2rem', textAlign: 'center' }}>
        <div style={{ maxWidth: '600px', margin: '0 auto', background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(6, 182, 212, 0.1))', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '24px', padding: '4rem 2rem' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '1rem' }}>Ready to start earning?</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '1rem' }}>Join thousands of contributors already building the AI of tomorrow.</p>
          <Link href="/premium-flow">
            <button className="premium-btn" style={{ width: 'auto', padding: '1rem 3rem', fontSize: '1.1rem' }}>
              Create Your Free Account
            </button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border-subtle)', padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
        © 2026 EchoData. All rights reserved.
      </footer>
    </div>
  );
}
