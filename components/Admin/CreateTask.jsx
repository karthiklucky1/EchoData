import React, { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

const TYPES = [
  { label: 'Voice Recording',    value: 'Voice Recording',    task_type: 'voice' },
  { label: 'Reading Aloud',      value: 'Reading Aloud',      task_type: 'voice' },
  { label: 'Text / Translation', value: 'Text / Translation', task_type: 'text'  },
  { label: 'Video Recording',    value: 'Video Recording',    task_type: 'video' },
];
const CATEGORIES   = ['General', 'News', 'Business', 'Legal', 'Medical'];
const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

const EMPTY = { title: '', type: 'Voice Recording', category: 'General', difficulty: 'Medium', time_estimate: '5 mins', base_pay: '1.00' };

const inp = {
  width: '100%', background: '#0f172a', border: '1px solid #334155', borderRadius: '6px',
  color: '#f8fafc', padding: '0.5rem 0.75rem', fontSize: '0.9rem', boxSizing: 'border-box',
};
const lbl = { display: 'block', fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.05em' };

export default function CreateTask({ onCreated }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!form.title.trim()) { setError('Title is required.'); return; }
    const pay = parseFloat(form.base_pay);
    if (isNaN(pay) || pay <= 0) { setError('Base pay must be a positive number.'); return; }

    setSaving(true);
    const typeObj = TYPES.find(t => t.value === form.type) || TYPES[0];
    const { error: dbErr } = await supabase.from('tasks').insert({
      title:         form.title.trim(),
      type:          typeObj.value,
      task_type:     typeObj.task_type,
      category:      form.category,
      difficulty:    form.difficulty,
      time_estimate: form.time_estimate,
      base_pay:      pay,
      is_active:     true,
    });
    setSaving(false);

    if (dbErr) { setError(dbErr.message); return; }
    setSuccess('Task created and activated.');
    setForm(EMPTY);
    onCreated?.();
    setTimeout(() => setSuccess(''), 3000);
  }

  return (
    <div style={{ marginBottom: '2rem' }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{ background: '#6d28d9', color: 'white', border: 'none', padding: '0.6rem 1.25rem', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
      >
        {open ? '✕ Close' : '+ Create New Task'}
      </button>

      {open && (
        <form onSubmit={handleSubmit} style={{ marginTop: '1rem', background: '#1e293b', border: '1px solid #334155', borderRadius: '10px', padding: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>

          {/* Title — full width */}
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={lbl}>Task Title</label>
            <input style={inp} value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Read 20 Medical Sentences" />
          </div>

          <div>
            <label style={lbl}>Type</label>
            <select style={inp} value={form.type} onChange={e => set('type', e.target.value)}>
              {TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>

          <div>
            <label style={lbl}>Category</label>
            <select style={inp} value={form.category} onChange={e => set('category', e.target.value)}>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label style={lbl}>Difficulty</label>
            <select style={inp} value={form.difficulty} onChange={e => set('difficulty', e.target.value)}>
              {DIFFICULTIES.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          <div>
            <label style={lbl}>Time Estimate</label>
            <input style={inp} value={form.time_estimate} onChange={e => set('time_estimate', e.target.value)} placeholder="e.g. 5 mins" />
          </div>

          <div>
            <label style={lbl}>Base Pay (USD)</label>
            <input style={inp} type="number" step="0.01" min="0.01" value={form.base_pay} onChange={e => set('base_pay', e.target.value)} placeholder="1.00" />
          </div>

          {/* Actions — full width */}
          <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.25rem' }}>
            <button type="submit" disabled={saving} style={{ background: saving ? '#475569' : '#6d28d9', color: 'white', border: 'none', padding: '0.6rem 1.5rem', borderRadius: '6px', cursor: saving ? 'not-allowed' : 'pointer', fontWeight: '600' }}>
              {saving ? 'Saving…' : 'Create Task'}
            </button>
            {error   && <span style={{ color: '#f87171', fontSize: '0.85rem' }}>{error}</span>}
            {success && <span style={{ color: '#34d399', fontSize: '0.85rem' }}>{success}</span>}
          </div>
        </form>
      )}
    </div>
  );
}
