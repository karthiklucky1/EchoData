import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '@/lib/supabaseClient';
import FormCard from '@/components/FormCard';
import Input from '@/components/Input';
import Select from '@/components/Select';
import Button from '@/components/Button';
import Checkbox from '@/components/Checkbox';
import ProgressIndicator from '@/components/ProgressIndicator';
import {
  COUNTRIES,
  LANGUAGES,
  FLUENCY_LEVELS,
  GENDER_OPTIONS,
  EDUCATION_LEVELS,
  REFERRAL_SOURCES,
} from '@/lib/constants';

const STEPS = ['Identity', 'Location', 'Phone', 'Languages', 'Background'];

function ageFromDob(dob) {
  if (!dob) return null;
  const d = new Date(dob);
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
  return age;
}

export default function OnboardingProfile() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [info, setInfo] = useState(null);

  // Guard: must be logged in
  const [session, setSession] = useState(undefined); // undefined = loading
  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      if (!data.session) router.replace('/login');
      else setSession(data.session);
    });
    return () => { mounted = false; };
  }, [router]);

  // Form state
  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('');
  const [country, setCountry] = useState('');
  const [stateRegion, setStateRegion] = useState('');
  const [city, setCity] = useState('');
  const [accent, setAccent] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [phoneOtpSent, setPhoneOtpSent] = useState(false);
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [phoneSkipped, setPhoneSkipped] = useState(false);
  const [nativeLanguage, setNativeLanguage] = useState('');
  const [otherLanguages, setOtherLanguages] = useState([]); // [{language, fluency, can_read, can_write}]
  const [education, setEducation] = useState('');
  const [occupation, setOccupation] = useState('');
  const [referral, setReferral] = useState('');

  const accentOptions = useMemo(() => {
    const c = COUNTRIES.find((c) => c.code === country);
    return c?.accents || [];
  }, [country]);

  // Step validators
  const stepValid = useMemo(() => {
    if (step === 1) {
      const age = ageFromDob(dob);
      return fullName.trim().length >= 2 && age !== null && age >= 18 && !!gender;
    }
    if (step === 2) {
      return !!country && !!stateRegion && !!city && !!accent;
    }
    if (step === 3) {
      return phoneVerified || phoneSkipped;
    }
    if (step === 4) {
      return !!nativeLanguage;
    }
    if (step === 5) {
      return !!education;
    }
    return false;
  }, [step, fullName, dob, gender, country, stateRegion, city, accent, phoneVerified, phoneSkipped, nativeLanguage, education]);

  // ─── Phone OTP ─────────────────────────────────────────────────────────────
  const sendPhoneOtp = async () => {
    setError(null); setInfo(null);
    if (!/^\+\d{8,15}$/.test(phone)) {
      setError('Enter your phone in international format, e.g. +15551234567.');
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ phone });
    setBusy(false);
    if (error) {
      // Most common: SMS provider not configured in Supabase project.
      setError(`${error.message}. If you haven't configured an SMS provider in your Supabase project yet, you can skip phone verification for now.`);
      return;
    }
    setPhoneOtpSent(true);
    setInfo(`We sent a 6-digit code to ${phone}.`);
  };

  const verifyPhoneOtp = async () => {
    setError(null); setInfo(null);
    if (otp.length !== 6) { setError('Enter the 6-digit code.'); return; }
    setBusy(true);
    const { error } = await supabase.auth.verifyOtp({
      phone,
      token: otp,
      type: 'phone_change',
    });
    setBusy(false);
    if (error) { setError(error.message); return; }
    setPhoneVerified(true);
    setInfo('Phone verified.');
  };

  // ─── Language editing ─────────────────────────────────────────────────────
  const addLanguage = () => {
    setOtherLanguages((prev) => [
      ...prev,
      { language: '', fluency: 'conversational', can_read: false, can_write: false },
    ]);
  };
  const updateLanguage = (i, patch) => {
    setOtherLanguages((prev) => prev.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));
  };
  const removeLanguage = (i) => {
    setOtherLanguages((prev) => prev.filter((_, idx) => idx !== i));
  };

  // ─── Submit ───────────────────────────────────────────────────────────────
  const onFinish = async () => {
    if (!session) return;
    setBusy(true); setError(null);
    const userId = session.user.id;

    // 1. Update profile row
    const { error: pErr } = await supabase
      .from('profiles')
      .update({
        full_legal_name: fullName,
        date_of_birth: dob,
        gender,
        country,
        state_region: stateRegion,
        city,
        accent_dialect: accent,
        phone: phoneVerified ? phone : null,
        native_language: nativeLanguage,
        education_level: education,
        occupation: occupation || null,
        referral_source: referral || null,
        onboarding_step: 'consent',
      })
      .eq('id', userId);
    if (pErr) { setBusy(false); setError(pErr.message); return; }

    // 2. Insert native language as a user_languages row at fluency='native'
    const langRows = [
      {
        user_id: userId,
        language: nativeLanguage,
        fluency: 'native',
        can_read: true,
        can_write: true,
      },
      ...otherLanguages
        .filter((l) => l.language)
        .map((l) => ({ user_id: userId, ...l })),
    ];
    // Upsert in case the user goes back and resubmits
    const { error: lErr } = await supabase
      .from('user_languages')
      .upsert(langRows, { onConflict: 'user_id,language' });
    if (lErr) { setBusy(false); setError(lErr.message); return; }

    router.replace('/onboarding/consent');
  };

  if (session === undefined) {
    return <div className="min-h-screen flex items-center justify-center text-ink-500">Loading…</div>;
  }

  return (
    <FormCard
      title="Tell us about yourself"
      subtitle="This helps us match you with the right tasks. Buyers also look for specific demographics — accurate answers mean more tasks for you."
    >
      <ProgressIndicator steps={STEPS} current={step} />

      <div className="mt-8 space-y-4">
        {/* Step 1: Identity */}
        {step === 1 && (
          <>
            <Input
              label="Full legal name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              hint="As it appears on government ID. Required for payouts."
              required
            />
            <Input
              label="Date of birth"
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              hint={dob && ageFromDob(dob) < 18 ? 'You must be 18 or older to participate.' : 'You must be at least 18 years old.'}
              error={dob && ageFromDob(dob) < 18 ? 'Sorry — EchoData is restricted to adults.' : undefined}
              required
            />
            <Select
              label="Gender"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              placeholder="Select gender"
              options={GENDER_OPTIONS}
              required
            />
          </>
        )}

        {/* Step 2: Location */}
        {step === 2 && (
          <>
            <Select
              label="Country"
              value={country}
              onChange={(e) => { setCountry(e.target.value); setAccent(''); }}
              placeholder="Select country"
              options={COUNTRIES.map((c) => ({ value: c.code, label: c.name }))}
              required
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="State / Region / Province" value={stateRegion} onChange={(e) => setStateRegion(e.target.value)} required />
              <Input label="City" value={city} onChange={(e) => setCity(e.target.value)} required />
            </div>
            <Select
              label="Accent or regional dialect"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              placeholder={country ? 'Select your accent' : 'Pick a country first'}
              options={accentOptions}
              disabled={!country}
              hint="Buyers often request specific accents. Be accurate."
              required
            />
          </>
        )}

        {/* Step 3: Phone */}
        {step === 3 && (
          <>
            <div className="bg-ink-50 border border-ink-200 rounded-lg p-4 text-sm text-ink-700">
              We verify a phone number to prevent duplicate accounts. One phone = one EchoData account.
            </div>
            <Input
              label="Phone number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+15551234567"
              hint="Include country code with a + prefix."
              disabled={phoneVerified}
              required
            />
            {!phoneOtpSent && !phoneVerified && (
              <div className="flex gap-2">
                <Button onClick={sendPhoneOtp} loading={busy}>Send verification code</Button>
                <Button variant="ghost" onClick={() => setPhoneSkipped(true)}>Skip for now</Button>
              </div>
            )}
            {phoneOtpSent && !phoneVerified && (
              <>
                <Input
                  label="6-digit verification code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  inputMode="numeric"
                  placeholder="123456"
                  required
                />
                <div className="flex gap-2">
                  <Button onClick={verifyPhoneOtp} loading={busy}>Verify code</Button>
                  <Button variant="ghost" onClick={() => { setPhoneOtpSent(false); setOtp(''); }}>Change number</Button>
                </div>
              </>
            )}
            {phoneVerified && (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-sm text-emerald-800">
                ✓ Phone verified: {phone}
              </div>
            )}
            {phoneSkipped && !phoneVerified && (
              <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-sm text-amber-800">
                You&apos;ve skipped phone verification. You&apos;ll be asked again before your first payout.
              </div>
            )}
          </>
        )}

        {/* Step 4: Languages */}
        {step === 4 && (
          <>
            <Select
              label="Native language"
              value={nativeLanguage}
              onChange={(e) => setNativeLanguage(e.target.value)}
              placeholder="Select native language"
              options={LANGUAGES}
              hint="The language you grew up speaking at home."
              required
            />

            <div className="pt-2">
              <h3 className="text-sm font-medium text-ink-800 mb-2">Other languages you speak</h3>
              <p className="text-sm text-ink-500 mb-3">More languages = more task opportunities. Be honest about fluency.</p>
              {otherLanguages.map((lang, i) => (
                <div key={i} className="rounded-lg border border-ink-200 p-4 mb-3 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <Select
                      label="Language"
                      value={lang.language}
                      onChange={(e) => updateLanguage(i, { language: e.target.value })}
                      placeholder="Select language"
                      options={LANGUAGES.filter((l) => l !== nativeLanguage)}
                    />
                    <button
                      type="button"
                      onClick={() => removeLanguage(i)}
                      className="text-sm text-ink-500 hover:text-red-600 mt-7"
                      aria-label="Remove language"
                    >
                      Remove
                    </button>
                  </div>
                  <Select
                    label="Fluency"
                    value={lang.fluency}
                    onChange={(e) => updateLanguage(i, { fluency: e.target.value })}
                    options={FLUENCY_LEVELS.map((f) => ({
                      value: f,
                      label: f[0].toUpperCase() + f.slice(1),
                    }))}
                  />
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Checkbox
                      id={`read-${i}`}
                      label="I can read this language"
                      checked={lang.can_read}
                      onChange={(v) => updateLanguage(i, { can_read: v })}
                    />
                    <Checkbox
                      id={`write-${i}`}
                      label="I can write this language"
                      checked={lang.can_write}
                      onChange={(v) => updateLanguage(i, { can_write: v })}
                    />
                  </div>
                </div>
              ))}
              <Button variant="secondary" onClick={addLanguage} size="sm">+ Add another language</Button>
            </div>
          </>
        )}

        {/* Step 5: Background */}
        {step === 5 && (
          <>
            <Select
              label="Education level"
              value={education}
              onChange={(e) => setEducation(e.target.value)}
              placeholder="Select education level"
              options={EDUCATION_LEVELS}
              required
            />
            <Input
              label="Occupation"
              value={occupation}
              onChange={(e) => setOccupation(e.target.value)}
              hint="Optional. Helps buyers find domain experts."
            />
            <Select
              label="How did you hear about us?"
              value={referral}
              onChange={(e) => setReferral(e.target.value)}
              placeholder="Select referral source"
              options={REFERRAL_SOURCES}
            />
          </>
        )}

        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
        {info && !error && (
          <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-sm text-emerald-800">
            {info}
          </div>
        )}

        {/* Nav */}
        <div className="flex items-center justify-between pt-4 border-t border-ink-100 mt-6">
          <Button
            variant="ghost"
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            disabled={step === 1}
          >
            Back
          </Button>
          {step < STEPS.length ? (
            <Button
              onClick={() => { setError(null); setInfo(null); setStep((s) => s + 1); }}
              disabled={!stepValid}
            >
              Continue
            </Button>
          ) : (
            <Button onClick={onFinish} loading={busy} disabled={!stepValid}>
              Continue to consent
            </Button>
          )}
        </div>
      </div>
    </FormCard>
  );
}
