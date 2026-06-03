import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';

const TYPE_ICON = { 'Voice Recording': '🎙️', 'Reading Aloud': '📖', 'Text / Translation': '✍️', 'Video Recording': '🎬' };
const DIFF_COLOR = { Easy: '#34d399', Medium: '#fbbf24', Hard: '#f87171' };

export default function TaskList({ refreshKey }) {
  const [tasks, setTasks]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(null);

  useEffect(() => { fetchTasks(); }, [refreshKey]);

  async function fetchTasks() {
    setLoading(true);
    const { data } = await supabase.from('tasks').select('*').order('created_at', { ascending: false });
    setTasks(data || []);
    setLoading(false);
  }

  async function toggleActive(task) {
    setToggling(task.id);
    await supabase.from('tasks').update({ is_active: !task.is_active }).eq('id', task.id);
    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, is_active: !t.is_active } : t));
    setToggling(null);
  }

  async function deleteTask(id) {
    if (!confirm('Delete this task? This cannot be undone.')) return;
    await supabase.from('tasks').delete().eq('id', id);
    setTasks(prev => prev.filter(t => t.id !== id));
  }

  if (loading) return (
    <div style={{ color: '#94a3b8', padding: '1.5rem 0', fontSize: '0.9rem' }}>Loading tasks…</div>
  );

  if (tasks.length === 0) return (
    <div style={{ color: '#94a3b8', padding: '1.5rem', textAlign: 'center', border: '1px dashed #334155', borderRadius: '8px' }}>
      No tasks yet. Create one above or run the seed SQL.
    </div>
  );

  return (
    <div style={{ border: '1px solid #334155', borderRadius: '10px', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 80px 80px 100px', gap: '0.5rem', padding: '0.75rem 1rem', background: '#0f172a', fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
        <span>Title</span><span>Type</span><span>Category</span><span>Pay</span><span>Difficulty</span><span>Status</span><span></span>
      </div>

      {tasks.map((t, i) => (
        <div key={t.id} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 80px 80px 100px', gap: '0.5rem', padding: '0.85rem 1rem', alignItems: 'center', borderTop: i > 0 ? '1px solid #1e293b' : 'none', background: i % 2 === 0 ? '#1e293b' : '#1a2438', fontSize: '0.85rem' }}>
          <span style={{ color: '#f1f5f9', fontWeight: '500' }}>{TYPE_ICON[t.type] || '📋'} {t.title}</span>
          <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{t.type}</span>
          <span style={{ color: '#94a3b8' }}>{t.category}</span>
          <span style={{ color: '#34d399', fontWeight: '600' }}>${parseFloat(t.base_pay).toFixed(2)}</span>
          <span style={{ color: DIFF_COLOR[t.difficulty] || '#94a3b8', fontSize: '0.8rem' }}>{t.difficulty}</span>

          {/* Active toggle */}
          <button
            onClick={() => toggleActive(t)}
            disabled={toggling === t.id}
            style={{ background: t.is_active ? 'rgba(52,211,153,0.15)' : 'rgba(100,116,139,0.2)', color: t.is_active ? '#34d399' : '#64748b', border: 'none', borderRadius: '999px', padding: '0.25rem 0.6rem', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '600' }}
          >
            {toggling === t.id ? '…' : t.is_active ? 'Active' : 'Inactive'}
          </button>

          {/* Delete */}
          <button
            onClick={() => deleteTask(t.id)}
            style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: 'none', borderRadius: '6px', padding: '0.25rem 0.6rem', cursor: 'pointer', fontSize: '0.75rem' }}
          >
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}
