import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';

const STATUS_STYLES = {
  pending_review: { bg: 'rgba(245,158,11,0.15)', color: '#fbbf24', label: 'Pending' },
  approved:       { bg: 'rgba(52,211,153,0.15)',  color: '#34d399', label: 'Approved' },
  rejected:       { bg: 'rgba(239,68,68,0.15)',   color: '#f87171', label: 'Rejected' },
};
const TYPE_ICONS = { voice: '🎙️', video: '🎬', text: '✍️', reading: '📖' };
const FILTERS = [
  { key: 'pending_review', label: 'Pending' },
  { key: 'approved',       label: 'Approved' },
  { key: 'rejected',       label: 'Rejected' },
  { key: 'all',            label: 'All' },
];

async function getToken() {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.access_token || null;
}

export default function ReviewQueue() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending_review');
  const [expanded, setExpanded] = useState(null);
  const [signedUrls, setSignedUrls] = useState({});
  const [actioning, setActioning] = useState(null);

  useEffect(() => { fetchSubmissions(); }, [filter]);

  async function fetchSubmissions() {
    setLoading(true);
    const token = await getToken();
    if (!token) { setLoading(false); return; }
    const res = await fetch(`/api/admin/submissions?status=${filter}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = res.ok ? await res.json() : { submissions: [] };
    setSubmissions(data.submissions || []);
    setLoading(false);
  }

  async function handleAction(sub, action) {
    setActioning(sub.id);
    const token = await getToken();
    await fetch('/api/admin/review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ submissionId: sub.id, userId: sub.user_id, payoutAmount: sub.payout_amount, action }),
    });
    setActioning(null);
    fetchSubmissions();
  }

  async function handleView(sub) {
    if (expanded === sub.id) { setExpanded(null); return; }
    setExpanded(sub.id);
    const files = sub.file_urls || [];
    if (files.length > 0 && !signedUrls[sub.id]) {
      const token = await getToken();
      const res = await fetch('/api/admin/signed-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ paths: files.map(f => f.path) }),
      });
      if (res.ok) {
        const { urls } = await res.json();
        const resolved = files.map((f, i) => ({ ...f, url: urls?.[i]?.url || null }));
        setSignedUrls(prev => ({ ...prev, [sub.id]: resolved }));
      }
    }
  }

  return (
    <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', overflow: 'hidden' }}>
      <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1.05rem', fontWeight: '600' }}>Submissions</h3>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          {FILTERS.map(f => (
            <button key={f.key} onClick={() => setFilter(f.key)} style={{
              padding: '0.28rem 0.7rem', borderRadius: '6px', border: 'none', cursor: 'pointer',
              fontSize: '0.78rem', fontWeight: '600',
              background: filter === f.key ? '#3b82f6' : '#334155',
              color: filter === f.key ? '#fff' : '#94a3b8',
            }}>{f.label}</button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>Loading...</div>
      ) : submissions.length === 0 ? (
        <div style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>No submissions found.</div>
      ) : submissions.map(sub => {
        const taskType = sub.tasks?.task_type || 'unknown';
        const ss = STATUS_STYLES[sub.status] || STATUS_STYLES.pending_review;
        const isOpen = expanded === sub.id;
        const files = sub.file_urls || [];
        const hasContent = sub.text_content || files.length > 0;

        return (
          <div key={sub.id} style={{ borderBottom: '1px solid #263349' }}>
            <div style={{
              padding: '0.9rem 1.5rem', display: 'grid',
              gridTemplateColumns: '1fr 90px 130px 70px 90px auto',
              gap: '0.75rem', alignItems: 'center', color: '#e2e8f0', fontSize: '0.85rem',
            }}>
              <div>
                <div style={{ fontWeight: '600' }}>{sub.users?.email || sub.user_id?.slice(0, 8)}</div>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.15rem' }}>{sub.tasks?.title || sub.task_id || '—'}</div>
              </div>
              <div>{TYPE_ICONS[taskType] || '📄'} {taskType}</div>
              <div style={{ color: '#94a3b8', fontSize: '0.78rem' }}>
                {new Date(sub.created_at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </div>
              <div style={{ fontWeight: '700', color: '#34d399' }}>${parseFloat(sub.payout_amount || 0).toFixed(2)}</div>
              <div>
                <span style={{ padding: '0.18rem 0.5rem', borderRadius: '5px', fontSize: '0.72rem', fontWeight: '700', background: ss.bg, color: ss.color }}>
                  {ss.label}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'flex-end' }}>
                {hasContent && (
                  <button onClick={() => handleView(sub)} style={{
                    padding: '0.3rem 0.6rem', borderRadius: '5px', border: 'none', cursor: 'pointer',
                    fontSize: '0.75rem', background: '#334155', color: '#94a3b8',
                  }}>{isOpen ? 'Hide' : 'View'}</button>
                )}
                {sub.status === 'pending_review' && (
                  <>
                    <button onClick={() => handleAction(sub, 'approve')} disabled={!!actioning} style={{
                      padding: '0.3rem 0.6rem', borderRadius: '5px', border: 'none', cursor: 'pointer',
                      fontSize: '0.75rem', background: '#059669', color: '#fff', opacity: actioning ? 0.5 : 1,
                    }}>{actioning === sub.id ? '…' : 'Approve'}</button>
                    <button onClick={() => handleAction(sub, 'reject')} disabled={!!actioning} style={{
                      padding: '0.3rem 0.6rem', borderRadius: '5px', border: 'none', cursor: 'pointer',
                      fontSize: '0.75rem', background: '#dc2626', color: '#fff', opacity: actioning ? 0.5 : 1,
                    }}>{actioning === sub.id ? '…' : 'Reject'}</button>
                  </>
                )}
              </div>
            </div>

            {isOpen && (
              <div style={{ padding: '1rem 1.5rem 1.25rem', background: '#0f172a', borderTop: '1px solid #334155' }}>
                {sub.text_content && (
                  <pre style={{ margin: 0, fontSize: '0.82rem', color: '#cbd5e1', lineHeight: '1.7', whiteSpace: 'pre-wrap', maxHeight: '280px', overflowY: 'auto', fontFamily: 'inherit' }}>
                    {sub.text_content}
                  </pre>
                )}
                {files.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginTop: sub.text_content ? '1rem' : 0 }}>
                    {(signedUrls[sub.id] || files).map((f, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: '#1e293b', padding: '0.65rem 1rem', borderRadius: '8px' }}>
                        <span style={{ fontSize: '0.75rem', color: '#94a3b8', minWidth: '72px', flexShrink: 0 }}>
                          {f.portion === -1 ? 'All Combined' : f.portion !== undefined ? `Portion ${f.portion + 1}` : `Script ${f.script + 1}`}
                        </span>
                        {f.url ? (
                          taskType === 'voice'
                            ? <audio src={f.url} controls style={{ flex: 1, height: '34px' }} />
                            : <video src={f.url} controls style={{ flex: 1, maxHeight: '180px', borderRadius: '6px' }} />
                        ) : (
                          <span style={{ flex: 1, fontSize: '0.78rem', color: '#94a3b8' }}>
                            {signedUrls[sub.id] ? 'File unavailable' : 'Generating link...'}
                          </span>
                        )}
                        {f.url && (
                          <a href={f.url} download target="_blank" rel="noreferrer" style={{
                            padding: '0.28rem 0.6rem', borderRadius: '5px', background: '#334155',
                            color: '#94a3b8', fontSize: '0.75rem', textDecoration: 'none', flexShrink: 0,
                          }}>⬇ Download</a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
