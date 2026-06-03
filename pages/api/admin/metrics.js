import { createClient } from '@supabase/supabase-js';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } }
);

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'karthiklucky699@gmail.com';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();

  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token' });

  const { data: { user } } = await supabaseAdmin.auth.getUser(token);
  if (!user || user.email !== ADMIN_EMAIL) return res.status(403).json({ error: 'Forbidden' });

  const [
    { count: totalUsers },
    { count: pendingReview },
    { count: totalSubmissions },
    { count: approvedCount },
    { data: walletData },
  ] = await Promise.all([
    supabaseAdmin.from('users').select('*', { count: 'exact', head: true }),
    supabaseAdmin.from('submissions').select('*', { count: 'exact', head: true }).eq('status', 'pending_review'),
    supabaseAdmin.from('submissions').select('*', { count: 'exact', head: true }),
    supabaseAdmin.from('submissions').select('*', { count: 'exact', head: true }).eq('status', 'approved'),
    supabaseAdmin.from('users').select('wallet_pending,wallet_balance'),
  ]);

  const totalPending = (walletData || []).reduce((s, u) => s + (parseFloat(u.wallet_pending) || 0), 0);
  const totalPaid    = (walletData || []).reduce((s, u) => s + (parseFloat(u.wallet_balance)  || 0), 0);

  return res.status(200).json({ totalUsers, pendingReview, totalSubmissions, approvedCount, totalPending, totalPaid });
}
