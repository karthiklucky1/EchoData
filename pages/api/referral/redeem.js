import { createClient } from '@supabase/supabase-js';
import { apiLimit } from '@/lib/rateLimit';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } }
);

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  if (!apiLimit(req, res)) return;

  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token' });

  const { data: { user }, error: authErr } = await supabaseAdmin.auth.getUser(token);
  if (authErr || !user) return res.status(401).json({ error: 'Unauthorized' });

  const { code } = req.body;
  if (!code || typeof code !== 'string' || code.length < 6 || code.length > 12) {
    return res.status(400).json({ error: 'Invalid referral code format.' });
  }

  const normalizedCode = code.trim().toUpperCase();

  // ── Fraud check 1: Has this user already redeemed any code? ──────────
  const { data: alreadyRedeemed } = await supabaseAdmin
    .from('referrals')
    .select('id')
    .eq('referred_id', user.id)
    .maybeSingle();

  if (alreadyRedeemed) {
    return res.status(409).json({ error: 'You have already redeemed a referral code.' });
  }

  // ── Find referrer by code ─────────────────────────────────────────────
  const { data: referrerRow } = await supabaseAdmin
    .from('users')
    .select('id, referral_code, xp_points')
    .eq('referral_code', normalizedCode)
    .maybeSingle();

  if (!referrerRow) {
    return res.status(404).json({ error: 'Referral code not found.' });
  }

  // ── Fraud check 2: Can't self-refer ───────────────────────────────────
  if (referrerRow.id === user.id) {
    return res.status(400).json({ error: "You can't use your own referral code." });
  }

  // ── Fetch referred user row ───────────────────────────────────────────
  const { data: referredRow } = await supabaseAdmin
    .from('users')
    .select('xp_points')
    .eq('id', user.id)
    .maybeSingle();

  const referredXp = referredRow?.xp_points ?? 0;

  // ── Record redemption ─────────────────────────────────────────────────
  const clientIp =
    req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
    req.socket?.remoteAddress ||
    null;

  const { error: insertErr } = await supabaseAdmin.from('referrals').insert({
    code: normalizedCode,
    referrer_id: referrerRow.id,
    referred_id: user.id,
    status: 'pending',
    referred_ip: clientIp,
  });

  if (insertErr) return res.status(500).json({ error: insertErr.message });

  // ── Immediately reward referred user with +200 XP ────────────────────
  await supabaseAdmin
    .from('users')
    .update({ xp_points: referredXp + 200 })
    .eq('id', user.id);

  return res.status(200).json({
    ok: true,
    xp_awarded: 200,
    message: '+200 XP added! Your referrer will be rewarded once your first submission is approved.',
  });
}
