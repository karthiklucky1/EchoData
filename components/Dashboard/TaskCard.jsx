import React, { useState } from 'react';

const TYPE_META = {
  'Voice Recording':  { color: '#10b981', icon: '🎙️' },
  'Text / Translation': { color: '#06b6d4', icon: '📝' },
  'Reading Aloud':    { color: '#a855f7', icon: '📖' },
  'Video Recording':  { color: '#f43f5e', icon: '🎬' },
};

const DIFFICULTY_ICON = { Easy: '🟢', Medium: '🟡', Hard: '🔴' };

export default function TaskCard({ type, title, difficulty, timeEstimate, payout, onStart }) {
  const [hovered, setHovered] = useState(false);
  const meta = TYPE_META[type] || { color: '#fff', icon: '📋' };

  return (
    <div
      className="premium-glass-panel"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onStart}
      style={{
        padding: '1.25rem',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: '1rem',
        cursor: 'pointer',
        borderLeft: `4px solid ${meta.color}`,
        transform: hovered ? 'translateY(-3px)' : 'translateY(0)',
        boxShadow: hovered ? `0 8px 28px rgba(0,0,0,0.35), 0 0 0 1px ${meta.color}33` : undefined,
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        position: 'relative', overflow: 'hidden',
      }}
    >
      {/* Shimmer overlay on hover */}
      {hovered && (
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.04) 50%, transparent 60%)',
          backgroundSize: '200% 100%',
          animation: 'shimmer 1.2s infinite linear',
        }} />
      )}

      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ fontSize: '1rem' }}>{meta.icon}</span>
            <span style={{ fontSize: '0.72rem', fontWeight: '700', color: meta.color, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {type}
            </span>
          </div>
          {/* Payout badge */}
          <div style={{
            background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.3)',
            borderRadius: '20px', padding: '0.2rem 0.65rem',
            fontSize: '0.9rem', fontWeight: '800', color: 'var(--success)',
            animation: hovered ? 'pulse 1.5s infinite' : 'none',
          }}>
            ${parseFloat(payout).toFixed(2)}
          </div>
        </div>

        <h3 style={{ fontSize: '1rem', fontWeight: '600', margin: '0 0 0.5rem 0', color: 'var(--text-primary)', lineHeight: '1.35' }}>{title}</h3>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            {DIFFICULTY_ICON[difficulty] || '🟢'} {difficulty}
          </span>
          <span style={{ width: '3px', height: '3px', borderRadius: '50%', background: 'var(--text-muted)', display: 'inline-block' }} />
          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>⏱ {timeEstimate}</span>
        </div>
      </div>

      <button
        className="premium-btn"
        style={{
          padding: '0.55rem',
          fontSize: '0.85rem',
          background: hovered ? '#ffffff' : 'rgba(255,255,255,0.92)',
          color: '#090d16',
          border: '1px solid rgba(255,255,255,0.2)',
          boxShadow: hovered ? '0 0 18px rgba(255,255,255,0.3)' : '0 4px 10px rgba(0,0,0,0.2)',
          fontWeight: '700',
          transition: 'all 0.2s ease-in-out',
        }}
        onClick={(e) => { e.stopPropagation(); onStart(); }}
      >
        Start Task →
      </button>
    </div>
  );
}
