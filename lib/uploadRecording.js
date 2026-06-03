import { supabase } from './supabaseClient';

export async function uploadRecording(blob, recordingType, index, taskId) {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Not authenticated');

  // Step 1 — ask the API for a signed upload URL (no blob sent server-side)
  const res = await fetch('/api/upload-recording', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({
      mimeType: blob.type || (recordingType === 'video' ? 'video/webm' : 'audio/webm'),
      recordingType,
      index,
      taskId,
    }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to get upload URL');

  const { signedUrl, path } = data;

  // Step 2 — PUT the blob directly to Supabase Storage (bypasses Next.js, no base64)
  const uploadRes = await fetch(signedUrl, {
    method: 'PUT',
    headers: { 'Content-Type': blob.type || 'audio/webm' },
    body: blob,
  });

  if (!uploadRes.ok) {
    throw new Error(`Direct upload failed: ${uploadRes.status} ${uploadRes.statusText}`);
  }

  return path;
}
