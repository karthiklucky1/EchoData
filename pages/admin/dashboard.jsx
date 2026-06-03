import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import MetricsOverview from '@/components/Admin/MetricsOverview';
import ReviewQueue from '@/components/Admin/ReviewQueue';
import CreateTask from '@/components/Admin/CreateTask';
import TaskList from '@/components/Admin/TaskList';
import { supabase } from '@/lib/supabaseClient';
import { useAuthGuard } from '@/lib/useAuthGuard';

export default function AdminDashboard() {
  const ready = useAuthGuard({ adminOnly: true });
  const router = useRouter();
  const [adminEmail, setAdminEmail] = useState('');
  const [taskRefresh, setTaskRefresh] = useState(0);

  useEffect(() => {
    document.body.style.backgroundColor = '#0f172a';
    document.body.style.color = '#f8fafc';
    return () => {
      document.body.style.backgroundColor = '';
      document.body.style.color = '';
    };
  }, []);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user?.email) setAdminEmail(user.email);
    });
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push('/login');
  }

  if (!ready) return null;

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', color: '#f8fafc', fontFamily: 'Inter, sans-serif' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem' }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h1 style={{ fontSize: '1.8rem', margin: 0, fontWeight: '700' }}>EchoData Admin</h1>
            <p style={{ color: '#94a3b8', margin: '0.25rem 0 0 0' }}>System Overview & Review Queue</p>
          </div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>{adminEmail}</span>
            <button
              onClick={handleLogout}
              style={{ background: '#334155', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer' }}
            >
              Logout
            </button>
          </div>
        </div>

        <MetricsOverview />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
          <ReviewQueue />

          <div>
            <h2 style={{ fontSize: '1.3rem', fontWeight: '700', margin: '0 0 1rem 0', color: '#f1f5f9' }}>Task Management</h2>
            <CreateTask onCreated={() => setTaskRefresh(n => n + 1)} />
            <TaskList refreshKey={taskRefresh} />
          </div>
        </div>

      </div>
    </div>
  );
}
