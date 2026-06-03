import { createClient } from '@supabase/supabase-js';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } }
);

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'karthiklucky699@gmail.com';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token' });

  const { data: { user } } = await supabaseAdmin.auth.getUser(token);
  if (!user || user.email !== ADMIN_EMAIL) return res.status(403).json({ error: 'Forbidden' });

  const { submissionId, userId, payoutAmount, action, rejectionReason } = req.body;
  if (!submissionId || !action) return res.status(400).json({ error: 'Missing fields' });

  if (action === 'approve') {
    // Mark submission + transaction approved
    await supabaseAdmin.from('submissions').update({ status: 'approved', reviewed_at: new Date().toISOString() }).eq('id', submissionId);
    await supabaseAdmin.from('wallet_transactions').update({ status: 'completed' }).eq('submission_id', submissionId);

    // Move payout: pending → available
    const { data: u } = await supabaseAdmin.from('users').select('wallet_available, wallet_pending').eq('id', userId).single();
    await supabaseAdmin.from('users').update({
      wallet_available: (parseFloat(u?.wallet_available) || 0) + parseFloat(payoutAmount),
      wallet_pending: Math.max(0, (parseFloat(u?.wallet_pending) || 0) - parseFloat(payoutAmount)),
    }).eq('id', userId);

    // ── Referral reward: if this is the user's first approved submission,
    //    find their pending referral and reward the referrer +200 XP ────
    const { count: priorApproved } = await supabaseAdmin
      .from('submissions')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('status', 'approved')
      .neq('id', submissionId);

    if ((priorApproved ?? 1) === 0) {
      const { data: referral } = await supabaseAdmin
        .from('referrals')
        .select('id, referrer_id')
        .eq('referred_id', userId)
        .eq('status', 'pending')
        .maybeSingle();

      if (referral) {
        const { data: referrer } = await supabaseAdmin
          .from('users')
          .select('xp_points')
          .eq('id', referral.referrer_id)
          .single();

        await supabaseAdmin.from('users').update({
          xp_points: (referrer?.xp_points ?? 0) + 200,
        }).eq('id', referral.referrer_id);

        await supabaseAdmin.from('referrals').update({
          status: 'rewarded',
          rewarded_at: new Date().toISOString(),
        }).eq('id', referral.id);
      }
    }

  } else if (action === 'reject') {
    await supabaseAdmin.from('submissions').update({
      status: 'rejected',
      rejection_reason: rejectionReason || null,
      reviewed_at: new Date().toISOString(),
    }).eq('id', submissionId);

    await supabaseAdmin.from('wallet_transactions').update({ status: 'failed' }).eq('submission_id', submissionId);

    const { data: u } = await supabaseAdmin.from('users').select('wallet_pending').eq('id', userId).single();
    await supabaseAdmin.from('users').update({
      wallet_pending: Math.max(0, (parseFloat(u?.wallet_pending) || 0) - parseFloat(payoutAmount)),
    }).eq('id', userId);

  } else {
    return res.status(400).json({ error: 'Invalid action' });
  }

  return res.status(200).json({ ok: true });
}
