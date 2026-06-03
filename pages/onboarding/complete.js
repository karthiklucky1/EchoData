import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '@/lib/supabaseClient';
import FormCard from '@/components/FormCard';
import Button from '@/components/Button';

// Placeholder for the device/mic test screen (Step 3) and the dashboard (Step 4).
// Step 2 ends here.

export default function OnboardingComplete() {
  const router = useRouter();
  const [session, setSession] = useState(undefined);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) router.replace('/login');
      else setSession(data.session);
    });
  }, [router]);

  const onLogout = async () => {
    await supabase.auth.signOut();
    router.replace('/');
  };

  if (session === undefined) {
    return <div className="min-h-screen flex items-center justify-center text-ink-500">Loading…</div>;
  }

  return (
    <FormCard
      title="You're all set for now"
      subtitle="Profile, consent, and digital signature are recorded."
    >
      <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-800">
        ✓ Profile saved<br />
        ✓ Languages recorded<br />
        ✓ Consent and digital signature on file (PDF stored)
      </div>

      <div className="mt-6 rounded-lg bg-ink-50 border border-ink-200 p-4 text-sm text-ink-700">
        <p className="font-medium text-ink-800 mb-1">Coming next (Step 3):</p>
        <p>The microphone + device test. Once that passes, your dashboard unlocks and you can start earning.</p>
      </div>

      <div className="mt-8 flex justify-between">
        <Button variant="ghost" onClick={onLogout}>Log out</Button>
        <Button onClick={() => router.replace('/')}>Back to home</Button>
      </div>
    </FormCard>
  );
}
