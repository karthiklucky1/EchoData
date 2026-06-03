import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';

export default function MetricsOverview() {
  const [metrics, setMetrics] = useState(null);

  useEffect(() => {
    async function load() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      const res = await fetch('/api/admin/metrics', {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      if (res.ok) setMetrics(await res.json());
    }
    load();
  }, []);

  const stats = metrics ? [
    { label: 'Total Users',       value: metrics.totalUsers       ?? '—', color: '#38bdf8' },
    { label: 'Pending Review',    value: metrics.pendingReview    ?? '—', color: '#fbbf24' },
    { label: 'Total Submissions', value: metrics.totalSubmissions ?? '—', color: '#a78bfa' },
    { label: 'Approved',          value: metrics.approvedCount    ?? '—', color: '#34d399' },
    { label: 'Pending Payouts',   value: `$${(metrics.totalPending || 0).toFixed(2)}`, color: '#f87171' },
    { label: 'Total Paid Out',    value: `$${(metrics.totalPaid   || 0).toFixed(2)}`, color: '#34d399' },
  ] : Array(6).fill(null);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
      {stats.map((s, i) => (
        <div key={i} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', padding: '1.25rem 1.5rem' }}>
          {s ? (
            <>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.4rem' }}>{s.label}</div>
              <div style={{ fontSize: '1.8rem', fontWeight: '700', color: s.color }}>{s.value}</div>
            </>
          ) : (
            <div style={{ height: '60px', background: '#334155', borderRadius: '6px' }} />
          )}
        </div>
      ))}
    </div>
  );
}
