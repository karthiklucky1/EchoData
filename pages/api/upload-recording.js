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

  const { mimeType, recordingType, index, taskId } = req.body;
  if (!recordingType) return res.status(400).json({ error: 'Missing recordingType' });

  const ext = (mimeType || '').includes('mp4') ? 'mp4' : 'webm';
  const label = recordingType === 'video' ? `script-${index}` : `portion-${index}`;
  const path = `${recordingType}/${user.id}/${taskId || 'unknown'}/${label}-${Date.now()}.${ext}`;

  // Return a signed upload URL so the client uploads directly to Supabase Storage.
  // This avoids routing large blobs through the Next.js API (no base64 overhead, no 100 MB limit).
  const { data, error } = await supabaseAdmin.storage
    .from('recordings')
    .createSignedUploadUrl(path);

  if (error) {
    console.error('Signed URL error:', error);
    return res.status(500).json({ error: error.message });
  }

  return res.status(200).json({ signedUrl: data.signedUrl, path });
}
