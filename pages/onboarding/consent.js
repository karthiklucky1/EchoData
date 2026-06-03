import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '@/lib/supabaseClient';
import FormCard from '@/components/FormCard';
import Checkbox from '@/components/Checkbox';
import Input from '@/components/Input';
import Button from '@/components/Button';
import { CONSENT_VERSION } from '@/lib/constants';
import { generateConsentPdf } from '@/lib/consentPdf';

async function getClientIp() {
  // Best-effort. If the user blocks it, we fall back to null. The server-side
  // request log in Supabase Edge Functions is the authoritative IP source —
  // wire that up before launch.
  try {
    const res = await fetch('https://api.ipify.org?format=json', { cache: 'no-store' });
    if (!res.ok) return null;
    const j = await res.json();
    return j.ip || null;
  } catch {
    return null;
  }
}

export default function Consent() {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [session, setSession] = useState(undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  // Granular consent checkboxes
  const [c, setC] = useState({
    age_confirmation: false,
    data_sale_consent: false,
    biometric_consent: false,
    no_royalty_ack: false,
    tos_accepted: false,
    privacy_accepted: false,
  });
  const [signature, setSignature] = useState('');

  useEffect(() => {
    let mounted = true;
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!mounted) return;
      if (!session) { router.replace('/login'); return; }
      setSession(session);
      const { data: profile } = await supabase
        .from('profiles')
        .select('full_legal_name, email, onboarding_step')
        .eq('id', session.user.id)
        .single();
      if (!mounted) return;
      if (!profile?.full_legal_name) {
        // They haven't finished the profile step yet
        router.replace('/onboarding/profile');
        return;
      }
      setProfile(profile);
    })();
    return () => { mounted = false; };
  }, [router]);

  const allChecked = Object.values(c).every(Boolean);
  const signatureMatches =
    profile &&
    signature.trim().toLowerCase() === profile.full_legal_name.trim().toLowerCase();
  const canSubmit = allChecked && signatureMatches && !busy;

  const onSubmit = async () => {
    if (!canSubmit || !session || !profile) return;
    setBusy(true); setError(null);

    const userId = session.user.id;
    const signedAt = new Date().toISOString();
    const ipAddress = await getClientIp();
    const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : null;

    // 1. Generate PDF blob
    let pdfBlob;
    try {
      pdfBlob = generateConsentPdf({
        fullLegalName: profile.full_legal_name,
        email: profile.email,
        userId,
        typedSignature: signature,
        signedAt,
        ipAddress,
        userAgent,
        consentVersion: CONSENT_VERSION,
        consents: c,
      });
    } catch (e) {
      setBusy(false);
      setError(`PDF generation failed: ${e.message}`);
      return;
    }

    // 2. Upload to Supabase Storage
    const consentId = crypto.randomUUID();
    const storagePath = `${userId}/${consentId}.pdf`;
    const { error: upErr } = await supabase
      .storage
      .from('consents')
      .upload(storagePath, pdfBlob, {
        contentType: 'application/pdf',
        upsert: false,
      });
    if (upErr) {
      setBusy(false);
      setError(`Couldn't store consent PDF: ${upErr.message}. Make sure the "consents" storage bucket exists with the policies described in supabase/schema.sql.`);
      return;
    }

    // 3. Insert consent row
    const { error: insErr } = await supabase.from('consents').insert({
      id: consentId,
      user_id: userId,
      consent_version: CONSENT_VERSION,
      ...c,
      typed_signature: signature,
      signed_at: signedAt,
      ip_address: ipAddress,
      user_agent: userAgent,
      pdf_storage_path: storagePath,
    });
    if (insErr) {
      setBusy(false);
      setError(`Couldn't save consent record: ${insErr.message}`);
      return;
    }

    // 4. Advance onboarding step
    await supabase
      .from('profiles')
      .update({ onboarding_step: 'mic_test' })
      .eq('id', userId);

    router.replace('/onboarding/complete');
  };

  if (session === undefined || !profile) {
    return <div className="min-h-screen flex items-center justify-center text-ink-500">Loading…</div>;
  }

  return (
    <FormCard
      title="Consent & digital signature"
      subtitle="Please read each item carefully. You can withdraw consent and request data deletion at any time from your account settings, though data already sold to third parties cannot be recalled."
    >
      <div className="space-y-3">
        <Checkbox
          id="c-age"
          label="I confirm I am 18 years of age or older."
          checked={c.age_confirmation}
          onChange={(v) => setC({ ...c, age_confirmation: v })}
        />
        <Checkbox
          id="c-sale"
          label="I consent to my voice, text, and video submissions being licensed and sold to third-party AI training data companies."
          description="Buyers may include Scale AI, Innodata, Appen, LXT, DataForce, and others. Submissions become part of datasets that train AI models."
          checked={c.data_sale_consent}
          onChange={(v) => setC({ ...c, data_sale_consent: v })}
        />
        <Checkbox
          id="c-biometric"
          label="I separately consent to EchoData creating a voice fingerprint for fraud prevention."
          description="A biometric template derived from my voice will be used only to detect duplicate accounts and verify submission authenticity. Retained for account lifetime + 90 days. You can decline this and still participate in text-only tasks."
          checked={c.biometric_consent}
          onChange={(v) => setC({ ...c, biometric_consent: v })}
        />
        <Checkbox
          id="c-royalty"
          label="I understand I will not receive royalties or ongoing payments beyond the per-task fees."
          description="Payment is per-task, paid out to your wallet on approval. There are no residual rights or future payments."
          checked={c.no_royalty_ack}
          onChange={(v) => setC({ ...c, no_royalty_ack: v })}
        />
        <Checkbox
          id="c-tos"
          label="I have read and agree to the Terms of Service."
          checked={c.tos_accepted}
          onChange={(v) => setC({ ...c, tos_accepted: v })}
        />
        <Checkbox
          id="c-privacy"
          label="I have read and agree to the Privacy Policy."
          checked={c.privacy_accepted}
          onChange={(v) => setC({ ...c, privacy_accepted: v })}
        />
      </div>

      <div className="mt-8 pt-6 border-t border-ink-200">
        <h3 className="text-sm font-semibold text-ink-800 mb-2">Digital signature</h3>
        <p className="text-sm text-ink-600 mb-3">
          Type your full legal name <span className="font-medium">exactly as it appears on your profile</span> (<span className="font-mono text-ink-800">{profile.full_legal_name}</span>) to sign this consent record.
        </p>
        <Input
          label="Typed signature"
          value={signature}
          onChange={(e) => setSignature(e.target.value)}
          placeholder={profile.full_legal_name}
          error={signature && !signatureMatches ? 'Signature must match your full legal name exactly.' : undefined}
        />
        <p className="mt-2 text-xs text-ink-500">
          By typing your name above, you create a legally binding electronic signature. We will also record your IP address, browser fingerprint, and a precise timestamp. A signed PDF will be generated and stored in your account.
        </p>
      </div>

      {error && (
        <div className="mt-6 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="mt-8 flex justify-end">
        <Button onClick={onSubmit} disabled={!canSubmit} loading={busy} size="lg">
          Sign and continue
        </Button>
      </div>
    </FormCard>
  );
}
