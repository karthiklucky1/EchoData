import { supabase } from './supabaseClient';

function cacheKey(taskType, extra = '') {
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  return `daily-content-${taskType}-${today}${extra ? `-${extra}` : ''}`;
}

export async function getCachedContent(taskType, extra = '') {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from('task_progress')
    .select('progress')
    .eq('user_id', user.id)
    .eq('task_id', cacheKey(taskType, extra))
    .maybeSingle();

  return data?.progress?.content || null;
}

export async function setCachedContent(taskType, content, extra = '') {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await supabase.from('task_progress').upsert({
    user_id: user.id,
    task_id: cacheKey(taskType, extra),
    task_type: 'daily-cache',
    progress: { content },
    updated_at: new Date().toISOString(),
  }, { onConflict: 'user_id,task_id' });
}
