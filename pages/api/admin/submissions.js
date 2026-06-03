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

  const { status } = req.query;
  let q = supabaseAdmin.from('submissions').select('*').order('created_at', { ascending: false }).limit(100);
  if (status && status !== 'all') q = q.eq('status', status);

  const { data: submissions, error } = await q;
  if (error) return res.status(500).json({ error: error.message });

  const userIds = [...new Set((submissions || []).map(s => s.user_id).filter(Boolean))];
  const taskIds = [...new Set((submissions || []).map(s => s.task_id).filter(Boolean))];

  const [{ data: users }, { data: tasks }] = await Promise.all([
    userIds.length > 0
      ? supabaseAdmin.from('users').select('id,email').in('id', userIds)
      : Promise.resolve({ data: [] }),
    taskIds.length > 0
      ? supabaseAdmin.from('tasks').select('id,title,task_type').in('id', taskIds)
      : Promise.resolve({ data: [] }),
  ]);

  const userMap = Object.fromEntries((users || []).map(u => [u.id, u]));
  const taskMap = Object.fromEntries((tasks || []).map(t => [t.id, t]));

  const enriched = (submissions || []).map(s => ({
    ...s,
    users: userMap[s.user_id] || null,
    tasks: taskMap[s.task_id] || null,
  }));

  return res.status(200).json({ submissions: enriched });
}
