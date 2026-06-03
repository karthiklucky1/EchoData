import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import PremiumSignupForm from '@/components/Onboarding/PremiumSignupForm';
import PremiumProfileForm from '@/components/Onboarding/PremiumProfileForm';
import PremiumConsentForm from '@/components/Onboarding/PremiumConsentForm';
import MicTestFlow from '@/components/DeviceTest/MicTestFlow';
import { supabase } from '@/lib/supabaseClient';

const STEPS = [
  { num: 1, label: 'Account' },
  { num: 2, label: 'Profile' },
  { num: 3, label: 'Consent' },
  { num: 4, label: 'Mic Test' },
];

export default function PremiumFlow() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [data, setData] = useState({});

  useEffect(() => {
    document.body.classList.add('premium-theme');
    return () => document.body.classList.remove('premium-theme');
  }, []);

  const handleNext = (stepData) => {
    setData(prev => ({ ...prev, ...stepData }));
    setStep(prev => prev + 1);
  };

  const handleBack = () => {
    setStep(prev => prev - 1);
  };

  const handleComplete = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase.from('users').upsert({
        id: user.id,
        email: user.email,
        phone: data.phone || null,
        full_name: data.fullName || null,
        dob: data.dobYear ? `${data.dobYear}-${String(data.dobMonth).padStart(2,'0')}-${String(data.dobDay).padStart(2,'0')}` : null,
        gender: data.gender || null,
        country: data.country || null,
        native_language: data.nativeLanguage || null,
        tier: 'Silver',
        current_streak: 0,
        longest_streak: 0,
        wallet_available: 0,
        wallet_pending: 0,
        lifetime_earnings: 0,
      });
    }
    router.push('/dashboard');
  };

  return (
    <div style={{ minHeight: '100vh', padding: '4rem 1rem', display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
      <div style={{ width: '100%', maxWidth: '620px' }}>

        {/* Stepper Header */}
        {step <= 4 && (
          <div style={{ marginBottom: '2.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative' }}>
              {/* Progress line */}
              <div style={{ position: 'absolute', top: '16px', left: '32px', right: '32px', height: '2px', background: 'var(--border-subtle)', zIndex: 0 }} />
              <div style={{ 
                position: 'absolute', top: '16px', left: '32px', 
                height: '2px', 
                width: `${((step - 1) / (STEPS.length - 1)) * 100}%`,
                background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))',
                transition: 'width 0.5s ease',
                zIndex: 1 
              }} />

              {STEPS.map((s) => (
                <div key={s.num} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', zIndex: 2 }}>
                  <div style={{
                    width: '32px', height: '32px', borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: '700', fontSize: '0.85rem',
                    background: step > s.num ? 'var(--accent-primary)' : step === s.num ? 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))' : 'var(--bg-secondary)',
                    border: step >= s.num ? 'none' : '2px solid var(--border-subtle)',
                    color: step >= s.num ? 'white' : 'var(--text-muted)',
                    boxShadow: step === s.num ? '0 0 16px var(--accent-glow)' : 'none',
                    transition: 'all 0.3s ease'
                  }}>
                    {step > s.num ? '✓' : s.num}
                  </div>
                  <span style={{ fontSize: '0.75rem', color: step >= s.num ? 'var(--accent-primary)' : 'var(--text-muted)', fontWeight: step === s.num ? '600' : '400', transition: 'color 0.3s ease' }}>
                    {s.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step Content */}
        {step === 1 && <PremiumSignupForm onNext={handleNext} />}
        {step === 2 && <PremiumProfileForm onNext={handleNext} onBack={handleBack} authData={data} />}
        {step === 3 && <PremiumConsentForm onNext={handleNext} onBack={handleBack} />}
        {step === 4 && (
          <div>
            <div className="premium-glass-panel animate-fade-in" style={{ padding: '2rem', marginBottom: '1rem' }}>
              <h2 className="premium-title" style={{ fontSize: '1.8rem' }}>Microphone Setup</h2>
              <p className="premium-subtitle">Let's verify your microphone meets our quality standards before you start earning.</p>
            </div>
            <MicTestFlow onComplete={handleNext} />
            <button 
              className="premium-btn premium-btn-secondary" 
              style={{ marginTop: '1rem', width: '100%' }} 
              onClick={handleBack}
            >
              ← Back
            </button>
          </div>
        )}

        {/* Step 5 — Success */}
        {step === 5 && (
          <div className="premium-glass-panel animate-fade-in" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🎉</div>
            <h2 className="premium-title">You're All Set!</h2>
            <p className="premium-subtitle" style={{ marginBottom: '2rem' }}>
              Your profile is complete and your mic is verified. Time to start earning!
            </p>
            <div className="grid-3" style={{ marginBottom: '2.5rem' }}>
              {[
                { emoji: '🔥', label: 'Streak Active', val: '1 day' },
                { emoji: '🏅', label: 'Starting Tier', val: 'Silver' },
                { emoji: '📋', label: 'Tasks Ready', val: '3 today' },
              ].map((item, i) => (
                <div key={i} style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '12px', padding: '1rem' }}>
                  <div style={{ fontSize: '1.5rem' }}>{item.emoji}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{item.label}</div>
                  <div style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--accent-primary)' }}>{item.val}</div>
                </div>
              ))}
            </div>
            <button className="premium-btn" onClick={handleComplete}>
              Go to Dashboard →
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
