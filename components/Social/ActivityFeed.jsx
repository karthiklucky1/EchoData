import React, { useState, useEffect } from 'react';

const MOCK_EVENTS = [
  '🎙️ NeonPhoenix completed Accent Battle +120 XP',
  '🏆 VortexTiger reached Level 15!',
  '📖 CipherBlade finished Story Chain +80 XP',
  '⚡ SolarRaptor won a Voice Duel +200 XP',
  '🎯 QuantumNova hit a 7-day streak 🔥',
  '💫 DeltaShadow unlocked Dragon Egg skin!',
  '🏅 NeonPhoenix won Weekly Tournament!',
];

export default function ActivityFeed() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      // Fade out
      setVisible(false);
      setTimeout(() => {
        setCurrentIndex(prev => (prev + 1) % MOCK_EVENTS.length);
        setVisible(true);
      }, 350);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{
      width: '100%',
      height: '40px',
      display: 'flex',
      alignItems: 'center',
      borderRadius: '999px',
      background: 'linear-gradient(90deg, rgba(99,102,241,0.10) 0%, rgba(245,158,11,0.07) 100%)',
      border: '1px solid var(--border-subtle)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      padding: '0 1.25rem',
      gap: '0.75rem',
      overflow: 'hidden',
      boxSizing: 'border-box',
      marginBottom: '1.25rem',
    }}>
      {/* Live Dot */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexShrink: 0 }}>
        <div style={{
          width: '7px',
          height: '7px',
          borderRadius: '50%',
          background: '#10b981',
          boxShadow: '0 0 0 0 rgba(16,185,129,0.6)',
          animation: 'activityPulse 1.5s infinite',
        }} />
        <span style={{
          fontSize: '0.65rem',
          fontWeight: '700',
          color: '#10b981',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          whiteSpace: 'nowrap',
        }}>
          Live
        </span>
      </div>

      {/* Divider */}
      <div style={{
        width: '1px',
        height: '18px',
        background: 'var(--border-subtle)',
        flexShrink: 0,
      }} />

      {/* Event Text */}
      <div style={{
        flex: 1,
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
      }}>
        <span style={{
          fontSize: '0.8rem',
          fontWeight: '500',
          color: 'var(--text-primary)',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          opacity: visible ? 1 : 0,
          transition: 'opacity 0.35s ease',
        }}>
          {MOCK_EVENTS[currentIndex]}
        </span>
      </div>

      <style>{`
        @keyframes activityPulse {
          0%   { box-shadow: 0 0 0 0 rgba(16,185,129,0.6); }
          70%  { box-shadow: 0 0 0 6px rgba(16,185,129,0); }
          100% { box-shadow: 0 0 0 0 rgba(16,185,129,0); }
        }
      `}</style>
    </div>
  );
}
