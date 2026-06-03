import React from 'react';

export default function StatWidget({ title, value, subtitle, icon }) {
  return (
    <div className="premium-glass-panel" style={{ 
      padding: '1rem 1.25rem', 
      display: 'flex', 
      alignItems: 'center', 
      gap: '0.85rem',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Background glow accent */}
      <div style={{ position: 'absolute', top: 0, right: 0, width: '80px', height: '80px', background: 'radial-gradient(circle, rgba(99,102,241,0.06) 0%, transparent 70%)', pointerEvents: 'none' }} />

      {icon && (
        <div style={{ 
          fontSize: '1.25rem', 
          background: 'rgba(99, 102, 241, 0.08)', 
          padding: '0.5rem', 
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '40px',
          height: '40px',
          flexShrink: 0,
          border: '1px solid rgba(99, 102, 241, 0.15)'
        }}>
          {icon}
        </div>
      )}
      <div style={{ flex: 1 }}>
        <div className="premium-label" style={{ marginBottom: '0.1rem', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{title}</div>
        <div style={{ 
          fontSize: '1.45rem', 
          fontWeight: '800', 
          background: 'linear-gradient(135deg, var(--text-primary), var(--accent-primary))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          lineHeight: '1.1'
        }}>{value}</div>
        {subtitle && (
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.15rem', fontWeight: '500' }}>
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
}
