import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { supabase } from '@/lib/supabaseClient';
import FormCard from '@/components/FormCard';
import Input from '@/components/Input';
import Button from '@/components/Button';
import PasswordStrength, { scorePassword } from '@/components/PasswordStrength';

export default function Signup() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({});
  const [info, setInfo] = useState(null);

  // Persist referral code from ?ref= query or sessionStorage (set by /r/[code] landing)
  const refCode = router.query.ref || (typeof window !== 'undefined' ? sessionStorage.getItem('echo_pending_ref') : null);
  if (refCode && typeof window !== 'undefined') sessionStorage.setItem('echo_pending_ref', String(refCode).toUpperCase());

  const validate = () => {
    const e = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email.';
    const { score } = scorePassword(password);
    if (score < 4) e.password = 'Password is too weak. Use 12+ chars with mixed case, number, and symbol.';
    if (password !== confirm) e.confirm = "Passwords don't match.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (ev) => {
    ev.preventDefault();
    setInfo(null);
    if (!validate()) return;
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: typeof window !== 'undefined' ? `${window.location.origin}/onboarding/profile` : undefined,
      },
    });
    setBusy(false);
    if (error) {
      setErrors({ form: error.message });
      return;
    }
    // If "Confirm email" is enabled in Supabase Auth settings (default), the
    // user needs to click the email link before they can log in. If disabled,
    // they have a session immediately and we can route them to onboarding.
    if (data?.session) {
      // Redeem pending referral code immediately (session available)
      const pendingRef = typeof window !== 'undefined' ? sessionStorage.getItem('echo_pending_ref') : null;
      if (pendingRef && data.session.access_token) {
        fetch('/api/referral/redeem', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session.access_token}` },
          body: JSON.stringify({ code: pendingRef }),
        }).then(() => sessionStorage.removeItem('echo_pending_ref')).catch(() => {});
      }
      router.replace('/onboarding/profile');
    } else {
      setInfo(`We sent a verification link to ${email}. Open it on this device to continue.`);
    }
  };

  return (
    <FormCard
      title="Create your EchoData account"
      subtitle={refCode
        ? `Invited with code ${refCode} — +200 bonus XP will be added to your account.`
        : "We'll send a verification link to your email next."}
      footer={<>Already have an account? <Link href="/login" className="text-brand-700 font-medium hover:underline">Log in</Link></>}
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          placeholder="you@example.com"
        />
        <div>
          <Input
            label="Password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            placeholder="At least 12 characters"
          />
          <PasswordStrength password={password} />
        </div>
        <Input
          label="Confirm password"
          name="confirm"
          type="password"
          autoComplete="new-password"
          required
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={errors.confirm}
        />

        {errors.form && (
          <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
            {errors.form}
          </div>
        )}
        {info && (
          <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-sm text-emerald-800">
            {info}
          </div>
        )}

        <Button type="submit" size="lg" loading={busy} className="w-full">
          Create account
        </Button>
        <p className="text-xs text-ink-500 leading-relaxed">
          By creating an account you agree to receive transactional emails about your submissions and payouts. You&apos;ll grant data-use consent in a later step before any tasks are unlocked.
        </p>
      </form>
    </FormCard>
  );
}
