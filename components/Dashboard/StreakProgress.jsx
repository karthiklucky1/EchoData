import React from 'react';

export default function StreakProgress({ currentStreak, tier, tasksPerDay, payMultiplier }) {
  // Determine next tier based on current streak
  let nextTierDays = 0;
  let nextTierName = '';
  let progress = 0;

  if (currentStreak < 7) {
    nextTierDays = 7;
    nextTierName = 'Silver';
    progress = (currentStreak / 7) * 100;
  } else if (currentStreak < 14) {
    nextTierDays = 14;
    nextTierName = 'Gold';
    progress = ((currentStreak - 7) / 7) * 100;
  } else if (currentStreak < 30) {
    nextTierDays = 30;
    nextTierName = 'Diamond';
    progress = ((currentStreak - 14) / 16) * 100;
  } else {
    progress = 100;
  }

  const getTierColor = (t) => {
    switch(t) {
      case 'Bronze': return '#d97706';
      case 'Silver': return '#cbd5e1';
      case 'Gold': return '#fbbf24';
      case 'Diamond': return '#818cf8';
      default: return 'var(--accent-primary)';
    }
  };

  return (
    <div className="premium-glass-panel" style={{ padding: '1rem 1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '0.75rem' }}>
        <div>
          <div className="premium-label" style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.1rem' }}>Current Tier</div>
          <div style={{ fontSize: '1.25rem', fontWeight: '800', color: getTierColor(tier) }}>{tier}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="premium-label" style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.1rem' }}>Streak</div>
          <div style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--text-primary)' }}>🔥 {currentStreak} Days</div>
        </div>
      </div>

      <div style={{ background: 'rgba(255,255,255,0.06)', height: '6px', borderRadius: '3px', overflow: 'hidden', marginBottom: '0.35rem' }}>
        <div style={{ 
          width: `${progress}%`, 
          height: '100%', 
          background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))',
          transition: 'width 1s ease-out'
        }} />
      </div>
      
      {progress < 100 ? (
        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textAlign: 'right' }}>
          {nextTierDays - currentStreak} days to {nextTierName}
        </div>
      ) : (
        <div style={{ fontSize: '0.72rem', color: 'var(--accent-secondary)', textAlign: 'right' }}>
          Max Tier Achieved!
        </div>
      )}

      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.75rem' }}>
        <div style={{ flex: 1, background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-subtle)', padding: '0.4rem', borderRadius: '6px', textAlign: 'center' }}>
          <div className="premium-label" style={{ fontSize: '0.7rem', marginBottom: '0.1rem' }}>Tasks/Day</div>
          <div style={{ fontWeight: '700', fontSize: '0.85rem' }}>{tasksPerDay}</div>
        </div>
        <div style={{ flex: 1, background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-subtle)', padding: '0.4rem', borderRadius: '6px', textAlign: 'center' }}>
          <div className="premium-label" style={{ fontSize: '0.7rem', marginBottom: '0.1rem' }}>Multiplier</div>
          <div style={{ fontWeight: '700', fontSize: '0.85rem' }}>{payMultiplier}x</div>
        </div>
      </div>
    </div>
  );
}
