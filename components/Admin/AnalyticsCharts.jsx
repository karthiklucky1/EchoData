import React, { useState } from 'react';

const FUNNEL_DATA = [
  { step: 'Installed App', count: 8420, pct: 100, color: '#6366f1' },
  { step: 'Completed Onboarding', count: 6180, pct: 73, color: '#8b5cf6' },
  { step: 'Finished Task 1', count: 4210, pct: 50, color: '#a855f7' },
  { step: 'First Duel', count: 2340, pct: 28, color: '#06b6d4' },
  { step: 'Day 3 Return', count: 1650, pct: 20, color: '#10b981' },
  { step: 'Day 7 Return', count: 890, pct: 11, color: '#f59e0b' },
];

const COMPLETION_DATA = [
  { type: '🎙️ Accent Battle', completed: 82, skipped: 10, avg: '2.1m', color: '#6366f1' },
  { type: '📝 Word Swap', completed: 71, skipped: 20, avg: '3.8m', color: '#8b5cf6' },
  { type: '🎥 Lip Sync', completed: 55, skipped: 33, avg: '5.2m', color: '#ec4899' },
  { type: '🎲 Wild Card', completed: 79, skipped: 14, avg: '2.4m', color: '#f59e0b' },
  { type: '📖 Story Chain', completed: 88, skipped: 8, avg: '1.9m', color: '#10b981' },
  { type: '⚡ Speed Round', completed: 91, skipped: 5, avg: '1.2m', color: '#06b6d4' },
];

export default function AnalyticsCharts() {
  const [activeChart, setActiveChart] = useState('funnel');

  return (
    <div style={{ marginTop: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ fontSize: '1.3rem', fontWeight: '700', margin: 0, color: '#f1f5f9' }}>📊 Analytics</h2>
          <p style={{ color: '#94a3b8', margin: '0.25rem 0 0 0', fontSize: '0.85rem' }}>User behaviour & task performance</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {['funnel', 'completion'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveChart(tab)}
              style={{
                padding: '0.4rem 1rem', borderRadius: '8px', fontSize: '0.8rem', fontWeight: '600',
                border: 'none', cursor: 'pointer',
                background: activeChart === tab ? '#6366f1' : '#1e293b',
                color: activeChart === tab ? '#fff' : '#94a3b8',
                transition: 'all 0.2s'
              }}
            >
              {tab === 'funnel' ? '🔽 Drop-off Funnel' : '✅ Task Completion'}
            </button>
          ))}
        </div>
      </div>

      {activeChart === 'funnel' ? (
        <div style={{ background: '#1e293b', borderRadius: '16px', padding: '1.5rem', border: '1px solid #334155' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '700', color: '#f1f5f9', margin: '0 0 1.5rem 0' }}>User Drop-off Funnel</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {FUNNEL_DATA.map((item, i) => (
              <div key={i}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                  <span style={{ fontSize: '0.85rem', color: '#cbd5e1', fontWeight: '600' }}>{item.step}</span>
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{item.count.toLocaleString()} users</span>
                    <span style={{ fontSize: '0.8rem', fontWeight: '700', color: item.color }}>{item.pct}%</span>
                  </div>
                </div>
                <div style={{ background: '#0f172a', borderRadius: '999px', height: '10px', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%', borderRadius: '999px',
                    width: `${item.pct}%`,
                    background: `linear-gradient(90deg, ${item.color}, ${item.color}aa)`,
                    transition: 'width 0.8s ease'
                  }} />
                </div>
                {i < FUNNEL_DATA.length - 1 && (
                  <div style={{ fontSize: '0.72rem', color: '#ef4444', marginTop: '0.2rem', textAlign: 'right' }}>
                    ↓ {FUNNEL_DATA[i + 1] ? `${FUNNEL_DATA[i].pct - FUNNEL_DATA[i + 1].pct}% drop here` : ''}
                  </div>
                )}
              </div>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginTop: '1.5rem', borderTop: '1px solid #334155', paddingTop: '1.5rem' }}>
            {[
              { label: 'Onboarding Rate', value: '73%', good: true },
              { label: 'Task 1 Completion', value: '50%', good: false },
              { label: '7-Day Retention', value: '11%', good: false },
            ].map((stat, i) => (
              <div key={i} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: '800', color: stat.good ? '#10b981' : '#f59e0b' }}>{stat.value}</div>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.2rem' }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div style={{ background: '#1e293b', borderRadius: '16px', padding: '1.5rem', border: '1px solid #334155' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '700', color: '#f1f5f9', margin: '0 0 1.5rem 0' }}>Task Completion Rate by Type</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {COMPLETION_DATA.map((item, i) => (
              <div key={i} style={{ background: '#0f172a', borderRadius: '12px', padding: '0.85rem 1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.85rem', color: '#cbd5e1', fontWeight: '600' }}>{item.type}</span>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.75rem', color: '#64748b' }}>avg {item.avg}</span>
                    <span style={{ fontSize: '0.75rem', color: '#ef4444' }}>skip {item.skipped}%</span>
                    <span style={{ fontSize: '0.85rem', fontWeight: '700', color: item.color }}>{item.completed}%</span>
                  </div>
                </div>
                <div style={{ background: '#1e293b', borderRadius: '999px', height: '8px', display: 'flex', overflow: 'hidden' }}>
                  <div style={{ width: `${item.completed}%`, background: item.color, borderRadius: '999px 0 0 999px', transition: 'width 0.8s ease' }} />
                  <div style={{ width: `${item.skipped}%`, background: '#ef444430', transition: 'width 0.8s ease' }} />
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', fontSize: '0.75rem', color: '#64748b' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#6366f1', display: 'inline-block' }} /> Completed
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#ef444430', display: 'inline-block' }} /> Skipped
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
