import { supabase } from './supabaseClient';

export async function saveProgress(taskId, taskType, progress) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await supabase.from('task_progress').upsert({
    user_id: user.id,
    task_id: String(taskId),
    task_type: taskType,
    progress,
    updated_at: new Date().toISOString(),
  }, { onConflict: 'user_id,task_id' });
}

export async function loadProgress(taskId) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from('task_progress')
    .select('progress')
    .eq('user_id', user.id)
    .eq('task_id', String(taskId))
    .maybeSingle();

  return data?.progress || null;
}

export async function clearProgress(taskId) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await supabase.from('task_progress')
    .delete()
    .eq('user_id', user.id)
    .eq('task_id', String(taskId));
}
