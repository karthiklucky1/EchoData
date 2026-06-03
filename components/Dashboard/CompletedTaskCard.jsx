import React from 'react';

export default function CompletedTaskCard({ type, title, payout }) {
  const getTypeColor = (t) => {
    switch (t) {
      case 'Voice Recording':    return '#10b981';
      case 'Text / Translation': return '#06b6d4';
      case 'Reading Aloud':      return '#a855f7';
      case 'Video Recording':    return '#f43f5e';
      default:                   return 'white';
    }
  };

  const typeColor = getTypeColor(type);

  return (
    <div
      className="premium-glass-panel"
      style={{
        padding: '1.25rem',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: '1rem',
        borderLeft: `4px solid ${typeColor}`,
        opacity: 0.6,
        cursor: 'default',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Completed badge */}
      <div style={{
        position: 'absolute',
        top: '0.65rem',
        right: '0.65rem',
        background: 'rgba(16,185,129,0.18)',
        border: '1px solid rgba(16,185,129,0.4)',
        borderRadius: '999px',
        padding: '0.2rem 0.6rem',
        fontSize: '0.72rem',
        fontWeight: '700',
        color: '#10b981',
        letterSpacing: '0.04em',
        display: 'flex',
        alignItems: 'center',
        gap: '0.25rem',
      }}>
        <span>&#10003;</span> Completed Today
      </div>

      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: '600', color: typeColor, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {type}
          </span>
          <span style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--success)', marginRight: '6rem' }}>
            ${parseFloat(payout).toFixed(2)}
          </span>
        </div>
        <h3 style={{ fontSize: '1.1rem', fontWeight: '600', margin: '0 0 0.5rem 0', color: 'var(--text-primary)' }}>
          {title}
        </h3>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0 }}>
          Unlocks tomorrow at midnight
        </p>
      </div>

      {/* Disabled button placeholder */}
      <div style={{
        padding: '0.5rem',
        fontSize: '0.9rem',
        textAlign: 'center',
        borderRadius: '8px',
        background: 'rgba(255,255,255,0.05)',
        border: '1px solid rgba(255,255,255,0.08)',
        color: 'var(--text-muted)',
        fontWeight: '600',
        userSelect: 'none',
      }}>
        Done
      </div>
    </div>
  );
}
