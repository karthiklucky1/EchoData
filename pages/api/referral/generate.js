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

  // Fetch user row — may already have a referral_code
  const { data: userRow } = await supabaseAdmin
    .from('users')
    .select('referral_code, anonymous_handle')
    .eq('id', user.id)
    .maybeSingle();

  let code = userRow?.referral_code;

  if (!code) {
    // Generate a code from the user's anonymous handle
    const handle = (userRow?.anonymous_handle || 'ECHO')
      .replace(/[^A-Z0-9]/gi, '')
      .slice(0, 4)
      .toUpperCase()
      .padEnd(4, 'X');

    let attempts = 0;
    do {
      code = handle + String(Math.floor(1000 + Math.random() * 9000));
      const { data: conflict } = await supabaseAdmin
        .from('users')
        .select('id')
        .eq('referral_code', code)
        .maybeSingle();
      if (!conflict) break;
      attempts++;
    } while (attempts < 15);

    await supabaseAdmin
      .from('users')
      .update({ referral_code: code })
      .eq('id', user.id);
  }

  // Referral stats: rows where this user is the referrer
  const { data: referralRows } = await supabaseAdmin
    .from('referrals')
    .select('status')
    .eq('referrer_id', user.id)
    .not('referred_id', 'is', null);

  const total = referralRows?.length ?? 0;
  const rewarded = referralRows?.filter(r => r.status === 'rewarded').length ?? 0;

  return res.status(200).json({
    code,
    total_referrals: total,
    rewarded_referrals: rewarded,
    pending_referrals: total - rewarded,
    xp_earned: rewarded * 200,
  });
}
