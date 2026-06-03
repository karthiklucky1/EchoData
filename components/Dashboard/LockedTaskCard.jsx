import React from 'react';

export default function LockedTaskCard({ type, payout, unlockCondition }) {
  const getTypeColor = (t) => {
    switch(t) {
      case 'Voice Recording': return '#10b981'; // Emerald
      case 'Text / Translation': return '#06b6d4'; // Cyan
      case 'Reading Aloud': return '#a855f7'; // Purple
      case 'Video Recording': return '#f43f5e'; // Rose
      default: return 'var(--text-muted)';
    }
  };

  return (
    <div style={{ 
      position: 'relative', 
      padding: '1.25rem', 
      display: 'flex', 
      flexDirection: 'column', 
      justifyContent: 'space-between',
      gap: '1rem',
      background: 'rgba(0,0,0,0.4)',
      border: '1px dashed rgba(255,255,255,0.06)',
      borderRadius: '16px',
      overflow: 'hidden',
      cursor: 'not-allowed',
      animation: 'glowPulse 4s ease-in-out infinite'
    }}>
      {/* Shimmer sweep overlay */}
      <div className="locked-card-shimmer" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 0, pointerEvents: 'none' }} />
      
      {/* Blurred Content Tease */}
      <div style={{ filter: 'blur(3px)', opacity: 0.5, pointerEvents: 'none', userSelect: 'none' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: '600', color: getTypeColor(type), textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {type}
          </span>
          <span style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--success)' }}>
            ${parseFloat(payout).toFixed(2)}
          </span>
        </div>
        <h3 style={{ fontSize: '1.1rem', fontWeight: '600', margin: '0 0 0.5rem 0', color: 'var(--text-primary)' }}>
          ███████ ███████
        </h3>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>
          ████ &nbsp;|&nbsp; ⏱️ ██ mins
        </p>
      </div>

      {/* Lock Overlay */}
      <div style={{ 
        position: 'absolute', 
        top: 0, left: 0, right: 0, bottom: 0, 
        display: 'flex', 
        flexDirection: 'column',
        justifyContent: 'center', 
        alignItems: 'center',
        background: 'rgba(10, 19, 36, 0.6)',
        backdropFilter: 'blur(2px)',
        zIndex: 10
      }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem', textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>🔒</div>
        <div style={{ fontSize: '0.9rem', fontWeight: '600', color: 'var(--text-primary)', textAlign: 'center', padding: '0 1rem' }}>
          {unlockCondition}
        </div>
      </div>
      
    </div>
  );
}
