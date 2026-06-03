import React, { useEffect } from 'react';
import Link from 'next/link';
import MicTestFlow from '@/components/DeviceTest/MicTestFlow';
import { useRouter } from 'next/router';
import { useAuthGuard } from '@/lib/useAuthGuard';

export default function DeviceTestPage() {
  const ready = useAuthGuard();
  const router = useRouter();
  if (!ready) return null;

  useEffect(() => {
    document.body.classList.add('premium-theme');
    return () => document.body.classList.remove('premium-theme');
  }, []);

  return (
    <div style={{ minHeight: '100vh', padding: '4rem 1rem', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ width: '100%', maxWidth: '560px' }}>
        
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Link href="/" style={{ textDecoration: 'none' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800' }}>E</div>
              <span style={{ fontWeight: '700', fontSize: '1.1rem', color: 'var(--text-primary)' }}>EchoData</span>
            </div>
          </Link>
        </div>

        <MicTestFlow onComplete={() => router.push('/dashboard')} />

        <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
          <Link href="/premium-flow" style={{ fontSize: '0.9rem', color: 'var(--text-muted)', textDecoration: 'none' }}>
            ← Back to Onboarding
          </Link>
        </div>
      </div>
    </div>
  );
}
