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

  const { data: { user } } = await supabaseAdmin.auth.getUser(token);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  const { paths } = req.body;
  if (!paths?.length) return res.status(400).json({ error: 'No paths' });

  // Only allow paths that belong to this user
  for (const path of paths) {
    if (!path.startsWith(`voice/${user.id}/`) && !path.startsWith(`video/${user.id}/`)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
  }

  const urls = await Promise.all(paths.map(async (path) => {
    const { data } = await supabaseAdmin.storage.from('recordings').createSignedUrl(path, 3600);
    return { path, url: data?.signedUrl || null };
  }));

  return res.status(200).json({ urls });
}
