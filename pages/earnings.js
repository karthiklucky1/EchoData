import Link from 'next/link';
import { useEffect } from 'react';

const TASK_TYPES = [
  { icon: '🎙️', name: 'Voice Recording',   rate: '$0.80–$1.50', time: '3–5 min', desc: 'Read natural sentences aloud — legal, medical, news, business.' },
  { icon: '📝', name: 'Text / Translation', rate: '$0.50–$1.20', time: '5–8 min', desc: 'Translate or paraphrase prompts across supported languages.' },
  { icon: '🎬', name: 'Video Recording',    rate: '$1.50–$3.00', time: '5–10 min', desc: 'Lip-sync and facial expression tasks for AI vision models.' },
  { icon: '📖', name: 'Reading Aloud',      rate: '$0.60–$1.00', time: '3–4 min', desc: 'Read passages clearly to improve language model comprehension.' },
];

const REVIEW_STEPS = [
  { icon: '📤', title: 'You submit',        desc: 'Recording is uploaded and enters the review queue immediately.' },
  { icon: '🔍', title: 'Admin review',      desc: 'A human reviewer checks audio quality, script accuracy, and consent.' },
  { icon: '✅', title: 'Approved',          desc: 'Payout moves from Pending → Available in your wallet (1–3 days).' },
  { icon: '💸', title: 'Withdraw via UPI',  desc: 'Request withdrawal anytime. Minimum ₹5 (500 XP). Usually 1–2 hrs.' },
];

const REJECTION_REASONS = [
  'Background noise too high',
  'Script not read accurately — skipped words or sentences',
  'Recording too short or clipped',
  'Language did not match the assigned task',
  'Duplicate submission detected',
  'Microphone quality below minimum threshold',
];

export default function EarningsPage() {
  useEffect(() => {
    document.body.classList.add('premium-theme');
    return () => document.body.classList.remove('premium-theme');
  }, []);

  return (
    <div style={{ minHeight: '100vh', fontFamily: "'Outfit','Inter',sans-serif" }}>

      {/* Nav */}
      <nav style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, padding: '1rem 2rem', background: 'rgba(9,13,22,0.85)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', textDecoration: 'none' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'linear-gradient(135deg,#10b981,#6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', color: '#fff' }}>E</div>
          <span style={{ fontWeight: '700', color: '#f8fafc' }}>EchoData</span>
        </Link>
        <Link href="/signup">
          <button style={{ background: 'linear-gradient(135deg,#10b981,#059669)', border: 'none', borderRadius: '8px', padding: '0.5rem 1.25rem', color: '#fff', fontWeight: '700', cursor: 'pointer', fontSize: '0.9rem' }}>
            Start Earning
          </button>
        </Link>
      </nav>

      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '7rem 2rem 5rem' }}>

        {/* Hero */}
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '20px', padding: '0.35rem 1rem', marginBottom: '1.5rem' }}>
            <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
            <span style={{ fontSize: '0.82rem', color: '#10b981', fontWeight: '600' }}>Transparent payouts</span>
          </div>
          <h1 style={{ fontSize: 'clamp(2rem,5vw,3rem)', fontWeight: '800', color: '#f8fafc', margin: '0 0 1rem', lineHeight: '1.15' }}>
            How EchoData payouts work
          </h1>
          <p style={{ fontSize: '1.05rem', color: 'rgba(255,255,255,0.55)', maxWidth: '560px', margin: '0 auto', lineHeight: '1.65' }}>
            Every number here is real. We want you to know exactly what to expect before you contribute a single recording.
          </p>
        </div>

        {/* Task types + rates */}
        <section style={{ marginBottom: '3.5rem' }}>
          <h2 style={{ fontSize: '1.35rem', fontWeight: '700', color: '#f8fafc', marginBottom: '0.5rem' }}>Task types &amp; rates</h2>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
            Rates reflect a 1.0× Silver tier multiplier. Gold (1.5×) and Purple (2.0×) tiers earn proportionally more.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {TASK_TYPES.map((t, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '14px', padding: '1.1rem 1.4rem' }}>
                <span style={{ fontSize: '1.6rem', flexShrink: 0 }}>{t.icon}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: '700', color: '#f8fafc', fontSize: '0.95rem' }}>{t.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.45)', marginTop: '0.2rem' }}>{t.desc}</div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontWeight: '800', color: '#10b981', fontSize: '1rem' }}>{t.rate}</div>
                  <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.3)' }}>⏱ {t.time}</div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: '1rem', background: 'rgba(99,102,241,0.07)', border: '1px solid rgba(99,102,241,0.18)', borderRadius: '10px', padding: '0.85rem 1.1rem', fontSize: '0.84rem', color: 'rgba(255,255,255,0.5)' }}>
            💡 Effective hourly rate varies by task speed and audio setup. Most contributors average <strong style={{ color: 'rgba(255,255,255,0.75)' }}>$5–$10/hr</strong> once comfortable with the flow.
          </div>
        </section>

        {/* Review timeline */}
        <section style={{ marginBottom: '3.5rem' }}>
          <h2 style={{ fontSize: '1.35rem', fontWeight: '700', color: '#f8fafc', marginBottom: '0.5rem' }}>Review &amp; payout timeline</h2>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
            Typical turnaround is <strong style={{ color: 'rgba(255,255,255,0.65)' }}>1–3 business days</strong> from submission to approved.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: '1rem' }}>
            {REVIEW_STEPS.map((s, i) => (
              <div key={i} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '14px', padding: '1.25rem', position: 'relative' }}>
                {i < REVIEW_STEPS.length - 1 && (
                  <div style={{ position: 'absolute', top: '50%', right: '-0.6rem', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.15)', fontSize: '1.2rem', display: 'none' }}>›</div>
                )}
                <div style={{ fontSize: '1.6rem', marginBottom: '0.65rem' }}>{s.icon}</div>
                <div style={{ fontSize: '0.65rem', fontWeight: '700', color: '#10b981', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.3rem' }}>Step {i + 1}</div>
                <div style={{ fontWeight: '700', color: '#f8fafc', fontSize: '0.9rem', marginBottom: '0.4rem' }}>{s.title}</div>
                <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.45)', lineHeight: '1.5' }}>{s.desc}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Withdrawal minimums */}
        <section style={{ marginBottom: '3.5rem' }}>
          <h2 style={{ fontSize: '1.35rem', fontWeight: '700', color: '#f8fafc', marginBottom: '1.25rem' }}>Withdrawal rules</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {[
              { label: 'Minimum withdrawal', value: '500 XP = ₹5' },
              { label: 'Conversion rate',    value: '100 XP = ₹1' },
              { label: 'Payment method',     value: 'UPI (India)' },
              { label: 'Processing time',    value: '1–2 hours after request' },
              { label: 'Withdrawal limit',   value: 'No daily cap on approved balance' },
            ].map((r, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.85rem 1.1rem', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '10px' }}>
                <span style={{ fontSize: '0.88rem', color: 'rgba(255,255,255,0.5)' }}>{r.label}</span>
                <span style={{ fontSize: '0.88rem', fontWeight: '700', color: '#f8fafc' }}>{r.value}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Common rejection reasons */}
        <section style={{ marginBottom: '3.5rem' }}>
          <h2 style={{ fontSize: '1.35rem', fontWeight: '700', color: '#f8fafc', marginBottom: '0.5rem' }}>Why submissions get rejected</h2>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.88rem', marginBottom: '1.25rem' }}>
            Rejected submissions are not paid. Here's what causes rejections so you can avoid them.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {REJECTION_REASONS.map((r, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1.1rem', background: 'rgba(239,68,68,0.04)', border: '1px solid rgba(239,68,68,0.12)', borderRadius: '10px' }}>
                <span style={{ color: '#ef4444', fontSize: '0.9rem', flexShrink: 0 }}>✕</span>
                <span style={{ fontSize: '0.86rem', color: 'rgba(255,255,255,0.55)' }}>{r}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: '1rem', background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.18)', borderRadius: '10px', padding: '0.85rem 1.1rem', fontSize: '0.84rem', color: 'rgba(255,255,255,0.5)' }}>
            ✓ If rejected, you keep your data and can re-record the same task. Rejections do not affect your account standing unless repeated.
          </div>
        </section>

        {/* Biometric / privacy summary */}
        <section style={{ marginBottom: '3.5rem' }}>
          <h2 style={{ fontSize: '1.35rem', fontWeight: '700', color: '#f8fafc', marginBottom: '1.25rem' }}>Data &amp; privacy</h2>
          <div style={{ background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.15)', borderRadius: '14px', padding: '1.5rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {[
                ['Biometric consent', 'Collected separately before any task is unlocked. You can withdraw consent at any time.'],
                ['Anonymous identity', 'You are assigned a random handle (e.g. NeonPhoenix342). Your real name is never shown publicly.'],
                ['Voice/video usage', 'Recordings are used solely to train AI models operated by EchoData and its licensed partners.'],
                ['Data deletion', 'Request deletion at any time via Settings. Approved payouts are not reversed on deletion.'],
                ['No third-party sale', 'Your data is never sold to advertising networks or data brokers.'],
              ].map(([title, desc], i) => (
                <div key={i} style={{ display: 'flex', gap: '0.85rem' }}>
                  <span style={{ color: '#6366f1', flexShrink: 0, marginTop: '0.1rem' }}>🔒</span>
                  <div>
                    <div style={{ fontWeight: '700', color: '#f8fafc', fontSize: '0.9rem', marginBottom: '0.2rem' }}>{title}</div>
                    <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.45)', lineHeight: '1.5' }}>{desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <div style={{ textAlign: 'center', background: 'linear-gradient(135deg,rgba(16,185,129,0.08),rgba(99,102,241,0.06))', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '20px', padding: '3rem 2rem' }}>
          <h2 style={{ fontSize: '1.6rem', fontWeight: '800', color: '#f8fafc', margin: '0 0 0.75rem' }}>Ready to start earning?</h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', marginBottom: '2rem', fontSize: '0.95rem' }}>
            Sign up free. No cost, no subscription. You're paid for approved work only.
          </p>
          <Link href="/signup">
            <button style={{ background: 'linear-gradient(135deg,#10b981,#059669)', border: 'none', borderRadius: '12px', padding: '1rem 2.5rem', color: '#fff', fontSize: '1.05rem', fontWeight: '700', cursor: 'pointer' }}>
              Create Free Account →
            </button>
          </Link>
          <div style={{ marginTop: '1.25rem', fontSize: '0.78rem', color: 'rgba(255,255,255,0.25)' }}>
            Must be 18 or older · Biometric consent collected separately
          </div>
        </div>
      </div>

      <footer style={{ borderTop: '1px solid rgba(255,255,255,0.05)', padding: '2rem', textAlign: 'center', color: 'rgba(255,255,255,0.2)', fontSize: '0.82rem' }}>
        © 2026 EchoData · <Link href="/" style={{ color: 'rgba(255,255,255,0.3)', textDecoration: 'none' }}>Home</Link> · <Link href="/signup" style={{ color: 'rgba(255,255,255,0.3)', textDecoration: 'none' }}>Sign Up</Link>
      </footer>
    </div>
  );
}
